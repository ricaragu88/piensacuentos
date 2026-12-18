/**
 * Modo "Libro en papel y códigos QR" de Piensacuentos.
 * Genera la edición imprimible (PDF vía @media print) con ilustraciones vectoriales
 * y códigos QR sincronizados por escena, más descarga individual en PNG o SVG.
 */

import { qrToSvgString, qrToPngDataUrl } from "./qr.js";
import { renderStageSvg } from "./stage-svg.js";
import { describeBlockShort } from "./block-engine.js";
import { t, tActorName, tStory } from "./i18n.js";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeBaseUrl(raw) {
  const cleaned = String(raw || "").trim();
  if (!cleaned) return `${window.location.origin}${window.location.pathname}`;
  try {
    const u = new URL(cleaned);
    if (u.protocol !== "http:" && u.protocol !== "https:") {
      return `${window.location.origin}${window.location.pathname}`;
    }
    return u.href;
  } catch {
    return `${window.location.origin}${window.location.pathname}`;
  }
}

export function buildSceneUrl(baseUrl, storyId, sceneId, level = 1) {
  const base = normalizeBaseUrl(baseUrl);
  const url = new URL(base);
  url.searchParams.set("cuento", storyId);
  url.searchParams.set("escena", sceneId);
  if (level && level !== 1) url.searchParams.set("nivel", String(level));
  return url.toString();
}

function downloadBlob(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
}

function summarizeSceneBlocks(scene) {
  const scripts = scene.levels?.[1]?.scripts || {};
  const lines = [];
  for (const [actorId, blocks] of Object.entries(scripts)) {
    const actorName = tActorName(actorId, scene.actoresMeta?.[actorId]?.nombre || actorId);
    const summary = blocks
      .slice(0, 5)
      .map((b) => (b.type === "slot" ? t("print.slot_summary") : describeBlockShort(b)))
      .join(" → ");
    lines.push({ actor: actorName, summary });
  }
  return lines;
}

function safeQrSvg(url, opts) {
  try {
    return qrToSvgString(url, opts);
  } catch {
    return qrToSvgString("https://piensacuentos.magicsteam.org/", opts);
  }
}

export function initPrintBookModal(dialogEl, printRootEl, { store, onOpenScene, onSelectEasyRead }) {
  const urlInput = dialogEl.querySelector("#qr-base-url");
  const btnUseMagic = dialogEl.querySelector("#qr-use-magicsteam");
  const btnUseLocal = dialogEl.querySelector("#qr-use-local");
  const btnPrint = dialogEl.querySelector("#print-book-now");
  const cardsContainer = dialogEl.querySelector("#print-qr-grid");
  const hintBox = dialogEl.querySelector("#qr-url-hint");
  const editionHint = dialogEl.querySelector("#print-edition-hint");
  const editionBtns = Array.from(dialogEl.querySelectorAll("[data-print-edition]"));
  const previewBar = document.querySelector("#print-preview-bar");
  const previewTitle = document.querySelector("#print-preview-title");
  const btnPreviewPrint = document.querySelector("#print-preview-trigger");
  const btnPreviewBackModal = document.querySelector("#print-preview-back-modal");
  const btnPreviewClose = document.querySelector("#print-preview-close");

  let activeStory = null;
  let printEdition = "standard"; // "standard" | "easy"
  let inPrintPreview = false;

  function enterPrintPreview() {
    if (!activeStory) return;
    inPrintPreview = true;
    document.documentElement.classList.add("is-print-preview");
    printRootEl.removeAttribute("aria-hidden");
    if (previewBar) {
      previewBar.hidden = false;
      const totalPages = (activeStory.escenas?.length || 0) + 1;
      const edLabel = printEdition === "easy" ? t("print.ed_easy") : t("print.ed_std");
      if (previewTitle) {
        previewTitle.textContent = t("print.preview_title", { pages: totalPages, edition: edLabel });
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function exitPrintPreview() {
    if (!inPrintPreview) return;
    inPrintPreview = false;
    document.documentElement.classList.remove("is-print-preview");
    printRootEl.setAttribute("aria-hidden", "true");
    if (previewBar) previewBar.hidden = true;
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && inPrintPreview) {
      exitPrintPreview();
    }
  });

  btnPreviewPrint?.addEventListener("click", () => {
    window.print();
  });

  btnPreviewBackModal?.addEventListener("click", () => {
    exitPrintPreview();
    if (activeStory) {
      renderAll();
      if (dialogEl.open) dialogEl.close();
      dialogEl.showModal();
    }
  });

  btnPreviewClose?.addEventListener("click", () => {
    exitPrintPreview();
  });

  function syncEditionButtons() {
    const isEasy = printEdition === "easy";
    for (const btn of editionBtns) {
      const active = btn.dataset.printEdition === printEdition;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    }
    if (editionHint) {
      editionHint.textContent = isEasy ? t("print.hint_easy") : t("print.hint_std");
    }
  }

  function setEdition(edition, { userInitiated = false } = {}) {
    printEdition = edition === "easy" ? "easy" : "standard";
    syncEditionButtons();
    if (userInitiated && printEdition === "easy") {
      onSelectEasyRead?.();
    }
    renderAll();
  }

  function renderAll() {
    if (!activeStory) return;
    const baseUrl = normalizeBaseUrl(urlInput.value);
    const isLocal = /127\.0\.0\.1|localhost/i.test(baseUrl);
    hintBox.textContent = isLocal ? t("print.url_local") : t("print.url_ready", { url: baseUrl });

    cardsContainer.innerHTML = "";
    printRootEl.innerHTML = "";

    // Portada del libro imprimible
    const isEasyRead = printEdition === "easy";
    const coverPage = document.createElement("section");
    coverPage.className = `print-page print-cover${isEasyRead ? " is-easy-read" : ""}`;
    const coverUrl = buildSceneUrl(baseUrl, activeStory.id, activeStory.escenas[0].id);
    const safeCoverUrl = escapeHtml(coverUrl);
    const storyTitle = tStory(activeStory.titulo);
    const coverSub = isEasyRead ? t("print.cover_sub_easy") : t("print.cover_sub_std");
    coverPage.innerHTML = `
      <div class="print-cover-badge">MagicSTEAM · Piensacuentos${isEasyRead ? ` · ${escapeHtml(t("print.ed_easy"))}` : ""}</div>
      <h1 class="print-cover-title">${escapeHtml(storyTitle)}</h1>
      <p class="print-cover-sub">${escapeHtml(coverSub)}</p>
      <div class="print-cover-art">${renderStageSvg(activeStory.escenas[0].printState || activeStory.escenas[0].initialState, { title: storyTitle })}</div>
      <div class="print-cover-qr">
        <div class="print-qr-box">${safeQrSvg(coverUrl, { title: "QR Cover" })}</div>
        <div>
          <strong>${escapeHtml(t("print.cover_start"))}</strong>
          <div class="print-url-small">${safeCoverUrl}</div>
        </div>
      </div>
      <footer class="print-footer">${escapeHtml(activeStory.autores)} · ${escapeHtml(isEasyRead ? t("print.footer_easy") : t("print.footer_std"))}</footer>
    `;
    printRootEl.append(coverPage);

    for (const scene of activeStory.escenas) {
      const sceneUrl = buildSceneUrl(baseUrl, activeStory.id, scene.id);
      const safeSceneUrl = escapeHtml(sceneUrl);
      const sceneTitle = tStory(scene.titulo);
      const sceneConcept = tStory(scene.concepto);
      const sceneText = tStory(scene.texto);
      const qrSvg = safeQrSvg(sceneUrl, { title: `QR ${t("print.scene_num", { n: scene.numero })}: ${sceneTitle}` });
      const hasEasyLines = Array.isArray(scene.textoFacil) && scene.textoFacil.length > 0;
      const previewLines = isEasyRead && hasEasyLines ? scene.textoFacil.map((ln) => tStory(ln)) : null;
      const previewHtml = previewLines
        ? `<div class="qr-card-preview is-easy">${previewLines
            .map((ln) => `<p>${escapeHtml(ln)}</p>`)
            .join("")}</div>`
        : `<p class="qr-card-preview">${escapeHtml(sceneText)}</p>`;

      // Tarjeta interactiva dentro del modal
      const card = document.createElement("article");
      card.className = `qr-scene-card${isEasyRead ? " is-easy-read" : ""}`;
      card.innerHTML = `
        <div class="qr-card-code">${qrSvg}</div>
        <div class="qr-card-info">
          <div class="qr-card-num">${escapeHtml(t("print.scene_num", { n: scene.numero }))} · ${escapeHtml(sceneConcept)}${isEasyRead ? ` <span class="qr-easy-pill">${escapeHtml(t("print.easy_pill"))}</span>` : ""}</div>
          <h2>${escapeHtml(sceneTitle)}</h2>
          ${previewHtml}
          <p class="qr-card-url" title="${safeSceneUrl}">${safeSceneUrl}</p>
          <div class="qr-card-actions">
            <button type="button" class="btn-soft btn-xs" data-act="png">${escapeHtml(t("print.btn_png"))}</button>
            <button type="button" class="btn-soft btn-xs" data-act="svg">${escapeHtml(t("print.btn_svg"))}</button>
            <button type="button" class="btn-primary-soft btn-xs" data-act="open">${escapeHtml(t("print.btn_open"))}</button>
          </div>
        </div>
      `;

      card.querySelector('[data-act="png"]').addEventListener("click", () => {
        const pngUrl = qrToPngDataUrl(sceneUrl, 600);
        downloadBlob(pngUrl, `qr-${activeStory.id}-escena-${String(scene.numero).padStart(2, "0")}.png`);
      });

      card.querySelector('[data-act="svg"]').addEventListener("click", () => {
        const blob = new Blob([qrSvg], { type: "image/svg+xml;charset=utf-8" });
        const blobUrl = URL.createObjectURL(blob);
        downloadBlob(blobUrl, `qr-${activeStory.id}-escena-${String(scene.numero).padStart(2, "0")}.svg`);
        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
      });

      card.querySelector('[data-act="open"]').addEventListener("click", () => {
        dialogEl.close("jump");
        onOpenScene?.(activeStory.id, scene.id);
      });

      cardsContainer.append(card);

      // Página del libro para impresión (@media print)
      const printPage = document.createElement("section");
      printPage.className = `print-page${isEasyRead ? " is-easy-read" : ""}`;
      const codeLines = summarizeSceneBlocks({ ...scene, actoresMeta: activeStory.actoresMeta });
      const storyTextHtml =
        isEasyRead && hasEasyLines
          ? `<div class="print-scene-text print-scene-text-easy">${previewLines
              .map((ln) => `<p class="print-easy-line">${escapeHtml(ln)}</p>`)
              .join("")}</div>`
          : `<p class="print-scene-text">${escapeHtml(sceneText)}</p>`;
      printPage.innerHTML = `
        <header class="print-page-header">
          <span>${escapeHtml(storyTitle)}${isEasyRead ? ` · ${escapeHtml(t("print.easy_pill"))}` : ""}</span>
          <span>${escapeHtml(t("reader.scene_counter", { n: scene.numero, total: activeStory.escenas.length }))}</span>
        </header>
        <h2 class="print-scene-title">${scene.numero}. ${escapeHtml(sceneTitle)}</h2>
        <div class="print-scene-art">${renderStageSvg(scene.printState || scene.initialState, { title: sceneTitle })}</div>
        ${storyTextHtml}
        <div class="print-bottom-row">
          <div class="print-challenge-box">
            <div class="print-concept-tag">${escapeHtml(t("print.ct_tag", { concept: sceneConcept }))}</div>
            <p class="print-reto"><strong>${escapeHtml(t("print.reto_label"))}</strong> ${escapeHtml(tStory(scene.levels[1].reto))}</p>
            <ul class="print-code-hints">
              ${codeLines
                .slice(0, 3)
                .map((l) => `<li><strong>${escapeHtml(l.actor)}:</strong> ${escapeHtml(l.summary)}</li>`)
                .join("")}
            </ul>
          </div>
          <div class="print-qr-column">
            <div class="print-qr-box">${qrSvg}</div>
            <span class="print-qr-caption">${escapeHtml(t("print.scan_caption", { n: scene.numero }))}</span>
          </div>
        </div>
      `;
      printRootEl.append(printPage);
    }
  }

  for (const btn of editionBtns) {
    btn.addEventListener("click", () => setEdition(btn.dataset.printEdition, { userInitiated: true }));
  }

  urlInput.addEventListener("input", () => {
    store.update({ qrBaseUrl: urlInput.value.trim() });
    renderAll();
  });

  btnUseMagic.addEventListener("click", () => {
    urlInput.value = "https://piensacuentos.magicsteam.org/";
    store.update({ qrBaseUrl: urlInput.value });
    renderAll();
  });

  btnUseLocal.addEventListener("click", () => {
    urlInput.value = `${window.location.origin}${window.location.pathname}`;
    store.update({ qrBaseUrl: urlInput.value });
    renderAll();
  });

  btnPrint.addEventListener("click", () => {
    renderAll();
    if (dialogEl.open) dialogEl.close("print");
    // Mostrar siempre la vista de impresión real del libro en pantalla (12 páginas listas)
    // y disparar window.print() de forma síncrona dentro del clic para conservar el gesto del usuario.
    enterPrintPreview();
    try {
      window.print();
    } catch {
      // El usuario mantiene la vista de impresión abierta para imprimir o pulsar Ctrl+P
    }
  });

  return {
    open(story) {
      exitPrintPreview();
      activeStory = story;
      const savedState = store.getState();
      const saved = savedState.qrBaseUrl;
      urlInput.value =
        saved && saved !== "https://magicsteam.org/piensacuentos/"
          ? saved
          : "https://piensacuentos.magicsteam.org/";
      printEdition = savedState.easyRead ? "easy" : "standard";
      syncEditionButtons();
      renderAll();
      if (dialogEl.open) dialogEl.close();
      dialogEl.showModal();
    },
    closePreview() {
      exitPrintPreview();
    },
    refresh() {
      if (activeStory) {
        syncEditionButtons();
        renderAll();
      }
    },
    getEdition() {
      return printEdition;
    },
  };
}
