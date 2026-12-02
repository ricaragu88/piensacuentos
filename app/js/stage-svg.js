/**
 * Escenario SVG animado y generador de ilustraciones vectoriales para Piensacuentos.
 * Mismo motor visual para el juego interactivo y para la impresión nítida del libro en papel.
 */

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
                    <text x="0" y="8" text-anchor="middle" font-size="11" font-weight="700" fill="#78350F">¡CLAC!</text>`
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
      <text x="0" y="-44" text-anchor="middle" font-size="13" font-weight="800" fill="#BE185D">¡BOING!</text>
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
        <text x="0" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#78350F">Parcela de Lupo</text>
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
        <text x="0" y="23" text-anchor="middle" font-size="13" font-weight="800" fill="#FFFFFF">¡GELATINA BOING!</text>
      </g>
    `;
  }
  if (progress <= 0) {
    return `
      <g transform="translate(${x},${y})">
        <ellipse cx="0" cy="18" rx="92" ry="30" fill="#E6D5B8" stroke="#A16207" stroke-width="2.5" stroke-dasharray="7 5"/>
        <text x="0" y="23" text-anchor="middle" font-size="13" font-weight="700" fill="#78350F">Zona de la piscina</text>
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

function renderBackdrop(backdrop, props = {}) {
  const isNight = backdrop === "Camino oscuro";
  const isMars = backdrop === "Planeta Marte";
  const baseSky = renderSkyAndSun(
    isMars ? "marte" : isNight ? "noche" : backdrop === "Camino del bosque" ? "camino" : "sunny"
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
                 <text x="4" y="-18" text-anchor="middle" font-size="12" font-weight="800" fill="#B45309">¡CUAC!</text>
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
                 <text x="0" y="-18" text-anchor="middle" font-size="11" font-weight="800" fill="#15803D">¡Sopa rara!</text>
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
      const lines = wrapLines(b.text, 24);
      const longest = Math.max(...lines.map((l) => l.length), 8);
      const bw = Math.min(246, Math.max(96, longest * 7.6 + 26));
      const bh = lines.length * 17 + 18;
      const bx = Math.max(10, Math.min(640 - bw - 10, b.sx - bw / 2));
      const by = Math.max(8, b.sy - 74 - bh);
      return { ...b, lines, bw, bh, bx, by };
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
  const { sx, sy, bx, by, bw, bh, lines, mode } = b;
  const tailBaseX = Math.max(bx + 18, Math.min(bx + bw - 18, sx));
  // Si el bocadillo subió más alto para esquivar otro, prolongamos el puntero suavemente hacia el personaje
  const distToHead = Math.max(12, sy - 54 - (by + bh));
  const tailLen = Math.min(34, Math.max(12, distToHead * 0.45));
  const tipX = Math.max(bx + 10, Math.min(bx + bw - 10, tailBaseX + (sx - tailBaseX) * 0.35));
  const tipY = by + bh + tailLen;

  const linesSvg = lines
    .map(
      (ln, idx) =>
        `<text x="${bx + bw / 2}" y="${by + 21 + idx * 17}" text-anchor="middle" font-size="13.2" font-weight="700" fill="#1E293B" font-family="Trebuchet MS, Segoe UI, sans-serif">${escapeXml(ln)}</text>`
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
      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="14" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.4"/>
      <polygon points="${tailBaseX - 7},${by + bh - 3} ${tailBaseX + 7},${by + bh - 3} ${tipX},${tipY - 2}" fill="#FFFFFF"/>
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
        <text x="275" y="96" fill="#EC4899">¡LAAA-LAAA!</text>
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

  if (state.props?.mensajeActivo) {
    svg += `
      <g transform="translate(320,56)">
        <rect x="-126" y="-20" width="252" height="38" rx="19" fill="#FEF08A" stroke="#CA8A04" stroke-width="2.5"/>
        <text x="0" y="4" text-anchor="middle" font-size="13.5" font-weight="700" fill="#713F12">✉ Mensaje: "${escapeXml(state.props.mensajeActivo)}"</text>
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
        <text x="0" y="6" text-anchor="middle" font-size="17" font-weight="800" fill="#FFFFFF">¡FIN! Colorín, colorado</text>
      </g>
    </g>`;
  }

  return svg;
}

/**
 * Genera el SVG completo de un estado de escenario (usado en directo y al imprimir)
 */
export function renderStageSvg(stageState, { title = "Escena del cuento" } = {}) {
  const backdrop = stageState.backdrop || "Bosque";
  const props = stageState.props || {};
  const characters = stageState.characters || {};

  const order = ["lupo", "leo", "sam", "nia"];
  const charSvgs = [];
  const rawBubbles = [];

  for (const id of order) {
    const ch = characters[id];
    if (!ch || !ch.visible) continue;
    const { sx, sy } = scratchToStage(ch.x, ch.y);
    const scale = ch.scale ?? 1;
    const rot = ch.rotation ? ` rotate(${ch.rotation})` : "";
    const body = id === "lupo" ? renderWolfCharacter(ch) : renderPigCharacter(id, ch);
    const labelMap = { leo: "Leo", sam: "Sam", nia: "Nía", lupo: "Lupo" };

    charSvgs.push(`
      <g class="stage-sprite" data-sprite="${id}" transform="translate(${sx.toFixed(1)},${sy.toFixed(1)}) scale(${scale})">
        <g transform="${rot.trim()}">${body}</g>
        <g transform="translate(0,70)">
          <rect x="-24" y="-12" width="48" height="17" rx="8.5" fill="rgba(255,255,255,0.88)" stroke="rgba(30,41,59,0.2)"/>
          <text x="0" y="0" text-anchor="middle" font-size="11" font-weight="700" fill="#1E293B" font-family="Trebuchet MS, Segoe UI, sans-serif">${labelMap[id] || id}</text>
        </g>
      </g>
    `);

    if (ch.bubble && ch.bubble.text) {
      rawBubbles.push({ id, sx, sy, text: ch.bubble.text, mode: ch.bubble.mode });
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
