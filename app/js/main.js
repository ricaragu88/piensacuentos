/**
 * Controlador principal de Piensacuentos (MagicSTEAM).
 */

import { CATALOGO_CUENTOS } from "../cuentos/catalogo.js";
import { store } from "./storage.js";
import { soundEngine } from "./speech-audio.js";
import { renderStageSvg } from "./stage-svg.js";
import {
  BLOCK_DEFS,
  ensureBlockIds,
  cloneBlockWithFreshIds,
  describeBlockShort,
  fillFirstSlot,
  findContainerAndIndex,
  findEmptyContainerBranch,
  renderBlockStack,
  renderPaletteBlock,
} from "./block-engine.js";
import { StoryRuntime } from "./story-runtime.js";
import { initTutorialModal } from "./tutorial.js";
import { initPrintBookModal } from "./print-book.js";
import { trackImpactEvent, fetchImpactSummary } from "./impact.js";
import {
  getLang,
  isEn,
  setLang,
  registerStoryTranslations,
  applyStaticDomTranslations,
  t,
  tCatalogItem,
  tActorName,
  tStory,
} from "./i18n.js";

const SPEED_SCALES = {
  paso: 0.24,
  lento: 2.0,
  normal: 1.25,
  rapido: 0.65,
};
const REGULAR_SPEEDS = new Set(["lento", "normal", "rapido"]);

const state = {
  view: "home", // "home" | "reader"
  story: null,
  dialogueManifest: null,
  sceneIndex: 0,
  level: 1,
  speed: "normal",
  lastRegularSpeed: "normal",
  easyRead: false,
  soundCaptions: false,
  activeActor: null,
  scriptsByActor: {},
  stageState: null,
  selectedSlotUid: null,
  insertTarget: null, // { containerUid, branch } para nivel 3
  nudgeEmptyUid: null, // resalta el botón «+ añadir aquí dentro» tras soltar fuera de un bucle vacío
  customProps: {}, // ej. { sinPrejuicios: true }
  highlightedUid: null,
  highlightBadge: null,
  feedback: null, // { kind: 'ok'|'warn'|'funny'|'info', text }
};

const dom = {};
let runtime = null;
let tutorialCtrl = null;
let printBookCtrl = null;
let soundCaptionTimer = null;
let noticeActionHandler = null;
const loadedEnStories = new Set();

async function ensureStoryTranslations(storyId) {
  if (!storyId || loadedEnStories.has(storyId)) return;
  const entry = CATALOGO_CUENTOS.find((c) => c.id === storyId);
  if (!entry?.enLoader) return;
  try {
    const map = await entry.enLoader();
    registerStoryTranslations(storyId, map);
    loadedEnStories.add(storyId);
  } catch {
    // Continúa sin romper la app
  }
}

async function ensureAllStoryTranslations() {
  await Promise.all(CATALOGO_CUENTOS.map((c) => ensureStoryTranslations(c.id)));
}

function syncLangButtons() {
  const activeLang = getLang();
  for (const btn of document.querySelectorAll("[data-lang-btn]")) {
    const active = btn.dataset.langBtn === activeLang;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  }
}

async function applyLanguage(lang, { notify = false, persist = true } = {}) {
  const next = lang === "en" ? "en" : "es";
  if (next === "en" && loadedEnStories.size < CATALOGO_CUENTOS.length) {
    await ensureAllStoryTranslations();
  }
  setLang(next);
  if (persist) store.update({ lang: next });
  syncLangButtons();
  soundEngine.stopSpeech();

  applyStaticDomTranslations();
  if (dom.soundToggle) {
    dom.soundToggle.textContent = soundEngine.enabled ? t("sound.on") : t("sound.off");
  }
  if (dom.btnSpeak) {
    dom.btnSpeak.textContent = soundEngine.isSpeaking() ? t("speak.reading") : t("speak.idle");
  }

  if (state.view === "reader" && state.story) {
    renderReader();
  } else if (state.view === "home") {
    renderHome();
  }

  tutorialCtrl?.refresh?.();
  printBookCtrl?.refresh?.();

  if (notify) {
    if (next === "en") {
      showNotice(t("notice.en_voices"), "info");
    } else {
      hideNotice();
    }
  }
}

function qs(sel) {
  return document.querySelector(sel);
}

/** Fallback estándar para <dialog closedby="any"> en Safari */
function installDialogLightDismissFallback() {
  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
    });
  }
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutside(e, dialog);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    }
  }
}

function showNotice(text, kind = "info", action = null) {
  dom.noticeBanner.hidden = false;
  dom.noticeBanner.dataset.kind = kind;
  dom.noticeText.textContent = text;
  if (dom.noticeAction) {
    if (action?.label && typeof action.onClick === "function") {
      noticeActionHandler = action.onClick;
      dom.noticeAction.textContent = action.label;
      dom.noticeAction.hidden = false;
    } else {
      noticeActionHandler = null;
      dom.noticeAction.hidden = true;
      dom.noticeAction.textContent = "";
    }
  }
}

function hideNotice() {
  dom.noticeBanner.hidden = true;
  noticeActionHandler = null;
  if (dom.noticeAction) {
    dom.noticeAction.hidden = true;
    dom.noticeAction.textContent = "";
  }
}

function stopActiveRun() {
  if (runtime) runtime.stop();
  hideStageSoundCaption();
  updateStepBar(null);
  if (dom.btnPlay) dom.btnPlay.disabled = false;
  if (dom.btnStop) dom.btnStop.disabled = true;
}

function closeAllOpenTooltips() {
  for (const tip of document.querySelectorAll(".blk-tooltip")) {
    try {
      if (typeof tip.hidePopover === "function" && tip.matches(":popover-open")) {
        tip.hidePopover();
      }
    } catch {
      // Ignorar
    }
    tip.classList.remove("is-fallback-open");
  }
}

function applyFontMode(mode) {
  document.documentElement.dataset.fontMode = mode;
  store.update({ fontMode: mode });
  for (const btn of document.querySelectorAll("[data-lang-btn]")) {
    btn.addEventListener("click", () => {
      const targetLang = btn.dataset.langBtn;
      if (targetLang === getLang()) return;
      applyLanguage(targetLang, { notify: true, persist: true });
    });
  }

  for (const btn of document.querySelectorAll("[data-font-btn]")) {
    const active = btn.dataset.fontBtn === mode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  }
}

function applySoundEnabled(enabled) {
  soundEngine.setEnabled(enabled);
  store.update({ soundEnabled: enabled });
  dom.soundToggle.textContent = enabled ? t("sound.on") : t("sound.off");
  dom.soundToggle.setAttribute("aria-pressed", String(enabled));
}

function applySpeedMode(speed, { userInitiated = false } = {}) {
  const prevSpeed = state.speed;
  const valid = SPEED_SCALES[speed] ? speed : "normal";
  if (REGULAR_SPEEDS.has(valid)) {
    state.lastRegularSpeed = valid;
  }
  state.speed = valid;
  store.update({ speed: valid, lastRegularSpeed: state.lastRegularSpeed });
  for (const btn of document.querySelectorAll("[data-speed]")) {
    const active = btn.dataset.speed === valid;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  }
  // Si desactivamos «Paso a paso» durante una pausa, continúa la escena sin quedarse colgada
  if (prevSpeed === "paso" && valid !== "paso" && runtime?.running && runtime.stepMode) {
    runtime.finishStepsFast();
  }
  if (userInitiated) {
    if (valid === "paso") {
      trackImpactEvent("step_mode_on", { oncePerSession: true });
      announceSr(t("sr.step_on"));
    } else if (prevSpeed === "paso") {
      const labels = { lento: t("speed.lento"), normal: t("speed.normal"), rapido: t("speed.rapido") };
      announceSr(t("sr.step_off", { speed: labels[valid] || t("speed.normal") }));
    }
  }
}

function announceSr(msg) {
  if (!dom.srAnnouncer) return;
  dom.srAnnouncer.textContent = "";
  window.setTimeout(() => {
    dom.srAnnouncer.textContent = msg;
  }, 50);
}

function applyEasyReadMode(enabled, { notify = false } = {}) {
  const active = Boolean(enabled);
  state.easyRead = active;
  document.documentElement.dataset.easyRead = active ? "true" : "false";
  store.update({ easyRead: active });
  if (dom.btnEasyRead) {
    dom.btnEasyRead.classList.toggle("is-active", active);
    dom.btnEasyRead.setAttribute("aria-pressed", String(active));
  }
  if (state.view === "reader" && state.story) {
    renderReader();
  }
  if (notify) {
    announceSr(active ? t("sr.easy_on") : t("sr.easy_off"));
    if (active) {
      trackImpactEvent("easy_read_on", { oncePerSession: true });
      showNotice(t("notice.easy_on"), "ok");
    } else {
      hideNotice();
    }
  }
}

function applySoundCaptions(enabled, { notify = false } = {}) {
  const active = Boolean(enabled);
  state.soundCaptions = active;
  store.update({ soundCaptions: active });
  if (dom.btnSoundCaptions) {
    dom.btnSoundCaptions.classList.toggle("is-active", active);
    dom.btnSoundCaptions.setAttribute("aria-pressed", String(active));
  }
  if (!active) {
    hideStageSoundCaption();
  }
  if (notify) {
    announceSr(active ? t("sr.captions_on") : t("sr.captions_off"));
    if (active) {
      trackImpactEvent("captions_on", { oncePerSession: true });
      showNotice(t("notice.captions_on"), "ok");
    } else {
      hideNotice();
    }
  }
}

function hideStageSoundCaption() {
  if (soundCaptionTimer) {
    window.clearTimeout(soundCaptionTimer);
    soundCaptionTimer = null;
  }
  if (dom.stageSoundCaption) {
    dom.stageSoundCaption.hidden = true;
    dom.stageSoundCaption.textContent = "";
  }
}

function showStageSoundCaption(captionText) {
  if (!state.soundCaptions || !captionText || !dom.stageSoundCaption) return;
  if (state.view !== "reader") return;
  if (soundCaptionTimer) {
    window.clearTimeout(soundCaptionTimer);
    soundCaptionTimer = null;
  }
  dom.stageSoundCaption.textContent = captionText;
  dom.stageSoundCaption.hidden = false;
  // En modo lento dura más tiempo; en paso a paso aguanta hasta que avancemos
  const stayMs = state.speed === "paso" ? 6500 : state.speed === "lento" ? 3800 : 2500;
  soundCaptionTimer = window.setTimeout(() => {
    hideStageSoundCaption();
  }, stayMs);
}

function updateStepBar(stepInfo) {
  if (!dom.stepControlBar) return;
  if (!stepInfo) {
    dom.stepControlBar.hidden = true;
    return;
  }
  const meta = state.story?.actoresMeta?.[stepInfo.actorId];
  const who = meta ? `${meta.emoji} ${tActorName(stepInfo.actorId, meta.nombre)}` : t("reader.stage_default");
  const quote = stepInfo.text ? ` «${stepInfo.text}»` : "";
  dom.stepStatusText.textContent = `${who} ${stepInfo.label}:${quote}`;
  dom.stepControlBar.hidden = false;
}

function updateUrlParams(storyId, sceneId, level) {
  const url = new URL(window.location.href);
  if (!storyId) {
    url.searchParams.delete("cuento");
    url.searchParams.delete("escena");
    url.searchParams.delete("nivel");
  } else {
    url.searchParams.set("cuento", storyId);
    if (sceneId) url.searchParams.set("escena", sceneId);
    if (level && level !== 1) url.searchParams.set("nivel", String(level));
    else url.searchParams.delete("nivel");
  }
  window.history.replaceState({}, "", url.toString());
}

/* =========================================================================
 * VISTA PORTADA / CATÁLOGO
 * ========================================================================= */
function renderHome() {
  stopActiveRun();
  state.view = "home";
  document.title = t("title.home");
  dom.homeView.hidden = false;
  dom.readerView.hidden = true;
  dom.btnHome.hidden = true;
  dom.btnPrintBook.hidden = false;
  updateUrlParams(null);

  const saved = store.getState();
  dom.catalogGrid.innerHTML = "";

  for (const rawItem of CATALOGO_CUENTOS) {
    const item = tCatalogItem(rawItem);
    const done1 = store.countCompleted(item.id, 1);
    const done2 = store.countCompleted(item.id, 2);
    const done3 = store.countCompleted(item.id, 3);

    const previewState = item.portadaState || {
      backdrop: item.portadaBackdrop || "Bosque",
      props: { casitasPortada: true },
      characters: {
        leo: { visible: true, x: -135, y: -40, costume: "alegre" },
        sam: { visible: true, x: 0, y: -40, costume: "construyendo" },
        nia: { visible: true, x: 135, y: -40, costume: "jardin" },
        lupo: { visible: false },
      },
    };
    const previewSvg = renderStageSvg(previewState, { title: item.titulo });

    const card = document.createElement("article");
    card.className = "story-card";
    card.innerHTML = `
      <div class="story-card-art">${previewSvg}</div>
      <div class="story-card-body">
        <div class="story-card-badges">
          <span class="chip chip-green">${item.edades}</span>
          <span class="chip chip-amber">${t("catalog.scenes_badge", { n: item.escenasTotal })}</span>
        </div>
        <h2>${item.titulo}</h2>
        <p>${item.subtitulo}</p>
        <div class="story-concepts">
          ${item.conceptos.map((c) => `<span class="concept-pill">${c}</span>`).join("")}
        </div>
        <div class="story-progress-row" aria-label="${t("catalog.progress_aria")}">
          <span>${t("catalog.lv1")} <strong>${done1}/${item.escenasTotal}</strong></span>
          <span>${t("catalog.lv2")} <strong>${done2}/${item.escenasTotal}</strong></span>
          <span>${t("catalog.lv3")} <strong>${done3}/${item.escenasTotal}</strong></span>
        </div>
        <div class="story-card-actions">
          <button type="button" class="btn-primary" data-open-level="1">${t("catalog.btn_open")}</button>
          <button type="button" class="btn-soft" data-open-print>${t("catalog.btn_print")}</button>
        </div>
      </div>
    `;

    card.querySelector("[data-open-level]").addEventListener("click", () => {
      openStory(item.id, null, saved.level || 1);
    });
    card.querySelector("[data-open-print]").addEventListener("click", () => {
      openPrintBookDialog(item.id);
    });

    dom.catalogGrid.append(card);
  }
  refreshHomeImpactStrip();
}

async function refreshHomeImpactStrip() {
  if (!dom.impactStrip || !dom.impactMetrics) return;
  const summary = await fetchImpactSummary();
  if (!summary?.counters) {
    dom.impactStrip.hidden = true;
    return;
  }
  const c = summary.counters;
  const items = [
    { icon: "📖", num: c.scene_open || 0, label: t("impact.scenes") },
    { icon: "⭐", num: c.total_completed || 0, label: t("impact.completed") },
    { icon: "🔊", num: c.audio_play || 0, label: t("impact.audio") },
    { icon: "🖨️", num: c.book_qr_open || 0, label: t("impact.books") },
    { icon: "🌿", num: (c.easy_read_on || 0) + (c.step_mode_on || 0) + (c.captions_on || 0), label: t("impact.a11y") },
  ];
  dom.impactMetrics.innerHTML = items
    .map(
      (it) =>
        `<div class="impact-stat"><strong>${it.icon} ${it.num}</strong><span>${it.label}</span></div>`
    )
    .join("");
  dom.impactStrip.hidden = false;
}

async function openPrintBookDialog(storyId = null) {
  try {
    // Detener cualquier ejecución o pausa de «Paso a paso» y cerrar posibles overlays abiertos
    stopActiveRun();
    closeAllOpenTooltips();
    if (dom.tutorialDialog?.open) dom.tutorialDialog.close();
    const story = storyId
      ? await loadStoryById(storyId)
      : state.story || (await loadStoryById(CATALOGO_CUENTOS[0].id));
    if (!story) {
      showNotice(t("notice.print_load_err"), "warn");
      return;
    }
    if (isEn()) await ensureStoryTranslations(story.id);
    trackImpactEvent("book_qr_open");
    printBookCtrl.open(story);
  } catch {
    showNotice(t("notice.print_open_err"), "warn");
  }
}

async function loadStoryById(storyId) {
  const entry = CATALOGO_CUENTOS.find((c) => c.id === storyId);
  if (!entry) return null;
  if (state.story && state.story.id === storyId) return state.story;
  return entry.loader();
}

/* =========================================================================
 * VISTA LECTOR + BLOQUES
 * ========================================================================= */
async function openStory(storyId, sceneId = null, level = null) {
  const story = await loadStoryById(storyId);
  if (!story) {
    renderHome();
    showNotice(t("notice.story_not_found", { id: storyId }), "warn");
    return;
  }
  if (isEn()) await ensureStoryTranslations(story.id);

  state.story = story;
  state.dialogueManifest = null;
  fetch(`./cuentos/${story.id}/assets/dialogos/manifest.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((m) => {
      if (state.story?.id === story.id) state.dialogueManifest = m;
    })
    .catch(() => {});
  state.level = [1, 2, 3].includes(Number(level)) ? Number(level) : store.getState().level || 1;
  store.update({ level: state.level });

  let idx = 0;
  if (sceneId) {
    const found = story.escenas.findIndex(
      (s) => s.id === sceneId || String(s.numero) === String(sceneId)
    );
    if (found >= 0) {
      idx = found;
    } else {
      showNotice(t("notice.scene_not_found", { id: sceneId }), "warn");
    }
  }

  state.view = "reader";
  dom.homeView.hidden = true;
  dom.readerView.hidden = false;
  dom.btnHome.hidden = false;
  dom.btnPrintBook.hidden = false;

  loadScene(idx);
}

function currentScene() {
  return state.story.escenas[state.sceneIndex];
}

function loadScene(index, { forceReset = false } = {}) {
  stopActiveRun();
  state.sceneIndex = Math.max(0, Math.min(state.story.escenas.length - 1, index));
  const scene = currentScene();
  const levelSpec = scene.levels[state.level];

  state.feedback = null;
  state.selectedSlotUid = null;
  state.insertTarget = null;
  state.nudgeEmptyUid = null;
  state.highlightedUid = null;
  state.highlightBadge = null;
  state.customProps = {};

  if (scene.conditionalSwitch) {
    state.customProps[scene.conditionalSwitch.propKey] = Boolean(
      scene.initialState.props?.[scene.conditionalSwitch.propKey]
    );
  }

  // Cargar guion guardado (nivel 3) o el inicial de la escena
  const saved = !forceReset && state.level === 3
    ? store.loadSceneScripts(state.story.id, scene.id, state.level)
    : null;

  const sourceScripts = saved || levelSpec.scripts;
  state.scriptsByActor = {};
  for (const actorId of scene.actors) {
    state.scriptsByActor[actorId] = ensureBlockIds(structuredClone(sourceScripts[actorId] || []));
  }

  state.activeActor = scene.defaultActor && scene.actors.includes(scene.defaultActor)
    ? scene.defaultActor
    : scene.actors[0];

  resetStageVisual();
  updateUrlParams(state.story.id, scene.id, state.level);
  if (!forceReset) {
    trackImpactEvent("scene_open");
  }
  renderReader();
}

function buildEffectiveInitialState() {
  const scene = currentScene();
  const base = structuredClone(scene.initialState);
  base.props = { ...(base.props || {}), ...state.customProps };
  return base;
}

function resetStageVisual() {
  state.stageState = buildEffectiveInitialState();
  renderStageOnly();
}

function renderStageOnly() {
  if (!state.stageState) return;
  const scene = currentScene();
  dom.stageContainer.innerHTML = renderStageSvg(state.stageState, {
    title: t("reader.scene_title_aria", { n: scene.numero, title: tStory(scene.titulo) }),
  });
}

function applyBlockHighlight(uid, badgeText) {
  state.highlightedUid = uid;
  state.highlightBadge = badgeText;
  for (const el of dom.blockWorkspace.querySelectorAll(".scratch-block")) {
    const isHit = uid && el.dataset.uid === uid;
    el.classList.toggle("is-running", Boolean(isHit));
    const badge = el.querySelector(":scope > .blk-row > .blk-run-badge");
    if (badge) {
      if (isHit && badgeText) {
        badge.textContent = badgeText;
        badge.hidden = false;
      } else {
        badge.hidden = true;
      }
    }
  }
}

function renderReader(focusRestore = null) {
  const scene = currentScene();
  const levelSpec = scene.levels[state.level];
  const total = state.story.escenas.length;

  // Cabecera de escena y selector de nivel
  const sceneTitle = tStory(scene.titulo);
  document.title = t("title.scene", { n: scene.numero, title: sceneTitle });
  dom.storyTitleLabel.textContent = tStory(state.story.titulo);
  dom.sceneCounter.textContent = t("reader.scene_counter", { n: scene.numero, total });
  dom.sceneConcept.textContent = tStory(scene.concepto);
  dom.sceneTitle.textContent = `${scene.numero}. ${sceneTitle}`;

  // Texto normal o Lectura Fácil (párrafos cortos, una idea por línea)
  dom.sceneText.innerHTML = "";
  const useEasy = state.easyRead && Array.isArray(scene.textoFacil) && scene.textoFacil.length > 0;
  dom.easyReadTag.hidden = !useEasy;
  if (useEasy) {
    for (const line of scene.textoFacil) {
      const p = document.createElement("p");
      p.className = "easy-line";
      p.textContent = tStory(line);
      dom.sceneText.append(p);
    }
  } else {
    const p = document.createElement("p");
    p.textContent = tStory(scene.texto);
    dom.sceneText.append(p);
  }

  const isDone = store.isCompleted(state.story.id, scene.id, state.level);
  const isTestingVariant =
    isDone && state.feedback && (state.feedback.kind === "warn" || state.feedback.kind === "funny");
  dom.sceneDoneBadge.hidden = !isDone;
  dom.sceneDoneBadge.textContent = isTestingVariant
    ? t("reader.badge_variant")
    : t("reader.badge_done");
  dom.sceneDoneBadge.classList.toggle("is-variant", Boolean(isTestingVariant));

  // Botones de nivel
  for (const btn of dom.levelButtons) {
    const lv = Number(btn.dataset.level);
    const active = lv === state.level;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  }

  // Barra de puntos de navegación rápida por escenas
  dom.sceneDots.innerHTML = "";
  state.story.escenas.forEach((sc, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "scene-dot";
    const completed = store.isCompleted(state.story.id, sc.id, state.level);
    if (idx === state.sceneIndex) dot.classList.add("is-current");
    if (completed) dot.classList.add("is-done");
    dot.textContent = String(sc.numero);
    const scTitle = tStory(sc.titulo);
    dot.title = t("reader.scene_title_aria", { n: sc.numero, title: scTitle });
    dot.setAttribute(
      "aria-label",
      t("reader.dot_aria", { n: sc.numero, title: scTitle, done: completed ? t("reader.dot_done") : "" })
    );
    dot.addEventListener("click", () => loadScene(idx));
    dom.sceneDots.append(dot);
  });

  dom.btnPrevScene.disabled = state.sceneIndex === 0;
  dom.btnNextScene.disabled = state.sceneIndex === total - 1;

  // Interruptor condicional ("¿Y si...?") cuando aplica
  if (scene.conditionalSwitch && state.level >= scene.conditionalSwitch.levelMin) {
    const sw = scene.conditionalSwitch;
    const isOn = Boolean(state.customProps[sw.propKey]);
    dom.conditionalBox.hidden = false;
    dom.conditionalLabel.textContent = tStory(sw.label);
    dom.conditionalToggle.checked = isOn;
    dom.conditionalStateText.textContent = isOn ? tStory(sw.onText) : tStory(sw.offText);
  } else {
    dom.conditionalBox.hidden = true;
  }

  // Reto y pista
  dom.challengeText.textContent = tStory(levelSpec.reto);
  dom.hintText.textContent = tStory(levelSpec.pista);
  dom.hintDetails.open = false;

  // Mensaje de resultado (feedback)
  if (state.feedback) {
    dom.feedbackBox.hidden = false;
    dom.feedbackBox.dataset.kind = state.feedback.kind;
    dom.feedbackBox.textContent = state.feedback.rawMsg
      ? `${state.feedback.icon || ""} ${tStory(state.feedback.rawMsg)}`.trim()
      : state.feedback.key
        ? t(state.feedback.key)
        : state.feedback.text;
  } else {
    dom.feedbackBox.hidden = true;
  }

  // Pestañas de personajes
  dom.actorTabs.innerHTML = "";
  for (const actorId of scene.actors) {
    const meta = state.story.actoresMeta[actorId] || { nombre: actorId, emoji: "⭐" };
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "actor-tab";
    const active = actorId === state.activeActor;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", String(active));
    tab.textContent = `${meta.emoji} ${tActorName(actorId, meta.nombre)}`;
    tab.addEventListener("click", () => {
      if (runtime.running) stopActiveRun();
      state.activeActor = actorId;
      state.selectedSlotUid = null;
      state.insertTarget = null;
      state.nudgeEmptyUid = null;
      renderReader();
    });
    dom.actorTabs.append(tab);
  }

  // Zona de bloques del personaje activo
  const blocks = state.scriptsByActor[state.activeActor] || [];
  renderBlockStack({
    container: dom.blockWorkspace,
    blocks,
    level: state.level,
    allowReorder: state.level >= 2,
    allowDelete: state.level >= 2,
    allowEdit: state.level >= 2,
    storyOptions: state.story?.blockOptions || null,
    selectedSlotUid: state.selectedSlotUid,
    insertTarget: state.insertTarget,
    nudgeEmptyUid: state.nudgeEmptyUid,
    liveRegion: dom.srAnnouncer,
    onSelectSlot: (uid) => {
      state.selectedSlotUid = uid;
      renderReader();
    },
    onAddInsideContainer: (containerUid, branch) => {
      if (runtime.running) stopActiveRun();
      state.nudgeEmptyUid = null;
      const same =
        state.insertTarget?.containerUid === containerUid &&
        state.insertTarget?.branch === branch;
      if (same) {
        state.insertTarget = null;
        hideNotice();
      } else {
        state.insertTarget = { containerUid, branch };
        showNotice(t("notice.add_inside"), "info");
      }
      renderReader();
    },
    onValueChange: () => {
      // Actualiza valor y guarda sin destruir el DOM (mantiene el cursor intacto al escribir)
      if (state.feedback) {
        state.feedback = null;
        dom.feedbackBox.hidden = true;
        dom.sceneDoneBadge.classList.remove("is-variant");
        dom.sceneDoneBadge.textContent = t("reader.badge_done");
      }
      if (state.level === 3) {
        store.saveSceneScripts(state.story.id, scene.id, state.level, state.scriptsByActor);
      }
    },
    onChange: (focusHint) => {
      if (runtime.running) stopActiveRun();
      state.feedback = null;
      state.nudgeEmptyUid = null;
      if (state.level === 3) {
        store.saveSceneScripts(state.story.id, scene.id, state.level, state.scriptsByActor);
      }
      renderReader(focusHint || null);
    },
  });

  // Restaurar foco tras mover con teclado (↑/↓)
  if (focusRestore?.focusUid) {
    const el = dom.blockWorkspace.querySelector(`[data-uid="${focusRestore.focusUid}"]`);
    const targetBtn = el?.querySelector(
      focusRestore.focusDir === "up"
        ? 'button[data-move-dir="up"]'
        : 'button[data-move-dir="down"]'
    );
    targetBtn?.focus({ preventScroll: true });
  }

  // Paleta de bloques disponibles
  const paletteItems = levelSpec.palette || [];
  dom.paletteTitle.textContent =
    state.level === 1
      ? t("reader.palette_lv1")
      : state.level === 2
        ? t("reader.palette_lv2")
        : t("reader.palette_lv3");

  dom.blockPalette.innerHTML = "";
  for (const tpl of paletteItems) {
    dom.blockPalette.append(
      renderPaletteBlock(tpl, (picked) => {
        if (runtime.running) stopActiveRun();
        const list = state.scriptsByActor[state.activeActor];
        if (!list) return;
        state.nudgeEmptyUid = null;

        // Si hay un destino dentro de un C-bloque o E-bloque elegido en Nivel 3
        if (state.insertTarget) {
          const found = findContainerAndIndex(list, state.insertTarget.containerUid);
          if (found) {
            const parentBlk = found.list[found.index];
            const arr = parentBlk[state.insertTarget.branch] || [];
            arr.push(cloneBlockWithFreshIds(picked));
            parentBlk[state.insertTarget.branch] = arr;
            state.insertTarget = null;
            state.feedback = null;
            hideNotice();
            if (state.level === 3) {
              store.saveSceneScripts(state.story.id, scene.id, state.level, state.scriptsByActor);
            }
            renderReader();
            return;
          }
          state.insertTarget = null;
        }

        // Si existe un hueco (slot), encaja directamente ahí
        const filled = fillFirstSlot(list, picked, state.selectedSlotUid);
        if (!filled) {
          if (state.level === 1) {
            // En nivel 1, si el hueco ya estaba lleno, sustituye el bloque que vino del hueco
            const replacedIdx = list.findIndex((b) => b.filledFromSlot);
            if (replacedIdx >= 0) {
              const fresh = cloneBlockWithFreshIds(picked);
              fresh.filledFromSlot = list[replacedIdx].filledFromSlot;
              list[replacedIdx] = fresh;
            } else {
              // Comprobar en hijos anidados (bucles y condicionales)
              let swappedNested = false;
              const swapNested = (arr) => {
                for (let i = 0; i < arr.length; i++) {
                  if (swappedNested) return;
                  if (arr[i].filledFromSlot) {
                    const fresh = cloneBlockWithFreshIds(picked);
                    fresh.filledFromSlot = arr[i].filledFromSlot;
                    arr[i] = fresh;
                    swappedNested = true;
                    return;
                  }
                  if (Array.isArray(arr[i].children)) swapNested(arr[i].children);
                  if (!swappedNested && Array.isArray(arr[i].elseChildren)) {
                    swapNested(arr[i].elseChildren);
                  }
                }
              };
              swapNested(list);
              if (!swappedNested) {
                showNotice(t("notice.slot_full"), "info");
              }
            }
          } else {
            const added = cloneBlockWithFreshIds(picked);
            const pickedShape = BLOCK_DEFS[picked.type]?.shape;
            const isPickedContainer = pickedShape === "c-block" || pickedShape === "e-block";
            const emptyBefore = state.level === 3 && !isPickedContainer ? findEmptyContainerBranch(list) : null;
            list.push(added);

            // Atajo amable en Creador: si había un bucle/condicional vacío y se añadió un bloque fuera,
            // resaltamos «+ añadir aquí dentro» y ofrecemos moverlo dentro con un toque.
            if (emptyBefore) {
              state.nudgeEmptyUid = emptyBefore.block.uid;
              const isElse = emptyBefore.branch === "elseChildren";
              const btnCue = isElse ? t("blk.add_else") : t("blk.add_inside");
              const containerWord = emptyBefore.kind === "loop" ? t("notice.empty_loop") : t("notice.empty_cond");
              showNotice(
                t("notice.outside_container", {
                  block: describeBlockShort(added),
                  container: containerWord,
                  cue: btnCue,
                }),
                "info",
                {
                  label: emptyBefore.kind === "loop" ? t("notice.put_in_loop") : t("notice.put_in_block"),
                  onClick: () => {
                    const curList = state.scriptsByActor[state.activeActor];
                    if (!curList) return;
                    const idxAdded = curList.findIndex((b) => b.uid === added.uid);
                    const targetFound = findContainerAndIndex(curList, emptyBefore.block.uid);
                    if (idxAdded >= 0 && targetFound) {
                      const [moved] = curList.splice(idxAdded, 1);
                      const parentBlk = targetFound.list[targetFound.index];
                      const branchArr = parentBlk[emptyBefore.branch] || [];
                      branchArr.push(moved);
                      parentBlk[emptyBefore.branch] = branchArr;
                      soundEngine.playEffect("snap");
                      state.nudgeEmptyUid = null;
                      state.feedback = null;
                      hideNotice();
                      store.saveSceneScripts(state.story.id, scene.id, state.level, state.scriptsByActor);
                      renderReader();
                    }
                  },
                }
              );
            }
          }
        }

        state.selectedSlotUid = null;
        state.feedback = null;
        if (state.level === 3) {
          store.saveSceneScripts(state.story.id, scene.id, state.level, state.scriptsByActor);
        }
        renderReader();
      })
    );
  }

  // Controles exclusivos de Nivel 3 (guardar/cargar creación en archivo JSON)
  dom.creatorTools.hidden = state.level !== 3;
  renderStageOnly();
}

async function runCurrentScene() {
  hideNotice();
  state.feedback = null;
  state.nudgeEmptyUid = null;
  dom.feedbackBox.hidden = true;
  dom.btnPlay.disabled = true;
  dom.btnStop.disabled = false;

  const initial = buildEffectiveInitialState();
  try {
    await runtime.runScene({
      initialState: initial,
      scriptsByActor: state.scriptsByActor,
      speedScale: SPEED_SCALES[state.speed] || 1.25,
      stepMode: state.speed === "paso",
      dialogueManifest: state.dialogueManifest,
    });
  } catch {
    stopActiveRun();
    state.feedback = {
      kind: "warn",
      key: "notice.run_err",
      text: t("notice.run_err"),
    };
    renderReader();
  }
}

function onRuntimeFinish(finalState) {
  dom.btnPlay.disabled = false;
  dom.btnStop.disabled = true;
  updateStepBar(null);

  const scene = currentScene();
  const checker = scene?.levels?.[state.level]?.check;
  let res = null;
  if (typeof checker === "function") {
    try {
      res = checker(state.scriptsByActor, finalState);
    } catch {
      res = null;
    }
  }

  if (res?.ok) {
    store.markCompleted(state.story.id, scene.id, state.level);
    trackImpactEvent(`scene_complete_l${state.level}`);
    soundEngine.playEffect("celebración");
    state.feedback = { kind: "ok", icon: "🌟", rawMsg: res.msg, text: `🌟 ${tStory(res.msg)}` };
  } else if (res?.funny) {
    // El efecto cómico ya sonó durante la animación: mostramos respuesta divertida sin validar
    state.feedback = { kind: "funny", icon: "🤣", rawMsg: res.msg, text: `🤣 ${tStory(res.msg)}` };
  } else {
    soundEngine.playEffect("error");
    if (res?.msg) {
      state.feedback = { kind: "warn", icon: "🔍", rawMsg: res.msg, text: `🔍 ${tStory(res.msg)}` };
    } else {
      state.feedback = { kind: "warn", icon: "🔍", key: "notice.fallback_fail", text: `🔍 ${t("notice.fallback_fail")}` };
    }
  }

  renderReader();
  announceSr(state.feedback.text);

  if (dom.feedbackBox && !dom.feedbackBox.hidden) {
    const rect = dom.feedbackBox.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      dom.feedbackBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }
}

/* =========================================================================
 * ARRANQUE E INICIALIZACIÓN
 * ========================================================================= */
function bindDom() {
  dom.homeView = qs("#home-view");
  dom.readerView = qs("#reader-view");
  dom.catalogGrid = qs("#catalog-grid");
  dom.impactStrip = qs("#impact-strip");
  dom.impactMetrics = qs("#impact-metrics");
  dom.noticeBanner = qs("#notice-banner");
  dom.noticeText = qs("#notice-text");
  dom.noticeAction = qs("#notice-action");
  dom.noticeClose = qs("#notice-close");
  dom.srAnnouncer = qs("#sr-announcer");

  dom.btnHome = qs("#btn-home");
  dom.btnEasyRead = qs("#btn-easy-read");
  dom.btnSoundCaptions = qs("#btn-sound-captions");
  dom.btnTutorial = qs("#btn-tutorial");
  dom.btnGlossary = qs("#btn-glossary");
  dom.btnPrintBook = qs("#btn-print-book");
  dom.soundToggle = qs("#btn-sound-toggle");

  dom.storyTitleLabel = qs("#story-title-label");
  dom.sceneCounter = qs("#scene-counter");
  dom.sceneConcept = qs("#scene-concept");
  dom.sceneTitle = qs("#scene-title");
  dom.easyReadTag = qs("#easy-read-tag");
  dom.sceneText = qs("#scene-text");
  dom.sceneDoneBadge = qs("#scene-done-badge");
  dom.sceneDots = qs("#scene-dots");
  dom.stageContainer = qs("#stage-container");
  dom.stageSoundCaption = qs("#stage-sound-caption");
  dom.stepControlBar = qs("#step-control-bar");
  dom.stepStatusText = qs("#step-status-text");
  dom.btnNextStep = qs("#btn-next-step");
  dom.btnStepAuto = qs("#btn-step-auto");
  dom.btnSpeak = qs("#btn-speak");
  dom.btnPrevScene = qs("#btn-prev-scene");
  dom.btnNextScene = qs("#btn-next-scene");

  dom.conditionalBox = qs("#conditional-box");
  dom.conditionalLabel = qs("#conditional-label");
  dom.conditionalToggle = qs("#conditional-toggle");
  dom.conditionalStateText = qs("#conditional-state-text");

  dom.levelButtons = Array.from(document.querySelectorAll("[data-level]"));
  dom.challengeText = qs("#challenge-text");
  dom.hintDetails = qs("#hint-details");
  dom.hintText = qs("#hint-text");
  dom.feedbackBox = qs("#feedback-box");

  dom.actorTabs = qs("#actor-tabs");
  dom.blockWorkspace = qs("#block-workspace");
  dom.paletteTitle = qs("#palette-title");
  dom.blockPalette = qs("#block-palette");

  dom.btnPlay = qs("#btn-play");
  dom.btnStop = qs("#btn-stop");
  dom.btnReset = qs("#btn-reset");

  dom.creatorTools = qs("#creator-tools");
  dom.btnExportJson = qs("#btn-export-json");
  dom.btnImportJson = qs("#btn-import-json");
  dom.importFileInput = qs("#import-file-input");

  dom.tutorialDialog = qs("#tutorial-dialog");
  dom.printDialog = qs("#print-dialog");
  dom.printRoot = qs("#print-book-root");
}

function bindEvents() {
  dom.noticeClose.addEventListener("click", hideNotice);
  dom.noticeAction?.addEventListener("click", () => {
    const fn = noticeActionHandler;
    if (typeof fn === "function") fn();
  });
  dom.btnHome.addEventListener("click", renderHome);
  qs("#btn-hero-start")?.addEventListener("click", () => {
    openStory(CATALOGO_CUENTOS[0].id, null, store.getState().level || 1);
  });
  qs("#btn-hero-tutorial")?.addEventListener("click", () => {
    stopActiveRun();
    closeAllOpenTooltips();
    tutorialCtrl.open("practice");
  });

  dom.btnTutorial.addEventListener("click", () => {
    stopActiveRun();
    closeAllOpenTooltips();
    tutorialCtrl.open("practice");
  });
  dom.btnGlossary.addEventListener("click", () => {
    stopActiveRun();
    closeAllOpenTooltips();
    tutorialCtrl.open("glossary");
  });
  dom.btnPrintBook.addEventListener("click", () => {
    openPrintBookDialog();
  });

  dom.btnEasyRead.addEventListener("click", () => {
    applyEasyReadMode(!state.easyRead, { notify: true });
  });

  dom.btnSoundCaptions.addEventListener("click", () => {
    applySoundCaptions(!state.soundCaptions, { notify: true });
  });

  soundEngine.onSoundCaption = (captionText) => {
    showStageSoundCaption(captionText);
  };

  dom.soundToggle.addEventListener("click", () => {
    applySoundEnabled(!soundEngine.enabled);
  });

  for (const btn of document.querySelectorAll("[data-lang-btn]")) {
    btn.addEventListener("click", () => {
      const targetLang = btn.dataset.langBtn;
      if (targetLang === getLang()) return;
      applyLanguage(targetLang, { notify: true, persist: true });
    });
  }

  for (const btn of document.querySelectorAll("[data-font-btn]")) {
    btn.addEventListener("click", () => applyFontMode(btn.dataset.fontBtn));
  }

  for (const btn of document.querySelectorAll("[data-speed]")) {
    btn.addEventListener("click", () => {
      const target = btn.dataset.speed;
      if (target === "paso") {
        // Interruptor real: volver a pulsar «Paso a paso» lo desactiva y restaura la velocidad anterior
        const nextSpeed = state.speed === "paso" ? state.lastRegularSpeed || "normal" : "paso";
        applySpeedMode(nextSpeed, { userInitiated: true });
      } else {
        applySpeedMode(target, { userInitiated: true });
      }
    });
  }

  for (const btn of dom.levelButtons) {
    btn.addEventListener("click", () => {
      const lv = Number(btn.dataset.level);
      if (lv === state.level) return;
      state.level = lv;
      store.update({ level: lv });
      loadScene(state.sceneIndex);
    });
  }

  dom.btnPrevScene.addEventListener("click", () => loadScene(state.sceneIndex - 1));
  dom.btnNextScene.addEventListener("click", () => loadScene(state.sceneIndex + 1));

  dom.btnSpeak.addEventListener("click", async () => {
    if (soundEngine.isSpeaking()) {
      soundEngine.stopSpeech();
      return;
    }
    if (!soundEngine.enabled) {
      showNotice(t("notice.muted_speak"), "info");
      return;
    }
    const scene = currentScene();
    const useEasy = state.easyRead && Array.isArray(scene.textoFacil) && scene.textoFacil.length > 0;
    const textToRead = useEasy
      ? scene.textoFacil.map((ln) => tStory(ln)).join(" ")
      : tStory(scene.texto);
    const audioUrl = isEn() ? null : (useEasy ? scene.audioFacil || null : scene.audio);
    trackImpactEvent("audio_play");
    const res = await soundEngine.speak(textToRead, {
      audioUrl,
      rate: useEasy ? 0.86 : 0.94,
      lang: getLang(),
    });
    if (!res.ok && res.reason) {
      showNotice(res.reason, "info");
    } else if (res.mode === "speech-en") {
      showNotice(t("notice.en_browser_voice"), "info");
    }
  });

  dom.btnNextStep.addEventListener("click", () => {
    soundEngine.playEffect("snap");
    runtime.advanceStep();
  });

  dom.btnStepAuto.addEventListener("click", () => {
    runtime.finishStepsFast();
  });

  soundEngine.onSpeechStatus = (speaking) => {
    if (!dom.btnSpeak) return;
    dom.btnSpeak.textContent = speaking ? t("speak.reading") : t("speak.idle");
  };

  dom.conditionalToggle.addEventListener("change", () => {
    const scene = currentScene();
    if (!scene?.conditionalSwitch) return;
    const key = scene.conditionalSwitch.propKey;
    state.customProps[key] = dom.conditionalToggle.checked;
    resetStageVisual();
    renderReader();
  });

  dom.btnPlay.addEventListener("click", runCurrentScene);
  dom.btnStop.addEventListener("click", () => {
    stopActiveRun();
    resetStageVisual();
  });
  dom.btnReset.addEventListener("click", () => {
    const scene = currentScene();
    store.clearSceneScripts(state.story.id, scene.id, state.level);
    loadScene(state.sceneIndex, { forceReset: true });
    showNotice(t("notice.reset"), "info");
  });

  dom.btnExportJson.addEventListener("click", () => {
    const scene = currentScene();
    const content = store.exportCreationPayload(
      state.story.id,
      scene.id,
      state.level,
      state.scriptsByActor
    );
    const blob = new Blob([content], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `piensacuentos-${state.story.id}-${scene.id}.json`;
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    showNotice(t("notice.exported"), "ok");
  });

  dom.btnImportJson.addEventListener("click", () => dom.importFileInput.click());
  dom.importFileInput.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    dom.importFileInput.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const data = store.parseImportedCreation(text);
      const scene = currentScene();
      for (const actorId of scene.actors) {
        if (Array.isArray(data.scripts[actorId])) {
          state.scriptsByActor[actorId] = ensureBlockIds(data.scripts[actorId]);
        }
      }
      store.saveSceneScripts(state.story.id, scene.id, state.level, state.scriptsByActor);
      renderReader();
      showNotice(t("notice.imported"), "ok");
    } catch (err) {
      showNotice(err.message || t("notice.import_err"), "warn");
    }
  });
}

async function init() {
  bindDom();
  installDialogLightDismissFallback();

  runtime = new StoryRuntime({
    onStageUpdate: (st) => {
      state.stageState = st;
      renderStageOnly();
    },
    onHighlightBlock: (uid, badge) => applyBlockHighlight(uid, badge),
    onStepWait: (info) => updateStepBar(info),
    onFinish: onRuntimeFinish,
  });

  tutorialCtrl = initTutorialModal(dom.tutorialDialog, {
    onComplete: () => store.update({ tutorialSeen: true }),
  });

  printBookCtrl = initPrintBookModal(dom.printDialog, dom.printRoot, {
    store,
    onOpenScene: (storyId, sceneId) => openStory(storyId, sceneId, state.level),
    onSelectEasyRead: () => trackImpactEvent("easy_read_on", { oncePerSession: true }),
  });

  bindEvents();

  const saved = store.getState();
  state.lastRegularSpeed = REGULAR_SPEEDS.has(saved.lastRegularSpeed) ? saved.lastRegularSpeed : "normal";
  applyFontMode(saved.fontMode || "imprenta");
  applySoundEnabled(saved.soundEnabled !== false);
  applySpeedMode(saved.speed || "normal", { userInitiated: false });
  applyEasyReadMode(Boolean(saved.easyRead), { notify: false });
  applySoundCaptions(Boolean(saved.soundCaptions), { notify: false });

  // Comprobar si viene de un código QR (?cuento=...&escena=...&nivel=...)
  const params = new URLSearchParams(window.location.search);
  const qStory = params.get("cuento");
  const qScene = params.get("escena");
  const qLevel = params.get("nivel");
  const qLang = params.get("lang");

  // Idioma: español por defecto; recuerda elección en localStorage (o ?lang=es|en explícito)
  const initialLang = qLang === "en" || qLang === "es" ? qLang : saved.lang === "en" ? "en" : "es";
  setLang(initialLang);
  syncLangButtons();
  if (initialLang === "en") {
    await ensureAllStoryTranslations();
    applyStaticDomTranslations();
    if (dom.soundToggle) dom.soundToggle.textContent = soundEngine.enabled ? t("sound.on") : t("sound.off");
    if (dom.btnSpeak) dom.btnSpeak.textContent = t("speak.idle");
    tutorialCtrl?.refresh?.();
  }

  if (qStory) {
    await openStory(qStory, qScene, qLevel ? Number(qLevel) : saved.level);
  } else {
    renderHome();
  }
}

init();
