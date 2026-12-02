/**
 * Almacenamiento local privado en el navegador (localStorage).
 * Sin datos personales, sin cuentas, con exportación/importación segura.
 */

const STORAGE_KEY = "piensacuentos_magicsteam_v1";

const DEFAULT_STATE = {
  level: 1, // 1 = Explorador, 2 = Detective, 3 = Creador
  fontMode: "imprenta", // "imprenta" | "mayusculas" | "escolar"
  speed: "normal", // "paso" | "lento" | "normal" | "rapido"
  lastRegularSpeed: "normal", // "lento" | "normal" | "rapido" (velocidad previa al modo Paso a paso)
  easyRead: false, // Modo Lectura Fácil / Calma
  soundCaptions: false, // Subtítulos visuales de efectos sonoros y música
  soundEnabled: true,
  tutorialSeen: false,
  qrBaseUrl: "https://piensacuentos.magicsteam.org/",
  completed: {}, // { "tres-cerditos:1:1": true }
  savedScripts: {}, // { "tres-cerditos:escena-1:3": { ... } }
};

function readRaw() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      completed: { ...(parsed.completed || {}) },
      savedScripts: { ...(parsed.savedScripts || {}) },
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function writeRaw(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Modo incógnito sin cuota: continúa sin romper la experiencia
  }
}

export const store = {
  getState() {
    return readRaw();
  },

  update(partial) {
    const current = readRaw();
    const next = { ...current, ...partial };
    writeRaw(next);
    return next;
  },

  markCompleted(storyId, sceneId, level) {
    const current = readRaw();
    current.completed[`${storyId}:${sceneId}:${level}`] = true;
    writeRaw(current);
    return current;
  },

  isCompleted(storyId, sceneId, level) {
    const current = readRaw();
    return Boolean(current.completed[`${storyId}:${sceneId}:${level}`]);
  },

  countCompleted(storyId, level) {
    const current = readRaw();
    const prefix = `${storyId}:`;
    const suffix = `:${level}`;
    return Object.keys(current.completed).filter(
      (k) => k.startsWith(prefix) && k.endsWith(suffix) && current.completed[k]
    ).length;
  },

  saveSceneScripts(storyId, sceneId, level, scripts) {
    const current = readRaw();
    current.savedScripts[`${storyId}:${sceneId}:${level}`] = scripts;
    writeRaw(current);
  },

  loadSceneScripts(storyId, sceneId, level) {
    const current = readRaw();
    return current.savedScripts[`${storyId}:${sceneId}:${level}`] || null;
  },

  clearSceneScripts(storyId, sceneId, level) {
    const current = readRaw();
    delete current.savedScripts[`${storyId}:${sceneId}:${level}`];
    writeRaw(current);
  },

  exportCreationPayload(storyId, sceneId, level, scripts) {
    return JSON.stringify(
      {
        app: "Piensacuentos-MagicSTEAM",
        version: 1,
        storyId,
        sceneId,
        level,
        exportedAt: new Date().toISOString(),
        scripts,
      },
      null,
      2
    );
  },

  parseImportedCreation(text) {
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(
        "El archivo elegido no parece ser una creación de Piensacuentos. Prueba con un archivo .json guardado desde esta aplicación."
      );
    }
    if (
      !parsed ||
      parsed.app !== "Piensacuentos-MagicSTEAM" ||
      typeof parsed.scripts !== "object" ||
      parsed.scripts === null
    ) {
      throw new Error(
        "Este archivo no tiene el formato de una escena de Piensacuentos. Asegúrate de cargar un archivo exportado desde aquí."
      );
    }
    return parsed;
  },
};
