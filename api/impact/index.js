/**
 * Microsoft Azure Function (Node.js 20, cero dependencias externas)
 * Contadores agregados 100 % anónimos de impacto educativo para Piensacuentos.
 *
 * Privacidad infantil estricta (RGPD):
 * - NO almacena IP, cookies, identificadores de usuario, nombres ni correos.
 * - Solo incrementa contadores numéricos globales de eventos permitidos
 *   en Microsoft Azure Table Storage.
 */

const crypto = require("crypto");

const TABLE_NAME = "piensacuentosimpact";
const PARTITION_KEY = "global";
const ROW_KEY = "counters";
const API_VERSION = "2019-02-02";

const COUNTER_KEYS = [
  "scene_open",
  "scene_complete_l1",
  "scene_complete_l2",
  "scene_complete_l3",
  "easy_read_on",
  "step_mode_on",
  "captions_on",
  "audio_play",
  "book_qr_open",
];

const ALLOWED_EVENTS = new Set(COUNTER_KEYS);

const memoryCounters = Object.fromEntries(COUNTER_KEYS.map((k) => [k, 0]));
let tableEnsured = false;

function parseConnectionString(connStr) {
  if (!connStr) return null;
  const parts = {};
  for (const segment of connStr.split(";")) {
    const eq = segment.indexOf("=");
    if (eq > 0) {
      parts[segment.slice(0, eq).trim()] = segment.slice(eq + 1).trim();
    }
  }
  if (!parts.AccountName || !parts.AccountKey) return null;
  const suffix = parts.EndpointSuffix || "core.windows.net";
  return {
    accountName: parts.AccountName,
    accountKey: parts.AccountKey,
    baseUrl: `https://${parts.AccountName}.table.${suffix}`,
  };
}

function buildAuthHeader(cfg, dateHeader, resourcePath) {
  // SharedKeyLite para Azure Table Service: Date + "\n/" + AccountName + "/" + ResourcePath
  const canonical = `/${cfg.accountName}/${resourcePath}`;
  const stringToSign = `${dateHeader}\n${canonical}`;
  const keyBuf = Buffer.from(cfg.accountKey, "base64");
  const sig = crypto.createHmac("sha256", keyBuf).update(stringToSign, "utf8").digest("base64");
  return `SharedKeyLite ${cfg.accountName}:${sig}`;
}

async function tableRequest(cfg, method, resourcePath, bodyObj = null, extraHeaders = {}) {
  const dateHeader = new Date().toUTCString();
  const headers = {
    "x-ms-date": dateHeader,
    "x-ms-version": API_VERSION,
    Accept: "application/json;odata=minimalmetadata",
    Authorization: buildAuthHeader(cfg, dateHeader, resourcePath),
    ...extraHeaders,
  };
  let body = undefined;
  if (bodyObj !== null) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(bodyObj);
  }
  const resp = await fetch(`${cfg.baseUrl}/${resourcePath}`, { method, headers, body });
  return resp;
}

async function ensureTable(cfg) {
  if (tableEnsured) return;
  const resp = await tableRequest(cfg, "POST", "Tables", { TableName: TABLE_NAME });
  if (resp.ok || resp.status === 409) {
    tableEnsured = true;
  }
}

function sanitizeCounters(raw) {
  const out = {};
  for (const k of COUNTER_KEYS) {
    const val = Number(raw?.[k] ?? 0);
    out[k] = Number.isFinite(val) && val >= 0 ? Math.floor(val) : 0;
  }
  out.total_completed = out.scene_complete_l1 + out.scene_complete_l2 + out.scene_complete_l3;
  return out;
}

async function readAzureCountersWithMeta(cfg) {
  await ensureTable(cfg);
  const path = `${TABLE_NAME}(PartitionKey='${PARTITION_KEY}',RowKey='${ROW_KEY}')`;
  const resp = await tableRequest(cfg, "GET", path);
  if (resp.status === 404) {
    return { exists: false, etag: null, counters: sanitizeCounters({}) };
  }
  if (!resp.ok) {
    throw new Error(`Azure Table GET failed (${resp.status})`);
  }
  const data = await resp.json();
  const etag = data?.["odata.etag"] || resp.headers.get("etag") || "*";
  return { exists: true, etag, counters: sanitizeCounters(data) };
}

async function readAzureCounters(cfg) {
  const { counters } = await readAzureCountersWithMeta(cfg);
  return counters;
}

async function incrementAzureCounter(cfg, eventName) {
  const path = `${TABLE_NAME}(PartitionKey='${PARTITION_KEY}',RowKey='${ROW_KEY}')`;

  // Concurrencia optimista con ETag + MERGE (If-Match obligatorio en Azure Table Storage):
  // evita perder incrementos cuando llegan dos eventos a la vez.
  for (let attempt = 0; attempt < 5; attempt++) {
    const { exists, etag, counters: current } = await readAzureCountersWithMeta(cfg);
    const nextVal = (current[eventName] || 0) + 1;
    const nowIso = new Date().toISOString();

    if (exists) {
      const entity = {
        PartitionKey: PARTITION_KEY,
        RowKey: ROW_KEY,
        [eventName]: nextVal,
        updatedAt: nowIso,
      };
      const resp = await tableRequest(cfg, "MERGE", path, entity, {
        "If-Match": etag || "*",
      });
      if (resp.ok) {
        current[eventName] = nextVal;
        current.total_completed =
          current.scene_complete_l1 + current.scene_complete_l2 + current.scene_complete_l3;
        return current;
      }
      if (resp.status === 412) {
        // Otro evento actualizó la fila al mismo tiempo: reintentar leyendo el nuevo ETag
        continue;
      }
      if (resp.status !== 404) {
        throw new Error(`Azure Table MERGE failed (${resp.status})`);
      }
    }

    // Si la entidad no existía aún, PUT (InsertOrReplace) inicializa todos los contadores
    const fullEntity = {
      PartitionKey: PARTITION_KEY,
      RowKey: ROW_KEY,
      ...Object.fromEntries(COUNTER_KEYS.map((k) => [k, current[k] || 0])),
      [eventName]: nextVal,
      updatedAt: nowIso,
    };
    const putResp = await tableRequest(cfg, "PUT", path, fullEntity);
    if (putResp.ok) {
      current[eventName] = nextVal;
      current.total_completed =
        current.scene_complete_l1 + current.scene_complete_l2 + current.scene_complete_l3;
      return current;
    }
    if (putResp.status !== 412 && putResp.status !== 409) {
      throw new Error(`Azure Table PUT failed (${putResp.status})`);
    }
  }

  throw new Error("Azure Table concurrent update retries exhausted");
}

module.exports = async function (context, req) {
  const jsonHeaders = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };

  const connStr =
    process.env.IMPACT_STORAGE_CONNECTION_STRING || process.env.AZURE_STORAGE_CONNECTION_STRING || "";
  const cfg = parseConnectionString(connStr);

  try {
    if (req.method === "GET") {
      const counters = cfg ? await readAzureCounters(cfg) : sanitizeCounters(memoryCounters);
      context.res = {
        status: 200,
        headers: jsonHeaders,
        body: {
          ok: true,
          privacy: "100% anónimo (sin cookies ni datos personales)",
          storage: cfg ? "azure-table-storage" : "memory-fallback",
          counters,
        },
      };
      return;
    }

    if (req.method === "POST") {
      let payload = req.body;
      if (typeof payload === "string") {
        try {
          payload = JSON.parse(payload);
        } catch {
          payload = null;
        }
      } else if (!payload && typeof req.rawBody === "string") {
        try {
          payload = JSON.parse(req.rawBody);
        } catch {
          payload = null;
        }
      }
      const eventName = typeof payload?.event === "string" ? payload.event.trim() : "";
      if (!ALLOWED_EVENTS.has(eventName)) {
        context.res = {
          status: 400,
          headers: jsonHeaders,
          body: { ok: false, error: "Evento no reconocido" },
        };
        return;
      }

      let counters;
      if (cfg) {
        counters = await incrementAzureCounter(cfg, eventName);
      } else {
        memoryCounters[eventName] = (memoryCounters[eventName] || 0) + 1;
        counters = sanitizeCounters(memoryCounters);
      }

      context.res = {
        status: 200,
        headers: jsonHeaders,
        body: {
          ok: true,
          storage: cfg ? "azure-table-storage" : "memory-fallback",
          counters,
        },
      };
      return;
    }

    context.res = { status: 405, headers: jsonHeaders, body: { ok: false } };
  } catch (err) {
    context.log.error("Impact API error:", err.message);
    context.res = {
      status: 200,
      headers: jsonHeaders,
      body: {
        ok: true,
        storage: "degraded",
        counters: sanitizeCounters(memoryCounters),
      },
    };
  }
};
