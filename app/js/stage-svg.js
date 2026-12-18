/**
 * Escenario SVG animado y generador de ilustraciones vectoriales para Piensacuentos.
 * Mismo motor visual para el juego interactivo y para la impresión nítida del libro en papel.
 */

import { tStage, tActorName, tStory, tOption } from "./i18n.js";

function escapeXml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapLines(text, maxChars = 26) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length <= maxChars) {
      line = (line + " " + w).trim();
    } else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 4);
}

/** Convierte coordenadas estilo Scratch (x: -240..240, y: -150..150) a SVG (640x400) */
export function scratchToStage(x = 0, y = 0) {
  const sx = 320 + Number(x) * 1.12;
  const sy = 258 - Number(y) * 0.72;
  return {
    sx: Math.max(66, Math.min(574, sx)),
    sy: Math.max(120, Math.min(345, sy)),
  };
}

function renderSkyAndSun(variant = "sunny") {
  const skyTop =
    variant === "marte" ? "#991B1B" :
    variant === "camino" ? "#9CD8E8" :
    variant === "noche" ? "#3B4A78" : "#9EE0F7";
  const skyBot =
    variant === "marte" ? "#FB923C" :
    variant === "camino" ? "#D5F0DF" :
    variant === "noche" ? "#6C7AA8" : "#DFF5FF";
  return `
    <defs>
      <linearGradient id="skyGrad-${variant}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${skyTop}"/>
        <stop offset="100%" stop-color="${skyBot}"/>
      </linearGradient>
      <linearGradient id="waterGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38BDF8"/>
        <stop offset="100%" stop-color="#0EA5E9"/>
      </linearGradient>
      <linearGradient id="jellyGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F472B6"/>
        <stop offset="100%" stop-color="#EC4899"/>
      </linearGradient>
    </defs>
    <rect width="640" height="400" fill="url(#skyGrad-${variant})"/>
    ${
      variant === "marte"
        ? `<!-- Planeta Marte con platillo volante -->
           <circle cx="520" cy="70" r="26" fill="#FDE047" opacity="0.85"/>
           <circle cx="145" cy="48" r="3" fill="#FFF"/><circle cx="290" cy="36" r="2.5" fill="#FFF"/>
           <circle cx="410" cy="52" r="3" fill="#FFF"/><circle cx="585" cy="38" r="2.5" fill="#FFF"/>
           <g transform="translate(320,86)">
             <ellipse cx="0" cy="-8" rx="22" ry="13" fill="#BAE6FD" stroke="#0369A1" stroke-width="2.5"/>
             <ellipse cx="0" cy="3" rx="44" ry="12" fill="#94A3B8" stroke="#334155" stroke-width="2.5"/>
             <circle cx="-22" cy="4" r="3.5" fill="#FACC15"/><circle cx="0" cy="6" r="3.5" fill="#4ADE80"/><circle cx="22" cy="4" r="3.5" fill="#FB7185"/>
           </g>`
        : `<!-- Nubes suaves -->
           <g fill="#FFFFFF" opacity="0.88">
             <g transform="translate(115,52)">
               <ellipse cx="0" cy="10" rx="28" ry="13"/>
               <ellipse cx="-16" cy="12" rx="18" ry="11"/>
               <ellipse cx="18" cy="12" rx="18" ry="10"/>
             </g>
             <g transform="translate(468,62) scale(0.92)">
               <ellipse cx="0" cy="10" rx="30" ry="13"/>
               <ellipse cx="-18" cy="13" rx="18" ry="11"/>
               <ellipse cx="19" cy="12" rx="18" ry="10"/>
             </g>
           </g>`
    }
    ${
      variant === "marte"
        ? ""
        : variant === "noche"
          ? `<circle cx="82" cy="64" r="24" fill="#FEF3C7"/><circle cx="92" cy="58" r="21" fill="#3B4A78"/>`
          : `<g transform="translate(80,62)">
              <g stroke="#FBBF24" stroke-width="4" stroke-linecap="round">
                <line x1="0" y1="-34" x2="0" y2="-43"/><line x1="0" y1="34" x2="0" y2="43"/>
                <line x1="-34" y1="0" x2="-43" y2="0"/><line x1="34" y1="0" x2="43" y2="0"/>
                <line x1="-24" y1="-24" x2="-31" y2="-31"/><line x1="24" y1="-24" x2="31" y2="-31"/>
                <line x1="-24" y1="24" x2="-31" y2="31"/><line x1="24" y1="24" x2="31" y2="31"/>
              </g>
              <circle r="24" fill="#FDE047" stroke="#F59E0B" stroke-width="2.5"/>
              <circle cx="-8" cy="-4" r="2.6" fill="#78350F"/>
              <circle cx="8" cy="-4" r="2.6" fill="#78350F"/>
              <path d="M -8 5 Q 0 13 8 5" fill="none" stroke="#78350F" stroke-width="2.5" stroke-linecap="round"/>
            </g>`
    }
  `;
}

function renderTree(x, y, scale = 1) {
  return `
    <g transform="translate(${x},${y}) scale(${scale})">
      <rect x="-11" y="18" width="22" height="58" rx="6" fill="#8B5A2B" stroke="#5C3A1B" stroke-width="2.5"/>
      <circle cx="0" cy="-4" r="34" fill="#3B8C4F" stroke="#266335" stroke-width="2.5"/>
      <circle cx="-24" cy="10" r="24" fill="#49A15C" stroke="#266335" stroke-width="2.5"/>
      <circle cx="24" cy="10" r="24" fill="#49A15C" stroke="#266335" stroke-width="2.5"/>
      <circle cx="0" cy="6" r="28" fill="#52B066"/>
    </g>
  `;
}

function renderFlower(x, y, color = "#FB7185", scale = 1) {
  return `
    <g transform="translate(${x},${y}) scale(${scale})">
      <path d="M0 0 L0 16" stroke="#2E7D32" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="0" cy="-6" r="4.5" fill="${color}"/>
      <circle cx="6" cy="0" r="4.5" fill="${color}"/>
      <circle cx="0" cy="6" r="4.5" fill="${color}"/>
      <circle cx="-6" cy="0" r="4.5" fill="${color}"/>
      <circle cx="0" cy="0" r="3.6" fill="#FDE047"/>
    </g>
  `;
}

function renderStrawHouse(x, y, progress = 3, doorState = "abierta", scale = 1) {
  if (progress <= 0) {
    return `
      <g transform="translate(${x},${y}) scale(${scale})">
        <rect x="-56" y="42" width="44" height="24" rx="4" fill="#FACC15" stroke="#B45309" stroke-width="2.5"/>
        <line x1="-42" y1="42" x2="-42" y2="66" stroke="#B45309" stroke-width="2"/>
        <line x1="-26" y1="42" x2="-26" y2="66" stroke="#B45309" stroke-width="2"/>
        <rect x="8" y="46" width="42" height="22" rx="4" fill="#FDE047" stroke="#B45309" stroke-width="2.5"/>
      </g>
    `;
  }
  return `
    <g transform="translate(${x},${y}) scale(${scale})">
      <!-- Paredes de paja -->
      <rect x="-56" y="-8" width="112" height="76" rx="5" fill="#FDE047" stroke="#A16207" stroke-width="3"/>
      <g stroke="#CA8A04" stroke-width="2" opacity="0.6">
        <line x1="-42" y1="-6" x2="-42" y2="66"/><line x1="-28" y1="-6" x2="-28" y2="66"/>
        <line x1="28" y1="-6" x2="28" y2="66"/><line x1="42" y1="-6" x2="42" y2="66"/>
      </g>
      ${
        progress >= 2
          ? `<!-- Tejado de paja -->
             <polygon points="-70,-4 0,-64 70,-4" fill="#FACC15" stroke="#A16207" stroke-width="3" stroke-linejoin="round"/>
             <path d="M -52,-18 L -38,-4 M -22,-42 L -12,-4 M 14,-44 L 22,-4 M 44,-22 L 54,-4" stroke="#B45309" stroke-width="2.2" opacity="0.65"/>`
          : ""
      }
      ${
        progress >= 3
          ? `<!-- Puerta -->
             ${
               doorState === "cerrada"
                 ? `<rect x="-20" y="16" width="40" height="52" rx="4" fill="#B45309" stroke="#78350F" stroke-width="3"/>
                    <circle cx="11" cy="44" r="3.5" fill="#FDE047"/>
                    <text x="0" y="8" text-anchor="middle" font-size="11" font-weight="700" fill="#78350F">${escapeXml(tStage("¡CLAC!"))}</text>`
                 : `<rect x="-20" y="16" width="40" height="52" rx="4" fill="#6B3E14" stroke="#78350F" stroke-width="3"/>`
             }`
          : ""
      }
    </g>
  `;
}

function renderWoodHouse(x, y, progress = 3, doorState = "abierta", scale = 1) {
  if (progress <= 0) {
    return `
      <g transform="translate(${x},${y}) scale(${scale})">
        <rect x="-58" y="48" width="116" height="16" rx="4" fill="#C27D38" stroke="#78350F" stroke-width="2.5"/>
        <ellipse cx="-44" cy="40" rx="16" ry="8" fill="#B46929" stroke="#78350F" stroke-width="2.5"/>
        <ellipse cx="38" cy="42" rx="16" ry="8" fill="#B46929" stroke="#78350F" stroke-width="2.5"/>
      </g>
    `;
  }
  return `
    <g transform="translate(${x},${y}) scale(${scale})">
      <rect x="-60" y="-10" width="120" height="78" rx="4" fill="#D98B3E" stroke="#78350F" stroke-width="3"/>
      <g stroke="#92400E" stroke-width="2" opacity="0.55">
        <line x1="-58" y1="6" x2="58" y2="6"/><line x1="-58" y1="22" x2="58" y2="22"/>
        <line x1="-58" y1="38" x2="58" y2="38"/><line x1="-58" y1="54" x2="58" y2="54"/>
      </g>
      ${
        progress >= 2
          ? `<polygon points="-74,-8 0,-66 74,-8" fill="#B45309" stroke="#78350F" stroke-width="3" stroke-linejoin="round"/>
             <circle cx="0" cy="-28" r="10" fill="#FEF3C7" stroke="#78350F" stroke-width="2.5"/>`
          : ""
      }
      ${
        progress >= 3
          ? `${
              doorState === "cerrada"
                ? `<rect x="-21" y="16" width="42" height="52" rx="3" fill="#92400E" stroke="#5C2D0C" stroke-width="3"/>
                   <circle cx="12" cy="44" r="3.5" fill="#FDE047"/>`
                : `<rect x="-21" y="16" width="42" height="52" rx="3" fill="#5A2E0E" stroke="#5C2D0C" stroke-width="3"/>`
            }`
          : ""
      }
    </g>
  `;
}

function renderBrickHouse(x, y, progress = 4, doorState = "abierta", scale = 1) {
  if (progress <= 0) {
    return `
      <g transform="translate(${x},${y}) scale(${scale})">
        <rect x="-46" y="48" width="28" height="16" rx="2" fill="#D95D39" stroke="#7C2D12" stroke-width="2"/>
        <rect x="-14" y="48" width="28" height="16" rx="2" fill="#E06D44" stroke="#7C2D12" stroke-width="2"/>
        <rect x="-30" y="34" width="28" height="16" rx="2" fill="#C84B2A" stroke="#7C2D12" stroke-width="2"/>
      </g>
    `;
  }
  return `
    <g transform="translate(${x},${y}) scale(${scale})">
      <rect x="-62" y="-10" width="124" height="78" rx="4" fill="#DC683E" stroke="#7C2D12" stroke-width="3"/>
      <g stroke="#9A3412" stroke-width="1.8" opacity="0.65">
        <line x1="-60" y1="6" x2="60" y2="6"/><line x1="-60" y1="22" x2="60" y2="22"/>
        <line x1="-60" y1="38" x2="60" y2="38"/><line x1="-60" y1="54" x2="60" y2="54"/>
        <line x1="-30" y1="-10" x2="-30" y2="6"/><line x1="0" y1="-10" x2="0" y2="6"/><line x1="30" y1="-10" x2="30" y2="6"/>
        <line x1="-45" y1="6" x2="-45" y2="22"/><line x1="45" y1="6" x2="45" y2="22"/>
      </g>
      ${
        progress >= 2
          ? `${
              doorState === "cerrada"
                ? `<rect x="-22" y="16" width="44" height="52" rx="4" fill="#9A4E24" stroke="#5C2D0C" stroke-width="3"/>
                   <circle cx="13" cy="44" r="3.5" fill="#FDE047"/>`
                : `<rect x="-22" y="16" width="44" height="52" rx="4" fill="#5A2E0E" stroke="#5C2D0C" stroke-width="3"/>`
            }
            <rect x="28" y="16" width="24" height="24" rx="3" fill="#BAE6FD" stroke="#7C2D12" stroke-width="2.5"/>
            <line x1="40" y1="16" x2="40" y2="40" stroke="#7C2D12" stroke-width="2"/>
            <line x1="28" y1="28" x2="52" y2="28" stroke="#7C2D12" stroke-width="2"/>`
          : ""
      }
      ${
        progress >= 3
          ? `<polygon points="-76,-6 0,-64 76,-6" fill="#4CAF50" stroke="#1B5E20" stroke-width="3" stroke-linejoin="round"/>
             <path d="M -54,-12 Q -38,-24 -22,-12 Q 0,-26 22,-12 Q 42,-24 58,-12" fill="none" stroke="#2E7D32" stroke-width="3"/>`
          : ""
      }
      ${
        progress >= 4
          ? `${renderFlower(-32, -24, "#FB7185", 0.72)}
             ${renderFlower(0, -40, "#FACC15", 0.8)}
             ${renderFlower(30, -24, "#F97316", 0.72)}
             ${renderFlower(-14, -18, "#60A5FA", 0.65)}
             ${renderFlower(16, -18, "#A78BFA", 0.65)}`
          : ""
      }
    </g>
  `;
}

function renderJellyHouse(x, y, scale = 1) {
  return `
    <g transform="translate(${x},${y}) scale(${scale})">
      <path d="M -60 66 Q -66 10 -44 -26 Q 0 -58 44 -26 Q 66 10 60 66 Z" fill="url(#jellyGrad)" stroke="#BE185D" stroke-width="3"/>
      <ellipse cx="-20" cy="-16" rx="14" ry="7" transform="rotate(-20 -20 -16)" fill="#FBCFE8" opacity="0.75"/>
      <rect x="-18" y="20" width="36" height="46" rx="18" fill="#831843" stroke="#F472B6" stroke-width="2.5"/>
      <text x="0" y="-44" text-anchor="middle" font-size="13" font-weight="800" fill="#BE185D">${escapeXml(tStage("¡BOING!"))}</text>
    </g>
  `;
}

function renderPizzaSlice(x, y, rot = 0) {
  return `
    <g transform="translate(${x},${y}) rotate(${rot})">
      <polygon points="0,-13 12,11 -12,11" fill="#FDE047" stroke="#CA8A04" stroke-width="1.8"/>
      <rect x="-12" y="8" width="24" height="4.5" rx="2" fill="#D97706"/>
      <circle cx="-2" cy="1" r="2.3" fill="#DC2626"/>
      <circle cx="4" cy="4" r="2.2" fill="#DC2626"/>
      <circle cx="0" cy="-5" r="2" fill="#DC2626"/>
    </g>
  `;
}

function renderLupoHouse(x, y, parts = {}) {
  const { estructura = false, arte = false, jardin = false, lunares = false } = parts;
  if (!estructura && !arte && !jardin && !lunares) {
    return `
      <g transform="translate(${x},${y})">
        <rect x="-78" y="42" width="156" height="24" rx="8" fill="#E7D3B0" stroke="#A16207" stroke-width="2" stroke-dasharray="6 4"/>
        <text x="0" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#78350F">${escapeXml(tStage("Parcela de Lupo"))}</text>
      </g>
    `;
  }
  return `
    <g transform="translate(${x},${y})">
      <!-- Estructura de Sam -->
      <rect x="-72" y="-16" width="144" height="84" rx="6" fill="${lunares ? "#F472B6" : arte ? "#E06D3B" : "#C9894B"}" stroke="#7C2D12" stroke-width="3"/>
      <polygon points="-86,-12 0,-70 86,-12" fill="${lunares ? "#A855F7" : jardin ? "#4CAF50" : "#B45309"}" stroke="${jardin ? "#1B5E20" : "#78350F"}" stroke-width="3" stroke-linejoin="round"/>
      ${
        lunares
          ? `<circle cx="-46" cy="12" r="11" fill="#FDE047"/><circle cx="44" cy="48" r="10" fill="#38BDF8"/>
             <circle cx="-44" cy="48" r="9" fill="#4ADE80"/><circle cx="0" cy="-36" r="10" fill="#FACC15"/>
             <circle cx="-30" cy="-22" r="8" fill="#FB7185"/><circle cx="32" cy="-22" r="8" fill="#38BDF8"/>`
          : ""
      }
      <!-- Puerta decorada por Leo -->
      <rect x="-24" y="14" width="48" height="54" rx="5" fill="${arte ? "#0EA5E9" : "#92400E"}" stroke="#1E3A5F" stroke-width="3"/>
      ${
        arte
          ? `<circle cx="0" cy="34" r="9" fill="#FDE047"/>
             <path d="M -12 52 Q 0 44 12 52" fill="#E0F2FE"/>
             <circle cx="15" cy="43" r="3.5" fill="#F97316"/>`
          : `<circle cx="15" cy="43" r="3.5" fill="#FDE047"/>`
      }
      <!-- Ventana -->
      <rect x="32" y="14" width="28" height="26" rx="3" fill="#BAE6FD" stroke="#7C2D12" stroke-width="2.5"/>
      <line x1="46" y1="14" x2="46" y2="40" stroke="#7C2D12" stroke-width="2"/>
      <line x1="32" y1="27" x2="60" y2="27" stroke="#7C2D12" stroke-width="2"/>
      <!-- Jardín de Nía -->
      ${
        jardin
          ? `${renderFlower(-48, 56, "#FB7185", 0.85)}
             ${renderFlower(54, 56, "#FACC15", 0.85)}
             ${renderFlower(-16, -34, "#FDE047", 0.72)}
             ${renderFlower(18, -32, "#FB7185", 0.72)}`
          : ""
      }
    </g>
  `;
}

function renderPool(x, y, progress = 0, isJelly = false) {
  if (isJelly) {
    return `
      <g transform="translate(${x},${y})">
        <ellipse cx="0" cy="18" rx="102" ry="36" fill="#E2E8F0" stroke="#64748B" stroke-width="3"/>
        <ellipse cx="0" cy="18" rx="90" ry="27" fill="url(#jellyGrad)" stroke="#BE185D" stroke-width="2.5"/>
        <path d="M -52 14 Q -32 4 -12 14 T 28 14 T 62 14" fill="none" stroke="#FCE7F3" stroke-width="3.5" stroke-linecap="round"/>
        <text x="0" y="23" text-anchor="middle" font-size="13" font-weight="800" fill="#FFFFFF">${escapeXml(tStage("¡GELATINA BOING!"))}</text>
      </g>
    `;
  }
  if (progress <= 0) {
    return `
      <g transform="translate(${x},${y})">
        <ellipse cx="0" cy="18" rx="92" ry="30" fill="#E6D5B8" stroke="#A16207" stroke-width="2.5" stroke-dasharray="7 5"/>
        <text x="0" y="23" text-anchor="middle" font-size="13" font-weight="700" fill="#78350F">${escapeXml(tStage("Zona de la piscina"))}</text>
      </g>
    `;
  }
  return `
    <g transform="translate(${x},${y})">
      <ellipse cx="0" cy="18" rx="102" ry="36" fill="#E2E8F0" stroke="#64748B" stroke-width="3"/>
      <ellipse cx="0" cy="18" rx="90" ry="27" fill="${progress >= 2 ? "url(#waterGrad)" : "#CBD5E1"}" stroke="#0284C7" stroke-width="2.5"/>
      ${
        progress >= 2
          ? `<path d="M -52 14 Q -32 6 -12 14 T 28 14 T 62 14" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round" opacity="0.85"/>`
          : ""
      }
      ${
        progress >= 3
          ? `<path d="M -38 25 Q -18 18 2 25 T 44 25" fill="none" stroke="#BAE6FD" stroke-width="2.5" stroke-linecap="round"/>
             <!-- Flotador alegre -->
             <g transform="translate(32,12)">
               <ellipse cx="0" cy="4" rx="16" ry="9" fill="#FB7185" stroke="#BE123C" stroke-width="2"/>
               <ellipse cx="0" cy="4" rx="7" ry="4" fill="#0EA5E9"/>
             </g>
             <!-- Escalera -->
             <path d="M -78 4 L -78 -14 Q -78 -22 -70 -22 L -66 -22" fill="none" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>
             <path d="M -64 8 L -64 -10 Q -64 -18 -56 -18 L -52 -18" fill="none" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/>`
          : ""
      }
    </g>
  `;
}

function renderBasket(x, y, full = true, rocket = false) {
  return `
    <g transform="translate(${x},${y})">
      ${
        rocket
          ? `<!-- Cohetes disparatados pegados a la cesta -->
             <g transform="translate(-24,2)">
               <rect x="-5" y="-12" width="10" height="22" rx="4" fill="#EF4444" stroke="#991B1B" stroke-width="1.8"/>
               <polygon points="-5,10 5,10 0,24" fill="#FACC15"/>
             </g>
             <g transform="translate(24,2)">
               <rect x="-5" y="-12" width="10" height="22" rx="4" fill="#EF4444" stroke="#991B1B" stroke-width="1.8"/>
               <polygon points="-5,10 5,10 0,24" fill="#FACC15"/>
             </g>
             <text x="0" y="-32" text-anchor="middle" font-size="11.5" font-weight="800" fill="#DC2626">${escapeXml(tStage("🚀 ¡FIIUUU!"))}</text>`
          : ""
      }
      <path d="M -16 -2 Q 0 -24 16 -2" fill="none" stroke="#92400E" stroke-width="3.2" stroke-linecap="round"/>
      ${
        full
          ? `<circle cx="-7" cy="-4" r="6" fill="#EF4444" stroke="#991B1B" stroke-width="1.6"/>
             <ellipse cx="6" cy="-5" rx="8" ry="5" fill="#F59E0B" stroke="#92400E" stroke-width="1.6"/>
             <path d="M -17 0 Q 0 6 17 0 L 14 -6 Q 0 -1 -14 -6 Z" fill="#FECACA" stroke="#DC2626" stroke-width="1.4"/>`
          : ""
      }
      <path d="M -19 -2 L 19 -2 L 14 14 Q 0 18 -14 14 Z" fill="#D97706" stroke="#78350F" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="-14" y1="5" x2="14" y2="5" stroke="#92400E" stroke-width="1.6"/>
      <line x1="-6" y1="-2" x2="-5" y2="14" stroke="#92400E" stroke-width="1.5"/>
      <line x1="6" y1="-2" x2="5" y2="14" stroke="#92400E" stroke-width="1.5"/>
    </g>
  `;
}

function renderGear(cx, cy, r = 12, fill = "#F59E0B", stroke = "#92400E") {
  const teeth = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const tx = cx + Math.cos(a) * (r + 3);
    const ty = cy + Math.sin(a) * (r + 3);
    teeth.push(`<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="3.2" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`);
  }
  return `
    <g>
      ${teeth.join("")}
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="${(r * 0.38).toFixed(1)}" fill="#FEF3C7" stroke="${stroke}" stroke-width="1.6"/>
    </g>
  `;
}

function renderAbuelaCottage(x, y, scale = 1) {
  return `
    <g transform="translate(${x},${y}) scale(${scale})">
      <!-- Engranajes y molinete de inventora en el tejado -->
      ${renderGear(-54, -46, 11, "#FBBF24", "#92400E")}
      ${renderGear(-34, -56, 8, "#38BDF8", "#0369A1")}
      <line x1="42" y1="-58" x2="42" y2="-28" stroke="#64748B" stroke-width="3"/>
      <circle cx="42" cy="-60" r="7" fill="#FDE047" stroke="#B45309" stroke-width="2"/>
      <line x1="28" y1="-60" x2="56" y2="-60" stroke="#0EA5E9" stroke-width="3" stroke-linecap="round"/>
      <!-- Paredes cálidas de la casa-taller -->
      <rect x="-70" y="-14" width="140" height="84" rx="8" fill="#FDE68A" stroke="#92400E" stroke-width="3"/>
      <!-- Tejado morado-cálido -->
      <polygon points="-84,-10 0,-72 84,-10" fill="#7C3AED" stroke="#4C1D95" stroke-width="3" stroke-linejoin="round"/>
      <!-- Ventana redonda de taller en el ático -->
      <circle cx="0" cy="-34" r="13" fill="#BAE6FD" stroke="#4C1D95" stroke-width="2.6"/>
      <line x1="0" y1="-47" x2="0" y2="-21" stroke="#4C1D95" stroke-width="2"/>
      <line x1="-13" y1="-34" x2="13" y2="-34" stroke="#4C1D95" stroke-width="2"/>
      <!-- Puerta acogedora -->
      <rect x="-22" y="16" width="44" height="54" rx="6" fill="#0F766E" stroke="#134E4A" stroke-width="3"/>
      <circle cx="13" cy="44" r="3.6" fill="#FDE047"/>
      <!-- Ventana taller con bombilla -->
      <rect x="30" y="14" width="28" height="26" rx="4" fill="#FEF08A" stroke="#92400E" stroke-width="2.4"/>
      <circle cx="44" cy="26" r="6" fill="#F59E0B" opacity="0.5"/>
      <!-- Flores del porche -->
      ${renderFlower(-52, 58, "#FB7185", 0.85)}
      ${renderFlower(54, 58, "#38BDF8", 0.85)}
    </g>
  `;
}

function renderMeriendaInvention(x, y, progress = 0, bubblesGag = false) {
  return `
    <g transform="translate(${x},${y})">
      <!-- Carcasa de la Merienda-Mática de la Abuela -->
      <rect x="-42" y="-18" width="84" height="62" rx="10" fill="#E0F2FE" stroke="#0369A1" stroke-width="2.8"/>
      <rect x="-34" y="-10" width="68" height="24" rx="5" fill="#0F172A"/>
      <text x="0" y="6" text-anchor="middle" font-size="9.5" font-weight="800" fill="${
        progress >= 3 ? "#4ADE80" : progress >= 1 ? "#FACC15" : "#94A3B8"
      }">${
        bubblesGag
          ? tStage("🫧 ¡POMPAS!")
          : progress >= 3
            ? tStage("✅ ¡LISTA!")
            : progress === 2
              ? "⚙️ 2 / 3"
              : progress === 1
                ? "⚙️ 1 / 3"
                : tStage("⚙️ INVENTO")
      }</text>
      <!-- Engranajes laterales -->
      ${renderGear(-44, 6, 10, progress >= 1 ? "#F59E0B" : "#CBD5E1", "#78350F")}
      ${renderGear(44, 14, 9, progress >= 2 ? "#22C55E" : "#CBD5E1", "#14532D")}
      <!-- Tubo superior con vapor y boquilla -->
      <path d="M -12 -18 L -12 -32 L 12 -32 L 12 -18" fill="none" stroke="#64748B" stroke-width="4"/>
      ${
        progress >= 2
          ? `<path d="M -6 -38 Q 0 -48 -4 -56 M 6 -38 Q 12 -48 8 -56" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>`
          : ""
      }
      <!-- Bandeja de salida -->
      <rect x="-32" y="44" width="64" height="8" rx="4" fill="#94A3B8" stroke="#334155" stroke-width="2"/>
      ${
        progress >= 3
          ? `<circle cx="-14" cy="36" r="7" fill="#FB7185" stroke="#9F1239" stroke-width="1.8"/>
             <rect x="-2" y="28" width="16" height="15" rx="3" fill="#FDE047" stroke="#A16207" stroke-width="1.8"/>
             <circle cx="20" cy="36" r="6" fill="#4ADE80" stroke="#15803D" stroke-width="1.8"/>`
          : ""
      }
      <text x="0" y="66" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0369A1">${escapeXml(tStage("Merienda-Mática"))}</text>
    </g>
  `;
}

function renderMeriendaTable(x, y, plates = 0, iceCreamTower = false) {
  return `
    <g transform="translate(${x},${y})">
      <rect x="-66" y="14" width="132" height="10" rx="4" fill="#B45309" stroke="#78350F" stroke-width="2.2"/>
      <rect x="-54" y="24" width="8" height="24" fill="#78350F"/>
      <rect x="46" y="24" width="8" height="24" fill="#78350F"/>
      <!-- Mantelito festivo -->
      <path d="M -62 14 L 62 14 L 58 24 L -58 24 Z" fill="#FECACA" stroke="#DC2626" stroke-width="1.5"/>
      ${
        iceCreamTower
          ? `<!-- Torre gigante disparatada de helado -->
             <polygon points="-14,12 14,12 0,-18" fill="#F59E0B" stroke="#92400E" stroke-width="2"/>
             <circle cx="0" cy="-22" r="14" fill="#F472B6" stroke="#BE185D" stroke-width="2"/>
             <circle cx="-4" cy="-40" r="13" fill="#FEF08A" stroke="#CA8A04" stroke-width="2"/>
             <circle cx="4" cy="-57" r="12" fill="#4ADE80" stroke="#15803D" stroke-width="2"/>
             <circle cx="0" cy="-72" r="10" fill="#38BDF8" stroke="#0369A1" stroke-width="2"/>
             <circle cx="0" cy="-84" r="4.5" fill="#DC2626"/>
             <text x="0" y="-94" text-anchor="middle" font-size="11.5" font-weight="800" fill="#BE185D">${escapeXml(tStage("🍦 ¡TORRE DE HELADO!"))}</text>`
          : `${
              plates >= 1
                ? `<g transform="translate(-40,8)"><ellipse cx="0" cy="4" rx="14" ry="5" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/><circle cx="-4" cy="0" r="5" fill="#F59E0B"/><circle cx="5" cy="0" r="4.5" fill="#EF4444"/></g>`
                : ""
            }
            ${
              plates >= 2
                ? `<g transform="translate(0,8)"><ellipse cx="0" cy="4" rx="14" ry="5" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/><circle cx="-4" cy="0" r="5" fill="#F59E0B"/><circle cx="5" cy="0" r="4.5" fill="#4ADE80"/></g>`
                : ""
            }
            ${
              plates >= 3
                ? `<g transform="translate(40,8)"><ellipse cx="0" cy="4" rx="14" ry="5" fill="#FFFFFF" stroke="#64748B" stroke-width="1.8"/><circle cx="-4" cy="0" r="5" fill="#F59E0B"/><circle cx="5" cy="0" r="4.5" fill="#38BDF8"/></g>`
                : ""
            }`
      }
    </g>
  `;
}

function renderBackdrop(backdrop, props = {}) {
  const isNight = backdrop === "Camino oscuro" || backdrop === "Atajo oscuro";
  const isMars = backdrop === "Planeta Marte";
  const baseSky = renderSkyAndSun(
    isMars
      ? "marte"
      : isNight
        ? "noche"
        : backdrop === "Camino del bosque" || backdrop === "Claro del encuentro"
          ? "camino"
          : "sunny"
  );
  const hillBack = isMars ? "#C2410C" : isNight ? "#355E4B" : "#7EC87A";
  const hillFront = isMars ? "#EA580C" : isNight ? "#2B4D3E" : "#97D86B";
  const pathFill = isMars ? "#FDBA74" : "#E7C58D";

  let extra = "";
  switch (backdrop) {
    case "Portada":
      extra = `
        ${renderStrawHouse(125, 195, 3, "abierta", 0.72)}
        ${renderWoodHouse(320, 185, 3, "abierta", 0.76)}
        ${renderBrickHouse(515, 195, 4, "abierta", 0.72)}
      `;
      break;
    case "Bosque":
      if (props.casitasPortada) {
        extra = `
          ${renderStrawHouse(125, 195, 3, "abierta", 0.72)}
          ${renderWoodHouse(320, 185, 3, "abierta", 0.76)}
          ${renderBrickHouse(515, 195, 4, "abierta", 0.72)}
        `;
      }
      break;
    case "Planeta Marte":
      extra = `
        <ellipse cx="170" cy="315" rx="34" ry="11" fill="#9A3412" opacity="0.5"/>
        <ellipse cx="470" cy="335" rx="44" ry="13" fill="#9A3412" opacity="0.5"/>
        <ellipse cx="320" cy="290" rx="22" ry="7" fill="#9A3412" opacity="0.45"/>
      `;
      break;
    case "Campo de paja":
      extra = `
        <path d="M 180 400 Q 320 300 500 400 Z" fill="${pathFill}" opacity="0.65"/>
        ${
          props.casaGelatina
            ? renderJellyHouse(455, 200, 0.96)
            : renderStrawHouse(455, 200, props.paja ?? 0, props.puerta ?? "abierta", 0.96)
        }
      `;
      break;
    case "Claro de madera":
      extra = `
        <path d="M 140 400 Q 330 295 520 400 Z" fill="${pathFill}" opacity="0.65"/>
        ${renderWoodHouse(455, 198, props.madera ?? 0, props.puerta ?? "abierta", 0.96)}
        ${
          props.patoGoma
            ? `<g transform="translate(275,305)">
                 <ellipse cx="0" cy="12" rx="18" ry="12" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
                 <circle cx="10" cy="-2" r="10" fill="#FACC15" stroke="#CA8A04" stroke-width="2"/>
                 <polygon points="18,-3 28,0 18,4" fill="#F97316"/>
                 <circle cx="13" cy="-4" r="2" fill="#1E293B"/>
                 <text x="4" y="-18" text-anchor="middle" font-size="12" font-weight="800" fill="#B45309">${escapeXml(tStage("¡CUAC!"))}</text>
               </g>`
            : ""
        }
      `;
      break;
    case "Huerto de Nía":
      extra = `
        <ellipse cx="185" cy="342" rx="95" ry="28" fill="#8B5A2B" opacity="0.85"/>
        ${renderFlower(128, 326, "#F97316", 0.95)}
        ${renderFlower(176, 336, "#FB7185", 0.95)}
        ${renderFlower(230, 326, "#FACC15", 0.95)}
        ${renderBrickHouse(455, 195, props.ladrillo ?? 0, props.puerta ?? "abierta", 0.96)}
        ${
          props.tejadoPizzas
            ? `${renderPizzaSlice(420, 168, -14)}${renderPizzaSlice(455, 148, 4)}${renderPizzaSlice(492, 168, 16)}${renderPizzaSlice(455, 174, -6)}`
            : ""
        }
      `;
      break;
    case "Camino del bosque":
    case "Camino oscuro":
      extra = `
        <path d="M 0 330 Q 210 275 340 315 T 640 300 L 640 365 Q 350 385 0 380 Z" fill="${pathFill}"/>
        <!-- Setas del camino -->
        <g transform="translate(115,325)">
          <rect x="-5" y="0" width="10" height="14" rx="3" fill="#FEF3C7"/>
          <path d="M -16 2 Q 0 -18 16 2 Z" fill="#EF4444" stroke="#991B1B" stroke-width="2"/>
          <circle cx="-5" cy="-4" r="2.2" fill="#FFF"/><circle cx="5" cy="-6" r="2.2" fill="#FFF"/>
        </g>
        ${renderFlower(520, 325, "#F97316", 0.95)}
      `;
      break;
    case "Casa de Leo":
      extra = `
        <path d="M 0 345 Q 250 310 640 340 L 640 400 L 0 400 Z" fill="${pathFill}" opacity="0.6"/>
        ${renderStrawHouse(455, 198, 3, props.puerta ?? "abierta", 1)}
      `;
      break;
    case "Casa de Sam":
      extra = `
        <path d="M 0 345 Q 250 310 640 340 L 640 400 L 0 400 Z" fill="${pathFill}" opacity="0.6"/>
        ${renderWoodHouse(455, 198, 3, props.puerta ?? "abierta", 1)}
      `;
      break;
    case "Casa de Nía":
      extra = `
        <ellipse cx="475" cy="350" rx="85" ry="22" fill="#8B5A2B" opacity="0.8"/>
        ${renderBrickHouse(455, 194, 4, props.puerta ?? "abierta", 1)}
        ${
          props.sopaCalcetines
            ? `<g transform="translate(310,305)">
                 <rect x="-24" y="14" width="48" height="8" rx="3" fill="#A16207"/>
                 <rect x="-18" y="22" width="6" height="22" fill="#78350F"/>
                 <rect x="12" y="22" width="6" height="22" fill="#78350F"/>
                 <path d="M -16 0 Q 0 18 16 0 Z" fill="#4ADE80" stroke="#15803D" stroke-width="2"/>
                 <path d="M 2 -14 L 8 -2 L 15 -2 L 15 4 L 2 4 Z" fill="#FB7185" stroke="#9F1239" stroke-width="1.5"/>
                 <text x="0" y="-18" text-anchor="middle" font-size="11" font-weight="800" fill="#15803D">${escapeXml(tStage("¡Sopa rara!"))}</text>
               </g>`
            : props.limonada
              ? `<g transform="translate(310,305)">
                   <rect x="-24" y="14" width="48" height="8" rx="3" fill="#A16207"/>
                   <rect x="-18" y="22" width="6" height="22" fill="#78350F"/>
                   <rect x="12" y="22" width="6" height="22" fill="#78350F"/>
                   <rect x="-11" y="-8" width="16" height="22" rx="4" fill="#FEF08A" stroke="#CA8A04" stroke-width="2"/>
                   <rect x="9" y="1" width="9" height="13" rx="2" fill="#FEF08A" stroke="#CA8A04" stroke-width="2"/>
                 </g>`
              : ""
        }
      `;
      break;
    case "Claro de Lupo":
      extra = `${renderLupoHouse(320, 192, props.casaLupo || {})}`;
      break;
    case "Piscina vecinal":
      extra = `
        <!-- Banderines festivos -->
        <path d="M 40 90 Q 320 128 600 90" fill="none" stroke="#64748B" stroke-width="2"/>
        <polygon points="110,98 124,116 138,101" fill="#FB7185"/>
        <polygon points="180,104 194,122 208,106" fill="#FACC15"/>
        <polygon points="260,109 274,126 288,109" fill="#38BDF8"/>
        <polygon points="350,109 364,126 378,108" fill="#4ADE80"/>
        <polygon points="430,104 444,122 458,103" fill="#A78BFA"/>
        <polygon points="505,98 519,116 533,96" fill="#FB923C"/>
        ${renderLupoHouse(490, 178, { estructura: true, arte: true, jardin: true })}
        ${renderPool(220, 290, props.piscina ?? 0, Boolean(props.piscinaGelatina))}
      `;
      break;
    case "Casa de Caperucita":
      extra = `
        <path d="M 140 400 Q 310 315 510 345 L 640 335 L 640 400 Z" fill="${pathFill}" opacity="0.85"/>
        <!-- Casita acogedora de Caperucita -->
        <g transform="translate(155,198) scale(0.9)">
          <rect x="-64" y="-12" width="128" height="80" rx="6" fill="#FEF3C7" stroke="#92400E" stroke-width="3"/>
          <polygon points="-78,-8 0,-68 78,-8" fill="#DC2626" stroke="#991B1B" stroke-width="3" stroke-linejoin="round"/>
          <rect x="26" y="-58" width="16" height="32" rx="3" fill="#B45309" stroke="#78350F" stroke-width="2.5"/>
          <rect x="-20" y="16" width="38" height="52" rx="5" fill="#B45309" stroke="#78350F" stroke-width="3"/>
          <circle cx="10" cy="43" r="3.2" fill="#FDE047"/>
          <rect x="26" y="14" width="24" height="24" rx="4" fill="#BAE6FD" stroke="#92400E" stroke-width="2.5"/>
          <line x1="38" y1="14" x2="38" y2="38" stroke="#92400E" stroke-width="2"/>
          <line x1="26" y1="26" x2="50" y2="26" stroke="#92400E" stroke-width="2"/>
        </g>
        <!-- Mesita del porche con la cesta -->
        <g transform="translate(320,312)">
          <rect x="-32" y="10" width="64" height="8" rx="3" fill="#A16207" stroke="#78350F" stroke-width="2"/>
          <rect x="-24" y="18" width="6" height="20" fill="#78350F"/>
          <rect x="18" y="18" width="6" height="20" fill="#78350F"/>
          ${
            props.coheteCesta
              ? `${renderBasket(0, -14, true, true)}`
              : props.cestaLista
                ? `${renderBasket(0, 2, true, false)}`
                : `${renderBasket(0, 2, false, false)}`
          }
        </g>
      `;
      break;
    case "Cruce del bosque":
      extra = `
        <!-- Bifurcación: camino luminoso de flores (arriba-derecha) y atajo oscuro (abajo-derecha) -->
        <path d="M 0 335 Q 160 322 255 316 Q 420 266 640 278 L 640 322 Q 425 316 260 342 L 0 375 Z" fill="${
          props.caminoElegido === "chocolate" ? "#7C2D12" : props.caminoElegido === "flores" ? "#FDE68A" : "#E7C58D"
        }"/>
        <path d="M 245 330 Q 410 342 640 368 L 640 398 Q 410 385 230 356 Z" fill="${
          props.caminoElegido === "oscuro" ? "#334155" : "#475569"
        }" opacity="0.82"/>
        <!-- Poste indicador -->
        <g transform="translate(310,248)">
          <rect x="-4" y="0" width="8" height="72" rx="3" fill="#78350F"/>
          <polygon points="-2,6 68,6 78,16 68,26 -2,26" fill="#FEF08A" stroke="#A16207" stroke-width="2.2"/>
          <text x="34" y="20" text-anchor="middle" font-size="10.5" font-weight="800" fill="#713F12">${escapeXml(tStage("🌸 Flores"))}</text>
          <polygon points="-2,32 62,32 72,42 62,52 -2,52" fill="#CBD5E1" stroke="#334155" stroke-width="2.2"/>
          <text x="31" y="46" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1E293B">${escapeXml(tStage("🌑 Oscuro"))}</text>
        </g>
        <!-- Flores en el sendero correcto -->
        ${renderFlower(415, 276, "#FB7185", 0.9)}
        ${renderFlower(478, 272, "#FACC15", 0.95)}
        ${renderFlower(545, 282, "#A78BFA", 0.9)}
        ${renderFlower(446, 304, "#F97316", 0.8)}
        <!-- Espinos/sombras en el atajo oscuro -->
        <g transform="translate(515,355)" opacity="0.72">
          <path d="M -26 14 Q -10 -14 6 14 Q 20 -10 34 14 Z" fill="#1E293B"/>
        </g>
        ${
          props.caminoElegido === "chocolate"
            ? `<g transform="translate(465,295)">
                 <circle cx="-35" cy="2" r="10" fill="#FBCFE8" stroke="#EC4899" stroke-width="2"/>
                 <circle cx="0" cy="-4" r="11" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/>
                 <circle cx="38" cy="4" r="10" fill="#FDE68A" stroke="#D97706" stroke-width="2"/>
                 <text x="0" y="-22" text-anchor="middle" font-size="13" font-weight="800" fill="#7C2D12">${escapeXml(tStage("🍫 ¡ATAJO DE CHOCOLATE!"))}</text>
               </g>`
            : ""
        }
      `;
      break;
    case "Atajo oscuro":
      extra = `
        <path d="M 0 330 Q 210 295 360 325 T 640 315 L 640 375 Q 350 385 0 380 Z" fill="#475569"/>
        <path d="M 150 310 Q 170 280 190 310 M 440 312 Q 465 278 490 312" fill="none" stroke="#1E293B" stroke-width="4"/>
      `;
      break;
    case "Sendero de flores": {
      const picked = Number(props.floresRecogidas || 0);
      extra = `
        <path d="M 0 332 Q 200 280 355 316 T 640 296 L 640 364 Q 350 386 0 380 Z" fill="${pathFill}"/>
        ${picked < 1 ? renderFlower(210, 326, "#FB7185", 1.05) : ""}
        ${picked < 2 ? renderFlower(310, 316, "#FACC15", 1.05) : ""}
        ${picked < 3 ? renderFlower(410, 324, "#A78BFA", 1.05) : ""}
        ${picked < 4 ? renderFlower(500, 312, "#F97316", 1.0) : ""}
        ${renderFlower(145, 355, "#38BDF8", 0.85)}
        ${renderFlower(555, 342, "#FB7185", 0.85)}
        <!-- Contador visual del ramo en la cesta -->
        <g transform="translate(525,74)">
          <rect x="-78" y="-22" width="156" height="44" rx="16" fill="rgba(255,255,255,0.92)" stroke="#F59E0B" stroke-width="2.4"/>
          <text x="0" y="-2" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400E">${escapeXml(tStage("🌸 Flores en la cesta"))}</text>
          <text x="0" y="15" text-anchor="middle" font-size="14" font-weight="800" fill="#DB2777">${"🌸".repeat(Math.min(4, picked)) || "0 / 3"} ${picked > 0 ? `(${picked})` : ""}</text>
        </g>
      `;
      break;
    }
    case "Claro del encuentro":
      extra = `
        <path d="M 0 340 Q 200 302 360 326 T 640 318 L 640 382 Q 350 392 0 384 Z" fill="${pathFill}" opacity="0.88"/>
        ${renderTree(135, 162, 0.72)}
        ${renderTree(515, 160, 0.75)}
        ${renderFlower(155, 348, "#FACC15", 0.82)}
        ${renderFlower(472, 346, "#FB7185", 0.82)}
      `;
      break;
    case "Sendero hacia la Abuela":
      extra = `
        <path d="M 0 342 Q 190 302 340 322 T 640 294 L 640 364 Q 345 385 0 382 Z" fill="${pathFill}"/>
        ${renderAbuelaCottage(515, 184, 0.74)}
        ${renderFlower(175, 344, "#FB7185", 0.88)}
        ${renderFlower(285, 350, "#FACC15", 0.88)}
        ${renderFlower(390, 338, "#A78BFA", 0.88)}
      `;
      break;
    case "Casa de la Abuela":
      extra = `
        <path d="M 0 346 Q 220 312 640 338 L 640 400 L 0 400 Z" fill="${pathFill}" opacity="0.65"/>
        ${renderAbuelaCottage(468, 186, 0.96)}
        ${
          props.mostrarInvento || (props.inventoProgreso ?? 0) > 0 || props.pompasGigantes
            ? renderMeriendaInvention(268, 224, props.inventoProgreso ?? 0, Boolean(props.pompasGigantes))
            : ""
        }
        ${
          props.mostrarMesa || (props.racionesRepartidas ?? 0) > 0 || props.torreHelado
            ? renderMeriendaTable(315, 306, props.racionesRepartidas ?? 0, Boolean(props.torreHelado))
            : ""
        }
      `;
      break;
    default:
      break;
  }

  return `
    ${baseSky}
    <!-- Colinas del bosque -->
    <path d="M -20 250 Q 150 185 330 235 T 660 225 L 660 400 L -20 400 Z" fill="${hillBack}"/>
    <path d="M -20 278 Q 220 245 430 272 T 660 264 L 660 400 L -20 400 Z" fill="${hillFront}"/>
    ${isMars ? "" : renderTree(46, 170, 0.92)}
    ${isMars ? "" : renderTree(594, 172, 0.95)}
    ${isMars ? "" : renderFlower(72, 344, "#FB7185", 0.85)}
    ${isMars ? "" : renderFlower(568, 352, "#60A5FA", 0.85)}
    ${isMars ? "" : renderFlower(280, 366, "#FFFFFF", 0.72)}
    ${extra}
  `;
}

function renderFaceExpression(costume, isWolf = false) {
  const eyeY = isWolf ? -18 : -16;
  const mouthY = isWolf ? -3 : 4;
  switch (costume) {
    case "fiesta":
      return `
        <!-- Gafas de estrella de fiesta -->
        <rect x="-20" y="${eyeY - 7}" width="16" height="12" rx="4" fill="#EC4899" stroke="#FDE047" stroke-width="2.2"/>
        <rect x="4" y="${eyeY - 7}" width="16" height="12" rx="4" fill="#38BDF8" stroke="#FDE047" stroke-width="2.2"/>
        <line x1="-4" y1="${eyeY - 1}" x2="4" y2="${eyeY - 1}" stroke="#FDE047" stroke-width="2.4"/>
        <path d="M -11 ${mouthY} Q 0 ${mouthY + 13} 11 ${mouthY}" fill="none" stroke="#7C2D12" stroke-width="2.8" stroke-linecap="round"/>
      `;
    case "alegre":
      return `
        <path d="M -14 ${eyeY} Q -10 ${eyeY - 6} -6 ${eyeY}" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M 6 ${eyeY} Q 10 ${eyeY - 6} 14 ${eyeY}" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M -10 ${mouthY} Q 0 ${mouthY + 12} 10 ${mouthY}" fill="none" stroke="#7C2D12" stroke-width="2.8" stroke-linecap="round"/>
      `;
    case "triste":
      return `
        <line x1="-16" y1="${eyeY - 7}" x2="-7" y2="${eyeY - 10}" stroke="#1E293B" stroke-width="2.3" stroke-linecap="round"/>
        <line x1="16" y1="${eyeY - 7}" x2="7" y2="${eyeY - 10}" stroke="#1E293B" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="-10" cy="${eyeY}" r="3.2" fill="#1E293B"/>
        <circle cx="10" cy="${eyeY}" r="3.2" fill="#1E293B"/>
        <ellipse cx="-14" cy="${eyeY + 7}" rx="2.3" ry="3.6" fill="#38BDF8"/>
        <path d="M -9 ${mouthY + 7} Q 0 ${mouthY - 2} 9 ${mouthY + 7}" fill="none" stroke="#7C2D12" stroke-width="2.6" stroke-linecap="round"/>
      `;
    case "asustado":
    case "asustada":
      return `
        <path d="M -16 ${eyeY - 9} Q -10 ${eyeY - 13} -5 ${eyeY - 8}" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 5 ${eyeY - 8} Q 10 ${eyeY - 13} 16 ${eyeY - 9}" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="-10" cy="${eyeY}" r="4.6" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>
        <circle cx="10" cy="${eyeY}" r="4.6" fill="#FFFFFF" stroke="#1E293B" stroke-width="2"/>
        <circle cx="-10" cy="${eyeY}" r="2.2" fill="#1E293B"/>
        <circle cx="10" cy="${eyeY}" r="2.2" fill="#1E293B"/>
        <ellipse cx="0" cy="${mouthY + 4}" rx="5" ry="6.5" fill="#7C2D12"/>
        <path d="M 22 ${eyeY - 10} Q 26 ${eyeY - 3} 22 ${eyeY + 1} Q 18 ${eyeY - 3} 22 ${eyeY - 10} Z" fill="#38BDF8"/>
      `;
    case "enfadado":
    case "enfadada":
      return `
        <line x1="-16" y1="${eyeY - 9}" x2="-5" y2="${eyeY - 4}" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
        <line x1="16" y1="${eyeY - 9}" x2="5" y2="${eyeY - 4}" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
        <circle cx="-10" cy="${eyeY}" r="3.4" fill="#1E293B"/>
        <circle cx="10" cy="${eyeY}" r="3.4" fill="#1E293B"/>
        <path d="M -9 ${mouthY + 6} Q 0 ${mouthY} 9 ${mouthY + 6}" fill="none" stroke="#7C2D12" stroke-width="3" stroke-linecap="round"/>
      `;
    case "curiosa":
    case "curioso":
      return `
        <path d="M -15 ${eyeY - 8} Q -10 ${eyeY - 12} -6 ${eyeY - 8}" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M 6 ${eyeY - 6} Q 10 ${eyeY - 10} 15 ${eyeY - 7}" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="-10" cy="${eyeY}" r="3.8" fill="#1E293B"/>
        <circle cx="10" cy="${eyeY}" r="3.8" fill="#1E293B"/>
        <circle cx="-9" cy="${eyeY - 1.5}" r="1.4" fill="#FFFFFF"/>
        <circle cx="11" cy="${eyeY - 1.5}" r="1.4" fill="#FFFFFF"/>
        <path d="M -7 ${mouthY + 1} Q 0 ${mouthY + 8} 8 ${mouthY + 1}" fill="none" stroke="#7C2D12" stroke-width="2.5" stroke-linecap="round"/>
      `;
    default:
      return `
        <circle cx="-10" cy="${eyeY}" r="3.5" fill="#1E293B"/>
        <circle cx="10" cy="${eyeY}" r="3.5" fill="#1E293B"/>
        <circle cx="-9" cy="${eyeY - 1.2}" r="1.2" fill="#FFFFFF"/>
        <circle cx="11" cy="${eyeY - 1.2}" r="1.2" fill="#FFFFFF"/>
        <path d="M -8 ${mouthY + 1} Q 0 ${mouthY + 8} 8 ${mouthY + 1}" fill="none" stroke="#7C2D12" stroke-width="2.5" stroke-linecap="round"/>
      `;
  }
}

function renderWheelchairSideWheel(cx, cy) {
  return `
    <g>
      <!-- Neumático exterior -->
      <ellipse cx="${cx}" cy="${cy}" rx="9.5" ry="20" fill="#F1F5F9" stroke="#1E293B" stroke-width="4.4"/>
      <!-- Aro metálico de impulso -->
      <ellipse cx="${cx}" cy="${cy}" rx="6.8" ry="15.2" fill="none" stroke="#94A3B8" stroke-width="1.8"/>
      <!-- Radios -->
      <g stroke="#64748B" stroke-width="1.4" stroke-linecap="round">
        <line x1="${cx}" y1="${cy - 17}" x2="${cx}" y2="${cy + 17}"/>
        <line x1="${cx - 7.5}" y1="${cy}" x2="${cx + 7.5}" y2="${cy}"/>
        <line x1="${cx - 5.8}" y1="${cy - 12}" x2="${cx + 5.8}" y2="${cy + 12}"/>
        <line x1="${cx + 5.8}" y1="${cy - 12}" x2="${cx - 5.8}" y2="${cy + 12}"/>
      </g>
      <!-- Eje deportivo azul -->
      <circle cx="${cx}" cy="${cy}" r="3.4" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.5"/>
    </g>
  `;
}

function renderPigCharacter(id, charState) {
  const palette = {
    leo: { skin: "#9C5B34", ear: "#7C4321", snout: "#B97349", shirt: "#FACC15", pants: "#78350F", hat: false, hair: false, wheelchair: false },
    sam: { skin: "#F8B4A0", ear: "#F29982", snout: "#F49784", shirt: "#22A6B3", pants: "#1D4ED8", hat: true, hair: false, wheelchair: true },
    nia: { skin: "#F9BCAA", ear: "#F29982", snout: "#F49784", shirt: "#FDE047", pants: "#2563EB", hat: false, hair: true, wheelchair: false },
  }[id];

  const costume = charState.costume || "normal";
  const droop = costume === "triste" ? 5 : 0;

  // Accesorios propios según personaje o estado
  let propSvg = "";
  if (id === "leo" && (costume === "musica" || costume === "alegre")) {
    propSvg = `
      <g transform="translate(28,16)">
        <ellipse cx="0" cy="-6" rx="13" ry="5" fill="#FEF3C7" stroke="#92400E" stroke-width="2"/>
        <rect x="-13" y="-6" width="26" height="16" fill="#EF4444" stroke="#991B1B" stroke-width="2"/>
        <ellipse cx="0" cy="10" rx="13" ry="5" fill="#DC2626" stroke="#991B1B" stroke-width="2"/>
      </g>
    `;
  } else if (id === "sam") {
    propSvg = `
      <g transform="translate(33,4) rotate(${costume === "construyendo" ? -32 : 8})">
        <rect x="-2" y="-12" width="5" height="26" rx="2" fill="#92400E"/>
        <rect x="-10" y="-18" width="20" height="9" rx="2" fill="#64748B" stroke="#334155" stroke-width="2"/>
      </g>
    `;
  } else if (id === "nia") {
    propSvg = `
      <g transform="translate(28,18)">
        <path d="M 0 12 L 0 -6" stroke="#15803D" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="-6" cy="-4" rx="7" ry="4" transform="rotate(-25 -6 -4)" fill="#22C55E"/>
        <ellipse cx="6" cy="-6" rx="7" ry="4" transform="rotate(25 6 -6)" fill="#4ADE80"/>
      </g>
    `;
  }

  // Capa trasera: silla de ruedas de Sam o melena larga de Nía
  const backLayer = palette.wheelchair
    ? `
      <!-- Sombra amplia para silla de ruedas -->
      <ellipse cx="0" cy="56" rx="38" ry="7.5" fill="rgba(15,23,42,0.18)"/>
      <!-- Empuñaduras traseras -->
      <path d="M -21 12 L -21 -2 Q -21 -8 -27 -8" fill="none" stroke="#64748B" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M 21 12 L 21 -2 Q 21 -8 27 -8" fill="none" stroke="#64748B" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="-25" y1="-8" x2="-30" y2="-8" stroke="#1E293B" stroke-width="4.4" stroke-linecap="round"/>
      <line x1="25" y1="-8" x2="30" y2="-8" stroke="#1E293B" stroke-width="4.4" stroke-linecap="round"/>
      <!-- Respaldo acolchado -->
      <rect x="-22" y="3" width="44" height="34" rx="8" fill="#1E293B" stroke="#0F172A" stroke-width="2.4"/>
      <!-- Chasis lateral azul -->
      <line x1="-22" y1="32" x2="-27" y2="34" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>
      <line x1="22" y1="32" x2="27" y2="34" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>
      <!-- Ruedas grandes con radios -->
      ${renderWheelchairSideWheel(-29, 34)}
      ${renderWheelchairSideWheel(29, 34)}
      <!-- Rueditas delanteras -->
      <line x1="-15" y1="44" x2="-15" y2="51" stroke="#64748B" stroke-width="2.5"/>
      <line x1="15" y1="44" x2="15" y2="51" stroke="#64748B" stroke-width="2.5"/>
      <circle cx="-15" cy="52" r="4" fill="#334155" stroke="#0F172A" stroke-width="1.6"/>
      <circle cx="15" cy="52" r="4" fill="#334155" stroke="#0F172A" stroke-width="1.6"/>
    `
    : `
      <!-- Sombra -->
      <ellipse cx="0" cy="54" rx="26" ry="7" fill="rgba(15,23,42,0.16)"/>
      ${
        palette.hair
          ? `<!-- Melena larga castaña de Nía (capa trasera) -->
             <path d="M -27 -16 Q -34 6 -28 28 Q -22 35 -14 27 L 14 27 Q 22 35 28 28 Q 34 6 27 -16 Q 24 -42 0 -43 Q -24 -42 -27 -16 Z" fill="#6D3F24" stroke="#3E2010" stroke-width="2.5" stroke-linejoin="round"/>`
          : ""
      }
    `;

  // Cuerpo, piernas y reposabrazos/reposapiés según lleve silla de ruedas o falda/pantalón
  const bodyLayer = palette.wheelchair
    ? `
      <!-- Asiento -->
      <rect x="-21" y="30" width="42" height="7" rx="3.5" fill="#0F172A"/>
      <!-- Camiseta y piernas sentadas -->
      <rect x="-17" y="10" width="34" height="23" rx="10" fill="${palette.shirt}" stroke="#472B1B" stroke-width="2.4"/>
      <rect x="-13" y="32" width="11" height="13" rx="4" fill="${palette.pants}" stroke="#472B1B" stroke-width="2"/>
      <rect x="2" y="32" width="11" height="13" rx="4" fill="${palette.pants}" stroke="#472B1B" stroke-width="2"/>
      <!-- Zapatillas sobre el reposapiés -->
      <ellipse cx="-7.5" cy="44" rx="6" ry="3.2" fill="#F8FAFC" stroke="#1E293B" stroke-width="1.6"/>
      <ellipse cx="7.5" cy="44" rx="6" ry="3.2" fill="#F8FAFC" stroke="#1E293B" stroke-width="1.6"/>
      <rect x="-19" y="46" width="38" height="4.2" rx="2" fill="#475569" stroke="#1E293B" stroke-width="1.6"/>
      <!-- Reposabrazos deportivos azules -->
      <rect x="-25" y="22" width="8.5" height="4.8" rx="2.2" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.5"/>
      <rect x="16.5" y="22" width="8.5" height="4.8" rx="2.2" fill="#2563EB" stroke="#1E3A8A" stroke-width="1.5"/>
      <!-- Brazos -->
      <ellipse cx="-19" cy="19" rx="6.5" ry="10.5" transform="rotate(20 -19 19)" fill="${palette.skin}" stroke="#472B1B" stroke-width="2.2"/>
      <ellipse cx="20" cy="18" rx="6.5" ry="10.5" transform="rotate(-24 20 18)" fill="${palette.skin}" stroke="#472B1B" stroke-width="2.2"/>
    `
    : palette.hair
      ? `
        <!-- Vestido/peto alegre de Nía -->
        <rect x="-18" y="10" width="36" height="22" rx="10" fill="${palette.shirt}" stroke="#472B1B" stroke-width="2.5"/>
        <path d="M -18 28 L 18 28 L 23 44 Q 0 47 -23 44 Z" fill="${palette.pants}" stroke="#472B1B" stroke-width="2.3" stroke-linejoin="round"/>
        <rect x="-12" y="43" width="9" height="8" rx="3" fill="${palette.skin}" stroke="#472B1B" stroke-width="2"/>
        <rect x="3" y="43" width="9" height="8" rx="3" fill="${palette.skin}" stroke="#472B1B" stroke-width="2"/>
        <!-- Brazos -->
        <ellipse cx="-21" cy="21" rx="7" ry="12" transform="rotate(18 -21 21)" fill="${palette.skin}" stroke="#472B1B" stroke-width="2.2"/>
        <ellipse cx="21" cy="21" rx="7" ry="12" transform="rotate(-18 21 21)" fill="${palette.skin}" stroke="#472B1B" stroke-width="2.2"/>
      `
      : `
        <!-- Cuerpo y ropa -->
        <rect x="-18" y="10" width="36" height="27" rx="11" fill="${palette.shirt}" stroke="#472B1B" stroke-width="2.5"/>
        <rect x="-15" y="32" width="12" height="18" rx="4" fill="${palette.pants}" stroke="#472B1B" stroke-width="2.2"/>
        <rect x="3" y="32" width="12" height="18" rx="4" fill="${palette.pants}" stroke="#472B1B" stroke-width="2.2"/>
        <!-- Brazos -->
        <ellipse cx="-21" cy="21" rx="7" ry="12" transform="rotate(18 -21 21)" fill="${palette.skin}" stroke="#472B1B" stroke-width="2.2"/>
        <ellipse cx="21" cy="21" rx="7" ry="12" transform="rotate(-18 21 21)" fill="${palette.skin}" stroke="#472B1B" stroke-width="2.2"/>
      `;

  // Adorno superior de cabeza: gorra de Sam o flequillo + lazo de Nía
  const headTopLayer = palette.hat
    ? `<!-- Gorra azul de Sam -->
       <path d="M -22 -28 Q 0 -48 22 -28 Z" fill="#2563EB" stroke="#1E3A8A" stroke-width="2.4"/>
       <path d="M -22 -28 Q 4 -24 29 -29 Q 12 -34 -22 -28 Z" fill="#1D4ED8" stroke="#1E3A8A" stroke-width="2"/>`
    : palette.hair
      ? `<!-- Flequillo suave de Nía -->
         <path d="M -24 -22 Q -12 -43 0 -40 Q 12 -43 24 -22 Q 16 -30 4 -29 Q -6 -26 -15 -30 Q -21 -27 -24 -22 Z" fill="#6D3F24" stroke="#3E2010" stroke-width="2.2" stroke-linejoin="round"/>
         <!-- Lazo rosa-coral junto a la oreja -->
         <g transform="translate(17,-36) rotate(16)">
           <path d="M 0 0 C -10 -8 -13 6 0 2 Z" fill="#EC4899" stroke="#9D174D" stroke-width="1.8" stroke-linejoin="round"/>
           <path d="M 0 0 C 10 -8 13 6 0 2 Z" fill="#F472B6" stroke="#9D174D" stroke-width="1.8" stroke-linejoin="round"/>
           <circle cx="0" cy="1" r="3.4" fill="#FDE047" stroke="#9D174D" stroke-width="1.6"/>
         </g>`
      : "";

  return `
    ${backLayer}
    ${bodyLayer}
    <!-- Orejas -->
    <ellipse cx="-20" cy="${-32 + droop}" rx="9" ry="11" transform="rotate(-22 -20 ${-32 + droop})" fill="${palette.skin}" stroke="#472B1B" stroke-width="2.4"/>
    <ellipse cx="20" cy="${-32 + droop}" rx="9" ry="11" transform="rotate(22 20 ${-32 + droop})" fill="${palette.skin}" stroke="#472B1B" stroke-width="2.4"/>
    <!-- Cabeza -->
    <circle cx="0" cy="-14" r="26" fill="${palette.skin}" stroke="#472B1B" stroke-width="2.6"/>
    <!-- Mejillas -->
    <circle cx="-17" cy="-8" r="4" fill="#FB7185" opacity="0.45"/>
    <circle cx="17" cy="-8" r="4" fill="#FB7185" opacity="0.45"/>
    <!-- Hocico -->
    <ellipse cx="0" cy="-7" rx="10" ry="7" fill="${palette.snout}" stroke="#472B1B" stroke-width="2"/>
    <circle cx="-3.5" cy="-7" r="1.8" fill="#472B1B"/>
    <circle cx="3.5" cy="-7" r="1.8" fill="#472B1B"/>
    ${renderFaceExpression(costume, false)}
    ${headTopLayer}
    ${propSvg}
  `;
}

function renderWolfCharacter(charState) {
  const costume = charState.costume || "normal";
  const earOffset = costume === "triste" ? 6 : 0;
  return `
    <!-- Sombra -->
    <ellipse cx="0" cy="58" rx="30" ry="8" fill="rgba(15,23,42,0.18)"/>
    <!-- Cola esponjosa -->
    <path d="M -20 34 Q -46 20 -38 -2 Q -22 8 -14 26 Z" fill="#6B7280" stroke="#374151" stroke-width="2.5"/>
    <!-- Cuerpo -->
    <rect x="-20" y="6" width="40" height="34" rx="14" fill="#6B7280" stroke="#374151" stroke-width="2.6"/>
    <ellipse cx="0" cy="22" rx="12" ry="15" fill="#CBD5E1"/>
    <!-- Patas -->
    <rect x="-15" y="35" width="11" height="20" rx="4" fill="#6B7280" stroke="#374151" stroke-width="2.3"/>
    <rect x="4" y="35" width="11" height="20" rx="4" fill="#6B7280" stroke="#374151" stroke-width="2.3"/>
    <!-- Brazos -->
    <ellipse cx="-23" cy="20" rx="7" ry="13" transform="rotate(16 -23 20)" fill="#6B7280" stroke="#374151" stroke-width="2.3"/>
    <ellipse cx="23" cy="20" rx="7" ry="13" transform="rotate(-16 23 20)" fill="#6B7280" stroke="#374151" stroke-width="2.3"/>
    <!-- Orejas puntiagudas -->
    <polygon points="-24,${-26 + earOffset} -16,${-54 + earOffset} -4,${-34 + earOffset}" fill="#6B7280" stroke="#374151" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="24,${-26 + earOffset} 16,${-54 + earOffset} 4,${-34 + earOffset}" fill="#6B7280" stroke="#374151" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="-20,${-30 + earOffset} -15,${-45 + earOffset} -8,${-34 + earOffset}" fill="#D1D5DB"/>
    <polygon points="20,${-30 + earOffset} 15,${-45 + earOffset} 8,${-34 + earOffset}" fill="#D1D5DB"/>
    <!-- Cabeza -->
    <ellipse cx="0" cy="-16" rx="27" ry="24" fill="#6B7280" stroke="#374151" stroke-width="2.6"/>
    <ellipse cx="0" cy="-8" rx="16" ry="12" fill="#D1D5DB"/>
    <!-- Nariz -->
    <ellipse cx="0" cy="-11" rx="5.5" ry="4" fill="#1F2937"/>
    ${renderFaceExpression(costume, true)}
  `;
}

function renderHearingAid(side = -1) {
  const sx = side;
  return `
    <g transform="translate(${sx * 24}, -14)">
      <!-- Audífono retroauricular deportivo en azul brillante (visible y positivo) -->
      <path d="M ${sx * 1} -9 C ${sx * 9} -10 ${sx * 10} 5 ${sx * 2} 9 C ${sx * -2} 9 ${sx * -2} 3 ${sx * 1} -1 Z" fill="#0EA5E9" stroke="#0369A1" stroke-width="1.9"/>
      <path d="M ${sx * 2} -7 Q ${sx * -2} -11 ${sx * -4} -4" fill="none" stroke="#7DD3FC" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="${sx * -3}" cy="-2" r="2.7" fill="#38BDF8" stroke="#0369A1" stroke-width="1.2"/>
    </g>
  `;
}

function renderCaperucitaCharacter(charState) {
  const costume = charState.costume || "normal";
  const isSigning = costume === "signando";
  const hasBasket = Boolean(charState.hasBasket) || costume === "cesta" || costume === "flores";
  const hasFlowers = costume === "flores";
  const isFlamenco = costume === "flamenco";
  return `
    <!-- Sombra -->
    <ellipse cx="0" cy="54" rx="26" ry="7" fill="rgba(15,23,42,0.16)"/>
    <!-- Capa roja (capa trasera) -->
    <path d="M -25 -10 Q -36 22 -30 44 L 30 44 Q 36 22 25 -10 Q 22 -42 0 -44 Q -22 -42 -25 -10 Z" fill="#DC2626" stroke="#991B1B" stroke-width="2.6" stroke-linejoin="round"/>
    <!-- Cabello castaño oscuro (capa trasera corta para dejar visibles los audífonos) -->
    <path d="M -23 -16 Q -26 4 -18 14 L 18 14 Q 26 4 23 -16 Z" fill="#5C341E" stroke="#3B1F10" stroke-width="2"/>
    <!-- Vestido y botas -->
    <rect x="-15" y="10" width="30" height="19" rx="8" fill="#FEF3C7" stroke="#78350F" stroke-width="2.2"/>
    <path d="M -17 26 L 17 26 L 23 45 Q 0 48 -23 45 Z" fill="#B91C1C" stroke="#7F1D1D" stroke-width="2.3" stroke-linejoin="round"/>
    ${
      isFlamenco
        ? `<circle cx="-10" cy="36" r="3.2" fill="#FFFFFF"/><circle cx="0" cy="40" r="3.2" fill="#FFFFFF"/><circle cx="11" cy="35" r="3.2" fill="#FFFFFF"/>`
        : ""
    }
    <rect x="-11" y="44" width="8.5" height="9" rx="3" fill="#78350F" stroke="#451A03" stroke-width="1.8"/>
    <rect x="2.5" y="44" width="8.5" height="9" rx="3" fill="#78350F" stroke="#451A03" stroke-width="1.8"/>
    <!-- Lazo rojo de la capa en el cuello -->
    <path d="M 0 11 L -9 16 L -7 9 Z M 0 11 L 9 16 L 7 9 Z" fill="#EF4444" stroke="#991B1B" stroke-width="1.6"/>
    <circle cx="0" cy="11" r="3" fill="#FCA5A5" stroke="#991B1B" stroke-width="1.4"/>
    <!-- Brazos (en postura de lengua de signos cuando signa) -->
    ${
      isSigning
        ? `<ellipse cx="-20" cy="12" rx="6.5" ry="11" transform="rotate(42 -20 12)" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.2"/>
           <ellipse cx="20" cy="12" rx="6.5" ry="11" transform="rotate(-42 20 12)" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.2"/>
           <path d="M -30 4 Q -33 -3 -27 -6 M 30 4 Q 33 -3 27 -6" fill="none" stroke="#0EA5E9" stroke-width="2.2" stroke-linecap="round"/>`
        : isFlamenco
          ? `<ellipse cx="-22" cy="8" rx="6.5" ry="12" transform="rotate(135 -22 8)" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.2"/>
             <ellipse cx="22" cy="10" rx="6.5" ry="12" transform="rotate(-135 22 10)" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.2"/>`
          : `<ellipse cx="-20" cy="21" rx="6.5" ry="11.5" transform="rotate(18 -20 21)" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.2"/>
             <ellipse cx="20" cy="21" rx="6.5" ry="11.5" transform="rotate(-18 20 21)" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.2"/>`
    }
    <!-- Orejas y audífonos claramente visibles -->
    <circle cx="-22" cy="-14" r="5.5" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2"/>
    <circle cx="22" cy="-14" r="5.5" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2"/>
    ${renderHearingAid(-1)}
    ${renderHearingAid(1)}
    <!-- Cabeza -->
    <circle cx="0" cy="-14" r="23" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.5"/>
    <!-- Mejillas -->
    <circle cx="-14" cy="-8" r="3.8" fill="#FB7185" opacity="0.45"/>
    <circle cx="14" cy="-8" r="3.8" fill="#FB7185" opacity="0.45"/>
    <!-- Flequillo castaño y caperuza roja enmarcando la cabeza -->
    <path d="M -21 -22 Q -10 -37 0 -35 Q 10 -37 21 -22 Q 12 -28 3 -26 Q -7 -24 -14 -28 Z" fill="#5C341E" stroke="#3B1F10" stroke-width="2"/>
    <path d="M -24 -20 C -28 -44 28 -44 24 -20 C 17 -34 -17 -34 -24 -20 Z" fill="#EF4444" stroke="#991B1B" stroke-width="2.4" stroke-linejoin="round"/>
    ${
      isFlamenco
        ? `<circle cx="15" cy="-32" r="6" fill="#F43F5E" stroke="#9F1239" stroke-width="1.8"/><circle cx="15" cy="-32" r="2" fill="#FDE047"/>`
        : ""
    }
    ${renderFaceExpression(costume === "signando" ? "alegre" : costume, false)}
    ${
      hasBasket
        ? `<g transform="translate(29,26) scale(0.75)">${renderBasket(0, 0, true, false)}</g>`
        : ""
    }
    ${
      hasFlowers
        ? `<g transform="translate(-26,18)">${renderFlower(0, 0, "#FB7185", 0.72)}${renderFlower(7, -3, "#FACC15", 0.68)}</g>`
        : ""
    }
  `;
}

function renderMamaCharacter(charState) {
  const costume = charState.costume || "normal";
  return `
    <!-- Sombra -->
    <ellipse cx="0" cy="56" rx="28" ry="7.5" fill="rgba(15,23,42,0.16)"/>
    <!-- Cabello recogido castaño -->
    <circle cx="0" cy="-36" r="11" fill="#6D3F24" stroke="#3E2010" stroke-width="2.2"/>
    <path d="M -25 -16 Q -28 4 -20 14 L 20 14 Q 28 4 25 -16 Z" fill="#6D3F24" stroke="#3E2010" stroke-width="2.2"/>
    <!-- Chaqueta verde-agua y delantal -->
    <rect x="-19" y="8" width="38" height="32" rx="11" fill="#0F766E" stroke="#134E4A" stroke-width="2.5"/>
    <rect x="-12" y="12" width="24" height="28" rx="6" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>
    <rect x="-14" y="38" width="11" height="15" rx="4" fill="#1E3A8A" stroke="#172554" stroke-width="2"/>
    <rect x="3" y="38" width="11" height="15" rx="4" fill="#1E3A8A" stroke="#172554" stroke-width="2"/>
    <!-- Brazos -->
    <ellipse cx="-22" cy="20" rx="6.8" ry="12" transform="rotate(18 -22 20)" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.2"/>
    <ellipse cx="22" cy="18" rx="6.8" ry="12" transform="rotate(-28 22 18)" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.2"/>
    <!-- Cabeza -->
    <circle cx="0" cy="-16" r="24" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.5"/>
    <circle cx="-14" cy="-10" r="3.8" fill="#FB7185" opacity="0.4"/>
    <circle cx="14" cy="-10" r="3.8" fill="#FB7185" opacity="0.4"/>
    <path d="M -23 -20 Q -12 -40 0 -37 Q 12 -40 23 -20 Q 12 -30 0 -29 Q -12 -30 -23 -20 Z" fill="#6D3F24" stroke="#3E2010" stroke-width="2.2"/>
    ${renderFaceExpression(costume, false)}
  `;
}

function renderAbuelaCharacter(charState) {
  const costume = charState.costume || "alegre";
  return `
    <!-- Sombra -->
    <ellipse cx="0" cy="56" rx="28" ry="7.5" fill="rgba(15,23,42,0.16)"/>
    <!-- Moño plateado activo de inventora -->
    <circle cx="0" cy="-41" r="12" fill="#E2E8F0" stroke="#64748B" stroke-width="2.3"/>
    <path d="M -25 -16 Q -28 4 -19 14 L 19 14 Q 28 4 25 -16 Z" fill="#E2E8F0" stroke="#64748B" stroke-width="2.2"/>
    <!-- Túnica violeta + delantal taller con herramientas -->
    <rect x="-19" y="8" width="38" height="32" rx="11" fill="#7C3AED" stroke="#4C1D95" stroke-width="2.5"/>
    <rect x="-14" y="16" width="28" height="24" rx="5" fill="#FDE68A" stroke="#B45309" stroke-width="2"/>
    <!-- Bolsillo con llave inglesa y engranaje -->
    <rect x="-10" y="25" width="20" height="11" rx="3" fill="#F59E0B" stroke="#92400E" stroke-width="1.6"/>
    <rect x="4" y="15" width="4" height="12" rx="1.5" fill="#64748B" stroke="#334155" stroke-width="1.2"/>
    <circle cx="6" cy="14" r="3.2" fill="#94A3B8" stroke="#334155" stroke-width="1.2"/>
    <circle cx="-4" cy="30" r="3.4" fill="#FEF3C7" stroke="#92400E" stroke-width="1.3"/>
    <rect x="-13" y="38" width="10.5" height="15" rx="4" fill="#334155" stroke="#0F172A" stroke-width="2"/>
    <rect x="2.5" y="38" width="10.5" height="15" rx="4" fill="#334155" stroke="#0F172A" stroke-width="2"/>
    <!-- Brazos activos -->
    <ellipse cx="-22" cy="19" rx="6.8" ry="12" transform="rotate(24 -22 19)" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.2"/>
    <ellipse cx="22" cy="18" rx="6.8" ry="12" transform="rotate(-26 22 18)" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.2"/>
    <!-- Cabeza -->
    <circle cx="0" cy="-16" r="24" fill="#FBD3B6" stroke="#7C4A2D" stroke-width="2.5"/>
    <circle cx="-14" cy="-9" r="3.8" fill="#FB7185" opacity="0.4"/>
    <circle cx="14" cy="-9" r="3.8" fill="#FB7185" opacity="0.4"/>
    <!-- Pelo plateado ondulado -->
    <path d="M -24 -18 Q -12 -40 0 -37 Q 12 -40 24 -18 Q 14 -29 0 -28 Q -14 -29 -24 -18 Z" fill="#F1F5F9" stroke="#64748B" stroke-width="2.2"/>
    <!-- Gafas de inventora subidas en la frente -->
    <line x1="-22" y1="-28" x2="22" y2="-28" stroke="#78350F" stroke-width="3.2"/>
    <circle cx="-9" cy="-29" r="7" fill="#BAE6FD" stroke="#D97706" stroke-width="2.5"/>
    <circle cx="9" cy="-29" r="7" fill="#BAE6FD" stroke="#D97706" stroke-width="2.5"/>
    <line x1="-2" y1="-29" x2="2" y2="-29" stroke="#D97706" stroke-width="2.5"/>
    ${renderFaceExpression(costume === "signando" ? "alegre" : costume, false)}
  `;
}

function renderCaperucitaWolfCharacter(charState) {
  const costume = charState.costume || "normal";
  const isFiero = costume === "fiero" || costume === "gruñendo";
  const isHungry = costume === "hambriento" || costume === "perdido";
  const isPaw = costume === "pata";
  const isTutu = costume === "tutu";
  const earOffset = isHungry || costume === "triste" ? 7 : 0;

  let wolfFace = "";
  if (isFiero) {
    wolfFace = `
      <line x1="-18" y1="-28" x2="-4" y2="-21" stroke="#1E293B" stroke-width="3.4" stroke-linecap="round"/>
      <line x1="18" y1="-28" x2="4" y2="-21" stroke="#1E293B" stroke-width="3.4" stroke-linecap="round"/>
      <circle cx="-11" cy="-18" r="3.6" fill="#FEF08A" stroke="#1E293B" stroke-width="1.8"/>
      <circle cx="11" cy="-18" r="3.6" fill="#FEF08A" stroke="#1E293B" stroke-width="1.8"/>
      <circle cx="-11" cy="-18" r="1.6" fill="#1E293B"/>
      <circle cx="11" cy="-18" r="1.6" fill="#1E293B"/>
      <!-- Boca abierta gruñendo (aspecto fiero inicial) -->
      <path d="M -13 -3 Q 0 10 13 -3 Q 0 -7 -13 -3 Z" fill="#7F1D1D" stroke="#1E293B" stroke-width="2.2"/>
      <polygon points="-8,-3 -5,2 -2,-3" fill="#FFFFFF"/>
      <polygon points="2,-3 5,2 8,-3" fill="#FFFFFF"/>
    `;
  } else if (isHungry) {
    wolfFace = `
      <line x1="-17" y1="-25" x2="-6" y2="-28" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="17" y1="-25" x2="6" y2="-28" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="-10" cy="-18" r="4" fill="#1E293B"/>
      <circle cx="10" cy="-18" r="4" fill="#1E293B"/>
      <circle cx="-9" cy="-19.5" r="1.5" fill="#FFFFFF"/>
      <circle cx="11" cy="-19.5" r="1.5" fill="#FFFFFF"/>
      <path d="M -8 3 Q 0 -3 8 3" fill="none" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round"/>
    `;
  } else {
    wolfFace = renderFaceExpression(
      costume === "amable" || costume === "signando" || isTutu || isPaw ? "alegre" : costume,
      true
    );
  }

  return `
    <!-- Sombra grande -->
    <ellipse cx="0" cy="60" rx="34" ry="8.5" fill="rgba(15,23,42,0.2)"/>
    <!-- Cola peluda grande -->
    <path d="M -24 34 Q -52 18 -44 -6 Q -26 6 -16 26 Z" fill="#57534E" stroke="#292524" stroke-width="2.6"/>
    <!-- Cuerpo grande del Lobo -->
    <rect x="-24" y="4" width="48" height="38" rx="16" fill="#57534E" stroke="#292524" stroke-width="2.7"/>
    <ellipse cx="0" cy="22" rx="14" ry="16" fill="#E7E5E4"/>
    ${
      isTutu
        ? `<!-- Tutú rosa de ballet disparatado -->
           <path d="M -36 32 Q -22 20 0 23 Q 22 20 36 32 Q 18 42 0 38 Q -18 42 -36 32 Z" fill="#F472B6" stroke="#BE185D" stroke-width="2.4"/>
           <path d="M -26 30 Q 0 35 26 30" fill="none" stroke="#FCE7F3" stroke-width="2.2"/>`
        : ""
    }
    <!-- Patas -->
    <rect x="-17" y="37" width="12" height="21" rx="4.5" fill="#57534E" stroke="#292524" stroke-width="2.3"/>
    <rect x="5" y="37" width="12" height="21" rx="4.5" fill="#57534E" stroke="#292524" stroke-width="2.3"/>
    <!-- Brazos expresivos según postura -->
    ${
      isFiero
        ? `<ellipse cx="-29" cy="10" rx="8" ry="15" transform="rotate(52 -29 10)" fill="#57534E" stroke="#292524" stroke-width="2.4"/>
           <ellipse cx="29" cy="10" rx="8" ry="15" transform="rotate(-52 29 10)" fill="#57534E" stroke="#292524" stroke-width="2.4"/>`
        : isHungry
          ? `<!-- Señalándose la barriga con hambre -->
             <ellipse cx="-22" cy="22" rx="7.5" ry="13" transform="rotate(-38 -22 22)" fill="#57534E" stroke="#292524" stroke-width="2.3"/>
             <ellipse cx="22" cy="22" rx="7.5" ry="13" transform="rotate(38 22 22)" fill="#57534E" stroke="#292524" stroke-width="2.3"/>
             <path d="M -10 26 Q -4 21 0 26 T 10 26" fill="none" stroke="#F59E0B" stroke-width="2.4" stroke-linecap="round"/>`
          : isPaw
            ? `<ellipse cx="-25" cy="20" rx="7.5" ry="13" transform="rotate(16 -25 20)" fill="#57534E" stroke="#292524" stroke-width="2.3"/>
               <g transform="translate(26,12) rotate(-25)">
                 <ellipse cx="0" cy="0" rx="8" ry="14" fill="#57534E" stroke="#292524" stroke-width="2.3"/>
                 <rect x="-8" y="-9" width="16" height="11" rx="3" fill="#FFFFFF" stroke="#94A3B8" stroke-width="1.8"/>
                 <path d="M -3 -3.5 L 3 -3.5 M 0 -6.5 L 0 -0.5" stroke="#EF4444" stroke-width="2.2" stroke-linecap="round"/>
               </g>`
            : `<ellipse cx="-26" cy="20" rx="7.5" ry="14" transform="rotate(18 -26 20)" fill="#57534E" stroke="#292524" stroke-width="2.3"/>
               <ellipse cx="26" cy="20" rx="7.5" ry="14" transform="rotate(-18 26 20)" fill="#57534E" stroke="#292524" stroke-width="2.3"/>`
    }
    <!-- Orejas puntiagudas grandes -->
    <polygon points="-26,${-28 + earOffset} -17,${-58 + earOffset} -4,${-36 + earOffset}" fill="#57534E" stroke="#292524" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="26,${-28 + earOffset} 17,${-58 + earOffset} 4,${-36 + earOffset}" fill="#57534E" stroke="#292524" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="-22,${-32 + earOffset} -16,${-48 + earOffset} -8,${-36 + earOffset}" fill="#D6D3D1"/>
    <polygon points="22,${-32 + earOffset} 16,${-48 + earOffset} 8,${-36 + earOffset}" fill="#D6D3D1"/>
    ${
      isTutu
        ? `<!-- Lazo rosa de ballet en la cabeza -->
           <g transform="translate(0,-42)">
             <path d="M 0 0 C -11 -9 -13 6 0 2 Z" fill="#EC4899" stroke="#9D174D" stroke-width="1.8"/>
             <path d="M 0 0 C 11 -9 13 6 0 2 Z" fill="#F472B6" stroke="#9D174D" stroke-width="1.8"/>
             <circle cx="0" cy="1" r="3" fill="#FDE047"/>
           </g>`
        : ""
    }
    <!-- Cabeza grande y expresiva -->
    <ellipse cx="0" cy="-18" rx="30" ry="26" fill="#57534E" stroke="#292524" stroke-width="2.7"/>
    <ellipse cx="0" cy="-9" rx="18" ry="13" fill="#E7E5E4"/>
    <!-- Nariz -->
    <ellipse cx="0" cy="-12" rx="6" ry="4.4" fill="#1C1917"/>
    ${wolfFace}
  `;
}

/**
 * Infiere el icono de Lengua de Signos para los bocadillos de Caperucita
 * (o cuando otro personaje signa explícitamente una palabra clave).
 */
function inferSignKey(actorId, bubble) {
  if (bubble.sign) return bubble.sign;
  if (actorId !== "caperucita") return null;
  const low = String(bubble.text || "").toLowerCase();
  if (/\bcomer\b|hambre|merienda|comida|repart|\beat\b|hungry|snack|food|share/i.test(low)) return "comer";
  if (/\bayuda\b|ayudar|te ayudo|\bhelp\b/i.test(low)) return "ayuda";
  if (/\bgracias\b|\bthank/i.test(low)) return "gracias";
  if (/\bamigo\b|amigos|mañana|adiós|hasta pronto|\bfriend|tomorrow|bye|see you/i.test(low)) return "amigo";
  if (/\bflor|flores|ramo\b|flower|bouquet/i.test(low)) return "flores";
  if (/\bcesta\b|cohete|\bbasket\b|rocket/i.test(low)) return "cesta";
  if (/\bcamino\b|sendero|atajo|vamos|juntos|\bpath\b|trail|shortcut|together/i.test(low)) return "camino";
  if (/\babuela\b|casa\b|invento|grandma|house|cottage|invention/i.test(low)) return "casa";
  if (/\bhola\b|mamá|\bhi\b|\bhello\b|\bmom\b/i.test(low)) return "hola";
  if (/\bsusto\b|miedo|socorro|qué susto|scare|fright|afraid/i.test(low)) return "miedo";
  return "signar";
}

function renderSignGlyph(signKey, cx, cy, scale = 1) {
  let glyph = "";
  let label = "LSE";
  switch (signKey) {
    case "comer":
      label = "COMER";
      glyph = `
        <path d="M -8 -7 Q 0 -2 8 -7" fill="none" stroke="#0F172A" stroke-width="2" stroke-linecap="round"/>
        <path d="M -4 8 L -4 0 Q 0 -5 4 0 L 4 8 Z" fill="#FBD3B6" stroke="#9A3412" stroke-width="1.6"/>
        <path d="M 8 3 Q 11 -1 7 -4" fill="none" stroke="#0284C7" stroke-width="1.8" stroke-linecap="round"/>
      `;
      break;
    case "ayuda":
      label = "AYUDA";
      glyph = `
        <rect x="-10" y="4" width="20" height="4.5" rx="2.2" fill="#FBD3B6" stroke="#9A3412" stroke-width="1.5"/>
        <rect x="-5" y="-5" width="10" height="9" rx="3" fill="#FBD3B6" stroke="#9A3412" stroke-width="1.6"/>
        <path d="M 0 -5 L 0 -10 M -3 -8 L 0 -11 L 3 -8" fill="none" stroke="#0284C7" stroke-width="1.8" stroke-linecap="round"/>
      `;
      break;
    case "gracias":
      label = "GRACIAS";
      glyph = `
        <circle cx="-6" cy="-5" r="4" fill="#FDE68A" stroke="#92400E" stroke-width="1.4"/>
        <path d="M -3 1 L 7 4 L 5 9 L -5 6 Z" fill="#FBD3B6" stroke="#9A3412" stroke-width="1.5"/>
        <path d="M 3 -3 Q 10 -1 11 5" fill="none" stroke="#0284C7" stroke-width="1.8" stroke-linecap="round"/>
      `;
      break;
    case "amigo":
      label = "AMIGO";
      glyph = `
        <path d="M -9 4 Q -3 -4 2 2" fill="none" stroke="#9A3412" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M 9 -2 Q 3 6 -2 0" fill="none" stroke="#0284C7" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M -2 -8 Q 0 -11 2 -8 Q 4 -11 5 -7 Q 2 -4 0 -2 Q -2 -4 -5 -7 Q -4 -11 -2 -8 Z" fill="#EC4899"/>
      `;
      break;
    case "flores":
      label = "FLORES";
      glyph = `
        <circle cx="0" cy="-6" r="3" fill="#FB7185"/>
        <circle cx="4" cy="-3" r="3" fill="#FB7185"/>
        <circle cx="-4" cy="-3" r="3" fill="#FB7185"/>
        <circle cx="0" cy="-3" r="2.4" fill="#FDE047"/>
        <path d="M -5 9 L -2 1 L 2 1 L 5 9 Z" fill="#FBD3B6" stroke="#9A3412" stroke-width="1.5"/>
      `;
      break;
    case "casa":
      label = "CASA";
      glyph = `
        <path d="M -10 2 L 0 -8 L 10 2" fill="none" stroke="#9A3412" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M -7 8 L -7 2 M 7 8 L 7 2" stroke="#0284C7" stroke-width="2" stroke-linecap="round"/>
      `;
      break;
    case "camino":
      label = "CAMINO";
      glyph = `
        <path d="M -10 3 L 4 3" stroke="#9A3412" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M 2 -2 L 9 3 L 2 8" fill="none" stroke="#0284C7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      `;
      break;
    case "cesta":
      label = "CESTA";
      glyph = `
        <path d="M -7 0 Q 0 -9 7 0" fill="none" stroke="#92400E" stroke-width="2"/>
        <rect x="-8" y="0" width="16" height="8" rx="2.5" fill="#F59E0B" stroke="#78350F" stroke-width="1.5"/>
      `;
      break;
    case "miedo":
      label = "¡AY!";
      glyph = `
        <path d="M -7 7 L -7 -3 M -4 7 L -4 -5 M 4 7 L 4 -5 M 7 7 L 7 -3" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M -10 -7 L -8 -10 M 10 -7 L 8 -10" stroke="#EF4444" stroke-width="1.8" stroke-linecap="round"/>
      `;
      break;
    case "hola":
      label = "HOLA";
      glyph = `
        <path d="M -3 8 L -3 -5 M 0 8 L 0 -7 M 3 8 L 3 -5 M 6 6 L 8 -1" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M -9 -3 Q -11 -7 -7 -10 M 9 -5 Q 12 -8 9 -11" fill="none" stroke="#0284C7" stroke-width="1.7" stroke-linecap="round"/>
      `;
      break;
    default:
      label = "SIGNO";
      glyph = `
        <path d="M -7 7 L -7 -2 M -4 7 L -4 -4 M 4 7 L 4 -4 M 7 7 L 7 -2" stroke="#9A3412" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M -11 -3 Q -11 -8 -6 -9 M 11 -3 Q 11 -8 6 -9" fill="none" stroke="#0284C7" stroke-width="1.7" stroke-linecap="round"/>
      `;
      break;
  }
  return `
    <g transform="translate(${cx},${cy}) scale(${scale})">
      <rect x="-17" y="-17" width="34" height="34" rx="9" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.8"/>
      <g transform="translate(0,-2)">${glyph}</g>
      <text x="0" y="14.5" text-anchor="middle" font-size="6.4" font-weight="800" fill="#0369A1" font-family="Trebuchet MS, Segoe UI, sans-serif">${escapeXml(tStage(label))}</text>
    </g>
  `;
}

function bubblesOverlap(a, b, padX = 8, padY = 8) {
  return !(
    a.bx + a.bw + padX <= b.bx ||
    b.bx + b.bw + padX <= a.bx ||
    a.by + a.bh + padY <= b.by ||
    b.by + b.bh + padY <= a.by
  );
}

/**
 * Distribuye todos los bocadillos activos evitando solapes:
 * si dos personajes hablan cerca a la vez, eleva automáticamente uno por encima
 * (estilo cómic) con rabillo limpio apuntando a su personaje.
 */
function layoutSpeechBubbles(rawBubbles) {
  const prepared = rawBubbles
    .filter((b) => b && b.text)
    .map((b) => {
      const signKey = inferSignKey(b.id, b);
      const hasSign = Boolean(signKey) && b.mode !== "think";
      const lines = wrapLines(b.text, hasSign ? 21 : 24);
      const longest = Math.max(...lines.map((l) => l.length), 8);
      const signExtraW = hasSign ? 44 : 0;
      const bw = Math.min(280, Math.max(96 + signExtraW, longest * 7.5 + 26 + signExtraW));
      const bh = Math.max(hasSign ? 48 : 34, lines.length * 17 + 18);
      const bx = Math.max(10, Math.min(640 - bw - 10, b.sx - bw / 2));
      const by = Math.max(8, b.sy - 74 - bh);
      return { ...b, signKey: hasSign ? signKey : null, lines, bw, bh, bx, by };
    })
    .sort((a, b) => a.sx - b.sx);

  const placed = [];
  for (const cur of prepared) {
    let tries = 0;
    while (tries < 6) {
      const hit = placed.find((p) => bubblesOverlap(cur, p));
      if (!hit) break;
      const liftedY = hit.by - cur.bh - 10;
      if (liftedY >= 8) {
        cur.by = liftedY;
      } else {
        // Si ya tocó el borde superior, intenta desplazar a derecha o izquierda sin salirse
        const rightX = hit.bx + hit.bw + 10;
        const leftX = hit.bx - cur.bw - 10;
        if (rightX + cur.bw <= 630) {
          cur.bx = rightX;
        } else if (leftX >= 10) {
          cur.bx = leftX;
        } else {
          cur.by = Math.min(Math.max(8, cur.sy - 58 - cur.bh), hit.by + hit.bh + 8);
          break;
        }
      }
      tries++;
    }
    placed.push(cur);
  }
  return placed;
}

function renderSpeechBubbleItem(b) {
  const { sx, sy, bx, by, bw, bh, lines, mode, signKey } = b;
  const tailBaseX = Math.max(bx + 18, Math.min(bx + bw - 18, sx));
  // Si el bocadillo subió más alto para esquivar otro, prolongamos el puntero suavemente hacia el personaje
  const distToHead = Math.max(12, sy - 54 - (by + bh));
  const tailLen = Math.min(34, Math.max(12, distToHead * 0.45));
  const tipX = Math.max(bx + 10, Math.min(bx + bw - 10, tailBaseX + (sx - tailBaseX) * 0.35));
  const tipY = by + bh + tailLen;

  const textCenterX = signKey ? bx + 44 + (bw - 44) / 2 : bx + bw / 2;
  const textBlockH = lines.length * 17;
  const textStartY = by + (bh - textBlockH) / 2 + 13;

  const linesSvg = lines
    .map(
      (ln, idx) =>
        `<text x="${textCenterX}" y="${textStartY + idx * 17}" text-anchor="middle" font-size="13" font-weight="700" fill="#1E293B" font-family="Trebuchet MS, Segoe UI, sans-serif">${escapeXml(ln)}</text>`
    )
    .join("");

  if (mode === "think") {
    return `
      <g class="stage-bubble">
        <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="20" fill="#FFFFFF" stroke="#6366F1" stroke-width="2.5" stroke-dasharray="6 3"/>
        <circle cx="${tailBaseX}" cy="${by + bh + 8}" r="5.2" fill="#FFFFFF" stroke="#6366F1" stroke-width="2"/>
        <circle cx="${tipX}" cy="${by + bh + Math.min(24, tailLen)}" r="3.2" fill="#FFFFFF" stroke="#6366F1" stroke-width="1.8"/>
        ${linesSvg}
      </g>
    `;
  }

  return `
    <g class="stage-bubble">
      <polygon points="${tailBaseX - 8},${by + bh - 2} ${tailBaseX + 8},${by + bh - 2} ${tipX},${tipY}" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="14" fill="#FFFFFF" stroke="${signKey ? "#0284C7" : "#1E293B"}" stroke-width="2.4"/>
      <polygon points="${tailBaseX - 7},${by + bh - 3} ${tailBaseX + 7},${by + bh - 3} ${tipX},${tipY - 2}" fill="#FFFFFF"/>
      ${signKey ? renderSignGlyph(signKey, bx + 24, by + bh / 2, 1) : ""}
      ${linesSvg}
    </g>
  `;
}

function renderOverlays(state) {
  let svg = "";

  if (state.props?.opera) {
    svg += `
      <g class="stage-notes" fill="#7C3AED" font-size="28" font-weight="800">
        <text x="190" y="128">🎼</text>
        <text x="275" y="96" fill="#EC4899">${escapeXml(tStage("¡LAAA-LAAA!"))}</text>
        <text x="455" y="128" fill="#F59E0B">♫</text>
      </g>
    `;
  }

  if (state.props?.musica) {
    svg += `
      <g class="stage-notes" fill="#DB2777" font-size="24" font-weight="700">
        <text x="165" y="138">♪</text>
        <text x="208" y="112" fill="#7C3AED">♫</text>
        <text x="245" y="140" fill="#F59E0B">♪</text>
      </g>
    `;
  }

  if (state.props?.rugido) {
    svg += `
      <g transform="translate(425,132)">
        <rect x="-56" y="-20" width="112" height="36" rx="14" fill="#FEF3C7" stroke="#DC2626" stroke-width="2.5"/>
        <text x="0" y="4" text-anchor="middle" font-size="15" font-weight="800" fill="#B91C1C">${escapeXml(tStage("¡GRRRRR!"))}</text>
      </g>
    `;
  }

  if (state.props?.pistaBarriga) {
    svg += `
      <g transform="translate(470,118)">
        <rect x="-78" y="-20" width="156" height="38" rx="16" fill="#FEF9C3" stroke="#D97706" stroke-width="2.4"/>
        <text x="0" y="4" text-anchor="middle" font-size="13" font-weight="800" fill="#92400E">${escapeXml(tStage("🍽️ ¡Gluglú! Tiene hambre"))}</text>
      </g>
    `;
  }

  if (state.props?.pistasObservadas) {
    svg += `
      <g transform="translate(205,112)">
        <rect x="-86" y="-18" width="172" height="34" rx="15" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.3"/>
        <text x="0" y="4" text-anchor="middle" font-size="12.5" font-weight="800" fill="#166534">${escapeXml(tStage("🔍 ¡Pistas vistas: está perdido!"))}</text>
      </g>
    `;
  }

  if (state.props?.recuerdoPata) {
    svg += `
      <g transform="translate(320,86)">
        <rect x="-118" y="-34" width="236" height="64" rx="28" fill="rgba(255,255,255,0.95)" stroke="#8B5CF6" stroke-width="2.6" stroke-dasharray="6 3"/>
        <text x="0" y="-10" text-anchor="middle" font-size="12" font-weight="800" fill="#5B21B6">${escapeXml(tStage("✨ Recuerdo del Lobo:"))}</text>
        <text x="0" y="10" text-anchor="middle" font-size="13" font-weight="700" fill="#1E293B">${escapeXml(tStage("🩹 La Abuela le curó una pata ❤️"))}</text>
      </g>
    `;
  }

  if (state.props?.signoMostrado) {
    const labelMap = {
      comer: "COMER",
      ayuda: "AYUDA",
      gracias: "GRACIAS",
      amigo: "AMIGO",
    };
    const key = state.props.signoMostrado;
    svg += `
      <g transform="translate(320,58)">
        <rect x="-126" y="-24" width="252" height="48" rx="22" fill="#FFFFFF" stroke="#0284C7" stroke-width="2.8"/>
        ${renderSignGlyph(key, -94, 0, 0.96)}
        <text x="20" y="-2" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369A1">${escapeXml(tStage("Lengua de signos"))}</text>
        <text x="20" y="14" text-anchor="middle" font-size="15" font-weight="800" fill="#0F172A">${escapeXml(tStage("Signo:"))} «${escapeXml(tStage(labelMap[key] || key))}»</text>
      </g>
    `;
  }

  if (state.props?.flamenco) {
    svg += `
      <g fill="#DC2626" font-size="22" font-weight="800">
        <text x="180" y="112">${escapeXml(tStage("💃 ¡OLÉ!"))}</text>
        <text x="395" y="122" fill="#F59E0B">${escapeXml(tStage("♪ ♫ ¡TACA-TÁ!"))}</text>
      </g>
    `;
  }

  if (state.props?.malabares) {
    svg += `
      <g>
        <circle cx="250" cy="120" r="11" fill="#EF4444" stroke="#991B1B" stroke-width="2"/>
        <circle cx="315" cy="96" r="11" fill="#22C55E" stroke="#15803D" stroke-width="2"/>
        <circle cx="380" cy="120" r="11" fill="#FACC15" stroke="#A16207" stroke-width="2"/>
        <text x="315" y="76" text-anchor="middle" font-size="13" font-weight="800" fill="#B91C1C">${escapeXml(tStage("🍎 ¡MALABARES!"))}</text>
      </g>
    `;
  }

  if (state.props?.jota) {
    svg += `
      <g font-size="20" font-weight="800">
        <text x="320" y="102" text-anchor="middle" fill="#DC2626">${escapeXml(tStage("🎶 ¡A LA JOTA, JOTA DEL BOSQUE! 🎶"))}</text>
      </g>
    `;
  }

  if (state.props?.patinete) {
    svg += `
      <g font-size="18" font-weight="800" fill="#0284C7">
        <text x="320" y="106" text-anchor="middle">${escapeXml(tStage("🛴💨 ¡PATINETE SUPERSÓNICO!"))}</text>
      </g>
    `;
  }

  if (state.props?.pompasGigantes) {
    svg += `
      <g>
        <circle cx="170" cy="128" r="24" fill="rgba(186,230,253,0.6)" stroke="#38BDF8" stroke-width="2.4"/>
        <circle cx="290" cy="94" r="30" fill="rgba(251,207,232,0.6)" stroke="#EC4899" stroke-width="2.4"/>
        <circle cx="430" cy="116" r="22" fill="rgba(221,214,254,0.65)" stroke="#8B5CF6" stroke-width="2.4"/>
        <text x="315" y="64" text-anchor="middle" font-size="14" font-weight="800" fill="#0369A1">${escapeXml(tStage("🫧 ¡LLUVIA DE POMPAS GIGANTES!"))}</text>
      </g>
    `;
  }

  if (state.props?.lluviaConfetiLoco) {
    svg += `
      <g font-size="20" font-weight="800">
        <text x="130" y="110">🥕</text><text x="235" y="88">🎉</text>
        <text x="320" y="112" text-anchor="middle" fill="#EA580C">${escapeXml(tStage("🥕 ¡CONFETI DE ZANAHORIAS! 🥕"))}</text>
        <text x="445" y="88">🥕</text><text x="530" y="114">🎉</text>
      </g>
    `;
  }

  if (state.props?.mensajeActivo) {
    svg += `
      <g transform="translate(320,56)">
        <rect x="-126" y="-20" width="252" height="38" rx="19" fill="#FEF08A" stroke="#CA8A04" stroke-width="2.5"/>
        <text x="0" y="4" text-anchor="middle" font-size="13.5" font-weight="700" fill="#713F12">${escapeXml(tStage("✉ Mensaje:"))} "${escapeXml(tOption(state.props.mensajeActivo))}"</text>
      </g>
    `;
  }

  if (state.props?.celebracion) {
    const dots = [
      [85, 70, "#EF4444"], [145, 50, "#FACC15"], [220, 82, "#38BDF8"],
      [300, 48, "#22C55E"], [390, 74, "#A855F7"], [470, 52, "#F97316"],
      [545, 76, "#EC4899"], [170, 120, "#22C55E"], [440, 118, "#FACC15"],
    ];
    svg += `<g class="stage-confetti">${dots
      .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/>`)
      .join("")}
      <g transform="translate(320,56)">
        <rect x="-112" y="-22" width="224" height="42" rx="21" fill="#16A34A" stroke="#FFFFFF" stroke-width="3"/>
        <text x="0" y="6" text-anchor="middle" font-size="17" font-weight="800" fill="#FFFFFF">${escapeXml(tStage("¡FIN! Colorín, colorado"))}</text>
      </g>
    </g>`;
  }

  return svg;
}

/**
 * Genera el SVG completo de un estado de escenario (usado en directo y al imprimir)
 */
export function renderStageSvg(stageState, { title = tStage("Escena del cuento") } = {}) {
  const backdrop = stageState.backdrop || "Bosque";
  const props = stageState.props || {};
  const characters = stageState.characters || {};

  const order = ["lupo", "leo", "sam", "nia", "lobo", "mama", "abuela", "caperucita"];
  const labelMap = {
    leo: "Leo",
    sam: "Sam",
    nia: "Nía",
    lupo: "Lupo",
    caperucita: "Caperucita",
    mama: "Mamá",
    abuela: "La Abuela",
    lobo: "El Lobo",
  };
  const charSvgs = [];
  const rawBubbles = [];

  for (const id of order) {
    const ch = characters[id];
    if (!ch || !ch.visible) continue;
    const { sx, sy } = scratchToStage(ch.x, ch.y);
    const scale = ch.scale ?? 1;
    const rot = ch.rotation ? ` rotate(${ch.rotation})` : "";
    let body = "";
    if (id === "lupo") body = renderWolfCharacter(ch);
    else if (id === "caperucita") body = renderCaperucitaCharacter(ch);
    else if (id === "mama") body = renderMamaCharacter(ch);
    else if (id === "abuela") body = renderAbuelaCharacter(ch);
    else if (id === "lobo") body = renderCaperucitaWolfCharacter(ch);
    else body = renderPigCharacter(id, ch);

    const label = tActorName(id, labelMap[id] || id);
    const pillW = Math.max(48, label.length * 7.2 + 16);

    charSvgs.push(`
      <g class="stage-sprite" data-sprite="${id}" transform="translate(${sx.toFixed(1)},${sy.toFixed(1)}) scale(${scale})">
        <g transform="${rot.trim()}">${body}</g>
        <g transform="translate(0,70)">
          <rect x="${(-pillW / 2).toFixed(1)}" y="-12" width="${pillW.toFixed(1)}" height="17" rx="8.5" fill="rgba(255,255,255,0.9)" stroke="rgba(30,41,59,0.2)"/>
          <text x="0" y="0" text-anchor="middle" font-size="11" font-weight="700" fill="#1E293B" font-family="Trebuchet MS, Segoe UI, sans-serif">${escapeXml(label)}</text>
        </g>
      </g>
    `);

    if (ch.bubble && ch.bubble.text) {
      rawBubbles.push({
        id,
        sx,
        sy,
        text: tStory(ch.bubble.text),
        mode: ch.bubble.mode,
        sign: ch.bubble.sign || null,
      });
    }
  }

  const bubbleSvgs = layoutSpeechBubbles(rawBubbles).map(renderSpeechBubbleItem);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" class="stage-svg" role="img" aria-label="${escapeXml(title)}">
      ${renderBackdrop(backdrop, props)}
      ${charSvgs.join("")}
      ${bubbleSvgs.join("")}
      ${renderOverlays(stageState)}
    </svg>
  `;
}
