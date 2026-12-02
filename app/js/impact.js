/**
 * Cliente ligero de métricas agregadas 100 % anónimas (Microsoft Azure Functions + Table Storage).
 * - Cero cookies, cero identificadores de usuario, cero datos personales de menores.
 * - Solo opera en despliegues web (se desactiva silenciosamente en modo local 127.0.0.1).
 */

const sessionSent = new Set();
const pendingWrites = new Set();

function isLocalRuntime() {
  if (typeof window === "undefined") return true;
  const host = window.location.hostname;
  return host === "127.0.0.1" || host === "localhost" || window.location.protocol === "file:";
}

export function trackImpactEvent(eventName, { oncePerSession = false } = {}) {
  if (isLocalRuntime() || !eventName) return Promise.resolve(false);
  if (oncePerSession) {
    if (sessionSent.has(eventName)) return Promise.resolve(false);
    sessionSent.add(eventName);
  }
  try {
    const req = fetch("/api/impact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: eventName }),
      keepalive: true,
    })
      .then((resp) => {
        if (!resp.ok && oncePerSession) sessionSent.delete(eventName);
        return resp.ok;
      })
      .catch(() => {
        if (oncePerSession) sessionSent.delete(eventName);
        return false;
      })
      .finally(() => {
        pendingWrites.delete(req);
      });
    pendingWrites.add(req);
    return req;
  } catch {
    if (oncePerSession) sessionSent.delete(eventName);
    return Promise.resolve(false);
  }
}

export async function fetchImpactSummary() {
  if (isLocalRuntime()) return null;
  try {
    if (pendingWrites.size > 0) {
      await Promise.race([
        Promise.allSettled(Array.from(pendingWrites)),
        new Promise((resolve) => window.setTimeout(resolve, 1500)),
      ]);
    }
    const resp = await fetch("/api/impact", {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    return data?.ok ? data : null;
  } catch {
    return null;
  }
}
