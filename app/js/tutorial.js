/**
 * Tutorial interactivo ("Escuela de Bloques") y Glosario visual de colores Scratch.
 * Pensado para que niños desde 1.º de Primaria (y docentes nuevos) prueben
 * encajar un bloque y pulsar la bandera verde en menos de 1 minuto.
 */

import { renderStageSvg } from "./stage-svg.js";
import { soundEngine } from "./speech-audio.js";

const GLOSSARY_ITEMS = [
  {
    cat: "event",
    nombre: "Eventos (Amarillo)",
    queHace: "Indican cuándo empieza el programa o cuándo un personaje avisa a otro.",
    ejemplo: "al hacer clic en ⚑ · enviar mensaje · al recibir",
  },
  {
    cat: "control",
    nombre: "Control (Naranja)",
    queHace: "Esperan, repiten acciones con bucles, toman decisiones (si... si no...) o terminan el cuento.",
    ejemplo: "esperar · repetir · repetir hasta que · si ... entonces · detener todos",
  },
  {
    cat: "motion",
    nombre: "Movimiento (Azul)",
    queHace: "Colocan y mueven a los personajes por el bosque paso a paso o deslizándose.",
    ejemplo: "ir a x / y · mover pasos · deslizar",
  },
  {
    cat: "looks",
    nombre: "Apariencia (Morado)",
    queHace: "Cambian el fondo, muestran o esconden personajes, cambian emociones y sacan bocadillos.",
    ejemplo: "cambiar fondo · cambiar disfraz a triste · decir · pensar",
  },
  {
    cat: "sound",
    nombre: "Sonido (Rosa-Violeta)",
    queHace: "Ponen música y efectos del cuento: martillo, pasos suaves, paja o chapuzones.",
    ejemplo: "iniciar sonido Martillo · tocar sonido música de Leo",
  },
  {
    cat: "custom",
    nombre: "Mis Bloques (Coral)",
    queHace: "Acciones especiales inventadas para el cuento que resumen varios pasos en uno.",
    ejemplo: "construir casa de paja · cerrar puerta · servir limonada · construir piscina",
  },
];

export function initTutorialModal(dialogEl, { onComplete }) {
  let step = 1;
  let pickedBlock = null;
  let leoState = {
    backdrop: "Bosque",
    props: { musica: false },
    characters: {
      leo: { visible: true, x: 0, y: -35, costume: "normal", bubble: null },
    },
  };

  const tabTutorialBtn = dialogEl.querySelector("#tut-tab-practice");
  const tabGlossaryBtn = dialogEl.querySelector("#tut-tab-glossary");
  const panelPractice = dialogEl.querySelector("#tut-panel-practice");
  const panelGlossary = dialogEl.querySelector("#tut-panel-glossary");
  const stageBox = dialogEl.querySelector("#tut-stage");
  const instructionEl = dialogEl.querySelector("#tut-instruction");
  const stackEl = dialogEl.querySelector("#tut-stack");
  const choicesEl = dialogEl.querySelector("#tut-choices");
  const runBtn = dialogEl.querySelector("#tut-run-btn");
  const finishBtn = dialogEl.querySelector("#tut-finish-btn");
  const stepBadge = dialogEl.querySelector("#tut-step-badge");
  const glossaryList = dialogEl.querySelector("#tut-glossary-list");

  function renderGlossary() {
    glossaryList.innerHTML = GLOSSARY_ITEMS.map(
      (item) => `
      <article class="glossary-card cat-${item.cat}">
        <div class="glossary-dot" aria-hidden="true"></div>
        <div>
          <h2>${item.nombre}</h2>
          <p>${item.queHace}</p>
          <div class="glossary-sample">${item.ejemplo}</div>
        </div>
      </article>
    `
    ).join("");
  }

  function renderPractice() {
    stageBox.innerHTML = renderStageSvg(leoState, { title: "Escenario de práctica con Leo" });
    stepBadge.textContent = `Paso ${step} de 3`;

    if (step === 1) {
      instructionEl.textContent =
        "Paso 1: Toca uno de los bloques de abajo para encajarlo debajo de la bandera verde ⚑.";
    } else if (step === 2) {
      instructionEl.textContent =
        "Paso 2: ¡Genial, encajado! Ahora pulsa el botón verde «Probar bandera ⚑» para ver qué hace Leo.";
    } else {
      instructionEl.textContent =
        "Paso 3: ¡Lo conseguiste! Prueba a tocar otro bloque para cambiar lo que hace Leo, o pulsa «¡Listo para el cuento!».";
    }

    stackEl.innerHTML = `
      <div class="scratch-block cat-event shape-hat">
        <div class="blk-row"><div class="blk-content"><span class="blk-label">al hacer clic en</span><span class="blk-flag-icon">⚑</span></div></div>
      </div>
      ${
        pickedBlock
          ? `<div class="scratch-block cat-${pickedBlock.cat} shape-stack is-filled-slot">
               <div class="blk-row"><div class="blk-content"><span class="blk-label">${pickedBlock.label}</span></div></div>
             </div>`
          : `<div class="scratch-block cat-slot shape-slot is-selected-slot">
               <div class="blk-row"><div class="blk-content"><span class="blk-label">🧩 Toca un bloque de abajo para ponerlo aquí</span></div></div>
             </div>`
      }
    `;

    const options = [
      { id: "saludar", cat: "looks", label: 'decir "¡Hola, soy Leo!"' },
      { id: "alegre", cat: "looks", label: "cambiar disfraz a alegre" },
      { id: "musica", cat: "custom", label: "tocar música con el tambor" },
    ];

    choicesEl.innerHTML = "";
    for (const opt of options) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `palette-block cat-${opt.cat}`;
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        soundEngine.playEffect("snap");
        pickedBlock = opt;
        if (step === 1) step = 2;
        leoState.props.musica = false;
        leoState.characters.leo.bubble = null;
        leoState.characters.leo.costume = "normal";
        renderPractice();
      });
      choicesEl.append(btn);
    }

    runBtn.disabled = !pickedBlock;
    finishBtn.hidden = step < 3;
  }

  runBtn.addEventListener("click", () => {
    if (!pickedBlock) return;
    if (pickedBlock.id === "saludar") {
      soundEngine.playEffect("Narración");
      leoState.characters.leo.costume = "alegre";
      leoState.characters.leo.bubble = { text: "¡Hola! ¡Ya sabes programar!", mode: "say" };
      leoState.props.musica = false;
    } else if (pickedBlock.id === "alegre") {
      soundEngine.playEffect("Plantar");
      leoState.characters.leo.costume = "alegre";
      leoState.characters.leo.bubble = { text: "¡Mira mi sonrisa!", mode: "say" };
      leoState.props.musica = false;
    } else {
      soundEngine.playEffect("música de Leo");
      leoState.characters.leo.costume = "musica";
      leoState.characters.leo.bubble = { text: "¡Pom, pom! ¡A bailar!", mode: "say" };
      leoState.props.musica = true;
    }
    step = 3;
    renderPractice();
  });

  finishBtn.addEventListener("click", () => {
    soundEngine.playEffect("celebración");
    onComplete?.();
    dialogEl.close("completed");
  });

  function setTab(which) {
    const isPractice = which === "practice";
    tabTutorialBtn.setAttribute("aria-selected", String(isPractice));
    tabGlossaryBtn.setAttribute("aria-selected", String(!isPractice));
    tabTutorialBtn.classList.toggle("is-active", isPractice);
    tabGlossaryBtn.classList.toggle("is-active", !isPractice);
    panelPractice.hidden = !isPractice;
    panelGlossary.hidden = isPractice;
  }

  tabTutorialBtn.addEventListener("click", () => setTab("practice"));
  tabGlossaryBtn.addEventListener("click", () => setTab("glossary"));

  renderGlossary();

  return {
    open(initialTab = "practice") {
      step = 1;
      pickedBlock = null;
      leoState = {
        backdrop: "Bosque",
        props: { musica: false },
        characters: {
          leo: { visible: true, x: 0, y: -35, costume: "normal", bubble: null },
        },
      };
      setTab(initialTab);
      renderPractice();
      if (dialogEl.open) dialogEl.close();
      dialogEl.showModal();
    },
  };
}
