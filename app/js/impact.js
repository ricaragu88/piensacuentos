/**
 * Cliente ligero de métricas agregadas 100 % anónimas (Microsoft Azure Functions + Table Storage).
 * - Cero cookies, cero identificadores de usuario, cero datos personales de menores.
 * - Solo opera en despliegues web (se desactiva silenciosamente en modo local 127.0.0.1).
 */

const sessionSent = new Set();

function isLocalRuntime() {
  if (typeof window === "undefined") return true;
  const host = window.location.hostname;
  return host === "127.0.0.1" || host === "localhost" || window.location.protocol === "file:";
}

export function trackImpactEvent(eventName, { oncePerSession = false } = {}) {
  if (isLocalRuntime()) return;
  if (oncePerSession) {
    if (sessionSent.has(eventName)) return;
    sessionSent.add(eventName);
  }
  try {
    fetch("/api/impact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event: eventName }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Nunca interrumpir la experiencia infantil
  }
}

export async function fetchImpactSummary() {
  if (isLocalRuntime()) return null;
  try {
    const resp = await fetch("/api/impact", {
      method: "GET",
      headers: { Accept: "application/json" },
    });
    if (!resp.ok) return null;
    const data = await resp.json();
    return data?.ok ? data : null;
  } catch {
    return null;
  }
}
