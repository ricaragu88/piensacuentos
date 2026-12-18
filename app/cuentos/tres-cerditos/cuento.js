/**
 * Cuento 1: "Los 3 cerditos y el lobo nuevo del bosque"
 * Adaptación interactiva del borrador de Ricardo Aguado y Pepe Fernández (MagicSTEAM).
 *
 * Incluye:
 * - Nivel 1 (Explorador, 1.º–2.º): lectura guiada, bloques de espera con etiqueta de turno y 1 bloque alocado por escena.
 * - Nivel 2 (Detective, 3.º–4.º): depuración lectora (cazar errores que contradicen el cuento).
 * - Nivel 3 (Creador, 5.º–6.º): construcción progresiva desde cero (escenas 1–6), lógica condicional/eventos (7–9)
 *   e improvisación creativa colaborativa (10–11).
 *
 * Audios narrados listos para Azure AI Speech en:
 *   app/cuentos/tres-cerditos/assets/escena-01.mp3 ... escena-11.mp3
 */

import { flattenBlocks, hasEmptySlot } from "../../js/block-engine.js";
import { formatLocalizedDetectiveErrors } from "../../js/i18n.js";

function baseChars(overrides = {}) {
  const defaults = {
    leo: { visible: false, x: -135, y: -30, costume: "normal", bubble: null },
    sam: { visible: false, x: 0, y: -30, costume: "normal", bubble: null },
    nia: { visible: false, x: 135, y: -30, costume: "normal", bubble: null },
    lupo: { visible: false, x: -150, y: -25, costume: "normal", bubble: null },
  };
  const out = {};
  for (const id of Object.keys(defaults)) {
    out[id] = { ...defaults[id], ...(overrides[id] || {}) };
  }
  return out;
}

const ACTORES_META = {
  escenario: { id: "escenario", nombre: "Escenario", emoji: "🌳" },
  leo: { id: "leo", nombre: "Leo", emoji: "🎨" },
  sam: { id: "sam", nombre: "Sam", emoji: "🔨" },
  nia: { id: "nia", nombre: "Nía", emoji: "🌱" },
  lupo: { id: "lupo", nombre: "Lupo", emoji: "🐺" },
};

function funnyReply(text) {
  return { ok: false, funny: true, msg: text };
}

function isLoopBlock(block) {
  return block?.type === "repeat" || block?.type === "repeat_until" || block?.type === "forever";
}

function findEmptyLoops(blocks = []) {
  const out = [];
  for (const b of blocks) {
    if (isLoopBlock(b) && (!Array.isArray(b.children) || b.children.length === 0)) {
      out.push(b);
    }
    if (Array.isArray(b.children)) out.push(...findEmptyLoops(b.children));
    if (Array.isArray(b.elseChildren)) out.push(...findEmptyLoops(b.elseChildren));
  }
  return out;
}

function hasBlockInLoop(blocks = [], predicate, loopTypes = ["repeat", "repeat_until", "forever"]) {
  for (const b of blocks) {
    if (loopTypes.includes(b.type) && Array.isArray(b.children)) {
      if (flattenBlocks(b.children).some(predicate)) return true;
    }
    if (Array.isArray(b.children) && hasBlockInLoop(b.children, predicate, loopTypes)) return true;
    if (Array.isArray(b.elseChildren) && hasBlockInLoop(b.elseChildren, predicate, loopTypes)) return true;
  }
  return false;
}

function hasBlockOutsideLoops(blocks = [], predicate) {
  return (blocks || []).some((b) => !isLoopBlock(b) && predicate(b));
}

function formatDetectiveErrors(errors) {
  return formatLocalizedDetectiveErrors(errors);
}

export const CUENTO_TRES_CERDITOS = {
  id: "tres-cerditos",
  titulo: "Los 3 cerditos y el lobo nuevo del bosque",
  autores: "Ricardo Aguado y Pepe Fernández · MagicSTEAM",
  actoresMeta: ACTORES_META,
  escenas: [
    /* =======================================================================
     * ESCENA 1 · ¡COMIENZA LA HISTORIA EN EL BOSQUE!
     * ======================================================================= */
    {
      numero: 1,
      id: "escena-01",
      titulo: "¡Comienza la historia en el bosque!",
      concepto: "Eventos e inicio",
      audio: "./cuentos/tres-cerditos/assets/escena-01.mp3",
      audioFacil: "./cuentos/tres-cerditos/assets/escena-01-facil.mp3",
      texto:
        "Los 3 cerditos y el lobo nuevo del bosque. Todo gran cuento, igual que todo programa, necesita un primer evento que lo ponga en marcha. ¡Al pulsar la bandera verde aparece el bosque y comienza la narración!",
      textoFacil: [
        "Este cuento es sobre 3 cerditos y un lobo llamado Lupo.",
        "Todo cuento necesita empezar en un lugar.",
        "Pulsa la bandera verde ⚑ para abrir el bosque.",
      ],
      initialState: {
        backdrop: "Camino oscuro",
        props: { casitasPortada: true },
        characters: baseChars({
          leo: { visible: true, x: -135, y: -40, costume: "alegre" },
          sam: { visible: true, x: 0, y: -40, costume: "construyendo" },
          nia: { visible: true, x: 135, y: -40, costume: "jardin" },
        }),
      },
      printState: {
        backdrop: "Bosque",
        props: { casitasPortada: true },
        characters: baseChars({
          leo: { visible: true, x: -135, y: -40, costume: "alegre" },
          sam: { visible: true, x: 0, y: -40, costume: "construyendo" },
          nia: { visible: true, x: 135, y: -40, costume: "jardin" },
        }),
      },
      actors: ["escenario"],
      levels: {
        1: {
          reto: "Toca el bloque correcto abajo para cambiar el escenario al «Bosque» y pulsa la bandera verde ⚑.",
          pista: "Busca el bloque morado que dice «cambiar fondo a Bosque».",
          scripts: {
            escenario: [
              { type: "when_flag", locked: true },
              { type: "slot", slotId: "fondo-inicio", hint: "🧩 Toca un bloque morado para elegir el fondo" },
              { type: "play_sound", sound: "Narración", locked: true },
            ],
          },
          palette: [
            { type: "set_backdrop", backdrop: "Bosque" },
            { type: "set_backdrop", backdrop: "Planeta Marte" },
            { type: "set_backdrop", backdrop: "Camino oscuro" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.escenario)) {
              return { ok: false, msg: "Aún falta encajar un bloque en el hueco morado. ¡Toca una pieza abajo!" };
            }
            if (finalState.backdrop === "Planeta Marte") {
              return funnyReply(
                "¡Jajaja! ¡Un platillo volante en el Planeta Marte! Muy gracioso, pero los 3 cerditos viven en el «Bosque». Prueba otro bloque."
              );
            }
            if (finalState.backdrop === "Bosque") {
              return { ok: true, msg: "¡Genial! Has iniciado el cuento en el Bosque soleado igual que un programador." };
            }
            return { ok: false, msg: "¡Uy! El cielo sigue oscuro. Cambia el bloque del hueco por «Bosque»." };
          },
        },
        2: {
          reto: "¡Error de detective! El cuento arranca en «Camino oscuro» en vez del «Bosque». Corrige el fondo antes de pulsar ⚑.",
          pista: "Pulsa el desplegable del bloque morado y selecciona «Bosque».",
          scripts: {
            escenario: [
              { type: "when_flag", locked: true },
              { type: "set_backdrop", backdrop: "Camino oscuro" },
              { type: "play_sound", sound: "Narración" },
            ],
          },
          palette: [
            { type: "set_backdrop", backdrop: "Bosque" },
            { type: "set_backdrop", backdrop: "Planeta Marte" },
            { type: "play_sound", sound: "Narración" },
          ],
          check: (scripts, finalState) => {
            if (finalState.backdrop === "Planeta Marte") {
              return funnyReply(
                "¡Los 3 cerditos astronautas en Marte! Divertidísimo, pero para validar elige «Bosque»."
              );
            }
            const hasSound = flattenBlocks(scripts.escenario).some((b) => b.type === "play_sound");
            if (finalState.backdrop !== "Bosque") {
              return { ok: false, msg: "Sigue sin verse el «Bosque». Cámbialo en el bloque morado." };
            }
            if (!hasSound) {
              return { ok: false, msg: "El bosque se ve genial, pero falta iniciar el sonido «Narración»." };
            }
            return { ok: true, msg: "¡Bug cazado! Ahora el cuento arranca en el Bosque con su música de inicio." };
          },
        },
        3: {
          reto: "Construcción desde cero (5.º–6.º): el escenario está vacío tras la bandera verde. Monta tú el arranque poniendo el fondo «Bosque» y después el sonido «Narración».",
          pista: "Añade primero «cambiar fondo a Bosque» y debajo «iniciar sonido Narración».",
          scripts: {
            escenario: [{ type: "when_flag", locked: true }],
          },
          palette: [
            { type: "set_backdrop", backdrop: "Bosque" },
            { type: "set_backdrop", backdrop: "Planeta Marte" },
            { type: "play_sound", sound: "Narración" },
            { type: "wait", seconds: 1 },
          ],
          check: (scripts, finalState) => {
            if (finalState.backdrop === "Planeta Marte") {
              return funnyReply(
                "¡Aterrizaje en Marte con ovni incluido! Qué risa, pero para superar el reto construye el inicio en «Bosque»."
              );
            }
            const list = scripts.escenario || [];
            const idxBg = list.findIndex((b) => b.type === "set_backdrop" && b.backdrop === "Bosque");
            const idxSnd = list.findIndex((b) => b.type === "play_sound" && b.sound === "Narración");
            if (idxBg < 0) return { ok: false, msg: "Falta añadir el bloque «cambiar fondo a Bosque»." };
            if (idxSnd < 0) return { ok: false, msg: "Falta añadir «iniciar sonido Narración»." };
            if (idxSnd < idxBg) return { ok: false, msg: "Casi: pon «cambiar fondo a Bosque» ANTES de iniciar el sonido." };
            return { ok: true, msg: "¡Excelente! Has programado el inicio de la escena desde cero en el orden exacto." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 2 · TRES HERMANOS MUY DISTINTOS
     * ======================================================================= */
    {
      numero: 2,
      id: "escena-02",
      titulo: "Tres hermanos muy distintos",
      concepto: "Paralelismo, coordenadas y turnos",
      audio: "./cuentos/tres-cerditos/assets/escena-02.mp3",
      audioFacil: "./cuentos/tres-cerditos/assets/escena-02-facil.mp3",
      texto:
        "Érase una vez tres cerditos que decidieron comenzar una nueva etapa en sus vidas. Aunque eran hermanos, eran muy distintos entre sí, ¡y eso les encantaba! Cada uno tenía una pasión diferente: 🎨 Leo amaba el arte y la música, 🔨 Sam disfrutaba resolviendo problemas y construyendo cosas, 🌱 y Nía era feliz cultivando y cuidando la naturaleza.",
      textoFacil: [
        "Tres hermanos cerditos viven en el bosque.",
        "Cada hermano es diferente y especial.",
        "🎨 A Leo le gusta el arte y la música.",
        "🔨 A Sam le gusta construir cosas.",
        "🌱 A Nía le gusta cuidar las plantas.",
      ],
      initialState: {
        backdrop: "Bosque",
        props: {},
        characters: baseChars({
          leo: { visible: false, x: -145, y: -35, costume: "normal" },
          sam: { visible: false, x: 0, y: -35, costume: "normal" },
          nia: { visible: false, x: 145, y: -35, costume: "normal" },
          lupo: { visible: false, x: 0, y: -35, costume: "normal" },
        }),
      },
      printState: {
        backdrop: "Bosque",
        props: {},
        characters: baseChars({
          leo: { visible: true, x: -145, y: -35, costume: "musica" },
          sam: { visible: true, x: 0, y: -35, costume: "construyendo" },
          nia: { visible: true, x: 145, y: -35, costume: "jardin" },
        }),
      },
      actors: ["leo", "sam", "nia", "lupo"],
      defaultActor: "nia",
      levels: {
        1: {
          reto: "Mira la pestaña de Nía: espera su turno mientras hablan Leo y Sam, pero falta decir qué le apasiona. Encaja el bloque correcto y pulsa ⚑.",
          pista: "Relee el cuento: a Nía le encantaba cuidar la naturaleza y las plantas.",
          scripts: {
            leo: [
              { type: "when_flag", locked: true },
              { type: "hide", locked: true },
              { type: "go_to", x: -145, y: -35, locked: true },
              { type: "wait", seconds: 0.5, waitFor: "arranca Leo primero", locked: true },
              { type: "show", locked: true },
              { type: "say", text: "¡Hola! Soy Leo. ¡Me encanta pintar y tocar música!", seconds: 2.5, locked: true },
            ],
            sam: [
              { type: "when_flag", locked: true },
              { type: "hide", locked: true },
              { type: "go_to", x: 0, y: -35, locked: true },
              { type: "wait", seconds: 3, waitFor: "turno de Leo", locked: true },
              { type: "show", locked: true },
              { type: "say", text: "¡Hola! Soy Sam. ¡Construir es mi pasión!", seconds: 2.5, locked: true },
            ],
            nia: [
              { type: "when_flag", locked: true },
              { type: "hide", locked: true },
              { type: "go_to", x: 145, y: -35, locked: true },
              { type: "wait", seconds: 5.5, waitFor: "turnos de Leo y Sam", locked: true },
              { type: "show", locked: true },
              { type: "say", text: "¡Hola! Soy Nía.", seconds: 1.5, locked: true },
              { type: "slot", slotId: "nia-pasion", hint: "🧩 ¿Qué dice Nía sobre su pasión?" },
            ],
            lupo: [
              { type: "when_flag", locked: true },
              { type: "hide", locked: true, note: "Lupo espera escondido hasta su llegada al bosque" },
            ],
          },
          palette: [
            { type: "say", text: "¡Adoro cuidar las plantas!", seconds: 2.5 },
            { type: "say", text: "¡Adoro coleccionar calcetines voladores!", seconds: 2.5 },
            { type: "hide" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.nia)) {
              return { ok: false, msg: "Elige qué dice Nía tocando uno de los bloques de abajo." };
            }
            if (finalState.props.locuraUsada) {
              return funnyReply(
                "¡Jajaja! ¿Calcetines voladores? Qué ocurrencia, pero en el cuento Nía es feliz cuidando la naturaleza y las plantas."
              );
            }
            const flat = flattenBlocks(scripts.nia);
            const hasPlants = flat.some(
              (b) => b.type === "say" && /plantas|naturaleza|cultiv|plant|nature|garden|grow/i.test(b.text)
            );
            return hasPlants && finalState.characters.nia.visible
              ? { ok: true, msg: "¡Bravo! Los tres hermanos se han presentado en paralelo respetando sus turnos." }
              : { ok: false, msg: "Nía desapareció o no contó su pasión real. Prueba con «¡Adoro cuidar las plantas!»." };
          },
        },
        2: {
          reto: "Detective: Nía se queda escondida y Sam dice la pasión de Leo. Revisa las pestañas de Sam y Nía y corrige los dos errores.",
          pista: "Nía necesita «mostrar» en vez de «esconder», y Sam debe hablar de construir.",
          scripts: {
            leo: [
              { type: "when_flag", locked: true },
              { type: "go_to", x: -145, y: -35 },
              { type: "show" },
              { type: "say", text: "¡Hola! Soy Leo y amo el arte y la música.", seconds: 2.5 },
            ],
            sam: [
              { type: "when_flag", locked: true },
              { type: "go_to", x: 0, y: -35 },
              { type: "wait", seconds: 2.5, waitFor: "turno de Leo" },
              { type: "show" },
              { type: "say", text: "¡Hola! Soy Sam y me gusta tocar el tambor.", seconds: 2.5 },
            ],
            nia: [
              { type: "when_flag", locked: true },
              { type: "go_to", x: 145, y: -35 },
              { type: "wait", seconds: 5, waitFor: "turnos de Leo y Sam" },
              { type: "hide" },
              { type: "say", text: "¡Hola! Soy Nía y adoro cuidar las plantas.", seconds: 2.5 },
            ],
            lupo: [{ type: "when_flag", locked: true }, { type: "hide" }],
          },
          palette: [
            { type: "show" },
            { type: "say", text: "¡Hola! Soy Sam y construir es mi pasión!", seconds: 2.5 },
            { type: "say", text: "¡Colecciono calcetines voladores!", seconds: 2.5 },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.locuraUsada) {
              return funnyReply("¡Jajaja, calcetines voladores! Muy divertido, pero pon las pasiones verdaderas de Sam y Nía.");
            }
            const samBlocks = flattenBlocks(scripts.sam);
            const samOk = samBlocks.some(
              (b) => b.type === "say" && /construir|problemas|herramient|build|problem|tool|wood/i.test(b.text)
            );
            const niaBlocks = flattenBlocks(scripts.nia);
            const niaHasShow = niaBlocks.some((b) => b.type === "show");
            const niaHasHide = niaBlocks.some((b) => b.type === "hide");
            const errors = [];
            if (niaHasHide || !niaHasShow || !finalState.characters.nia.visible) {
              errors.push("Nía sigue escondida: quita «esconder» y añade «mostrar» en su pestaña.");
            }
            if (!samOk) {
              errors.push("Revisa la pestaña de Sam: en el cuento le apasiona construir, no tocar el tambor.");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Impecable trabajo de detective! Los tres hermanos aparecen y cuentan su pasión real." };
          },
        },
        3: {
          reto: "Construye la sincronización (5.º–6.º): Leo ya está programado como ejemplo. Completa las pestañas de Sam y Nía con «esperar», «mostrar» y «decir» para que aparezcan por turnos sin pisarse.",
          pista: "En Sam espera unos 2.5 segs, muéstralo y hazle hablar de construir. En Nía espera unos 5 segs, muéstrala y hazla hablar de plantas/naturaleza.",
          scripts: {
            leo: [
              { type: "when_flag", locked: true },
              { type: "hide" },
              { type: "go_to", x: -145, y: -35 },
              { type: "show" },
              { type: "set_costume", costume: "musica" },
              { type: "say", text: "¡Hola! Soy Leo, amo el arte y la música.", seconds: 2.5 },
            ],
            sam: [
              { type: "when_flag", locked: true },
              { type: "hide", locked: true },
              { type: "go_to", x: 0, y: -35, locked: true },
            ],
            nia: [
              { type: "when_flag", locked: true },
              { type: "hide", locked: true },
              { type: "go_to", x: 145, y: -35, locked: true },
            ],
            lupo: [{ type: "when_flag", locked: true }, { type: "hide" }],
          },
          palette: [
            { type: "wait", seconds: 2.5 },
            { type: "show" },
            { type: "set_costume", costume: "construyendo" },
            { type: "set_costume", costume: "jardin" },
            { type: "say", text: "¡Hola! Soy Sam y me apasiona construir.", seconds: 2.5 },
            { type: "say", text: "¡Hola! Soy Nía y cuido la naturaleza.", seconds: 2.5 },
            { type: "say", text: "¡Colecciono calcetines voladores!", seconds: 2.5 },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.locuraUsada) {
              return funnyReply("¡Qué disparate de calcetines voladores! Cuando termines de reírte, cuenta la pasión real de Sam y Nía.");
            }
            const samWait = flattenBlocks(scripts.sam).find((b) => b.type === "wait");
            const niaWait = flattenBlocks(scripts.nia).find((b) => b.type === "wait");
            const samSays = flattenBlocks(scripts.sam).some((b) => b.type === "say");
            const niaSays = flattenBlocks(scripts.nia).some((b) => b.type === "say");
            if (!finalState.characters.sam.visible || !samSays) {
              return { ok: false, msg: "Falta completar a Sam (mostrar y decir su presentación)." };
            }
            if (!finalState.characters.nia.visible || !niaSays) {
              return { ok: false, msg: "Falta completar a Nía (mostrar y decir su presentación)." };
            }
            if (!samWait || !niaWait || Number(niaWait.seconds) <= Number(samWait.seconds)) {
              return {
                ok: false,
                msg: "¡Se pisan al hablar! Añade «esperar» en Sam y una espera mayor en Nía para que salgan por turnos.",
              };
            }
            return { ok: true, msg: "¡Sincronización de 10! Has coordinado tres programas en paralelo por turnos." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 3 · LA CASA DE PAJA DE LEO
     * ======================================================================= */
    {
      numero: 3,
      id: "escena-03",
      titulo: "La casa de paja y la música de Leo",
      concepto: "Bucle condicional y bucle infinito",
      audio: "./cuentos/tres-cerditos/assets/escena-03.mp3",
      audioFacil: "./cuentos/tres-cerditos/assets/escena-03-facil.mp3",
      texto:
        "Cada uno construyó su casa como quiso, reflejando quién era. Leo hizo una casa de paja, rápida de montar, para tener más tiempo para pintar y tocar el tambor.",
      textoFacil: [
        "Cada cerdito hace su propia casa.",
        "Leo construye una casa de paja muy rápido.",
        "Así tiene tiempo para pintar y tocar el tambor.",
      ],
      initialState: {
        backdrop: "Campo de paja",
        props: { paja: 0, musica: false },
        characters: baseChars({
          leo: { visible: true, x: -115, y: -30, costume: "normal" },
        }),
      },
      printState: {
        backdrop: "Campo de paja",
        props: { paja: 3, musica: true },
        characters: baseChars({
          leo: { visible: true, x: -115, y: -30, costume: "musica" },
        }),
      },
      actors: ["leo"],
      levels: {
        1: {
          reto: "Completa el bucle «repetir hasta que casa de paja terminada» para que Leo construya su casa y después toque música.",
          pista: "Toca el bloque rosa «construir casa de paja» para encajarlo dentro del bucle.",
          scripts: {
            leo: [
              { type: "when_flag", locked: true },
              { type: "set_backdrop", backdrop: "Campo de paja", locked: true },
              { type: "say", text: "Mi casa será ligera y divertida.", seconds: 2, locked: true },
              {
                type: "repeat_until",
                condition: "casa de paja terminada",
                locked: true,
                children: [
                  { type: "slot", slotId: "leo-casa", hint: "🧩 ¿Qué acción repite Leo?" },
                  { type: "play_sound", sound: "atar paja", locked: true },
                ],
              },
              {
                type: "forever",
                locked: true,
                note: "Cuando termina, Leo disfruta tocando su música",
                children: [
                  { type: "custom_action", action: "tocar música", locked: true },
                  { type: "play_sound_until", sound: "música de Leo", locked: true },
                ],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "construir casa de paja" },
            { type: "custom_action", action: "construir casa de gelatina" },
            { type: "custom_action", action: "cerrar puerta" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.leo)) {
              return { ok: false, msg: "Todavía hay un hueco vacío dentro del bucle de Leo." };
            }
            if (finalState.props.casaGelatina) {
              return funnyReply(
                "¡BOING, BOING! ¡Una casa de gelatina rosa que rebota! Qué risa, pero en el cuento Leo construyó una «casa de paja»."
              );
            }
            if ((finalState.props.paja || 0) >= 3) {
              return { ok: true, msg: "¡Estupendo! El bucle repitió la acción hasta terminar la casa de paja y luego sonó la música." };
            }
            return { ok: false, msg: "La casa de paja no se levantó. Prueba con «construir casa de paja»." };
          },
        },
        2: {
          reto: "¡Error divertido! Dentro del bucle de Leo hay una acción equivocada y nunca termina su casa de paja. Corrígelo antes de pulsar ⚑.",
          pista: "Cambia la acción rosa dentro de «repetir hasta que» a «construir casa de paja».",
          scripts: {
            leo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Mi casa será ligera y divertida.", seconds: 2 },
              {
                type: "repeat_until",
                condition: "casa de paja terminada",
                children: [
                  { type: "custom_action", action: "construir casa de madera" },
                  { type: "play_sound", sound: "atar paja" },
                ],
              },
              {
                type: "forever",
                children: [
                  { type: "custom_action", action: "tocar música" },
                  { type: "play_sound_until", sound: "música de Leo" },
                ],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "construir casa de paja" },
            { type: "custom_action", action: "construir casa de gelatina" },
            { type: "custom_action", action: "tocar música" },
          ],
          check: (_scripts, finalState) => {
            if (finalState.props.casaGelatina) {
              return funnyReply("¡Casa de gelatina rebotona! Divertidísima, pero Leo hizo su casa de paja.");
            }
            return (finalState.props.paja || 0) >= 3 && finalState.props.musica
              ? { ok: true, msg: "¡Bug resuelto! Leo ya construye con paja y celebra tocando el tambor." }
              : { ok: false, msg: "La casa de paja aún no se ha completado. Revisa la acción dentro del bucle." };
          },
        },
        3: {
          reto: "Construye el bucle (5.º–6.º): añade «repetir hasta que casa de paja terminada», pulsa «+ añadir aquí dentro» para meter la construcción y el sonido, y luego añade el bloque «por siempre» con la música de Leo.",
          pista: "1) Toca «repetir hasta que». 2) Pulsa «+ añadir aquí dentro» y añade «construir casa de paja» + «atar paja». 3) Añade «por siempre» con «tocar música».",
          scripts: {
            leo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Rápido a montar mi casa para poder pintar y tocar!", seconds: 2 },
            ],
          },
          palette: [
            { type: "repeat_until", condition: "casa de paja terminada", children: [] },
            { type: "forever", children: [] },
            { type: "custom_action", action: "construir casa de paja" },
            { type: "play_sound", sound: "atar paja" },
            { type: "custom_action", action: "tocar música" },
            { type: "play_sound_until", sound: "música de Leo" },
            { type: "custom_action", action: "construir casa de gelatina" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.casaGelatina) {
              return funnyReply("¡Una casa de gelatina gigante! Genial para reírse, pero para superar el reto construye la casa de paja.");
            }
            const flat = flattenBlocks(scripts.leo);
            const hasLoop = flat.some((b) => b.type === "repeat_until" || b.type === "repeat");
            const isStrawBuild = (b) => b.type === "custom_action" && b.action === "construir casa de paja";
            const strawInLoop = hasBlockInLoop(scripts.leo, isStrawBuild, ["repeat_until", "repeat"]);
            const strawOutside = hasBlockOutsideLoops(scripts.leo, isStrawBuild);
            const emptyBuildLoops = findEmptyLoops(scripts.leo).filter(
              (b) => b.type === "repeat_until" || b.type === "repeat"
            );
            if (!hasLoop) {
              return {
                ok: false,
                msg: "Usa un bucle «repetir hasta que» y mete «construir casa de paja» dentro (pulsando «+ añadir aquí dentro») para construir la casa sin repetir bloques a mano.",
              };
            }
            if (emptyBuildLoops.length && strawOutside) {
              return {
                ok: false,
                msg: "El bloque «construir casa de paja» quedó fuera del bucle. Pulsa «+ añadir aquí dentro» en el bloque naranja y después toca «construir casa de paja» en la paleta.",
              };
            }
            if (!strawInLoop || (finalState.props.paja || 0) < 3) {
              return {
                ok: false,
                msg: "Mete «construir casa de paja» dentro del bucle pulsando «+ añadir aquí dentro» del bloque naranja y después tocando el bloque en la paleta.",
              };
            }
            if (!finalState.props.musica) {
              const emptyForever = findEmptyLoops(scripts.leo).some((b) => b.type === "forever");
              return {
                ok: false,
                msg: emptyForever
                  ? "¡Casa terminada! Ahora pulsa «+ añadir aquí dentro» del bucle «por siempre» y toca «tocar música» para que Leo celebre con su tambor."
                  : "¡Casa terminada! Ahora añade «tocar música» para que Leo celebre con su tambor.",
              };
            }
            return { ok: true, msg: "¡Programación de nivel experto! Bucle de construcción y música funcionando." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 4 · LA CASA DE MADERA DE SAM
     * ======================================================================= */
    {
      numero: 4,
      id: "escena-04",
      titulo: "La casa de madera de Sam",
      concepto: "Bucles y efectos sonoros sincronizados",
      audio: "./cuentos/tres-cerditos/assets/escena-04.mp3",
      audioFacil: "./cuentos/tres-cerditos/assets/escena-04-facil.mp3",
      texto:
        "Sam diseñó una casa de madera con herramientas, planos e ideas originales.",
      textoFacil: [
        "Sam piensa bien cómo hacer su casa.",
        "Construye una casa de madera con su martillo.",
        "Sam tiene muy buenas ideas para construir.",
      ],
      initialState: {
        backdrop: "Claro de madera",
        props: { madera: 0 },
        characters: baseChars({
          sam: { visible: true, x: -115, y: -30, costume: "normal" },
        }),
      },
      printState: {
        backdrop: "Claro de madera",
        props: { madera: 3 },
        characters: baseChars({
          sam: { visible: true, x: -115, y: -30, costume: "construyendo" },
        }),
      },
      actors: ["sam"],
      levels: {
        1: {
          reto: "Coloca el sonido «Martillo» dentro del bucle de Sam para que construya su casa de madera.",
          pista: "Toca el bloque «iniciar sonido Martillo».",
          scripts: {
            sam: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Mi casa será resistente y bonita.", seconds: 2, locked: true },
              {
                type: "repeat_until",
                condition: "casa de madera terminada",
                locked: true,
                children: [
                  { type: "custom_action", action: "construir casa de madera", locked: true },
                  { type: "slot", slotId: "sam-martillo", hint: "🧩 ¿Qué herramienta suena al clavar madera?" },
                ],
              },
            ],
          },
          palette: [
            { type: "play_sound", sound: "Martillo" },
            { type: "play_sound", sound: "Pato de goma" },
            { type: "play_sound", sound: "Piscina" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.sam)) return { ok: false, msg: "Encaja primero un sonido en el hueco del bucle." };
            if (finalState.props.patoGoma) {
              return funnyReply(
                "¡CUAC, CUAC! ¡Un pato de goma en vez de un martillo! Qué risa, pero para clavar madera necesitas el sonido «Martillo»."
              );
            }
            const flat = flattenBlocks(scripts.sam);
            const hasHammer = flat.some((b) => b.type === "play_sound" && b.sound === "Martillo");
            return hasHammer && (finalState.props.madera || 0) >= 3
              ? { ok: true, msg: "¡Toc, toc! La casa de madera de Sam ha quedado firme y preciosa." }
              : { ok: false, msg: "Escucha bien: para clavar madera hace falta el sonido «Martillo»." };
          },
        },
        2: {
          reto: "Detective: Sam tiene el sonido «Barro» y construye con paja en vez de madera. Corrige los dos fallos.",
          pista: "Cambia la acción a «construir casa de madera» y el sonido a «Martillo».",
          scripts: {
            sam: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Mi casa será resistente y bonita.", seconds: 2 },
              {
                type: "repeat_until",
                condition: "casa de madera terminada",
                children: [
                  { type: "custom_action", action: "construir casa de paja" },
                  { type: "play_sound", sound: "Barro" },
                ],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "construir casa de madera" },
            { type: "play_sound", sound: "Martillo" },
            { type: "play_sound", sound: "Pato de goma" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.patoGoma) {
              return funnyReply("¡Cuac, cuac! ¡Sam construyendo con un pato de goma! Cambia el sonido a «Martillo».");
            }
            const flat = flattenBlocks(scripts.sam);
            const hasHammer = flat.some((b) => b.type === "play_sound" && b.sound === "Martillo");
            const errors = [];
            if ((finalState.props.madera || 0) < 3) {
              errors.push("Aún falta que Sam construya la «casa de madera».");
            }
            if (!hasHammer) {
              errors.push("Cambia el sonido «Barro» por «Martillo».");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Doble bug cazado! Casa de madera y martillo sincronizados." };
          },
        },
        3: {
          reto: "Construcción desde cero (5.º–6.º): programa a Sam para que primero piense en sus planos («pensar»), luego construya su casa de madera en un bucle con sonido «Martillo» y al terminar sonría («alegre»).",
          pista: "Añade «pensar», después «repetir hasta que casa de madera terminada» con «construir casa de madera» + «Martillo» dentro, y acaba con «cambiar disfraz a alegre».",
          scripts: {
            sam: [{ type: "when_flag", locked: true }],
          },
          palette: [
            { type: "think", text: "Voy a revisar mis planos...", seconds: 2 },
            { type: "repeat_until", condition: "casa de madera terminada", children: [] },
            { type: "custom_action", action: "construir casa de madera" },
            { type: "play_sound", sound: "Martillo" },
            { type: "play_sound", sound: "Pato de goma" },
            { type: "set_costume", costume: "alegre" },
            { type: "say", text: "¡Planos cumplidos!", seconds: 2 },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.patoGoma) {
              return funnyReply("¡Cuac, cuac! Divertidísimo el pato de goma, pero para validar pon el sonido «Martillo».");
            }
            const flat = flattenBlocks(scripts.sam);
            const hasThink = flat.some((b) => b.type === "think");
            const hasLoop = flat.some((b) => b.type === "repeat_until" || b.type === "repeat");
            const isWoodBuild = (b) => b.type === "custom_action" && b.action === "construir casa de madera";
            const woodInLoop = hasBlockInLoop(scripts.sam, isWoodBuild, ["repeat_until", "repeat"]);
            const woodOutside = hasBlockOutsideLoops(scripts.sam, isWoodBuild);
            const emptyLoops = findEmptyLoops(scripts.sam);
            const hasHammer = flat.some((b) => b.type === "play_sound" && b.sound === "Martillo");
            if (!hasThink) return { ok: false, msg: "Añade un bloque «pensar» al principio para que Sam diseñe sus planos." };
            if (emptyLoops.length && woodOutside) {
              return {
                ok: false,
                msg: "El bloque «construir casa de madera» quedó fuera del bucle. Pulsa «+ añadir aquí dentro» del bloque naranja y después toca «construir casa de madera» en la paleta.",
              };
            }
            if (!hasLoop || !woodInLoop || (finalState.props.madera || 0) < 3) {
              return {
                ok: false,
                msg: "Usa un bucle y mete «construir casa de madera» dentro (pulsando «+ añadir aquí dentro» del bloque naranja) para levantar toda la cabaña.",
              };
            }
            if (!hasHammer) return { ok: false, msg: "Añade el sonido «Martillo» dentro del bucle." };
            return { ok: true, msg: "¡Gran obra de ingeniería de Sam construida desde cero!" };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 5 · LA CASA ECOLÓGICA DE NÍA
     * ======================================================================= */
    {
      numero: 5,
      id: "escena-05",
      titulo: "La casa ecológica de Nía",
      concepto: "Bucle con contador vs. bucle condicional",
      audio: "./cuentos/tres-cerditos/assets/escena-05.mp3",
      audioFacil: "./cuentos/tres-cerditos/assets/escena-05-facil.mp3",
      texto:
        "Nía usó ladrillos ecológicos y puso un tejado lleno de plantas, creando un rincón verde lleno de vida.",
      textoFacil: [
        "Nía construye una casa ecológica.",
        "Hace ladrillos con paciencia y cuidado.",
        "Después pone plantas verdes en el tejado.",
      ],
      initialState: {
        backdrop: "Huerto de Nía",
        props: { ladrillo: 0, ladrillosHechos: 0 },
        characters: baseChars({
          nia: { visible: true, x: -120, y: -25, costume: "jardin" },
        }),
      },
      printState: {
        backdrop: "Huerto de Nía",
        props: { ladrillo: 4, ladrillosHechos: 5 },
        characters: baseChars({
          nia: { visible: true, x: -120, y: -25, costume: "alegre" },
        }),
      },
      actors: ["nia"],
      levels: {
        1: {
          reto: "Nía ya hace ladrillos y levanta la casa. ¡Solo falta llenar el tejado de plantas! Coloca el bloque correcto en el último bucle.",
          pista: "Busca el bloque rosa «poner planta en tejado».",
          scripts: {
            nia: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Me encanta vivir cerca de la naturaleza.", seconds: 2, locked: true },
              {
                type: "repeat",
                times: 4,
                locked: true,
                note: "Bucle con contador: repite exactamente 4 tandas de ladrillos",
                children: [{ type: "custom_action", action: "hacer ladrillo ecológico", locked: true }],
              },
              {
                type: "repeat_until",
                condition: "casa terminada",
                locked: true,
                children: [
                  { type: "custom_action", action: "construir casa", locked: true },
                  { type: "play_sound", sound: "Barro", locked: true },
                ],
              },
              {
                type: "repeat_until",
                condition: "tejado lleno de plantas",
                locked: true,
                children: [
                  { type: "slot", slotId: "nia-tejado", hint: "🧩 ¿Qué pone Nía en el tejado?" },
                  { type: "play_sound", sound: "Plantar", locked: true },
                ],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "poner planta en tejado" },
            { type: "custom_action", action: "poner pizzas en tejado" },
            { type: "custom_action", action: "cerrar puerta" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.nia)) return { ok: false, msg: "Encaja un bloque en el último bucle de Nía." };
            if (finalState.props.tejadoPizzas) {
              return funnyReply(
                "¡Jajaja! ¡Un tejado lleno de porciones de pizza! Qué rico, pero en el cuento Nía puso plantas y flores."
              );
            }
            return (finalState.props.ladrillo || 0) >= 4
              ? { ok: true, msg: "¡Qué jardín en el tejado! Has visto la diferencia entre «repetir 4 veces» y «repetir hasta que»." }
              : { ok: false, msg: "El tejado aún no tiene flores. Prueba con «poner planta en tejado»." };
          },
        },
        2: {
          reto: "Detective: Nía repite «0 veces» hacer ladrillos y se equivoca de sonido al plantar (usa «Martillo»). Arréglalo.",
          pista: "Sube las repeticiones de «repetir» a 3 o más y cambia «Martillo» por «Plantar».",
          scripts: {
            nia: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Me encanta vivir cerca de la naturaleza.", seconds: 2 },
              {
                type: "repeat",
                times: 0,
                children: [{ type: "custom_action", action: "hacer ladrillo ecológico" }],
              },
              {
                type: "repeat_until",
                condition: "casa terminada",
                children: [
                  { type: "custom_action", action: "construir casa" },
                  { type: "play_sound", sound: "Barro" },
                ],
              },
              {
                type: "repeat_until",
                condition: "tejado lleno de plantas",
                children: [
                  { type: "custom_action", action: "poner planta en tejado" },
                  { type: "play_sound", sound: "Martillo" },
                ],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "poner planta en tejado" },
            { type: "custom_action", action: "poner pizzas en tejado" },
            { type: "play_sound", sound: "Plantar" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.tejadoPizzas) {
              return funnyReply("¡Un tejado de pizzas! Qué hambre da, pero Nía puso plantas ecológicas.");
            }
            const flat = flattenBlocks(scripts.nia);
            const hasPlantSound = flat.some((b) => b.type === "play_sound" && b.sound === "Plantar");
            const errors = [];
            if ((finalState.props.ladrillosHechos || 0) < 1) {
              errors.push("El bloque «repetir 0 veces» no fabricó ningún ladrillo ecológico. ¡Sube ese número!");
            }
            if (!hasPlantSound) {
              errors.push("Al poner plantas suena «Martillo» en vez de «Plantar». Cámbialo.");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Excelente! Ladrillos ecológicos fabricados y tejado verde completado." };
          },
        },
        3: {
          reto: "Rellena los 3 bucles (5.º–6.º): los tres bucles de Nía están vacíos. Ajusta el número de ladrillos (> 0) y mete dentro de cada bucle la acción y el sonido que correspondan.",
          pista: "Bucle 1: «hacer ladrillo ecológico». Bucle 2: «construir casa» + «Barro». Bucle 3: «poner planta en tejado» + «Plantar».",
          scripts: {
            nia: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Me encanta vivir cerca de la naturaleza.", seconds: 2 },
              { type: "repeat", times: 0, children: [] },
              { type: "repeat_until", condition: "casa terminada", children: [] },
              { type: "repeat_until", condition: "tejado lleno de plantas", children: [] },
            ],
          },
          palette: [
            { type: "custom_action", action: "hacer ladrillo ecológico" },
            { type: "custom_action", action: "construir casa" },
            { type: "play_sound", sound: "Barro" },
            { type: "custom_action", action: "poner planta en tejado" },
            { type: "play_sound", sound: "Plantar" },
            { type: "custom_action", action: "poner pizzas en tejado" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.tejadoPizzas) {
              return funnyReply("¡Tejado de pizzas recién horneadas! Qué risa, pero cambia las pizzas por plantas.");
            }
            const list = scripts.nia || [];
            const isBrick = (b) => b.type === "custom_action" && b.action === "hacer ladrillo ecológico";
            const isHouse = (b) => b.type === "custom_action" && b.action === "construir casa";
            const isPlant = (b) => b.type === "custom_action" && b.action === "poner planta en tejado";
            const brickInLoop = hasBlockInLoop(list, isBrick, ["repeat", "repeat_until"]);
            const houseInLoop = hasBlockInLoop(list, isHouse, ["repeat", "repeat_until"]);
            const plantInLoop = hasBlockInLoop(list, isPlant, ["repeat", "repeat_until"]);
            const anyActionOutside =
              hasBlockOutsideLoops(list, isBrick) ||
              hasBlockOutsideLoops(list, isHouse) ||
              hasBlockOutsideLoops(list, isPlant);
            const emptyLoops = findEmptyLoops(list);
            if (emptyLoops.length && anyActionOutside) {
              return {
                ok: false,
                msg: "Algún bloque de construcción ha quedado fuera de su bucle. Pulsa «+ añadir aquí dentro» en cada bloque naranja y luego toca el bloque de la paleta para meterlo dentro.",
              };
            }
            if (!brickInLoop) {
              return {
                ok: false,
                msg: "El primer bucle «repetir» necesita «hacer ladrillo ecológico» dentro: pulsa «+ añadir aquí dentro» y toca ese bloque en la paleta.",
              };
            }
            if ((finalState.props.ladrillosHechos || 0) < 2) {
              return { ok: false, msg: "Configura el primer bucle «repetir» (mínimo 2 veces) y mete «hacer ladrillo ecológico» dentro." };
            }
            if (!houseInLoop || !plantInLoop || (finalState.props.ladrillo || 0) < 4) {
              return {
                ok: false,
                msg: "Completa los otros dos bucles pulsando «+ añadir aquí dentro» en cada uno para meter «construir casa» y «poner planta en tejado».",
              };
            }
            return { ok: true, msg: "¡Impresionante! Has rellenado y coordinado tres bucles encadenados." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 6 · LLEGA LUPO AL BOSQUE
     * ======================================================================= */
    {
      numero: 6,
      id: "escena-06",
      titulo: "Llega Lupo al bosque",
      concepto: "Bucles de movimiento paso a paso",
      audio: "./cuentos/tres-cerditos/assets/escena-06.mp3",
      audioFacil: "./cuentos/tres-cerditos/assets/escena-06-facil.mp3",
      texto:
        "Un día, llegó un nuevo habitante al bosque: un lobo llamado Lupo. Era alto, con voz grave y aspecto desaliñado, pero su corazón era amable. Venía de un lugar lejano y buscaba hacer amistades. Sin embargo, por su aspecto, muchos animales pensaban que era peligroso.",
      textoFacil: [
        "Un día llega un lobo nuevo al bosque.",
        "Se llama Lupo y es muy amable.",
        "Lupo quiere hacer nuevos amigos.",
        "Pero otros animales tienen miedo solo por su aspecto.",
      ],
      initialState: {
        backdrop: "Camino del bosque",
        props: {},
        characters: baseChars({
          lupo: { visible: false, x: -160, y: -30, costume: "normal" },
        }),
      },
      printState: {
        backdrop: "Camino del bosque",
        props: {},
        characters: baseChars({
          lupo: { visible: true, x: 10, y: -30, costume: "normal", bubble: { text: "Hola, soy Lupo, ¿hay alguien por aquí?", mode: "say" } },
        }),
      },
      actors: ["lupo"],
      levels: {
        1: {
          reto: "Ayuda a Lupo a caminar por el sendero del bosque metiendo el bloque azul de movimiento dentro del bucle «repetir».",
          pista: "Toca el bloque azul «mover 25 pasos».",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "set_backdrop", backdrop: "Camino del bosque", locked: true },
              { type: "show", locked: true },
              { type: "say", text: "Hola... ¿Hay alguien por aquí?", seconds: 2, locked: true },
              {
                type: "repeat",
                times: 6,
                locked: true,
                children: [
                  { type: "slot", slotId: "lupo-pasos", hint: "🧩 ¿Cómo avanza Lupo por el camino?" },
                  { type: "play_sound", sound: "Pasos suaves", locked: true },
                ],
              },
            ],
          },
          palette: [
            { type: "move_steps", steps: 25 },
            { type: "custom_action", action: "hacer voltereta loca" },
            { type: "hide" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.lupo)) return { ok: false, msg: "Coloca el bloque azul en el hueco del bucle." };
            if (finalState.props.locuraUsada === "voltereta") {
              return funnyReply(
                "¡Jajaja! ¡Lupo dando volteretas boca abajo por el bosque! Qué mareo, pero en el cuento caminaba dando pasos."
              );
            }
            return finalState.characters.lupo.visible && finalState.characters.lupo.x > -40
              ? { ok: true, msg: "¡Muy bien! Con un bucle Lupo recorre todo el camino sin repetir el bloque 6 veces." }
              : { ok: false, msg: "Lupo no ha avanzado por el sendero. Usa el bloque «mover 25 pasos»." };
          },
        },
        2: {
          reto: "¡Qué lío! Lupo camina hacia atrás (-25 pasos) y además está escondido al principio. ¡Arréglalo para que avance saludando!",
          pista: "Cambia «esconder» por «mostrar» y cambia -25 a un número positivo como 25.",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "hide" },
              { type: "say", text: "Hola... ¿Hay alguien por aquí?", seconds: 2 },
              {
                type: "repeat",
                times: 6,
                children: [
                  { type: "move_steps", steps: -25 },
                  { type: "play_sound", sound: "Pasos suaves" },
                ],
              },
            ],
          },
          palette: [
            { type: "show" },
            { type: "move_steps", steps: 25 },
            { type: "custom_action", action: "hacer voltereta loca" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.locuraUsada === "voltereta") {
              return funnyReply("¡Qué mareo de volteretas! Cámbialo por pasos hacia delante para avanzar.");
            }
            const flat = flattenBlocks(scripts.lupo);
            const hasHide = flat.some((b) => b.type === "hide");
            const hasShow = flat.some((b) => b.type === "show");
            const hasNegSteps = flat.some((b) => b.type === "move_steps" && Number(b.steps) < 0);
            const errors = [];
            if (hasHide) {
              errors.push("Lupo tiene un bloque «esconder» al principio: quítalo y pon «mostrar» para que aparezca.");
            } else if (!hasShow && !finalState.characters.lupo.visible) {
              errors.push("Lupo está escondido: añade el bloque «mostrar» al principio.");
            }
            if (hasNegSteps || finalState.characters.lupo.x <= -100) {
              errors.push("Lupo camina hacia atrás porque los pasos son negativos (-25): cámbialo a un número positivo como +25.");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Genial! Los números positivos mueven hacia la derecha y los negativos hacia la izquierda." };
          },
        },
        3: {
          reto: "Construcción desde cero (5.º–6.º): programa a Lupo para que aparezca («mostrar»), salude, avance por el camino usando un bucle «repetir» con «mover pasos» y piense en hacer amigos.",
          pista: "Añade «mostrar», «decir», un bucle «repetir» con «mover 25 pasos» + «Pasos suaves» dentro, y acaba con «pensar».",
          scripts: {
            lupo: [{ type: "when_flag", locked: true }],
          },
          palette: [
            { type: "show" },
            { type: "say", text: "Hola... ¿Hay alguien por aquí?", seconds: 2 },
            { type: "repeat", times: 6, children: [] },
            { type: "move_steps", steps: 25 },
            { type: "play_sound", sound: "Pasos suaves" },
            { type: "think", text: "Ojalá pueda hacer buenos amigos aquí...", seconds: 2 },
            { type: "custom_action", action: "hacer voltereta loca" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.locuraUsada === "voltereta") {
              return funnyReply("¡Jajaja, Lupo girando cabeza abajo! Para completar el reto hazle caminar con un bucle.");
            }
            const list = scripts.lupo || [];
            const flat = flattenBlocks(list);
            const hasLoop = flat.some((b) => b.type === "repeat");
            const isMove = (b) => b.type === "move_steps";
            const hasMoveInLoop = hasBlockInLoop(list, isMove, ["repeat"]);
            const hasMoveOutside = hasBlockOutsideLoops(list, isMove);
            const hasEmptyRepeat = findEmptyLoops(list).some((b) => b.type === "repeat");
            const hasThink = flat.some((b) => b.type === "think");

            if (list.length <= 1) {
              return {
                ok: false,
                msg: "El guion de Lupo está vacío. Añade bloques desde la paleta de abajo (empezando por «mostrar», un bucle «repetir» y «mover» dentro) y pulsa ⚑.",
              };
            }
            if (hasEmptyRepeat && hasMoveOutside) {
              return {
                ok: false,
                msg: "El bloque «mover» ha quedado fuera del bucle «repetir», por eso Lupo solo da un paso. Para meterlo dentro, pulsa «+ añadir aquí dentro» en el bloque naranja «repetir» y después toca «mover 25 pasos» en la paleta.",
              };
            }
            if (hasEmptyRepeat && !hasMoveInLoop) {
              return {
                ok: false,
                msg: "El bucle «repetir» está vacío. Pulsa «+ añadir aquí dentro» en el bloque naranja «repetir» y después toca «mover 25 pasos» en la paleta.",
              };
            }
            if (!hasLoop) {
              return {
                ok: false,
                msg: hasMoveOutside
                  ? "Añade un bucle «repetir» y mete el bloque «mover» dentro pulsando «+ añadir aquí dentro» del bloque naranja y después «mover 25 pasos» en la paleta."
                  : "Usa un bucle «repetir» y mete «mover 25 pasos» dentro (pulsando «+ añadir aquí dentro») para mover a Lupo paso a paso.",
              };
            }
            if (!hasMoveInLoop) {
              return {
                ok: false,
                msg: "El bloque «mover» tiene que ir dentro del bucle «repetir»: pulsa «+ añadir aquí dentro» en el bloque naranja y después toca «mover 25 pasos» en la paleta.",
              };
            }
            if (!finalState.characters.lupo.visible) {
              return { ok: false, msg: "Lupo sigue escondido: añade el bloque «mostrar» para que se vea en el camino." };
            }
            if (finalState.characters.lupo.x <= -40) {
              return {
                ok: false,
                msg: "Lupo todavía no ha llegado al centro del camino. Comprueba que «repetir» tenga al menos 5 o 6 vueltas y pasos positivos (como 25).",
              };
            }
            if (!hasThink) return { ok: false, msg: "Añade un bloque «pensar» para mostrar qué siente Lupo por dentro." };
            return { ok: true, msg: "¡Escena de Lupo programada de principio a fin!" };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 7 · LUPO VISITA A LEO (CONDICIONAL EN NIVEL 3)
     * ======================================================================= */
    {
      numero: 7,
      id: "escena-07",
      titulo: "Lupo visita la casa de Leo",
      concepto: "Estados emocionales y decisiones (si... si no...)",
      audio: "./cuentos/tres-cerditos/assets/escena-07.mp3",
      audioFacil: "./cuentos/tres-cerditos/assets/escena-07-facil.mp3",
      texto:
        "Lupo, con mucha ilusión, se acercó a la casa de Leo: —¡Hola! ¡Tu música es genial! ¿Puedo quedarme a escuchar tu música? Pero Leo, asustado, cerró la puerta con rapidez: —¡No quiero problemas, lobo! Triste, Lupo siguió su camino.",
      textoFacil: [
        "Lupo llega contento a la casa de Leo.",
        "Lupo dice: —¡Tu música es genial! ¿Puedo escuchar?",
        "Leo se asusta y cierra la puerta rápido.",
        "Lupo se va muy triste.",
      ],
      initialState: {
        backdrop: "Casa de Leo",
        props: { puerta: "abierta", musica: false, sinPrejuicios: false },
        characters: baseChars({
          lupo: { visible: true, x: -105, y: -30, costume: "alegre" },
          leo: { visible: true, x: 95, y: -26, costume: "normal" },
        }),
      },
      printState: {
        backdrop: "Casa de Leo",
        props: { puerta: "cerrada" },
        characters: baseChars({
          lupo: { visible: true, x: -105, y: -30, costume: "triste" },
          leo: { visible: true, x: 95, y: -26, costume: "asustado" },
        }),
      },
      actors: ["leo", "lupo"],
      defaultActor: "leo",
      conditionalSwitch: {
        levelMin: 3,
        propKey: "sinPrejuicios",
        label: "¿Y si Leo escucha sin prejuicios?",
        offText: "Historia original (con miedo)",
        onText: "Final alternativo (sin prejuicios)",
      },
      levels: {
        1: {
          reto: "El cuento dice que Leo, asustado, cerró la puerta. Coloca el disfraz «asustado» en el código de Leo y pulsa ⚑.",
          pista: "Toca el bloque morado «cambiar disfraz a asustado».",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Hola! ¡Tu música es genial! ¿Puedo escucharla?", seconds: 2.5, locked: true },
              { type: "wait", seconds: 2.5, waitFor: "respuesta de Leo", locked: true },
              { type: "set_costume", costume: "triste", locked: true },
              { type: "glide", seconds: 1.5, x: -190, y: -30, locked: true },
            ],
            leo: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.5, waitFor: "saludo de Lupo", locked: true },
              { type: "slot", slotId: "leo-miedo", hint: "🧩 ¿Qué cara pone Leo al ver al lobo?" },
              { type: "say", text: "¡No quiero problemas, lobo!", seconds: 2, locked: true },
              { type: "custom_action", action: "cerrar puerta", locked: true },
            ],
          },
          palette: [
            { type: "set_costume", costume: "asustado" },
            { type: "custom_action", action: "bailar música disco" },
            { type: "set_costume", costume: "alegre" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.leo)) return { ok: false, msg: "Elige qué emoción siente Leo en el cuento." };
            if (finalState.props.locuraUsada === "disco" || finalState.characters.leo.costume === "fiesta") {
              return funnyReply(
                "¡Jajaja! ¡Leo con gafas de estrella bailando música disco! Ojalá hubiera pasado eso, pero en el cuento se puso «asustado»."
              );
            }
            return finalState.characters.leo.costume === "asustado" && finalState.props.puerta === "cerrada"
              ? { ok: true, msg: "¡Exacto! En programación las emociones de un personaje se representan cambiando su estado o disfraz." }
              : { ok: false, msg: "Relee el texto: Leo se sintió «asustado» y cerró la puerta." };
          },
        },
        2: {
          reto: "Caza el error del cuento: el código hace que Leo se ponga «alegre» y deje la puerta abierta, ¡pero el texto dice lo contrario! Corrígelo.",
          pista: "Cambia el disfraz de Leo a «asustado» y la acción a «cerrar puerta».",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Hola! ¡Tu música es genial! ¿Puedo escucharla?", seconds: 2.5 },
              { type: "wait", seconds: 2.5, waitFor: "respuesta de Leo" },
              { type: "set_costume", costume: "triste" },
              { type: "glide", seconds: 1.5, x: -190, y: -30 },
            ],
            leo: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.5, waitFor: "saludo de Lupo" },
              { type: "set_costume", costume: "alegre" },
              { type: "say", text: "¡No quiero problemas, lobo!", seconds: 2 },
              { type: "custom_action", action: "abrir puerta" },
            ],
          },
          palette: [
            { type: "set_costume", costume: "asustado" },
            { type: "custom_action", action: "cerrar puerta" },
            { type: "custom_action", action: "bailar música disco" },
          ],
          check: (_scripts, finalState) => {
            if (finalState.props.locuraUsada) {
              return funnyReply("¡Fiesta disco con gafas de estrella! Muy gracioso, pero corrige a «asustado» y «cerrar puerta».");
            }
            const errors = [];
            if (finalState.characters.leo.costume !== "asustado") {
              errors.push("Leo sigue sin ponerse «asustado».");
            }
            if (finalState.props.puerta !== "cerrada") {
              errors.push("Falta que Leo ejecute «cerrar puerta».");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Muy buen ojo lector! La animación ya coincide con la historia." };
          },
        },
        3: {
          reto: "Programa el condicional (5.º–6.º): las dos ramas del bloque «si sin prejuicios entonces / si no» de Leo están vacías. Rellena la rama SÍ (alegre + tocar música) y la rama SI NO (asustado + cerrar puerta), ¡y prueba el interruptor arriba!",
          pista: "Pulsa «+ añadir aquí dentro» para programar el final musical y «+ añadir en si no» para la historia original. Después activa el interruptor y pulsa ⚑.",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Hola! ¡Tu música es genial! ¿Puedo escucharla?", seconds: 2.2 },
              { type: "wait", seconds: 2.2, waitFor: "respuesta de Leo" },
              {
                type: "if_else",
                condition: "sin prejuicios",
                children: [
                  { type: "set_costume", costume: "alegre" },
                  { type: "say", text: "¡Gracias Leo, qué bien suena!", seconds: 2 },
                ],
                elseChildren: [
                  { type: "set_costume", costume: "triste" },
                  { type: "glide", seconds: 1.4, x: -190, y: -30 },
                ],
              },
            ],
            leo: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.2, waitFor: "saludo de Lupo" },
              {
                type: "if_else",
                condition: "sin prejuicios",
                children: [],
                elseChildren: [],
              },
            ],
          },
          palette: [
            { type: "set_costume", costume: "alegre" },
            { type: "say", text: "¡Claro, pasa y tocamos juntos!", seconds: 2 },
            { type: "custom_action", action: "tocar música" },
            { type: "play_sound_until", sound: "música de Leo" },
            { type: "set_costume", costume: "asustado" },
            { type: "say", text: "¡No quiero problemas, lobo!", seconds: 2 },
            { type: "custom_action", action: "cerrar puerta" },
            { type: "custom_action", action: "bailar música disco" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.locuraUsada) {
              return funnyReply("¡Fiesta disco galáctica! Genial broma, pero programa «tocar música» en SÍ y «cerrar puerta» en SI NO.");
            }
            const ifBlk = (scripts.leo || []).find((b) => b.type === "if_else");
            const yesKids = ifBlk?.children || [];
            const noKids = ifBlk?.elseChildren || [];
            const yesOk = yesKids.some((b) => b.type === "custom_action" && b.action === "tocar música");
            const noOk = noKids.some((b) => b.type === "custom_action" && b.action === "cerrar puerta");
            const topLevelActions = (scripts.leo || []).filter((b) => b.type === "custom_action");
            if (!yesOk) {
              const outsideMusic = topLevelActions.some((b) => b.action === "tocar música");
              return {
                ok: false,
                msg: outsideMusic
                  ? "El bloque «tocar música» quedó fuera del condicional. Pulsa «+ añadir aquí dentro» en la rama superior (SÍ) y después toca «tocar música» en la paleta."
                  : "Rellena la rama superior (SÍ) pulsando «+ añadir aquí dentro» y tocando «tocar música» para cuando Leo no tiene prejuicios.",
              };
            }
            if (!noOk) {
              const outsideClose = topLevelActions.some((b) => b.action === "cerrar puerta");
              return {
                ok: false,
                msg: outsideClose
                  ? "El bloque «cerrar puerta» quedó fuera del condicional. Pulsa «+ añadir en «si no»» en la rama inferior y después toca «cerrar puerta» en la paleta."
                  : "Rellena también la rama inferior (SI NO) pulsando «+ añadir en «si no»» y tocando «cerrar puerta» para la historia original.",
              };
            }
            if (!finalState.props.sinPrejuicios) {
              return {
                ok: false,
                msg: "¡Ramas listas! Ahora activa el interruptor «¿Y si Leo escucha sin prejuicios?» bajo el dibujo y pulsa ⚑ para probar el final musical.",
              };
            }
            return { ok: true, msg: "¡Brillante! Has programado ambas ramas del condicional si... entonces... si no y desbloqueado el concierto con Lupo." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 8 · LUPO VISITA A SAM
     * ======================================================================= */
    {
      numero: 8,
      id: "escena-08",
      titulo: "Lupo visita la casa de Sam",
      concepto: "Reconocimiento de patrones y condicionales",
      audio: "./cuentos/tres-cerditos/assets/escena-08.mp3",
      audioFacil: "./cuentos/tres-cerditos/assets/escena-08-facil.mp3",
      texto:
        "Luego se acercó a la casa de Sam: —¡Hola! ¡Tu casa es una maravilla! Me encantaría aprender a construir algo así. —¡Vete, lobo! ¡No me engañas! Lupo bajó la mirada, sintiéndose solo otra vez.",
      textoFacil: [
        "Lupo llega a la casa de Sam.",
        "Lupo dice: —¡Tu casa es genial! ¿Me enseñas a construir?",
        "Sam se enfada y cierra la puerta.",
        "Lupo se siente muy solo.",
      ],
      initialState: {
        backdrop: "Casa de Sam",
        props: { puerta: "abierta", sinPrejuicios: false },
        characters: baseChars({
          lupo: { visible: true, x: -105, y: -30, costume: "normal" },
          sam: { visible: true, x: 95, y: -26, costume: "normal" },
        }),
      },
      printState: {
        backdrop: "Casa de Sam",
        props: { puerta: "cerrada" },
        characters: baseChars({
          lupo: { visible: true, x: -105, y: -30, costume: "triste" },
          sam: { visible: true, x: 95, y: -26, costume: "enfadado" },
        }),
      },
      actors: ["sam", "lupo"],
      defaultActor: "sam",
      conditionalSwitch: {
        levelMin: 3,
        propKey: "sinPrejuicios",
        label: "¿Y si Sam decide enseñar sus planos a Lupo?",
        offText: "Historia original (desconfiado)",
        onText: "Final alternativo (taller de carpintería)",
      },
      levels: {
        1: {
          reto: "Esta escena repite un patrón parecido a la de Leo, pero Sam se pone «enfadado». Coloca el bloque correcto en Sam.",
          pista: "Toca «cambiar disfraz a enfadado».",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Hola! ¡Tu casa es una maravilla! Me encantaría aprender.", seconds: 2.5, locked: true },
              { type: "wait", seconds: 2.5, waitFor: "respuesta de Sam", locked: true },
              { type: "set_costume", costume: "triste", locked: true },
              { type: "glide", seconds: 1.5, x: -190, y: -30, locked: true },
            ],
            sam: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.5, waitFor: "saludo de Lupo", locked: true },
              { type: "slot", slotId: "sam-enfado", hint: "🧩 ¿Cómo reacciona Sam?" },
              { type: "say", text: "¡Vete, lobo! ¡No me engañas!", seconds: 2, locked: true },
              { type: "custom_action", action: "cerrar puerta", locked: true },
            ],
          },
          palette: [
            { type: "set_costume", costume: "enfadado" },
            { type: "custom_action", action: "cantar ópera" },
            { type: "set_costume", costume: "curiosa" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.sam)) return { ok: false, msg: "Completa la reacción de Sam en el hueco." };
            if (finalState.props.opera) {
              return funnyReply(
                "¡LAAAA-LAAAA! ¡Sam se ha puesto a cantar ópera en vez de enfadarse! Qué risa, pero en el cuento reacciona «enfadado»."
              );
            }
            return finalState.characters.sam.costume === "enfadado"
              ? { ok: true, msg: "¡Bien visto! Has detectado el patrón: misma estructura que Leo, pero con el estado «enfadado»." }
              : { ok: false, msg: "En esta escena Sam reacciona «enfadado»." };
          },
        },
        2: {
          reto: "Detective: Lupo se pone «alegre» cuando Sam le echa, y Sam cierra la puerta antes de hablar. Ordena a Sam y corrige el disfraz de Lupo.",
          pista: "En Sam, baja «cerrar puerta» al final (con ↓ o arrastrando). En Lupo, pon «triste».",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Hola! ¡Tu casa es una maravilla! Me encantaría aprender.", seconds: 2.5 },
              { type: "wait", seconds: 2.5, waitFor: "respuesta de Sam" },
              { type: "set_costume", costume: "alegre" },
              { type: "glide", seconds: 1.5, x: -190, y: -30 },
            ],
            sam: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.5, waitFor: "saludo de Lupo" },
              { type: "custom_action", action: "cerrar puerta" },
              { type: "set_costume", costume: "enfadado" },
              { type: "say", text: "¡Vete, lobo! ¡No me engañas!", seconds: 2 },
            ],
          },
          palette: [
            { type: "set_costume", costume: "triste" },
            { type: "custom_action", action: "cantar ópera" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.opera) {
              return funnyReply("¡Bravo por esa ópera! Pero para resolver el misterio ordena a Sam y pon triste a Lupo.");
            }
            const samIdxClose = scripts.sam.findIndex((b) => b.type === "custom_action" && b.action === "cerrar puerta");
            const samIdxSay = scripts.sam.findIndex((b) => b.type === "say");
            const errors = [];
            if (samIdxClose < 0 || samIdxSay < 0 || samIdxClose < samIdxSay) {
              errors.push("Sam cerró la puerta antes de decir su frase. Mueve «cerrar puerta» debajo de «decir».");
            }
            if (finalState.characters.lupo.costume !== "triste") {
              errors.push("Mira la pestaña de Lupo: al sentirse solo se pone «triste», no «alegre».");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Secuencia y emociones perfectas!" };
          },
        },
        3: {
          reto: "Condicional de Sam (5.º–6.º): programa qué hace Sam si confía en Lupo (rama SÍ: alegre + enseñar planos) y si desconfía (rama SI NO: enfadado + cerrar puerta). Luego prueba el interruptor.",
          pista: "Mete «alegre» + «decir» en la rama SÍ y «enfadado» + «cerrar puerta» en la rama SI NO.",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Hola! ¡Tu casa es una maravilla! Me encantaría aprender.", seconds: 2.2 },
              { type: "wait", seconds: 2.2, waitFor: "respuesta de Sam" },
              {
                type: "if_else",
                condition: "sin prejuicios",
                children: [
                  { type: "set_costume", costume: "alegre" },
                  { type: "say", text: "¡Gracias Sam, qué planos tan buenos!", seconds: 2 },
                ],
                elseChildren: [
                  { type: "set_costume", costume: "triste" },
                  { type: "think", text: "Ojalá alguien me escuchara sin miedo...", seconds: 2 },
                  { type: "glide", seconds: 1.4, x: -190, y: -30 },
                ],
              },
            ],
            sam: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.2, waitFor: "saludo de Lupo" },
              {
                type: "if_else",
                condition: "sin prejuicios",
                children: [],
                elseChildren: [],
              },
            ],
          },
          palette: [
            { type: "set_costume", costume: "alegre" },
            { type: "say", text: "¡Pasa, te enseño mis planos y el martillo!", seconds: 2.2 },
            { type: "play_sound", sound: "Martillo" },
            { type: "set_costume", costume: "enfadado" },
            { type: "say", text: "¡Vete, lobo! ¡No me engañas!", seconds: 2 },
            { type: "custom_action", action: "cerrar puerta" },
            { type: "custom_action", action: "cantar ópera" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.opera) {
              return funnyReply("¡Dúo de ópera entre Sam y Lupo! Divertidísimo, pero programa el taller o la puerta en el condicional.");
            }
            const ifBlk = (scripts.sam || []).find((b) => b.type === "if_else");
            const yesKids = ifBlk?.children || [];
            const noKids = ifBlk?.elseChildren || [];
            const yesOk = yesKids.some((b) => b.type === "set_costume" && b.costume === "alegre") && yesKids.some((b) => b.type === "say");
            const noOk = noKids.some((b) => b.type === "custom_action" && b.action === "cerrar puerta");
            if (!yesOk) {
              return {
                ok: false,
                msg: "En la rama SÍ pulsa «+ añadir aquí dentro» y añade a Sam «alegre» junto con un diálogo invitando a Lupo a aprender.",
              };
            }
            if (!noOk) {
              return {
                ok: false,
                msg: "En la rama SI NO pulsa «+ añadir en «si no»» e incluye «cerrar puerta» para el caso original.",
              };
            }
            if (!finalState.props.sinPrejuicios) {
              return { ok: false, msg: "¡Muy bien montado! Activa el interruptor para probar el taller de carpintería con Lupo." };
            }
            return { ok: true, msg: "¡Dominas los condicionales! Has construido las dos caras de la escena." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 9 · LA LIMONADA EN CASA DE NÍA
     * ======================================================================= */
    {
      numero: 9,
      id: "escena-09",
      titulo: "La limonada en casa de Nía",
      concepto: "Cambio de estado por empatía y eventos",
      audio: "./cuentos/tres-cerditos/assets/escena-09.mp3",
      audioFacil: "./cuentos/tres-cerditos/assets/escena-09-facil.mp3",
      texto:
        "Finalmente, llegó a la casa de Nía, que regaba su huerto. —Hola, soy nuevo en el bosque. No quiero molestar... solo me siento un poco perdido. Nía lo miró con curiosidad, sin miedo. —¿Te gustaría tomar una limonada y contarme tu historia? Lupo sonrió y se sentó. Le explicó que soñaba con construir una casa, pero no sabía cómo empezar.",
      textoFacil: [
        "Lupo llega a la casa de Nía.",
        "Lupo dice: —No quiero molestar. Estoy perdido.",
        "Nía no tiene miedo. Siente curiosidad.",
        "Nía invita a Lupo a tomar limonada y hablar.",
      ],
      initialState: {
        backdrop: "Casa de Nía",
        props: { puerta: "abierta", limonada: false },
        characters: baseChars({
          lupo: { visible: true, x: -110, y: -30, costume: "triste" },
          nia: { visible: true, x: 95, y: -26, costume: "jardin" },
        }),
      },
      printState: {
        backdrop: "Casa de Nía",
        props: { puerta: "abierta", limonada: true },
        characters: baseChars({
          lupo: { visible: true, x: -70, y: -30, costume: "alegre" },
          nia: { visible: true, x: 80, y: -26, costume: "curiosa" },
        }),
      },
      actors: ["nia", "lupo"],
      defaultActor: "nia",
      levels: {
        1: {
          reto: "Nía rompe el patrón de sus hermanos: no tiene miedo, mira con curiosidad y sirve limonada. Coloca el bloque correcto en Nía.",
          pista: "Toca «servir limonada» y mira cómo cambia la sonrisa de Lupo.",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Hola, soy nuevo... solo me siento un poco perdido.", seconds: 2.5, locked: true },
              { type: "wait", seconds: 2.8, waitFor: "invitación de Nía", locked: true },
              { type: "set_costume", costume: "alegre", locked: true },
              { type: "say", text: "Siempre soñé con construirme una casa, pero no sé empezar.", seconds: 2.5, locked: true },
            ],
            nia: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.5, waitFor: "saludo de Lupo", locked: true },
              { type: "set_costume", costume: "curiosa", locked: true },
              { type: "slot", slotId: "nia-limonada", hint: "🧩 ¿Qué comparte Nía con Lupo?" },
              { type: "say", text: "¿Te gustaría tomar una limonada y contarme tu historia?", seconds: 2.5, locked: true },
              { type: "wait", seconds: 2.5, waitFor: "historia de Lupo", locked: true },
              { type: "say", text: "¡Creo que mis hermanos y yo te podemos ayudar!", seconds: 2.2, locked: true },
            ],
          },
          palette: [
            { type: "custom_action", action: "servir limonada" },
            { type: "custom_action", action: "servir sopa de calcetines" },
            { type: "custom_action", action: "cerrar puerta" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.nia)) return { ok: false, msg: "Coloca el bloque que falta en la pestaña de Nía." };
            if (finalState.props.sopaCalcetines) {
              return funnyReply(
                "¡Puaj, jajaja! ¡Sopa de calcetines! Pobre Lupo, qué cara puso. En el cuento Nía le ofrece una rica «limonada»."
              );
            }
            return finalState.props.limonada && finalState.props.puerta !== "cerrada"
              ? { ok: true, msg: "¡Precioso! Con empatía, Lupo pasó de estar «triste» a «alegre»." }
              : { ok: false, msg: "Relee el cuento: Nía le ofrece una limonada, no cierra la puerta." };
          },
        },
        2: {
          reto: "¡Error gordo de lectura! El programa hace que Nía se ponga «enfadada» y cierre la puerta como sus hermanos. ¡Caza el bug y arregla el corazón del cuento!",
          pista: "En la pestaña de Nía, cambia «enfadado» por «curiosa» y «cerrar puerta» por «servir limonada».",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Hola, soy nuevo... solo me siento un poco perdido.", seconds: 2.5 },
              { type: "wait", seconds: 2.5, waitFor: "invitación de Nía" },
              { type: "set_costume", costume: "alegre" },
              { type: "say", text: "Soñaba con construir una casa, pero no sé cómo empezar.", seconds: 2.5 },
            ],
            nia: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.5, waitFor: "saludo de Lupo" },
              { type: "set_costume", costume: "enfadado" },
              { type: "custom_action", action: "cerrar puerta" },
              { type: "say", text: "¿Te gustaría tomar una limonada y contarme tu historia?", seconds: 2.5 },
            ],
          },
          palette: [
            { type: "set_costume", costume: "curiosa" },
            { type: "custom_action", action: "servir limonada" },
            { type: "custom_action", action: "servir sopa de calcetines" },
          ],
          check: (_scripts, finalState) => {
            if (finalState.props.sopaCalcetines) {
              return funnyReply("¡Sopa de calcetines! Qué menú tan loco, pero Nía sirve limonada.");
            }
            const errors = [];
            if (finalState.props.puerta === "cerrada" || !finalState.props.limonada) {
              errors.push("Nía todavía cierra la puerta en vez de «servir limonada».");
            }
            if (finalState.characters.nia.costume !== "curiosa" && finalState.characters.nia.costume !== "alegre") {
              errors.push("Cambia la cara enfadada de Nía por «curiosa».");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Cazado! Comprobaste la animación contra el cuento y restauraste la empatía de Nía." };
          },
        },
        3: {
          reto: "Construye la respuesta de Nía (5.º–6.º): el guion de Nía está vacío tras esperar a Lupo. Prográmala para ponerse «curiosa», «servir limonada», invitarlo con «decir» y enviar el mensaje «venid hermanos».",
          pista: "Añade en Nía: «cambiar disfraz a curiosa», «servir limonada», «decir» y al final «enviar mensaje venid hermanos».",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Hola, soy nuevo... solo me siento un poco perdido.", seconds: 2.2 },
              { type: "wait", seconds: 2.2, waitFor: "invitación de Nía" },
              { type: "set_costume", costume: "alegre" },
              { type: "say", text: "Soñaba con construir una casa, pero no sé cómo empezar.", seconds: 2.4 },
            ],
            nia: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.2, waitFor: "saludo de Lupo", locked: true },
            ],
          },
          palette: [
            { type: "set_costume", costume: "curiosa" },
            { type: "custom_action", action: "servir limonada" },
            { type: "custom_action", action: "servir sopa de calcetines" },
            { type: "say", text: "¿Te gustaría tomar una limonada y contarme tu historia?", seconds: 2.2 },
            { type: "wait", seconds: 2.4, waitFor: "historia de Lupo" },
            { type: "think", text: "Tengo una idea...", seconds: 1.6 },
            { type: "broadcast", message: "venid hermanos" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.sopaCalcetines) {
              return funnyReply("¡Sopa de calcetines! ¡Lupo casi sale corriendo! Cambia el menú por «servir limonada».");
            }
            const flat = flattenBlocks(scripts.nia);
            const hasCuriosa = flat.some((b) => b.type === "set_costume" && b.costume === "curiosa");
            const hasSay = flat.some((b) => b.type === "say");
            const sent = flat.some((b) => b.type === "broadcast" && b.message === "venid hermanos");
            if (!hasCuriosa) return { ok: false, msg: "Pon el disfraz «curiosa» en Nía." };
            if (!finalState.props.limonada) return { ok: false, msg: "Añade «servir limonada»." };
            if (!hasSay) return { ok: false, msg: "Añade un bloque «decir» para que Nía invite a Lupo." };
            if (!sent) return { ok: false, msg: "Termina con «enviar mensaje venid hermanos» para avisar a Leo y Sam." };
            return { ok: true, msg: "¡Excelente! Empatía programada y evento lanzado para la siguiente escena." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 10 · NÍA LLAMA A SUS HERMANOS Y CONSTRUYEN LA CASA DE LUPO
     * ======================================================================= */
    {
      numero: 10,
      id: "escena-10",
      titulo: "Un equipo para construir el hogar de Lupo",
      concepto: "Mensajes (eventos), pensar vs. decir y trabajo en paralelo",
      audio: "./cuentos/tres-cerditos/assets/escena-10.mp3",
      audioFacil: "./cuentos/tres-cerditos/assets/escena-10-facil.mp3",
      texto:
        "Entonces Nía tuvo una idea. Llamó a sus hermanos: —Venid, por favor. Quiero que conozcáis a Lupo. Al principio, Leo y Sam dudaban, pero al escuchar su historia entendieron que se habían dejado llevar por prejuicios. Así, los tres cerditos ayudaron a Lupo a construir su hogar: Leo lo decoró con arte y color, Sam diseñó una estructura firme, y Nía plantó flores y verduras a su alrededor.",
      textoFacil: [
        "Nía llama a sus hermanos Leo y Sam.",
        "Todos escuchan la historia de Lupo.",
        "Entienden que Lupo es un buen amigo.",
        "Los tres hermanos ayudan a construir la casa de Lupo.",
      ],
      initialState: {
        backdrop: "Claro de Lupo",
        props: { casaLupo: { estructura: false, arte: false, jardin: false } },
        characters: baseChars({
          nia: { visible: true, x: 80, y: -42, costume: "alegre" },
          lupo: { visible: true, x: -155, y: -38, costume: "normal" },
          leo: { visible: true, x: -180, y: 20, costume: "normal" },
          sam: { visible: true, x: 175, y: 20, costume: "normal" },
        }),
      },
      printState: {
        backdrop: "Claro de Lupo",
        props: { casaLupo: { estructura: true, arte: true, jardin: true } },
        characters: baseChars({
          lupo: { visible: true, x: -155, y: -38, costume: "alegre" },
          leo: { visible: true, x: -75, y: -48, costume: "alegre" },
          nia: { visible: true, x: 30, y: -52, costume: "jardin" },
          sam: { visible: true, x: 145, y: -44, costume: "construyendo" },
        }),
      },
      actors: ["nia", "leo", "sam", "lupo"],
      defaultActor: "leo",
      levels: {
        1: {
          reto: "Nía envía el mensaje «venid hermanos» y los tres ayudan a la vez. ¡Falta la parte de Leo! Encaja «decorar con arte» en la pestaña de Leo y pulsa ⚑.",
          pista: "Toca el bloque rosa «decorar con arte».",
          scripts: {
            nia: [
              { type: "when_flag", locked: true },
              { type: "think", text: "Tengo una idea...", seconds: 1.8, locked: true },
              { type: "say", text: "Leo, Sam, venid por favor. ¡Conoced a Lupo!", seconds: 2.2, locked: true },
              { type: "broadcast", message: "venid hermanos", locked: true },
              { type: "custom_action", action: "plantar flores", locked: true },
            ],
            leo: [
              { type: "when_receive", message: "venid hermanos", locked: true },
              { type: "glide", seconds: 1, x: -75, y: -48, locked: true },
              { type: "think", text: "Umm... No me fío...", seconds: 1.8, locked: true },
              { type: "wait", seconds: 2, waitFor: "historia de Lupo", locked: true },
              { type: "set_costume", costume: "alegre", locked: true },
              { type: "slot", slotId: "leo-arte", hint: "🧩 ¿Cómo ayuda Leo en la casa de Lupo?" },
            ],
            sam: [
              { type: "when_receive", message: "venid hermanos", locked: true },
              { type: "glide", seconds: 1, x: 145, y: -44, locked: true },
              { type: "think", text: "Umm... No sé...", seconds: 1.8, locked: true },
              { type: "wait", seconds: 2, waitFor: "historia de Lupo", locked: true },
              { type: "set_costume", costume: "construyendo", locked: true },
              { type: "custom_action", action: "construir estructura", locked: true },
            ],
            lupo: [
              { type: "when_receive", message: "venid hermanos", locked: true },
              { type: "wait", seconds: 1.8, waitFor: "dudas de Leo y Sam", locked: true },
              { type: "say", text: "Me llamo Lupo y esta es mi historia...", seconds: 2.2, locked: true },
              { type: "set_costume", costume: "alegre", locked: true },
            ],
          },
          palette: [
            { type: "custom_action", action: "decorar con arte" },
            { type: "custom_action", action: "pintar casa de lunares" },
            { type: "custom_action", action: "cerrar puerta" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.leo)) return { ok: false, msg: "Encaja la contribución de Leo en su hueco." };
            if (finalState.props.casaLupo?.lunares) {
              return funnyReply(
                "¡Jajaja! ¡Una casa rosa y morada llena de lunares gigantes! Qué original, pero en el cuento Leo la «decora con arte»."
              );
            }
            const h = finalState.props.casaLupo || {};
            return h.estructura && h.arte && h.jardin
              ? { ok: true, msg: "¡Trabajo en equipo y paralelismo! Cada personaje ejecutó su parte al recibir el mismo mensaje." }
              : { ok: false, msg: "Falta que Leo decore la puerta con «decorar con arte»." };
          },
        },
        2: {
          reto: "Detective de eventos: Nía envía «venid hermanos», pero Leo y Sam escuchan un mensaje con otro nombre («fiesta en la piscina») y nunca acuden. ¡Corrígelo!",
          pista: "En el bloque amarillo superior de Leo y Sam cambia el mensaje a «venid hermanos».",
          scripts: {
            nia: [
              { type: "when_flag", locked: true },
              { type: "think", text: "Tengo una idea...", seconds: 1.6 },
              { type: "say", text: "Leo, Sam, venid por favor. ¡Conoced a Lupo!", seconds: 2.2 },
              { type: "broadcast", message: "venid hermanos" },
              { type: "custom_action", action: "plantar flores" },
            ],
            leo: [
              { type: "when_receive", message: "fiesta en la piscina" },
              { type: "glide", seconds: 1, x: -75, y: -48 },
              { type: "think", text: "Umm... No me fío...", seconds: 1.6 },
              { type: "set_costume", costume: "alegre" },
              { type: "custom_action", action: "decorar con arte" },
            ],
            sam: [
              { type: "when_receive", message: "fiesta en la piscina" },
              { type: "glide", seconds: 1, x: 145, y: -44 },
              { type: "think", text: "Umm... No sé...", seconds: 1.6 },
              { type: "set_costume", costume: "construyendo" },
              { type: "custom_action", action: "construir estructura" },
            ],
            lupo: [
              { type: "when_receive", message: "venid hermanos" },
              { type: "say", text: "Me llamo Lupo y solo quiero hacer amigos.", seconds: 2.2 },
              { type: "set_costume", costume: "alegre" },
            ],
          },
          palette: [
            { type: "custom_action", action: "decorar con arte" },
            { type: "custom_action", action: "pintar casa de lunares" },
          ],
          check: (_scripts, finalState) => {
            if (finalState.props.casaLupo?.lunares) {
              return funnyReply("¡Casa de lunares gigantes! Divertidísima, pero decórala con «decorar con arte».");
            }
            const h = finalState.props.casaLupo || {};
            if (!h.estructura || !h.arte || !h.jardin) {
              return { ok: false, msg: "Aún faltan partes de la casa de Lupo. Comprueba que Leo y Sam reciban «venid hermanos»." };
            }
            return { ok: true, msg: "¡Eventos sincronizados! En cuanto coincidió el nombre del mensaje, el equipo entero construyó la casa." };
          },
        },
        3: {
          reto: "Improvisa en equipo (5.º–6.º): Nía ya llama a los hermanos, pero Leo, Sam y Lupo están esperando tus órdenes. ¡Dirige tú la escena combinando estructura, arte y flores e inventa sus diálogos!",
          pista: "Reparte «decorar con arte» (Leo), «construir estructura» (Sam) y «plantar flores» (Nía) y añade los diálogos o bromas que quieras.",
          scripts: {
            nia: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Equipo, hagamos la mejor casa del bosque!", seconds: 2 },
              { type: "broadcast", message: "venid hermanos", locked: true },
            ],
            leo: [
              { type: "when_receive", message: "venid hermanos", locked: true },
              { type: "glide", seconds: 0.9, x: -75, y: -48 },
            ],
            sam: [
              { type: "when_receive", message: "venid hermanos", locked: true },
              { type: "glide", seconds: 0.9, x: 145, y: -44 },
            ],
            lupo: [
              { type: "when_receive", message: "venid hermanos", locked: true },
              { type: "set_costume", costume: "alegre" },
            ],
          },
          palette: [
            { type: "custom_action", action: "construir estructura" },
            { type: "custom_action", action: "decorar con arte" },
            { type: "custom_action", action: "plantar flores" },
            { type: "say", text: "¡Juntos somos un gran equipo!", seconds: 2 },
            { type: "think", text: "¡Qué bien nos lo pasamos!", seconds: 1.8 },
            { type: "set_costume", costume: "alegre" },
            { type: "custom_action", action: "pintar casa de lunares" },
          ],
          check: (_scripts, finalState) => {
            if (finalState.props.casaLupo?.lunares) {
              return funnyReply("¡Jajaja, mansión de lunares! Muy creativa, pero para completar el hogar combina estructura, arte y flores.");
            }
            const h = finalState.props.casaLupo || {};
            if (!h.estructura || !h.arte || !h.jardin) {
              return {
                ok: false,
                msg: "Falta alguna parte del hogar de Lupo (reparte «construir estructura», «decorar con arte» y «plantar flores» entre los hermanos).",
              };
            }
            return { ok: true, msg: "¡Gran dirección de escena! Has coordinado a los 4 amigos en paralelo." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 11 · LA PISCINA VECINAL Y FIN (DETENER TODOS)
     * ======================================================================= */
    {
      numero: 11,
      id: "escena-11",
      titulo: "La piscina vecinal y ¡Colorín, colorado!",
      concepto: "Reutilizar lo aprendido y finalizar el programa",
      audio: "./cuentos/tres-cerditos/assets/escena-11.mp3",
      audioFacil: "./cuentos/tres-cerditos/assets/escena-11-facil.mp3",
      texto:
        "Y con lo aprendido gracias a los tres cerditos, Lupo se animó a construir una piscina para que la usara toda la vecindad. Desde entonces, Lupo fue uno más en la comunidad. Jugaban, trabajaban juntos, compartían cuentos, y aprendieron que la apariencia no define a nadie, que todos merecen una oportunidad, y que la diversidad hace del bosque un lugar mejor. Y colorín, colorado, un nuevo amigo se había quedado. FIN.",
      textoFacil: [
        "Lupo construye una piscina para todo el bosque.",
        "Todos juegan y celebran juntos.",
        "Aprenden que todos merecen una oportunidad.",
        "Colorín, colorado, este cuento se ha acabado. FIN.",
      ],
      initialState: {
        backdrop: "Piscina vecinal",
        props: { piscina: 0, celebracion: false },
        characters: baseChars({
          lupo: { visible: true, x: -165, y: -32, costume: "alegre" },
          leo: { visible: true, x: 40, y: -44, costume: "alegre" },
          nia: { visible: true, x: 115, y: -44, costume: "alegre" },
          sam: { visible: true, x: 185, y: -44, costume: "alegre" },
        }),
      },
      printState: {
        backdrop: "Piscina vecinal",
        props: { piscina: 3, celebracion: true },
        characters: baseChars({
          lupo: { visible: true, x: -165, y: -32, costume: "alegre" },
          leo: { visible: true, x: 40, y: -44, costume: "alegre" },
          nia: { visible: true, x: 115, y: -44, costume: "alegre" },
          sam: { visible: true, x: 185, y: -44, costume: "alegre" },
        }),
      },
      actors: ["lupo", "leo", "sam", "nia"],
      defaultActor: "lupo",
      levels: {
        1: {
          reto: "¡Gran final! Coloca «construir piscina» dentro del bucle de Lupo para que termine la piscina vecinal y cierre el cuento con «detener todos».",
          pista: "Toca el bloque rosa «construir piscina» y luego pulsa ⚑.",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Con lo que me enseñasteis, haré una piscina para todos!", seconds: 2.5, locked: true },
              {
                type: "repeat_until",
                condition: "piscina llena",
                locked: true,
                children: [
                  { type: "slot", slotId: "lupo-piscina", hint: "🧩 ¿Qué construye Lupo para la vecindad?" },
                ],
              },
              { type: "say", text: "¡Todos al agua, amigos!", seconds: 2, locked: true },
              { type: "stop_all", locked: true, note: "En programación, «detener todos» es el FIN del cuento" },
            ],
            leo: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 4.5, waitFor: "Lupo llena la piscina", locked: true },
              { type: "say", text: "¡Viva Lupo!", seconds: 1.8, locked: true },
            ],
            sam: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 4.8, waitFor: "Lupo llena la piscina", locked: true },
              { type: "say", text: "¡Qué chapuzón!", seconds: 1.8, locked: true },
            ],
            nia: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 5, waitFor: "Lupo llena la piscina", locked: true },
              { type: "say", text: "¡Un nuevo amigo se ha quedado!", seconds: 2, locked: true },
            ],
          },
          palette: [
            { type: "custom_action", action: "construir piscina" },
            { type: "custom_action", action: "llenar piscina de gelatina" },
            { type: "custom_action", action: "cerrar puerta" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.lupo)) return { ok: false, msg: "Encaja la acción de Lupo para llenar la piscina." };
            if (finalState.props.piscinaGelatina) {
              return funnyReply(
                "¡BOING! ¡Una piscina gigante de gelatina rosa! Qué chapuzón tan pegajoso, pero pon «construir piscina» para llenarla de agua."
              );
            }
            return (finalState.props.piscina || 0) >= 3 && finalState.props.celebracion
              ? { ok: true, msg: "🎉 ¡Colorín, colorado, has completado todo el Piensacuento de Los 3 cerditos!" }
              : { ok: false, msg: "Lupo necesita el bloque «construir piscina» para llenarla de agua." };
          },
        },
        2: {
          reto: "Detective final: la piscina se repite «0 veces» y falta el bloque naranja «detener todos» para cerrar el cuento con confeti. ¡Resuélvelo!",
          pista: "Cambia el 0 por 3 en el bucle «repetir» y añade «detener todos» al final de Lupo.",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Haré una piscina para toda la vecindad!", seconds: 2.2 },
              {
                type: "repeat",
                times: 0,
                children: [{ type: "custom_action", action: "construir piscina" }],
              },
              { type: "say", text: "¡Todos al agua!", seconds: 2 },
            ],
            leo: [{ type: "when_flag", locked: true }, { type: "wait", seconds: 3.5, waitFor: "Lupo llena la piscina" }, { type: "say", text: "¡Genial!", seconds: 1.8 }],
            sam: [{ type: "when_flag", locked: true }, { type: "wait", seconds: 3.8, waitFor: "Lupo llena la piscina" }, { type: "say", text: "¡Al agua!", seconds: 1.8 }],
            nia: [{ type: "when_flag", locked: true }, { type: "wait", seconds: 4, waitFor: "Lupo llena la piscina" }, { type: "say", text: "¡Qué alegría!", seconds: 1.8 }],
          },
          palette: [
            { type: "stop_all" },
            { type: "custom_action", action: "construir piscina" },
            { type: "custom_action", action: "llenar piscina de gelatina" },
          ],
          check: (_scripts, finalState) => {
            if (finalState.props.piscinaGelatina) {
              return funnyReply("¡Piscina de gelatina! Divertidísima, pero para validar llénala de agua y añade «detener todos».");
            }
            const errors = [];
            if ((finalState.props.piscina || 0) < 3) {
              errors.push("La piscina todavía no está llena: cambia el 0 del bucle «repetir» a 3.");
            }
            if (!finalState.props.celebracion) {
              errors.push("Falta añadir el bloque «detener todos» al final para cerrar el programa.");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "🏆 ¡Detective experto! Piscina llena y programa cerrado con «detener todos»." };
          },
        },
        3: {
          reto: "¡Improvisa el gran final! (5.º–6.º): construye la piscina con un bucle, inventa qué dicen o hacen los 4 amigos en la fiesta vecinal y cierra el cuento con «detener todos». Luego guarda tu creación en .json.",
          pista: "En Lupo usa «repetir hasta que piscina llena» con «construir piscina» dentro, personaliza a Leo/Sam/Nía y acaba con «detener todos».",
          scripts: {
            lupo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Bienvenidos a la piscina del bosque!", seconds: 2 },
            ],
            leo: [{ type: "when_flag", locked: true }, { type: "wait", seconds: 3, waitFor: "Lupo llena la piscina" }],
            sam: [{ type: "when_flag", locked: true }, { type: "wait", seconds: 3.2, waitFor: "Lupo llena la piscina" }],
            nia: [{ type: "when_flag", locked: true }, { type: "wait", seconds: 3.4, waitFor: "Lupo llena la piscina" }],
          },
          palette: [
            { type: "repeat_until", condition: "piscina llena", children: [] },
            { type: "custom_action", action: "construir piscina" },
            { type: "custom_action", action: "llenar piscina de gelatina" },
            { type: "custom_action", action: "tocar música" },
            { type: "play_sound", sound: "celebración" },
            { type: "say", text: "¡Al agua, amigos!", seconds: 2 },
            { type: "set_costume", costume: "alegre" },
            { type: "stop_all" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.piscinaGelatina) {
              return funnyReply(
                "¡Fiesta de gelatina gigante! Menudas risas; cuando quieras cerrar el cuento oficial, llena la piscina de agua y añade «detener todos»."
              );
            }
            const list = scripts.lupo || [];
            const isPool = (b) => b.type === "custom_action" && b.action === "construir piscina";
            const poolInLoop = hasBlockInLoop(list, isPool, ["repeat_until", "repeat"]);
            const poolOutside = hasBlockOutsideLoops(list, isPool);
            const emptyLoops = findEmptyLoops(list);
            if (emptyLoops.length && poolOutside) {
              return {
                ok: false,
                msg: "El bloque «construir piscina» quedó fuera del bucle. Pulsa «+ añadir aquí dentro» en el bloque naranja y después toca «construir piscina» en la paleta.",
              };
            }
            if ((finalState.props.piscina || 0) < 3 || (emptyLoops.length && !poolInLoop)) {
              return {
                ok: false,
                msg: "Añade un bucle «repetir hasta que piscina llena» en Lupo, pulsa «+ añadir aquí dentro» y toca «construir piscina» para llenar la piscina vecinal.",
              };
            }
            if (!finalState.props.celebracion) {
              return { ok: false, msg: "¡Piscina lista! Solo falta cerrar el programa con «detener todos»." };
            }
            return {
              ok: true,
              msg: "🎉 ¡Fiesta vecinal improvisada con éxito! Ya puedes guardar tu creación en .json o imprimir el libro en papel.",
            };
          },
        },
      },
    },
  ],
};
