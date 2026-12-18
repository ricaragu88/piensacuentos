/**
 * Motor visual y editor interactivo de bloques estilo Scratch 3.0 para Piensacuentos.
 * Soporta toque simple (ideal 1.º de Primaria / móvil), teclado (↑/↓) y arrastre
 * accesible por Pointer Events con marcador de destino y animación FLIP.
 */

import { soundEngine } from "./speech-audio.js";
import { t, tOption, tStory } from "./i18n.js";

export const BACKDROP_OPTIONS = [
  "Bosque",
  "Campo de paja",
  "Claro de madera",
  "Huerto de Nía",
  "Camino del bosque",
  "Camino oscuro",
  "Planeta Marte",
  "Casa de Leo",
  "Casa de Sam",
  "Casa de Nía",
  "Claro de Lupo",
  "Piscina vecinal",
];

export const COSTUME_OPTIONS = [
  "normal",
  "alegre",
  "triste",
  "asustado",
  "enfadado",
  "curiosa",
  "musica",
  "construyendo",
  "jardin",
  "fiesta",
];

export const SOUND_OPTIONS = [
  "Narración",
  "atar paja",
  "Martillo",
  "Barro",
  "Plantar",
  "Pasos suaves",
  "música de Leo",
  "puerta",
  "Piscina",
  "celebración",
  "Pato de goma",
  "Boing gelatina",
  "Música disco",
  "Ópera",
];

export const CUSTOM_ACTION_OPTIONS = [
  "construir casa de paja",
  "construir casa de madera",
  "hacer ladrillo ecológico",
  "construir casa",
  "poner planta en tejado",
  "tocar música",
  "cerrar puerta",
  "abrir puerta",
  "servir limonada",
  "construir estructura",
  "decorar con arte",
  "plantar flores",
  "construir piscina",
  "construir casa de gelatina",
  "poner pizzas en tejado",
  "hacer voltereta loca",
  "bailar música disco",
  "cantar ópera",
  "servir sopa de calcetines",
  "pintar casa de lunares",
  "llenar piscina de gelatina",
];

export const CONDITION_OPTIONS = [
  "casa de paja terminada",
  "casa de madera terminada",
  "casa terminada",
  "tejado lleno de plantas",
  "piscina llena",
  "sin prejuicios",
];

export const MESSAGE_OPTIONS = [
  "venid hermanos",
  "ayuda a Lupo",
  "fiesta en la piscina",
];

export const BLOCK_DEFS = {
  when_flag: { cat: "event", shape: "hat", label: "al hacer clic en 🏁" },
  when_receive: { cat: "event", shape: "hat", label: "al recibir" },
  broadcast: { cat: "event", shape: "stack", label: "enviar mensaje" },
  wait: { cat: "control", shape: "stack", label: "esperar" },
  repeat: { cat: "control", shape: "c-block", label: "repetir" },
  repeat_until: { cat: "control", shape: "c-block", label: "repetir hasta que" },
  forever: { cat: "control", shape: "c-block", label: "por siempre" },
  if_else: { cat: "control", shape: "e-block", label: "si ... entonces / si no" },
  stop_all: { cat: "control", shape: "cap", label: "detener todos" },
  go_to: { cat: "motion", shape: "stack", label: "ir a x / y" },
  move_steps: { cat: "motion", shape: "stack", label: "mover pasos" },
  glide: { cat: "motion", shape: "stack", label: "deslizar" },
  set_backdrop: { cat: "looks", shape: "stack", label: "cambiar fondo a" },
  show: { cat: "looks", shape: "stack", label: "mostrar" },
  hide: { cat: "looks", shape: "stack", label: "esconder" },
  set_costume: { cat: "looks", shape: "stack", label: "cambiar disfraz a" },
  say: { cat: "looks", shape: "stack", label: "decir" },
  think: { cat: "looks", shape: "stack", label: "pensar" },
  play_sound: { cat: "sound", shape: "stack", label: "iniciar sonido" },
  play_sound_until: { cat: "sound", shape: "stack", label: "tocar sonido hasta que termine" },
  custom_action: { cat: "custom", shape: "stack", label: "acción propia" },
  slot: { cat: "slot", shape: "slot", label: "hueco del reto" },
};

let uidCounter = 1;
let tipCounter = 1;
let tooltipInfraInstalled = false;
let activeHoverTip = null;
let lastTipClosedAt = 0;

function installBlockTooltipInfra() {
  if (tooltipInfraInstalled || typeof document === "undefined") return;
  tooltipInfraInstalled = true;

  // Detección de popover="hint": en navegadores sin "hint", cae a "manual";
  // cambiamos a "auto" en beforetoggle (captura) para garantizar light-dismiss y Escape.
  const probe = document.createElement("div");
  try {
    probe.setAttribute("popover", "hint");
  } catch {
    // Entornos sin soporte popover
  }
  const supportsHint = probe.popover === "hint";

  if (!supportsHint) {
    document.addEventListener(
      "beforetoggle",
      (e) => {
        const target = e.target;
        if (!(target instanceof HTMLElement)) return;
        if (
          e.newState === "open" &&
          target.getAttribute("popover") === "hint" &&
          target.classList.contains("blk-tooltip")
        ) {
          target.popover = "auto";
        }
      },
      true
    );
  }

  // Sincronizar aria-expanded desde el evento toggle (en captura, pues toggle no burbujea)
  document.addEventListener(
    "toggle",
    (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement) || !target.id || !target.classList.contains("blk-tooltip")) {
        return;
      }
      const isOpen = e.newState === "open";
      for (const trigger of document.querySelectorAll(`[popovertarget="${CSS.escape(target.id)}"]`)) {
        trigger.setAttribute("aria-expanded", String(isOpen));
      }
      if (!isOpen) {
        if (activeHoverTip === target) activeHoverTip = null;
        lastTipClosedAt = Date.now();
      }
    },
    true
  );

  // Escape siempre cierra el aviso flotante activo (WCAG 1.4.13)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeHoverTip) {
      safeHidePopover(activeHoverTip);
    }
  });
}

function safeShowPopover(el) {
  if (!el || !el.isConnected) return;
  try {
    if (typeof el.showPopover === "function") {
      if (!el.matches(":popover-open")) el.showPopover();
    } else {
      el.classList.add("is-fallback-open");
    }
  } catch {
    el.classList.add("is-fallback-open");
  }
}

function safeHidePopover(el) {
  if (!el) return;
  try {
    if (typeof el.hidePopover === "function") {
      if (el.isConnected && el.matches(":popover-open")) el.hidePopover();
    }
  } catch {
    // Ya cerrado
  }
  el.classList.remove("is-fallback-open");
  if (activeHoverTip === el) activeHoverTip = null;
}

function supportsAnchorPositioning() {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("position-area: block-start")
  );
}

function positionTooltipFallback(tooltipEl, anchorEl) {
  if (supportsAnchorPositioning()) {
    tooltipEl.classList.remove("is-js-positioned");
    tooltipEl.style.removeProperty("left");
    tooltipEl.style.removeProperty("top");
    delete tooltipEl.dataset.placement;
    return;
  }
  const rect = anchorEl.getBoundingClientRect();
  const estWidth = 280;
  const left = Math.max(12, Math.min(window.innerWidth - estWidth - 12, rect.left + rect.width / 2 - estWidth / 2));
  const placeAbove = rect.top >= 96;
  tooltipEl.classList.add("is-js-positioned");
  tooltipEl.style.left = `${Math.round(left)}px`;
  if (placeAbove) {
    tooltipEl.style.top = `${Math.round(rect.top - 10)}px`;
    tooltipEl.dataset.placement = "top";
  } else {
    tooltipEl.style.top = `${Math.round(rect.bottom + 10)}px`;
    tooltipEl.dataset.placement = "bottom";
  }
}

/** Genera explicación breve y clara para niños según el tipo de bloque y nivel */
export function getBlockExplanation(block, { level = 1, branch = "main" } = {}) {
  switch (block.type) {
    case "repeat": {
      const n = Number(block.times ?? 3);
      const unit = n === 1 ? t("exp.time_one") : t("exp.time_many");
      return {
        badge: t("exp.repeat_badge", { n, unit }),
        text: t("exp.repeat_text", { n, unit }),
      };
    }
    case "repeat_until":
      return {
        badge: t("exp.repeat_until_badge"),
        text: t("exp.repeat_until_text", { cond: tOption(block.condition) || "..." }),
      };
    case "forever":
      return {
        badge: t("exp.forever_badge"),
        text: t("exp.forever_text"),
      };
    case "if_else":
      if (branch === "else") {
        return {
          badge: t("exp.else_badge"),
          text: t("exp.else_text", { cond: tOption(block.condition) || "..." }),
        };
      }
      return {
        badge: t("exp.if_badge"),
        text: t("exp.if_text", { cond: tOption(block.condition) || "..." }),
      };
    default:
      break;
  }

  // En niveles bajos (1.º-4.º) también explicamos al pasar el ratón los bloques clave de flujo
  if (level <= 2) {
    switch (block.type) {
      case "when_flag":
        return {
          badge: t("exp.flag_badge"),
          text: t("exp.flag_text"),
        };
      case "when_receive":
        return {
          badge: t("exp.receive_badge"),
          text: t("exp.receive_text", { msg: tOption(block.message) || "..." }),
        };
      case "broadcast":
        return {
          badge: t("exp.broadcast_badge"),
          text: t("exp.broadcast_text", { msg: tOption(block.message) || "..." }),
        };
      case "wait": {
        const extra = block.waitFor ? ` (${tStory(block.waitFor)})` : "";
        return {
          badge: t("exp.wait_badge"),
          text: t("exp.wait_text", { sec: block.seconds ?? 1, extra }),
        };
      }
      case "stop_all":
        return {
          badge: t("exp.stop_badge"),
          text: t("exp.stop_text"),
        };
      case "slot":
        return {
          badge: t("exp.slot_badge"),
          text: t("exp.slot_text"),
        };
      default:
        return null;
    }
  }
  return null;
}

function getScopeChipText(block, branch = "then") {
  if (block.type === "repeat") {
    const n = Number(block.times ?? 3);
    const unit = n === 1 ? t("exp.time_one") : t("exp.time_many");
    return t("scope.repeat", { n, unit });
  }
  if (block.type === "repeat_until") {
    return t("scope.repeat_until", { cond: tOption(block.condition) || "..." });
  }
  if (block.type === "forever") {
    return t("scope.forever");
  }
  if (block.type === "if_else") {
    return branch === "else"
      ? t("scope.else", { cond: tOption(block.condition) || "..." })
      : t("scope.then", { cond: tOption(block.condition) || "..." });
  }
  return "";
}

function attachBlockTooltip({
  anchorEl,
  helpContainer,
  block,
  level,
  branch = "main",
  scopeItem = null,
  scopeBranch = null,
}) {
  const initialInfo = getBlockExplanation(block, { level, branch });
  if (!initialInfo) return null;

  const idNum = tipCounter++;
  const tipId = `blk-tip-${idNum}`;
  const anchorName = `--blk-anc-${idNum}`;
  anchorEl.style.setProperty("anchor-name", anchorName);

  const helpBtn = document.createElement("button");
  helpBtn.type = "button";
  helpBtn.className = "blk-help-btn";
  helpBtn.textContent = "?";
  helpBtn.setAttribute("popovertarget", tipId);
  helpBtn.setAttribute("popovertargetaction", "show");
  helpBtn.setAttribute("interestfor", tipId);
  helpBtn.setAttribute("aria-expanded", "false");
  helpBtn.setAttribute("aria-label", t("blk.tip_aria", { badge: initialInfo.badge }));
  helpBtn.addEventListener("pointerdown", (e) => e.stopPropagation());

  const tooltip = document.createElement("div");
  tooltip.id = tipId;
  tooltip.className = "blk-tooltip";
  tooltip.setAttribute("popover", "hint");
  tooltip.setAttribute("role", "tooltip");
  tooltip.style.setProperty("position-anchor", anchorName);

  const inner = document.createElement("div");
  inner.className = "blk-tooltip-inner";
  const badgeEl = document.createElement("strong");
  badgeEl.className = "blk-tip-badge";
  const textEl = document.createElement("span");
  textEl.className = "blk-tip-text";
  inner.append(badgeEl, textEl);
  tooltip.append(inner);

  const refreshText = () => {
    const info = getBlockExplanation(block, { level, branch });
    if (!info) return;
    badgeEl.textContent = info.badge;
    textEl.textContent = info.text;
  };
  refreshText();

  helpContainer.append(helpBtn, tooltip);

  let openTimer = null;
  let closeTimer = null;

  const clearTimers = () => {
    if (openTimer) {
      window.clearTimeout(openTimer);
      openTimer = null;
    }
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
  };

  const setScope = (active) => {
    if (!scopeItem) return;
    if (active) {
      scopeItem.dataset.scopeHighlight = scopeBranch || "loop";
    } else if (scopeItem.dataset.scopeHighlight === (scopeBranch || "loop")) {
      delete scopeItem.dataset.scopeHighlight;
    }
  };

  const openTip = () => {
    if (document.documentElement.classList.contains("is-dragging-block")) return;
    const active = document.activeElement;
    if (active && anchorEl.contains(active) && (active.tagName === "INPUT" || active.tagName === "SELECT")) {
      return;
    }
    if (activeHoverTip && activeHoverTip !== tooltip) {
      safeHidePopover(activeHoverTip);
    }
    refreshText();
    positionTooltipFallback(tooltip, anchorEl);
    activeHoverTip = tooltip;
    safeShowPopover(tooltip);
    setScope(true);
  };

  const scheduleOpen = () => {
    clearTimers();
    // Sin retardo si otro aviso estaba recién abierto (facilita recorrer varios bloques seguidos)
    const fast = Boolean(activeHoverTip) || Date.now() - lastTipClosedAt < 350;
    openTimer = window.setTimeout(openTip, fast ? 30 : 120);
  };

  const scheduleClose = () => {
    clearTimers();
    closeTimer = window.setTimeout(() => {
      safeHidePopover(tooltip);
      setScope(false);
    }, 150);
  };

  helpBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    clearTimers();
    refreshText();
    positionTooltipFallback(tooltip, anchorEl);
    activeHoverTip = tooltip;
    setScope(true);
  });

  tooltip.addEventListener("toggle", (e) => {
    setScope(e.newState === "open");
  });

  // Hover en la fila del bloque y en el propio tooltip (WCAG 1.4.13 Hoverable)
  anchorEl.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "touch") return;
    setScope(true);
    scheduleOpen();
  });
  anchorEl.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "touch") return;
    scheduleClose();
  });
  tooltip.addEventListener("pointerenter", () => clearTimers());
  tooltip.addEventListener("pointerleave", () => scheduleClose());

  // Al entrar a escribir en un campo de texto/número/select, ocultar tooltip (WCAG 2.4.11)
  anchorEl.addEventListener("focusin", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) {
      clearTimers();
      safeHidePopover(tooltip);
    }
  });

  return { tooltip, refreshText };
}

export function ensureBlockIds(blocks = []) {
  return blocks.map((b) => {
    const copy = { ...b, uid: b.uid || `blk-${uidCounter++}` };
    if (Array.isArray(b.children)) copy.children = ensureBlockIds(b.children);
    if (Array.isArray(b.elseChildren)) copy.elseChildren = ensureBlockIds(b.elseChildren);
    return copy;
  });
}

export function cloneBlockWithFreshIds(block) {
  const copy = { ...block, uid: `blk-${uidCounter++}` };
  if (Array.isArray(block.children)) {
    copy.children = block.children.map(cloneBlockWithFreshIds);
  }
  if (Array.isArray(block.elseChildren)) {
    copy.elseChildren = block.elseChildren.map(cloneBlockWithFreshIds);
  }
  return copy;
}

/** Busca y reemplaza el primer bloque hueco (slot) o devuelve false si no hay ninguno */
export function fillFirstSlot(blocks, replacementBlock, targetUid = null) {
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "slot" && (!targetUid || b.uid === targetUid)) {
      const filled = cloneBlockWithFreshIds(replacementBlock);
      filled.filledFromSlot = b.slotId || b.uid;
      blocks[i] = filled;
      return true;
    }
    if (b.filledFromSlot && targetUid && b.uid === targetUid) {
      const filled = cloneBlockWithFreshIds(replacementBlock);
      filled.filledFromSlot = b.filledFromSlot;
      blocks[i] = filled;
      return true;
    }
    if (Array.isArray(b.children) && fillFirstSlot(b.children, replacementBlock, targetUid)) {
      return true;
    }
    if (Array.isArray(b.elseChildren) && fillFirstSlot(b.elseChildren, replacementBlock, targetUid)) {
      return true;
    }
  }
  return false;
}

export function clearFilledSlot(blocks, uid, placeholderText = "Toca un bloque abajo para colocarlo aquí") {
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.uid === uid && b.filledFromSlot) {
      blocks[i] = {
        uid: `blk-${uidCounter++}`,
        type: "slot",
        slotId: b.filledFromSlot,
        hint: placeholderText,
      };
      return true;
    }
    if (Array.isArray(b.children) && clearFilledSlot(b.children, uid, placeholderText)) return true;
    if (Array.isArray(b.elseChildren) && clearFilledSlot(b.elseChildren, uid, placeholderText)) return true;
  }
  return false;
}

export function findContainerAndIndex(blocks, uid) {
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].uid === uid) return { list: blocks, index: i };
    if (Array.isArray(blocks[i].children)) {
      const nested = findContainerAndIndex(blocks[i].children, uid);
      if (nested) return nested;
    }
    if (Array.isArray(blocks[i].elseChildren)) {
      const nestedElse = findContainerAndIndex(blocks[i].elseChildren, uid);
      if (nestedElse) return nestedElse;
    }
  }
  return null;
}

export function hasEmptySlot(blocks = []) {
  for (const b of blocks) {
    if (b.type === "slot") return true;
    if (Array.isArray(b.children) && hasEmptySlot(b.children)) return true;
    if (Array.isArray(b.elseChildren) && hasEmptySlot(b.elseChildren)) return true;
  }
  return false;
}

export function flattenBlocks(blocks = []) {
  const out = [];
  for (const b of blocks) {
    out.push(b);
    if (Array.isArray(b.children)) out.push(...flattenBlocks(b.children));
    if (Array.isArray(b.elseChildren)) out.push(...flattenBlocks(b.elseChildren));
  }
  return out;
}

/** Devuelve el primer bucle o rama condicional vacía (para sugerencias en Nivel 3) */
export function findEmptyContainerBranch(blocks = []) {
  for (const b of blocks) {
    const shape = BLOCK_DEFS[b.type]?.shape;
    if (shape === "c-block") {
      if (!Array.isArray(b.children) || b.children.length === 0) {
        return { block: b, branch: "children", kind: "loop" };
      }
      const nested = findEmptyContainerBranch(b.children);
      if (nested) return nested;
    } else if (shape === "e-block") {
      if (!Array.isArray(b.children) || b.children.length === 0) {
        return { block: b, branch: "children", kind: "if_then" };
      }
      const nestedThen = findEmptyContainerBranch(b.children);
      if (nestedThen) return nestedThen;
      if (!Array.isArray(b.elseChildren) || b.elseChildren.length === 0) {
        return { block: b, branch: "elseChildren", kind: "if_else" };
      }
      const nestedElse = findEmptyContainerBranch(b.elseChildren);
      if (nestedElse) return nestedElse;
    }
  }
  return null;
}

function createSelect(options, value, editable, ariaLabel, onChange) {
  if (!editable) {
    const pill = document.createElement("span");
    pill.className = "blk-pill";
    pill.textContent = tOption(value);
    return pill;
  }
  const sel = document.createElement("select");
  sel.className = "blk-input blk-select";
  sel.setAttribute("aria-label", ariaLabel);
  const fullOptions = options.includes(value) ? options : [value, ...options];
  for (const opt of fullOptions) {
    const o = document.createElement("option");
    o.value = opt;
    o.textContent = tOption(opt);
    if (opt === value) o.selected = true;
    sel.append(o);
  }
  sel.addEventListener("change", (e) => onChange(e.target.value));
  sel.addEventListener("pointerdown", (e) => e.stopPropagation());
  return sel;
}

function createNumberInput(value, editable, ariaLabel, { min = -240, max = 240, step = 1 } = {}, onChange) {
  if (!editable) {
    const pill = document.createElement("span");
    pill.className = "blk-pill blk-pill-num";
    pill.textContent = String(value);
    return pill;
  }
  const inp = document.createElement("input");
  inp.type = "number";
  inp.className = "blk-input blk-num";
  inp.value = String(value);
  inp.min = String(min);
  inp.max = String(max);
  inp.step = String(step);
  inp.setAttribute("aria-label", ariaLabel);
  inp.addEventListener("change", (e) => {
    const num = Number(e.target.value);
    if (!Number.isNaN(num)) onChange(num);
  });
  inp.addEventListener("pointerdown", (e) => e.stopPropagation());
  return inp;
}

function createTextInput(value, editable, ariaLabel, onChange) {
  if (!editable) {
    const pill = document.createElement("span");
    pill.className = "blk-pill blk-pill-text";
    pill.textContent = value;
    return pill;
  }
  const inp = document.createElement("input");
  inp.type = "text";
  inp.className = "blk-input blk-text";
  inp.value = String(value ?? "");
  inp.maxLength = 90;
  inp.setAttribute("aria-label", ariaLabel);
  inp.addEventListener("input", (e) => onChange(e.target.value));
  inp.addEventListener("pointerdown", (e) => e.stopPropagation());
  return inp;
}

function buildBlockHeaderContent(block, editable, onMutate, storyOptions = null) {
  const backdropOpts = storyOptions?.backdrops || BACKDROP_OPTIONS;
  const costumeOpts = storyOptions?.costumes || COSTUME_OPTIONS;
  const soundOpts = storyOptions?.sounds || SOUND_OPTIONS;
  const actionOpts = storyOptions?.customActions || CUSTOM_ACTION_OPTIONS;
  const condOpts = storyOptions?.conditions || CONDITION_OPTIONS;
  const msgOpts = storyOptions?.messages || MESSAGE_OPTIONS;
  const frag = document.createDocumentFragment();
  const txt = (s) => {
    const sp = document.createElement("span");
    sp.className = "blk-label";
    sp.textContent = s;
    return sp;
  };
  const hex = (val, options, ariaLabel, key) => {
    const wrap = document.createElement("span");
    wrap.className = "blk-hex";
    wrap.append(createSelect(options, val, editable, ariaLabel, (v) => onMutate(key, v)));
    return wrap;
  };

  switch (block.type) {
    case "when_flag":
      frag.append(txt(t("blk.when_flag")));
      {
        const flag = document.createElement("span");
        flag.className = "blk-flag-icon";
        flag.textContent = "⚑";
        flag.setAttribute("aria-hidden", "true");
        frag.append(flag);
      }
      break;
    case "when_receive":
      frag.append(
        txt(t("blk.when_receive")),
        createSelect(msgOpts, block.message || msgOpts[0], editable, t("blk.when_receive"), (v) =>
          onMutate("message", v)
        )
      );
      break;
    case "broadcast":
      frag.append(
        txt(t("blk.broadcast")),
        createSelect(msgOpts, block.message || msgOpts[0], editable, t("blk.broadcast"), (v) =>
          onMutate("message", v)
        )
      );
      break;
    case "wait":
      frag.append(
        txt(t("blk.wait")),
        createNumberInput(block.seconds ?? 1, editable, t("blk.seconds"), { min: 0, max: 10, step: 0.5 }, (v) =>
          onMutate("seconds", v)
        ),
        txt(t("blk.seconds"))
      );
      if (block.waitFor) {
        const tag = document.createElement("span");
        tag.className = "blk-wait-tag";
        tag.textContent = `⏳ ${tStory(block.waitFor)}`;
        frag.append(tag);
      }
      break;
    case "repeat":
      frag.append(
        txt(t("blk.repeat")),
        createNumberInput(block.times ?? 3, editable, t("blk.repeat"), { min: 0, max: 12, step: 1 }, (v) =>
          onMutate("times", v)
        ),
        txt(t("blk.times"))
      );
      break;
    case "repeat_until":
      frag.append(
        txt(t("blk.repeat_until")),
        hex(block.condition || condOpts[0], condOpts, t("blk.repeat_until"), "condition")
      );
      break;
    case "forever":
      frag.append(txt(t("blk.forever")));
      break;
    case "if_else":
      frag.append(
        txt(t("blk.if")),
        hex(block.condition || condOpts[0], condOpts, t("blk.if"), "condition"),
        txt(t("blk.then"))
      );
      break;
    case "stop_all":
      frag.append(txt(t("blk.stop")), createSelect(["todos"], "todos", false, t("blk.stop"), () => {}));
      break;
    case "go_to":
      frag.append(
        txt(t("blk.go_to_x")),
        createNumberInput(block.x ?? 0, editable, "X", { min: -220, max: 220, step: 10 }, (v) =>
          onMutate("x", v)
        ),
        txt(t("blk.y")),
        createNumberInput(block.y ?? 0, editable, "Y", { min: -120, max: 120, step: 10 }, (v) =>
          onMutate("y", v)
        )
      );
      break;
    case "move_steps":
      frag.append(
        txt(t("blk.move")),
        createNumberInput(block.steps ?? 20, editable, t("blk.steps"), { min: -60, max: 60, step: 5 }, (v) =>
          onMutate("steps", v)
        ),
        txt(t("blk.steps"))
      );
      break;
    case "glide":
      frag.append(
        txt(t("blk.glide_in")),
        createNumberInput(block.seconds ?? 1.5, editable, t("blk.seconds"), { min: 0.5, max: 5, step: 0.5 }, (v) =>
          onMutate("seconds", v)
        ),
        txt(t("blk.secs_to_x")),
        createNumberInput(block.x ?? 140, editable, "X", { min: -220, max: 220, step: 10 }, (v) =>
          onMutate("x", v)
        ),
        txt(t("blk.y")),
        createNumberInput(block.y ?? 0, editable, "Y", { min: -120, max: 120, step: 10 }, (v) =>
          onMutate("y", v)
        )
      );
      break;
    case "set_backdrop":
      frag.append(
        txt(t("blk.set_backdrop")),
        createSelect(backdropOpts, block.backdrop || backdropOpts[0], editable, t("blk.set_backdrop"), (v) =>
          onMutate("backdrop", v)
        )
      );
      break;
    case "show":
      frag.append(txt(t("blk.show")));
      break;
    case "hide":
      frag.append(txt(t("blk.hide")));
      break;
    case "set_costume":
      frag.append(
        txt(t("blk.set_costume")),
        createSelect(costumeOpts, block.costume || "normal", editable, t("blk.set_costume"), (v) =>
          onMutate("costume", v)
        )
      );
      break;
    case "say": {
      const displaySay = block._customText ? block.text : tStory(block.text || "¡Hola!");
      frag.append(
        txt(t("blk.say")),
        createTextInput(displaySay, editable, t("blk.say"), (v) => {
          block._customText = true;
          onMutate("text", v);
        }),
        txt(t("blk.for")),
        createNumberInput(block.seconds ?? 2, editable, t("blk.secs"), { min: 0.5, max: 6, step: 0.5 }, (v) =>
          onMutate("seconds", v)
        ),
        txt(t("blk.secs"))
      );
      break;
    }
    case "think": {
      const displayThink = block._customText ? block.text : tStory(block.text || "Mmm...");
      frag.append(
        txt(t("blk.think")),
        createTextInput(displayThink, editable, t("blk.think"), (v) => {
          block._customText = true;
          onMutate("text", v);
        }),
        txt(t("blk.for")),
        createNumberInput(block.seconds ?? 2, editable, t("blk.secs"), { min: 0.5, max: 6, step: 0.5 }, (v) =>
          onMutate("seconds", v)
        ),
        txt(t("blk.secs"))
      );
      break;
    }
    case "play_sound":
      frag.append(
        txt(t("blk.play_sound")),
        createSelect(soundOpts, block.sound || soundOpts[0], editable, t("blk.play_sound"), (v) => onMutate("sound", v))
      );
      break;
    case "play_sound_until":
      frag.append(
        txt(t("blk.play_sound_until_a")),
        createSelect(soundOpts, block.sound || soundOpts[0], editable, t("blk.play_sound_until_a"), (v) => onMutate("sound", v)),
        txt(t("blk.play_sound_until_b"))
      );
      break;
    case "custom_action":
      frag.append(
        createSelect(actionOpts, block.action || actionOpts[0], editable, t("rt.action"), (v) =>
          onMutate("action", v)
        )
      );
      break;
    case "slot":
      frag.append(txt(block.hint ? tStory(block.hint) : t("blk.slot_default")));
      break;
    default:
      frag.append(txt(block.type));
  }
  return frag;
}

export function describeBlockShort(block) {
  switch (block.type) {
    case "when_flag": return `${t("blk.when_flag")} ⚑`;
    case "when_receive": return `${t("blk.when_receive")} ${tOption(block.message)}`;
    case "broadcast": return `${t("blk.broadcast")} ${tOption(block.message)}`;
    case "set_backdrop": return `${t("blk.set_backdrop")} ${tOption(block.backdrop)}`;
    case "set_costume": return `${t("blk.set_costume")} ${tOption(block.costume)}`;
    case "say": return `${t("blk.say")} ${block._customText ? block.text : tStory(block.text)}`;
    case "think": return `${t("blk.think")} ${block._customText ? block.text : tStory(block.text)}`;
    case "move_steps": return `${t("blk.move")} ${block.steps} ${t("blk.steps")}`;
    case "play_sound": return `${t("blk.play_sound")} ${tOption(block.sound)}`;
    case "custom_action": return tOption(block.action);
    case "repeat": return `${t("blk.repeat")} ${block.times} ${t("blk.times")}`;
    case "repeat_until": return `${t("blk.repeat_until")} ${tOption(block.condition)}`;
    case "stop_all": return `${t("blk.stop")} ${t("blk.all")}`;
    default: return BLOCK_DEFS[block.type]?.label || block.type;
  }
}

/**
 * Renderiza una pila de bloques interactiva con arrastre vertical accesible (Pointer Events + FLIP + moveBefore)
 * y botones ↑/↓/✕.
 */
export function renderBlockStack({
  container,
  blocks,
  level = 1,
  allowReorder = false,
  allowDelete = false,
  allowEdit = false,
  storyOptions = null,
  selectedSlotUid = null,
  insertTarget = null,
  nudgeEmptyUid = null,
  liveRegion = null,
  onSelectSlot = null,
  onChange = null,
  onValueChange = null,
  onAddInsideContainer = null,
}) {
  installBlockTooltipInfra();
  if (activeHoverTip) safeHidePopover(activeHoverTip);

  container.innerHTML = "";
  const listEl = document.createElement("div");
  listEl.className = "block-list";
  listEl.dataset.level = String(level);
  listEl.setAttribute("role", "list");
  container.append(listEl);

  const announce = (msg) => {
    if (!liveRegion) return;
    liveRegion.textContent = "";
    window.setTimeout(() => {
      liveRegion.textContent = msg;
    }, 60);
  };

  const renderListInto = (parentEl, listArr, isNested = false) => {
    listArr.forEach((block, index) => {
      const def = BLOCK_DEFS[block.type] || { cat: "custom", shape: "stack" };
      const isHat = def.shape === "hat";
      const isSlot = block.type === "slot";
      const isContainer = def.shape === "c-block" || def.shape === "e-block";
      const isFilledSlot = Boolean(block.filledFromSlot);
      const canMove = allowReorder && !isHat && !isSlot && !block.locked;
      const canDeleteBlock = (allowDelete && !isHat && !block.locked) || isFilledSlot;
      const canEditBlock = (allowEdit || level >= 2) && !block.locked && !isSlot;

      const item = document.createElement("div");
      item.className = `scratch-block cat-${def.cat} shape-${def.shape}`;
      item.dataset.uid = block.uid;
      item.dataset.type = block.type;
      item.setAttribute("role", "listitem");
      if (isFilledSlot) item.classList.add("is-filled-slot");
      if (isSlot && selectedSlotUid === block.uid) item.classList.add("is-selected-slot");

      const row = document.createElement("div");
      row.className = "blk-row";

      // Referencias opcionales a las etiquetas de alcance para refresco en vivo al editar
      let mainScopeChip = null;
      let elseScopeChip = null;

      // Asa dedicada para arrastrar (solo en la zona táctil del asa: touch-action: none)
      if (canMove) {
        const handle = document.createElement("button");
        handle.type = "button";
        handle.className = "block-drag-handle";
        handle.textContent = "⋮⋮";
        handle.title = t("blk.drag_title");
        handle.setAttribute("aria-label", t("blk.drag_aria", { desc: describeBlockShort(block) }));
        attachVerticalDrag({
          handle,
          item,
          listEl: parentEl,
          listArr,
          onReordered: (newIndex) => {
            soundEngine.playEffect("snap");
            announce(t("blk.moved_sr", { desc: describeBlockShort(block), pos: newIndex + 1 }));
            onChange?.();
          },
          announce,
        });
        row.append(handle);
      }

      const content = document.createElement("div");
      content.className = "blk-content";
      content.append(
        buildBlockHeaderContent(block, canEditBlock, (key, val) => {
          block[key] = val;
          if (mainScopeChip) mainScopeChip.textContent = getScopeChipText(block, "then");
          if (elseScopeChip) elseScopeChip.textContent = getScopeChipText(block, "else");
          // No reconstruir el DOM al editar texto/números/select para mantener intacto el cursor
          if (onValueChange) {
            onValueChange(block, key, val);
          } else {
            onChange?.();
          }
        }, storyOptions)
      );
      row.append(content);

      // Insignia de contador vivo durante la ejecución
      const badge = document.createElement("span");
      badge.className = "blk-run-badge";
      badge.hidden = true;
      row.append(badge);

      // Controles accesibles ? / ↑ / ↓ / ✕ (también táctiles)
      const actions = document.createElement("div");
      actions.className = "blk-actions";

      attachBlockTooltip({
        anchorEl: row,
        helpContainer: actions,
        block,
        level,
        branch: "main",
        scopeItem: isContainer ? item : null,
        scopeBranch: def.shape === "e-block" ? "then" : isContainer ? "loop" : null,
      });

      if (canMove) {
        const minIdx = listArr[0] && BLOCK_DEFS[listArr[0].type]?.shape === "hat" ? 1 : 0;
        const upBtn = document.createElement("button");
        upBtn.type = "button";
        upBtn.className = "blk-ctrl-btn";
        upBtn.dataset.moveDir = "up";
        upBtn.textContent = "↑";
        upBtn.title = t("blk.up_title");
        upBtn.disabled = index <= minIdx;
        upBtn.setAttribute("aria-label", t("blk.up_aria", { desc: describeBlockShort(block) }));
        upBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (index <= minIdx) return;
          const prev = listArr[index - 1];
          listArr[index - 1] = block;
          listArr[index] = prev;
          soundEngine.playEffect("snap");
          announce(t("blk.up_sr", { desc: describeBlockShort(block), pos: index }));
          onChange?.({ focusUid: block.uid, focusDir: index - 1 <= minIdx ? "down" : "up" });
        });

        const downBtn = document.createElement("button");
        downBtn.type = "button";
        downBtn.className = "blk-ctrl-btn";
        downBtn.dataset.moveDir = "down";
        downBtn.textContent = "↓";
        downBtn.title = t("blk.down_title");
        downBtn.disabled = index >= listArr.length - 1;
        downBtn.setAttribute("aria-label", t("blk.down_aria", { desc: describeBlockShort(block) }));
        downBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (index >= listArr.length - 1) return;
          const next = listArr[index + 1];
          listArr[index + 1] = block;
          listArr[index] = next;
          soundEngine.playEffect("snap");
          announce(t("blk.down_sr", { desc: describeBlockShort(block), pos: index + 2 }));
          onChange?.({ focusUid: block.uid, focusDir: index + 1 >= listArr.length - 1 ? "up" : "down" });
        });
        actions.append(upBtn, downBtn);
      }

      if (canDeleteBlock) {
        const rmBtn = document.createElement("button");
        rmBtn.type = "button";
        rmBtn.className = "blk-ctrl-btn blk-ctrl-rm";
        rmBtn.textContent = isFilledSlot ? "↺" : "✕";
        rmBtn.title = isFilledSlot ? t("blk.clear_slot_title") : t("blk.rm_title");
        rmBtn.setAttribute(
          "aria-label",
          isFilledSlot ? t("blk.clear_slot_aria") : t("blk.rm_aria", { desc: describeBlockShort(block) })
        );
        rmBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          soundEngine.playEffect("snap");
          if (isFilledSlot) {
            listArr[index] = {
              uid: `blk-${uidCounter++}`,
              type: "slot",
              slotId: block.filledFromSlot,
              hint: t("blk.slot_retry"),
            };
          } else {
            listArr.splice(index, 1);
          }
          onChange?.();
        });
        actions.append(rmBtn);
      }

      if (actions.childNodes.length) row.append(actions);
      item.append(row);

      if (isSlot) {
        item.tabIndex = 0;
        item.addEventListener("click", () => {
          onSelectSlot?.(block.uid);
        });
        item.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelectSlot?.(block.uid);
          }
        });
      }

      // Bloques C (repetir / repetir hasta que / por siempre) y E (si... entonces / si no)
      if (isContainer) {
        const mouth = document.createElement("div");
        mouth.className = `blk-mouth ${def.shape === "e-block" ? "blk-mouth-then" : "blk-mouth-loop"}`;
        mouth.setAttribute("role", "list");
        if (!Array.isArray(block.children)) block.children = [];
        renderListInto(mouth, block.children, true);

        const scopeLabelText = getScopeChipText(block, "then");
        if (scopeLabelText) {
          mainScopeChip = document.createElement("div");
          mainScopeChip.className = `blk-scope-chip ${def.shape === "e-block" ? "is-then" : "is-loop"}`;
          mainScopeChip.textContent = scopeLabelText;
          mouth.append(mainScopeChip);
        }

        if (level === 3 && onAddInsideContainer) {
          const isTarget = insertTarget?.containerUid === block.uid && insertTarget?.branch === "children";
          const isEmpty = block.children.length === 0;
          const isNudged = isEmpty && nudgeEmptyUid === block.uid;
          const addHint = document.createElement("button");
          addHint.type = "button";
          addHint.className = `blk-mouth-add${isTarget ? " is-active-target" : isEmpty ? " is-empty-hint" : ""}${isNudged ? " is-empty-nudge" : ""}`;
          addHint.textContent = isTarget
            ? t("blk.add_inside_target")
            : isEmpty
              ? t("blk.add_inside_empty")
              : t("blk.add_inside");
          addHint.addEventListener("click", (e) => {
            e.stopPropagation();
            onAddInsideContainer(block.uid, "children");
          });
          mouth.append(addHint);
        }

        // Mantener el resaltado de bloque contenedor al recorrer su interior
        const topBranchName = def.shape === "e-block" ? "then" : "loop";
        mouth.addEventListener("pointerenter", (e) => {
          if (e.pointerType !== "touch") item.dataset.scopeHighlight = topBranchName;
        });
        mouth.addEventListener("pointerleave", (e) => {
          if (e.pointerType !== "touch" && item.dataset.scopeHighlight === topBranchName) {
            delete item.dataset.scopeHighlight;
          }
        });

        item.append(mouth);

        if (def.shape === "e-block") {
          const elseBar = document.createElement("div");
          elseBar.className = "blk-else-bar";
          const elseText = document.createElement("span");
          elseText.textContent = t("blk.else");
          const elseActions = document.createElement("div");
          elseActions.className = "blk-actions";
          elseBar.append(elseText, elseActions);

          attachBlockTooltip({
            anchorEl: elseBar,
            helpContainer: elseActions,
            block,
            level,
            branch: "else",
            scopeItem: item,
            scopeBranch: "else",
          });
          item.append(elseBar);

          const elseMouth = document.createElement("div");
          elseMouth.className = "blk-mouth blk-mouth-else";
          elseMouth.setAttribute("role", "list");
          if (!Array.isArray(block.elseChildren)) block.elseChildren = [];
          renderListInto(elseMouth, block.elseChildren, true);

          elseScopeChip = document.createElement("div");
          elseScopeChip.className = "blk-scope-chip is-else";
          elseScopeChip.textContent = getScopeChipText(block, "else");
          elseMouth.append(elseScopeChip);

          if (level === 3 && onAddInsideContainer) {
            const isElseTarget = insertTarget?.containerUid === block.uid && insertTarget?.branch === "elseChildren";
            const isElseEmpty = block.elseChildren.length === 0;
            const isElseNudged = isElseEmpty && nudgeEmptyUid === block.uid;
            const addElse = document.createElement("button");
            addElse.type = "button";
            addElse.className = `blk-mouth-add${isElseTarget ? " is-active-target" : isElseEmpty ? " is-empty-hint" : ""}${isElseNudged ? " is-empty-nudge" : ""}`;
            addElse.textContent = isElseTarget
              ? t("blk.add_else_target")
              : isElseEmpty
                ? t("blk.add_else_empty")
                : t("blk.add_else");
            addElse.addEventListener("click", (e) => {
              e.stopPropagation();
              onAddInsideContainer(block.uid, "elseChildren");
            });
            elseMouth.append(addElse);
          }

          elseMouth.addEventListener("pointerenter", (e) => {
            if (e.pointerType !== "touch") item.dataset.scopeHighlight = "else";
          });
          elseMouth.addEventListener("pointerleave", (e) => {
            if (e.pointerType !== "touch" && item.dataset.scopeHighlight === "else") {
              delete item.dataset.scopeHighlight;
            }
          });

          item.append(elseMouth);
        }

        const foot = document.createElement("div");
        foot.className = `blk-c-foot${block.type === "forever" ? " is-cap-foot" : ""}`;
        if (def.shape === "c-block") {
          foot.innerHTML = `<span class="blk-loop-arrow" aria-hidden="true">↺</span>`;
          foot.addEventListener("pointerenter", (e) => {
            if (e.pointerType !== "touch") item.dataset.scopeHighlight = "loop";
          });
          foot.addEventListener("pointerleave", (e) => {
            if (e.pointerType !== "touch" && item.dataset.scopeHighlight === "loop") {
              delete item.dataset.scopeHighlight;
            }
          });
        }
        item.append(foot);
      }

      if (block.note) {
        const note = document.createElement("div");
        note.className = "blk-note";
        note.textContent = `💡 ${tStory(block.note)}`;
        item.append(note);
      }

      parentEl.append(item);
    });
  };

  renderListInto(listEl, blocks, false);
  return listEl;
}

/**
 * Arrastre vertical de un solo eje siguiendo las pautas modernas:
 * - Captura de puntero única (pointerId)
 * - Punto medio de layout para calcular el destino (sin elementFromPoint)
 * - Marcador de destino en el contenedor con data-drop y propiedades CSS
 * - Movimiento atómico con moveBefore() (con fallback a before()/append())
 * - Animación FLIP respetando prefers-reduced-motion
 */
function attachVerticalDrag({ handle, item, listEl, listArr, onReordered, announce }) {
  const prefersReduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  handle.addEventListener("pointerdown", (startEvt) => {
    if (startEvt.button !== 0 && startEvt.pointerType === "mouse") return;
    startEvt.preventDefault();

    const activePointerId = startEvt.pointerId;
    const startY = startEvt.clientY;
    const startScroll = listEl.scrollTop;
    const startIndex = Array.from(listEl.children).indexOf(item);
    if (startIndex < 0) return;

    const minIndex = listArr[0] && BLOCK_DEFS[listArr[0].type]?.shape === "hat" ? 1 : 0;
    let targetRefNode = item.nextElementSibling;
    let isDragging = true;

    try {
      handle.setPointerCapture(activePointerId);
    } catch {
      // Continuar
    }

    document.documentElement.classList.add("is-dragging-block");
    item.classList.add("is-lifted");
    listEl.dataset.drop = "active";

    const updateMarker = (clientY) => {
      const listRect = listEl.getBoundingClientRect();
      const clampedY = Math.max(listRect.top, Math.min(listRect.bottom, clientY));
      const relY = clampedY - listRect.top + listEl.scrollTop - listEl.clientTop;

      const siblings = Array.from(listEl.children).filter(
        (el) => el.classList.contains("scratch-block")
      );
      let ref = null;
      for (let i = minIndex; i < siblings.length; i++) {
        const sib = siblings[i];
        if (sib === item) continue;
        const mid = sib.offsetTop + sib.offsetHeight / 2;
        if (relY < mid) {
          ref = sib;
          break;
        }
      }
      targetRefNode = ref;

      // Omitir marcador si cae en el mismo sitio (no-op)
      const isNoOp = ref === item.nextElementSibling || (ref === null && item === siblings[siblings.length - 1]);
      if (isNoOp) {
        delete listEl.dataset.drop;
        return;
      }

      listEl.dataset.drop = "active";
      let lineY;
      if (ref) {
        const r = ref.getBoundingClientRect();
        lineY = r.top - 2;
      } else {
        const last = siblings[siblings.length - 1];
        lineY = last.getBoundingClientRect().bottom + 2;
      }
      listEl.style.setProperty("--drop-x", `${listRect.left + 6}px`);
      listEl.style.setProperty("--drop-y", `${lineY}px`);
      listEl.style.setProperty("--drop-w", `${Math.max(120, listRect.width - 12)}px`);
      listEl.style.setProperty("--drop-h", "4px");
    };

    const onMove = (e) => {
      if (!isDragging || e.pointerId !== activePointerId) return;
      const dy = e.clientY - startY + (listEl.scrollTop - startScroll);
      item.style.translate = `0 ${dy}px`;
      updateMarker(e.clientY);
    };

    const cleanup = (cancelled = false) => {
      if (!isDragging) return;
      isDragging = false;
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onCancel);
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("is-dragging-block");
      delete listEl.dataset.drop;
      listEl.style.removeProperty("--drop-x");
      listEl.style.removeProperty("--drop-y");
      listEl.style.removeProperty("--drop-w");
      listEl.style.removeProperty("--drop-h");

      if (cancelled) {
        const beforeRect = item.getBoundingClientRect();
        item.style.translate = "";
        item.classList.remove("is-lifted");
        if (!prefersReduced()) {
          const afterRect = item.getBoundingClientRect();
          const dy = beforeRect.top - afterRect.top;
          if (Math.abs(dy) > 1) {
            item.animate([{ translate: `0 ${dy}px` }, { translate: "0 0" }], {
              duration: 180,
              easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
            });
          }
        }
        announce?.(t("blk.drag_cancelled"));
        return;
      }

      const siblings = Array.from(listEl.children).filter((el) => el.classList.contains("scratch-block"));
      const isNoOp =
        targetRefNode === item.nextElementSibling ||
        (targetRefNode === null && item === siblings[siblings.length - 1]);

      const beforeRects = new Map();
      for (const s of siblings) beforeRects.set(s, s.getBoundingClientRect());

      item.getAnimations?.().forEach((a) => a.finish());
      item.style.translate = "";
      item.classList.remove("is-lifted");

      if (!isNoOp) {
        // Mover atómicamente en el DOM (moveBefore con fallback seguro)
        if ("moveBefore" in Element.prototype) {
          listEl.moveBefore(item, targetRefNode);
        } else if (targetRefNode) {
          targetRefNode.before(item);
        } else {
          listEl.append(item);
        }

        // Sincronizar orden real en listArr
        const uidOrder = Array.from(listEl.children)
          .filter((el) => el.classList.contains("scratch-block"))
          .map((el) => el.dataset.uid);
        const byUid = new Map(listArr.map((b) => [b.uid, b]));
        const reordered = uidOrder.map((u) => byUid.get(u)).filter(Boolean);
        listArr.splice(0, listArr.length, ...reordered);

        // Animación FLIP
        if (!prefersReduced()) {
          for (const s of siblings) {
            const oldR = beforeRects.get(s);
            const newR = s.getBoundingClientRect();
            const dy = oldR.top - newR.top;
            if (Math.abs(dy) > 1) {
              s.animate([{ translate: `0 ${dy}px` }, { translate: "0 0" }], {
                duration: 200,
                easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
              });
            }
          }
        }

        const newIdx = listArr.findIndex((b) => b.uid === item.dataset.uid);
        onReordered?.(newIdx);
      }
    };

    const onUp = (e) => {
      if (e.pointerId !== activePointerId) return;
      cleanup(false);
    };
    const onCancel = (e) => {
      if (e.pointerId !== activePointerId) return;
      cleanup(true);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cleanup(true);
      }
    };

    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onCancel);
    document.addEventListener("keydown", onKey);
  });
}

/** Renderiza un mini-bloque de la paleta (tocable con 1 clic para 1.º de Primaria) */
export function renderPaletteBlock(blockTemplate, onPick) {
  const def = BLOCK_DEFS[blockTemplate.type] || { cat: "custom", shape: "stack" };
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `palette-block cat-${def.cat} shape-${def.shape}`;
  btn.append(buildBlockHeaderContent(blockTemplate, false, () => {}));
  btn.addEventListener("click", () => {
    soundEngine.playEffect("snap");
    onPick(blockTemplate);
  });
  return btn;
}
