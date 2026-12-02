/**
 * Cuento 2: "Caperucita y el lobo que no sabía pedir ayuda"
 * Relectura inclusiva para Piensacuentos (MagicSTEAM).
 *
 * Personajes:
 * - Narradora
 * - Caperucita: niña sorda, con audífonos visibles, que se comunica en lengua de signos.
 * - Mamá: prepara la cesta al inicio del viaje.
 * - La Abuela: inventora jubilada, activa y resolutiva, con su casa-taller llena de inventos.
 * - El Lobo (sin nombre propio): grande y de aspecto fiero, pero perdido y hambriento;
 *   gruñe y gesticula porque no sabe pedir ayuda de otra manera.
 *
 * Audios narrados listos para Azure AI Speech en:
 *   app/cuentos/caperucita/assets/escena-01.mp3 ... escena-11.mp3
 *   app/cuentos/caperucita/assets/escena-01-facil.mp3 ... escena-11-facil.mp3
 *   app/cuentos/caperucita/assets/dialogos/manifest.json
 */

import { flattenBlocks, hasEmptySlot } from "../../js/block-engine.js";

function baseChars(overrides = {}) {
  const defaults = {
    caperucita: { visible: false, x: -120, y: -35, costume: "normal", hasBasket: false, bubble: null },
    mama: { visible: false, x: -165, y: -35, costume: "alegre", bubble: null },
    abuela: { visible: false, x: 120, y: -35, costume: "alegre", bubble: null },
    lobo: { visible: false, x: 115, y: -30, costume: "normal", bubble: null },
  };
  const out = {};
  for (const id of Object.keys(defaults)) {
    out[id] = { ...defaults[id], ...(overrides[id] || {}) };
  }
  return out;
}

const ACTORES_META = {
  escenario: { id: "escenario", nombre: "Escenario", emoji: "🌲" },
  caperucita: { id: "caperucita", nombre: "Caperucita", emoji: "🧣" },
  mama: { id: "mama", nombre: "Mamá", emoji: "🧺" },
  abuela: { id: "abuela", nombre: "La Abuela", emoji: "⚙️" },
  lobo: { id: "lobo", nombre: "El Lobo", emoji: "🐺" },
};

const BLOCK_OPTIONS = {
  backdrops: [
    "Casa de Caperucita",
    "Cruce del bosque",
    "Atajo oscuro",
    "Sendero de flores",
    "Claro del encuentro",
    "Sendero hacia la Abuela",
    "Casa de la Abuela",
  ],
  costumes: [
    "normal",
    "alegre",
    "asustada",
    "curiosa",
    "signando",
    "flores",
    "fiero",
    "hambriento",
    "pata",
    "tutu",
    "fiesta",
    "flamenco",
  ],
  sounds: [
    "Narración",
    "Cesta",
    "Pasos suaves",
    "Recoger flor",
    "Viento oscuro",
    "Gruñido",
    "Barriga",
    "Descubrimiento",
    "Signo",
    "Recuerdo",
    "Invento",
    "Merienda",
    "celebración",
    "Cohete",
    "Flamenco",
    "Ballet",
    "Malabares",
    "Jota",
    "Pompas",
  ],
  customActions: [
    "preparar cesta",
    "elegir camino de flores",
    "elegir atajo oscuro",
    "recoger flor",
    "gruñir y gesticular",
    "señalar la barriga",
    "observar pistas",
    "signar comer",
    "signar ayuda",
    "mostrar pata curada",
    "caminar juntos",
    "activar invento merienda",
    "signar gracias",
    "repartir merienda",
    "signar amigo",
    "cesta con cohete",
    "atajo de chocolate",
    "bailar flamenco en el sendero",
    "lobo con tutú de ballet",
    "poner gafas de estrella al lobo",
    "hacer malabares con manzanas",
    "cantar jota aragonesa",
    "ir en patinete supersónico",
    "invento lanza-pompas gigantes",
    "servir torre de helado gigante",
    "lanzar confeti de zanahorias",
  ],
  conditions: [
    "camino de flores",
    "el lobo tiene hambre",
    "cesta llena de flores",
    "merienda lista",
    "signo amigo aprendido",
  ],
  messages: ["merienda lista", "vamos juntos", "hora de merendar", "a dormir"],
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
  if (errors.length === 1) return errors[0];
  return `Todavía hay ${errors.length} errores en esta escena: ${errors.map((e, i) => `${i + 1}) ${e}`).join(" ")}`;
}

export const CUENTO_CAPERUCITA = {
  id: "caperucita",
  titulo: "Caperucita y el lobo que no sabía pedir ayuda",
  autores: "Ricardo Aguado y Pepe Fernández · MagicSTEAM",
  actoresMeta: ACTORES_META,
  blockOptions: BLOCK_OPTIONS,
  vocesRecomendadasAzure: {
    narradora: "es-ES-ElviraNeural",
    caperucita: "es-ES-TrianaNeural",
    mama: "es-ES-AbrilNeural",
    abuela: "es-ES-EstrellaNeural",
    lobo: "es-ES-AlvaroNeural",
  },
  escenas: [
    /* =======================================================================
     * ESCENA 1 · MAMÁ PREPARA LA CESTA Y CAPERUCITA SALE DE CASA
     * ======================================================================= */
    {
      numero: 1,
      id: "escena-01",
      titulo: "La cesta de Mamá y el comienzo del viaje",
      concepto: "Eventos y secuencias de acción",
      audio: "./cuentos/caperucita/assets/escena-01.mp3",
      audioFacil: "./cuentos/caperucita/assets/escena-01-facil.mp3",
      texto:
        "Érase una vez Caperucita, una niña muy observadora que llevaba audífonos y se comunicaba en lengua de signos. Una mañana soleada, Mamá preparó una cesta con fruta y pan recién hecho: —Llévale esta cesta a la Abuela, que seguro está probando un invento nuevo. Caperucita sonrió, signó «¡Gracias, Mamá!» y salió alegre camino del bosque.",
      textoFacil: [
        "Caperucita es una niña sorda que lleva audífonos.",
        "Caperucita habla en lengua de signos.",
        "Mamá prepara una cesta con comida rica para la Abuela.",
        "Caperucita coge la cesta y sale contenta al bosque.",
      ],
      initialState: {
        backdrop: "Casa de Caperucita",
        props: { cestaLista: false, coheteCesta: false },
        characters: baseChars({
          mama: { visible: true, x: -75, y: -36, costume: "alegre" },
          caperucita: { visible: true, x: 45, y: -36, costume: "alegre", hasBasket: false },
        }),
      },
      printState: {
        backdrop: "Casa de Caperucita",
        props: { cestaLista: true },
        characters: baseChars({
          mama: { visible: true, x: -75, y: -36, costume: "alegre" },
          caperucita: {
            visible: true,
            x: 105,
            y: -36,
            costume: "cesta",
            hasBasket: true,
            bubble: { text: "¡Gracias, Mamá! Voy a ver a la Abuela.", mode: "say", sign: "gracias" },
          },
        }),
      },
      actors: ["escenario", "mama", "caperucita"],
      defaultActor: "mama",
      levels: {
        1: {
          reto: "Ayuda a Mamá a preparar la cesta para la Abuela encajando el bloque correcto en su hueco y pulsa ⚑.",
          pista: "Busca el bloque rosa «preparar cesta».",
          scripts: {
            escenario: [
              { type: "when_flag", locked: true },
              { type: "set_backdrop", backdrop: "Casa de Caperucita", locked: true },
              { type: "play_sound", sound: "Narración", locked: true },
            ],
            mama: [
              { type: "when_flag", locked: true },
              { type: "slot", slotId: "mama-cesta", hint: "🧩 ¿Qué prepara Mamá para la Abuela?" },
              { type: "say", text: "Llévale esta cesta a la Abuela, cariño.", seconds: 2.2, locked: true },
            ],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.4, waitFor: "Mamá entrega la cesta", locked: true },
              { type: "say", text: "¡Gracias, Mamá! Voy hacia casa de la Abuela.", seconds: 2.2, sign: "gracias", locked: true },
              { type: "glide", seconds: 1.2, x: 160, y: -36, locked: true },
            ],
          },
          palette: [
            { type: "custom_action", action: "preparar cesta" },
            { type: "custom_action", action: "cesta con cohete" },
            { type: "hide" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.mama)) {
              return { ok: false, msg: "Todavía falta encajar un bloque en el hueco de Mamá. ¡Toca una pieza abajo!" };
            }
            if (finalState.props.coheteCesta || finalState.props.locuraUsada === "cohete") {
              return funnyReply(
                "¡Fiuuu, jajaja! ¡La cesta ha despegado con cohetes espaciales! Qué risa, pero para salir al bosque usa «preparar cesta»."
              );
            }
            if (finalState.props.cestaLista && finalState.characters.mama.visible) {
              return { ok: true, msg: "¡Estupendo! Mamá preparó la cesta y Caperucita empezó su viaje hacia casa de la Abuela." };
            }
            return { ok: false, msg: "Mamá necesita el bloque «preparar cesta» para que Caperucita pueda llevar la merienda." };
          },
        },
        2: {
          reto: "¡Error de detective! El cuento arranca en «Atajo oscuro» en vez de «Casa de Caperucita», y Mamá se esconde en lugar de preparar la cesta. Corrige los dos fallos.",
          pista: "En la pestaña Escenario cambia el fondo a «Casa de Caperucita». En Mamá quita «esconder» y añade «preparar cesta».",
          scripts: {
            escenario: [
              { type: "when_flag", locked: true },
              { type: "set_backdrop", backdrop: "Atajo oscuro" },
              { type: "play_sound", sound: "Narración" },
            ],
            mama: [
              { type: "when_flag", locked: true },
              { type: "hide" },
              { type: "say", text: "Llévale esta cesta a la Abuela, cariño.", seconds: 2.2 },
            ],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.3, waitFor: "Mamá entrega la cesta" },
              { type: "say", text: "¡Gracias, Mamá! Voy camino de la Abuela.", seconds: 2.2, sign: "gracias" },
              { type: "glide", seconds: 1.2, x: 160, y: -36 },
            ],
          },
          palette: [
            { type: "set_backdrop", backdrop: "Casa de Caperucita" },
            { type: "custom_action", action: "preparar cesta" },
            { type: "custom_action", action: "cesta con cohete" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.coheteCesta || finalState.props.locuraUsada === "cohete") {
              return funnyReply("¡Cesta con propulsores de cohete! Divertidísimo, pero usa «preparar cesta» para que no salga volando.");
            }
            const mamaBlocks = flattenBlocks(scripts.mama);
            const hasHide = mamaBlocks.some((b) => b.type === "hide");
            const errors = [];
            if (finalState.backdrop !== "Casa de Caperucita") {
              errors.push("En la pestaña Escenario el fondo sigue sin ser «Casa de Caperucita».");
            }
            if (hasHide) {
              errors.push("En la pestaña Mamá hay un bloque «esconder»: quítalo para que Mamá no desaparezca.");
            }
            if (!finalState.props.cestaLista) {
              errors.push("En la pestaña Mamá falta añadir «preparar cesta».");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Bugs cazados! La casa está soleada, la cesta está lista y Caperucita sale de viaje." };
          },
        },
        3: {
          reto: "Construcción desde cero (5.º–6.º): el guion de Mamá y el de Caperucita están vacíos tras la bandera verde. Programa a Mamá para preparar la cesta y despedirse, y a Caperucita para dar las gracias en signos y salir deslizándose.",
          pista: "En Mamá añade «preparar cesta» y «decir». En Caperucita añade «esperar», «decir» y «deslizar» hacia la derecha.",
          scripts: {
            escenario: [
              { type: "when_flag", locked: true },
              { type: "set_backdrop", backdrop: "Casa de Caperucita" },
              { type: "play_sound", sound: "Narración" },
            ],
            mama: [{ type: "when_flag", locked: true }],
            caperucita: [{ type: "when_flag", locked: true }],
          },
          palette: [
            { type: "custom_action", action: "preparar cesta" },
            { type: "say", text: "Llévale esta cesta a la Abuela.", seconds: 2 },
            { type: "wait", seconds: 2.2, waitFor: "turno de Mamá" },
            { type: "say", text: "¡Gracias, Mamá! ¡Hasta luego!", seconds: 2, sign: "gracias" },
            { type: "glide", seconds: 1.2, x: 165, y: -36 },
            { type: "custom_action", action: "cesta con cohete" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.coheteCesta || finalState.props.locuraUsada === "cohete") {
              return funnyReply("¡Despegue de la cesta cohete! Qué risa, pero prepara una cesta normal para el viaje.");
            }
            const mamaList = flattenBlocks(scripts.mama);
            const capeList = flattenBlocks(scripts.caperucita);
            const mamaSays = mamaList.some((b) => b.type === "say");
            const capeSays = capeList.some((b) => b.type === "say");
            const capeMoves = capeList.some((b) => b.type === "glide" || b.type === "move_steps");
            if (!finalState.props.cestaLista) {
              return { ok: false, msg: "En la pestaña Mamá falta el bloque «preparar cesta»." };
            }
            if (!mamaSays) {
              return { ok: false, msg: "Añade un bloque «decir» en Mamá para entregarle la cesta a Caperucita." };
            }
            if (!capeSays) {
              return { ok: false, msg: "Ve a la pestaña Caperucita y añade un bloque «decir» para despedirse de Mamá." };
            }
            if (!capeMoves || finalState.characters.caperucita.x <= 80) {
              return { ok: false, msg: "Haz que Caperucita salga de casa añadiendo «deslizar» hacia la derecha en su pestaña." };
            }
            return { ok: true, msg: "¡Excelente arranque desde cero! Has programado la secuencia completa de salida en paralelo." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 2 · EL SENDERO DEL BOSQUE (CONDICIONAL SENCILLO)
     * ======================================================================= */
    {
      numero: 2,
      id: "escena-02",
      titulo: "El cruce del sendero del bosque",
      concepto: "Condicionales sencillos (si... entonces / si no)",
      audio: "./cuentos/caperucita/assets/escena-02.mp3",
      audioFacil: "./cuentos/caperucita/assets/escena-02-facil.mp3",
      texto:
        "Al llegar al cruce del bosque, el sendero se dividía en dos: a un lado brillaba el camino de las flores, lleno de luz y colores; al otro se veía un atajo oscuro entre espinos. Caperucita miró bien el poste indicador y decidió seguir el camino de las flores.",
      textoFacil: [
        "Caperucita llega a un cruce en el bosque.",
        "Hay dos caminos: el camino de flores y el atajo oscuro.",
        "Caperucita mira las señales con atención.",
        "Elige el camino seguro de las flores.",
      ],
      initialState: {
        backdrop: "Cruce del bosque",
        props: { caminoFlores: true, caminoElegido: null },
        characters: baseChars({
          caperucita: { visible: true, x: -155, y: -32, costume: "cesta", hasBasket: true },
        }),
      },
      printState: {
        backdrop: "Cruce del bosque",
        props: { caminoFlores: true, caminoElegido: "flores" },
        characters: baseChars({
          caperucita: {
            visible: true,
            x: -55,
            y: 10,
            costume: "alegre",
            hasBasket: true,
            bubble: { text: "¡Elijo el camino de las flores!", mode: "say", sign: "camino" },
          },
        }),
      },
      actors: ["caperucita"],
      defaultActor: "caperucita",
      conditionalSwitch: {
        levelMin: 3,
        propKey: "caminoFlores",
        label: "¿Está abierto y soleado el camino de las flores?",
        offText: "Camino cerrado (prueba la rama SI NO)",
        onText: "Camino de flores abierto (rama SÍ)",
      },
      levels: {
        1: {
          reto: "Observa el bloque condicional «si camino de flores entonces / si no». Encaja la acción correcta dentro de la rama SÍ y pulsa ⚑.",
          pista: "Toca el bloque rosa «elegir camino de flores» para que Caperucita tome el sendero luminoso.",
          scripts: {
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Veamos qué camino indica el poste...", seconds: 2, sign: "camino", locked: true },
              {
                type: "if_else",
                condition: "camino de flores",
                locked: true,
                children: [
                  { type: "slot", slotId: "camino-si", hint: "🧩 ¿Qué camino elige Caperucita?" },
                  { type: "say", text: "¡Qué bonito el camino de las flores!", seconds: 2, sign: "flores", locked: true },
                ],
                elseChildren: [
                  { type: "custom_action", action: "elegir atajo oscuro", locked: true },
                ],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "elegir camino de flores" },
            { type: "custom_action", action: "atajo de chocolate" },
            { type: "custom_action", action: "elegir atajo oscuro" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.caperucita)) {
              return { ok: false, msg: "Encaja un bloque dentro de la rama verde SÍ del condicional." };
            }
            if (finalState.props.caminoElegido === "chocolate" || finalState.props.locuraUsada === "chocolate") {
              return funnyReply(
                "¡Ñam, jajaja! ¡Un atajo de chocolate con nubes dulces! Qué tentación, pero para llegar a la Abuela elige «elegir camino de flores»."
              );
            }
            if (finalState.props.caminoElegido === "flores") {
              return { ok: true, msg: "¡Bien decidido! Has usado un condicional «si... entonces» para elegir el camino de las flores." };
            }
            return { ok: false, msg: "¡Uy, por el atajo oscuro no se ve bien! Cambia el bloque del hueco por «elegir camino de flores»." };
          },
        },
        2: {
          reto: "Detective: las acciones del condicional están al revés y además el fondo está en «Atajo oscuro». Corrige los dos fallos para que Caperucita tome el camino de las flores.",
          pista: "Cambia el fondo a «Cruce del bosque» y pon «elegir camino de flores» en la rama superior (SÍ) del condicional.",
          scripts: {
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "set_backdrop", backdrop: "Atajo oscuro" },
              { type: "say", text: "Voy a fijarme bien en el cruce.", seconds: 1.8, sign: "camino" },
              {
                type: "if_else",
                condition: "camino de flores",
                children: [{ type: "custom_action", action: "elegir atajo oscuro" }],
                elseChildren: [{ type: "custom_action", action: "elegir camino de flores" }],
              },
            ],
          },
          palette: [
            { type: "set_backdrop", backdrop: "Cruce del bosque" },
            { type: "custom_action", action: "elegir camino de flores" },
            { type: "custom_action", action: "atajo de chocolate" },
          ],
          check: (_scripts, finalState) => {
            if (finalState.props.caminoElegido === "chocolate" || finalState.props.locuraUsada === "chocolate") {
              return funnyReply("¡Atajo de chocolate! Nos mancharíamos las botas; cambia esa acción por «elegir camino de flores».");
            }
            const errors = [];
            if (finalState.backdrop !== "Cruce del bosque") {
              errors.push("El fondo sigue en «Atajo oscuro»: cámbialo a «Cruce del bosque».");
            }
            if (finalState.props.caminoElegido !== "flores") {
              errors.push("En la rama SÍ del condicional todavía se elige el atajo oscuro: cámbialo por «elegir camino de flores».");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Doble bug cazado! Cruce luminoso y decisión condicional perfecta." };
          },
        },
        3: {
          reto: "Programa el condicional (5.º–6.º): las dos ramas de «si camino de flores entonces / si no» están vacías. Mete «elegir camino de flores» en la rama SÍ y «elegir atajo oscuro» en la rama SI NO, y compruébalo con el interruptor arriba.",
          pista: "Pulsa «+ añadir aquí dentro» en la rama SÍ para meter «elegir camino de flores», y «+ añadir en si no» para «elegir atajo oscuro».",
          scripts: {
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Si el camino de flores está despejado, iré por ahí.", seconds: 2, sign: "camino" },
              {
                type: "if_else",
                condition: "camino de flores",
                children: [],
                elseChildren: [],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "elegir camino de flores" },
            { type: "custom_action", action: "elegir atajo oscuro" },
            { type: "say", text: "¡Qué sendero tan bonito!", seconds: 1.8, sign: "flores" },
            { type: "say", text: "Mejor tener cuidado por aquí.", seconds: 1.8, sign: "camino" },
            { type: "custom_action", action: "atajo de chocolate" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.caminoElegido === "chocolate" || finalState.props.locuraUsada === "chocolate") {
              return funnyReply("¡Un sendero entero de chocolate! Qué risa, pero programa las dos ramas reales del cruce.");
            }
            const list = scripts.caperucita || [];
            const ifBlk = list.find((b) => b.type === "if_else");
            const yesKids = ifBlk?.children || [];
            const noKids = ifBlk?.elseChildren || [];
            const yesOk = yesKids.some((b) => b.type === "custom_action" && b.action === "elegir camino de flores");
            const noOk = noKids.some((b) => b.type === "custom_action" && b.action === "elegir atajo oscuro");
            const topActions = list.filter((b) => b.type === "custom_action");

            if (!yesOk) {
              const outside = topActions.some((b) => b.action === "elegir camino de flores");
              return {
                ok: false,
                msg: outside
                  ? "El bloque «elegir camino de flores» quedó fuera del condicional. Pulsa «+ añadir aquí dentro» en la rama SÍ y después toca «elegir camino de flores»."
                  : "Rellena la rama superior (SÍ) pulsando «+ añadir aquí dentro» y añadiendo «elegir camino de flores».",
              };
            }
            if (!noOk) {
              const outside = topActions.some((b) => b.action === "elegir atajo oscuro");
              return {
                ok: false,
                msg: outside
                  ? "El bloque «elegir atajo oscuro» quedó fuera del condicional. Pulsa «+ añadir en «si no»» y después toca «elegir atajo oscuro»."
                  : "Rellena también la rama inferior (SI NO) pulsando «+ añadir en «si no»» y añadiendo «elegir atajo oscuro».",
              };
            }
            if (!finalState.props.caminoFlores) {
              return {
                ok: false,
                msg: "¡Las dos ramas funcionan! Ahora activa el interruptor «¿Está abierto y soleado el camino de las flores?» y pulsa ⚑ para seguir el buen camino.",
              };
            }
            return { ok: true, msg: "¡Dominas el condicional! Has programado los dos caminos y elegido el sendero de flores." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 3 · RECOGER FLORES PARA LA ABUELA (BUCLE REPETIR)
     * ======================================================================= */
    {
      numero: 3,
      id: "escena-03",
      titulo: "Flores para la Abuela",
      concepto: "Bucles con contador (repetir N veces)",
      audio: "./cuentos/caperucita/assets/escena-03.mp3",
      audioFacil: "./cuentos/caperucita/assets/escena-03-facil.mp3",
      texto:
        "El sendero estaba lleno de margaritas y flores de colores. Caperucita pensó que a la Abuela le haría mucha ilusión un ramo fresco para su taller de inventos, así que se detuvo a recoger tres flores bien bonitas.",
      textoFacil: [
        "El camino tiene muchas flores de colores.",
        "Caperucita quiere llevar un ramo a la Abuela.",
        "Recoge 3 flores y las guarda en su cesta.",
      ],
      initialState: {
        backdrop: "Sendero de flores",
        props: { floresRecogidas: 0 },
        characters: baseChars({
          caperucita: { visible: true, x: -150, y: -32, costume: "cesta", hasBasket: true },
        }),
      },
      printState: {
        backdrop: "Sendero de flores",
        props: { floresRecogidas: 3 },
        characters: baseChars({
          caperucita: {
            visible: true,
            x: 20,
            y: -32,
            costume: "flores",
            hasBasket: true,
            bubble: { text: "¡Qué ramo tan bonito para la Abuela!", mode: "say", sign: "flores" },
          },
        }),
      },
      actors: ["caperucita"],
      defaultActor: "caperucita",
      levels: {
        1: {
          reto: "Completa el bucle «repetir 3 veces» para que Caperucita recoja 3 flores sin repetir el mismo bloque tres veces.",
          pista: "Toca el bloque rosa «recoger flor» para encajarlo dentro del bucle.",
          scripts: {
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Recogeré un ramo de flores para la Abuela!", seconds: 2, sign: "flores", locked: true },
              {
                type: "repeat",
                times: 3,
                locked: true,
                children: [
                  { type: "slot", slotId: "flor-accion", hint: "🧩 ¿Qué repite Caperucita 3 veces?" },
                ],
              },
              { type: "say", text: "¡Listo! A la Abuela le va a encantar.", seconds: 2, sign: "flores", locked: true },
            ],
          },
          palette: [
            { type: "custom_action", action: "recoger flor" },
            { type: "custom_action", action: "bailar flamenco en el sendero" },
            { type: "hide" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.caperucita)) {
              return { ok: false, msg: "Todavía falta encajar un bloque dentro del bucle «repetir 3 veces»." };
            }
            if (finalState.props.flamenco || finalState.props.locuraUsada === "flamenco") {
              return funnyReply(
                "¡Olé, jajaja! ¡Caperucita bailando flamenco entre las margaritas! Qué arte, pero para preparar el ramo usa «recoger flor»."
              );
            }
            if ((finalState.props.floresRecogidas || 0) >= 3) {
              return { ok: true, msg: "¡Precioso ramo! Con un bucle «repetir 3 veces» has recogido las flores en un instante." };
            }
            return { ok: false, msg: "Caperucita aún no ha recogido sus 3 flores. Prueba con «recoger flor»." };
          },
        },
        2: {
          reto: "Detective: el bucle repite «0 veces» y además suena «Viento oscuro» en vez de «Recoger flor». Corrige los dos errores.",
          pista: "Cambia el 0 del bloque naranja «repetir» por 3 (o 4) y cambia el sonido a «Recoger flor».",
          scripts: {
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "say", text: "Voy a hacer un ramo colorido.", seconds: 1.8, sign: "flores" },
              {
                type: "repeat",
                times: 0,
                children: [
                  { type: "custom_action", action: "recoger flor" },
                  { type: "play_sound", sound: "Viento oscuro" },
                ],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "recoger flor" },
            { type: "play_sound", sound: "Recoger flor" },
            { type: "custom_action", action: "bailar flamenco en el sendero" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.flamenco || finalState.props.locuraUsada === "flamenco") {
              return funnyReply("¡Qué taconeo flamenco! Divertidísimo, pero corrige el contador del bucle y el sonido de las flores.");
            }
            const flat = flattenBlocks(scripts.caperucita);
            const hasFlowerSound = flat.some((b) => b.type === "play_sound" && b.sound === "Recoger flor");
            const errors = [];
            if ((finalState.props.floresRecogidas || 0) < 3) {
              errors.push("El bucle «repetir» necesita al menos 3 vueltas para recoger el ramo completo.");
            }
            if (!hasFlowerSound) {
              errors.push("Sigue sonando «Viento oscuro» en lugar de «Recoger flor»: cámbialo en el desplegable morado.");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Excelente detective! Bucle corregido y sonido alegre de flores sincronizado." };
          },
        },
        3: {
          reto: "Construcción desde cero (5.º–6.º): programa a Caperucita usando un bucle «repetir» con «recoger flor» dentro para reunir al menos 3 flores y terminar diciendo algo bonito sobre su ramo.",
          pista: "Añade «repetir 3 veces», pulsa «+ añadir aquí dentro» para meter «recoger flor», y después añade un bloque «decir».",
          scripts: {
            caperucita: [{ type: "when_flag", locked: true }],
          },
          palette: [
            { type: "repeat", times: 3, children: [] },
            { type: "custom_action", action: "recoger flor" },
            { type: "play_sound", sound: "Recoger flor" },
            { type: "say", text: "¡Qué ramo tan alegre para la Abuela!", seconds: 2, sign: "flores" },
            { type: "custom_action", action: "bailar flamenco en el sendero" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.flamenco || finalState.props.locuraUsada === "flamenco") {
              return funnyReply("¡Olé por ese flamenco! Cuando termines de bailar, monta el bucle «repetir» con «recoger flor» dentro.");
            }
            const list = scripts.caperucita || [];
            const flat = flattenBlocks(list);
            const isPick = (b) => b.type === "custom_action" && b.action === "recoger flor";
            const hasLoop = flat.some((b) => b.type === "repeat" || b.type === "repeat_until");
            const pickInLoop = hasBlockInLoop(list, isPick, ["repeat", "repeat_until"]);
            const pickOutside = hasBlockOutsideLoops(list, isPick);
            const emptyLoops = findEmptyLoops(list);
            const hasSay = flat.some((b) => b.type === "say");

            if (list.length <= 1) {
              return { ok: false, msg: "El guion de Caperucita está vacío. Añade un bucle «repetir» con «recoger flor» dentro y pulsa ⚑." };
            }
            if (emptyLoops.length && pickOutside) {
              return {
                ok: false,
                msg: "El bloque «recoger flor» ha quedado fuera del bucle. Pulsa «+ añadir aquí dentro» en el bloque naranja «repetir» y después toca «recoger flor».",
              };
            }
            if (!hasLoop || !pickInLoop) {
              return {
                ok: false,
                msg: "Usa un bucle «repetir» y mete «recoger flor» dentro (pulsando «+ añadir aquí dentro» del bloque naranja).",
              };
            }
            if ((finalState.props.floresRecogidas || 0) < 3) {
              return { ok: false, msg: "Asegúrate de que el bucle «repetir» tenga al menos 3 repeticiones para completar el ramo." };
            }
            if (!hasSay) {
              return { ok: false, msg: "¡Ramo recogido! Solo falta añadir un bloque «decir» al final." };
            }
            return { ok: true, msg: "¡Genial! Has construido un bucle limpio desde cero para recoger el ramo de la Abuela." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 4 · APARECE EL LOBO: GRUÑE, GESTICULA Y CAPERUCITA SE ASUSTA
     * ======================================================================= */
    {
      numero: 4,
      id: "escena-04",
      titulo: "Aparece el Lobo: ¡menudo susto!",
      concepto: "Estados emocionales y turnos en paralelo",
      audio: "./cuentos/caperucita/assets/escena-04.mp3",
      audioFacil: "./cuentos/caperucita/assets/escena-04-facil.mp3",
      texto:
        "De pronto, de detrás de unos pinos salió un lobo grande y peludo. Movía las patas con nerviosismo y soltó un gruñido fuerte: —¡GRRRRR! Como nadie le había enseñado a pedir ayuda de otra forma, parecía fiero. Caperucita, sorprendida por sus gestos tan bruscos, dio un paso atrás muy asustada.",
      textoFacil: [
        "De pronto aparece un lobo muy grande en el camino.",
        "El Lobo gruñe fuerte y mueve mucho los brazos.",
        "No sabe pedir ayuda de otra manera.",
        "Caperucita se asusta mucho por el malentendido.",
      ],
      initialState: {
        backdrop: "Claro del encuentro",
        props: { rugido: false },
        characters: baseChars({
          caperucita: { visible: true, x: -95, y: -32, costume: "flores", hasBasket: true },
          lobo: { visible: true, x: 115, y: -28, costume: "normal" },
        }),
      },
      printState: {
        backdrop: "Claro del encuentro",
        props: { rugido: true },
        characters: baseChars({
          caperucita: {
            visible: true,
            x: -125,
            y: -32,
            costume: "asustada",
            hasBasket: true,
            bubble: { text: "¡Ay, qué susto! ¿Por qué gruñe así?", mode: "say", sign: "miedo" },
          },
          lobo: { visible: true, x: 115, y: -28, costume: "fiero" },
        }),
      },
      actors: ["lobo", "caperucita"],
      defaultActor: "caperucita",
      levels: {
        1: {
          reto: "El Lobo gruñe y gesticula y Caperucita se asusta por el malentendido. Coloca el disfraz «asustada» en Caperucita y pulsa ⚑.",
          pista: "Toca el bloque morado «cambiar disfraz a asustada».",
          scripts: {
            lobo: [
              { type: "when_flag", locked: true },
              { type: "custom_action", action: "gruñir y gesticular", locked: true },
              { type: "say", text: "¡Grrrr! ¡Hummm, grrrr!", seconds: 2, locked: true },
            ],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.2, waitFor: "gruñido del Lobo", locked: true },
              { type: "slot", slotId: "cape-susto", hint: "🧩 ¿Cómo reacciona Caperucita al ver al Lobo gruñir?" },
              { type: "say", text: "¡Ay, qué susto! ¿Qué le pasa?", seconds: 2, sign: "miedo", locked: true },
            ],
          },
          palette: [
            { type: "set_costume", costume: "asustada" },
            { type: "custom_action", action: "lobo con tutú de ballet" },
            { type: "set_costume", costume: "alegre" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.caperucita)) {
              return { ok: false, msg: "Encaja la reacción de Caperucita en su hueco antes de pulsar ⚑." };
            }
            if (finalState.props.tutuLobo || finalState.props.locuraUsada === "tutu") {
              return funnyReply(
                "¡Jajaja! ¡El Lobo con un tutú rosa de ballet haciendo piruetas! Así no asustaría a nadie, pero en el cuento Caperucita se pone «asustada»."
              );
            }
            if (finalState.characters.caperucita.costume === "asustada") {
              return { ok: true, msg: "¡Exacto! En la escena del malentendido, el gesto fiero del Lobo hace que Caperucita cambie su estado a «asustada»." };
            }
            return { ok: false, msg: "Relee la escena: al ver al Lobo gruñir tan fuerte, Caperucita se pone «asustada»." };
          },
        },
        2: {
          reto: "Detective: en el código el Lobo se pone «alegre» en vez de «fiero», y Caperucita también está «alegre» en lugar de «asustada». ¡Corrige los dos personajes!",
          pista: "Revisa la pestaña El Lobo (pon «fiero») y la pestaña Caperucita (pon «asustada»).",
          scripts: {
            lobo: [
              { type: "when_flag", locked: true },
              { type: "set_costume", costume: "alegre" },
              { type: "say", text: "¡Grrrr! ¡Hummm, grrrr!", seconds: 2 },
            ],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.2, waitFor: "gruñido del Lobo" },
              { type: "set_costume", costume: "alegre" },
              { type: "say", text: "¡Ay, qué susto!", seconds: 2, sign: "miedo" },
            ],
          },
          palette: [
            { type: "set_costume", costume: "fiero" },
            { type: "set_costume", costume: "asustada" },
            { type: "custom_action", action: "lobo con tutú de ballet" },
          ],
          check: (_scripts, finalState) => {
            if (finalState.props.tutuLobo || finalState.props.locuraUsada === "tutu") {
              return funnyReply("¡Qué pirueta de ballet del Lobo! Muy gracioso, pero pon «fiero» al Lobo y «asustada» a Caperucita.");
            }
            const errors = [];
            if (finalState.characters.lobo.costume !== "fiero") {
              errors.push("En la pestaña El Lobo sigue con cara «alegre»: cámbialo a «fiero».");
            }
            if (finalState.characters.caperucita.costume !== "asustada") {
              errors.push("En la pestaña Caperucita todavía no está «asustada»: cambia su disfraz.");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Buen ojo de detective! Ya coinciden las expresiones con el malentendido del cuento." };
          },
        },
        3: {
          reto: "Construye el encuentro en paralelo (5.º–6.º): programa al Lobo para que ejecute «gruñir y gesticular» y a Caperucita para que espere su turno, se ponga «asustada» y diga qué siente.",
          pista: "En El Lobo añade «gruñir y gesticular» y «decir». En Caperucita añade «esperar», «cambiar disfraz a asustada» y «decir».",
          scripts: {
            lobo: [{ type: "when_flag", locked: true }],
            caperucita: [{ type: "when_flag", locked: true }],
          },
          palette: [
            { type: "custom_action", action: "gruñir y gesticular" },
            { type: "say", text: "¡Grrrr! ¡Hummm!", seconds: 1.8 },
            { type: "wait", seconds: 2, waitFor: "gruñido del Lobo" },
            { type: "set_costume", costume: "asustada" },
            { type: "say", text: "¡Qué susto! ¿Por qué se agita tanto?", seconds: 2, sign: "miedo" },
            { type: "custom_action", action: "lobo con tutú de ballet" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.tutuLobo || finalState.props.locuraUsada === "tutu") {
              return funnyReply("¡Lobo bailarín con tutú! Genial broma, pero programa el malentendido original con el gruñido y el susto.");
            }
            const loboFlat = flattenBlocks(scripts.lobo);
            const capeFlat = flattenBlocks(scripts.caperucita);
            const hasGrowl = loboFlat.some((b) => b.type === "custom_action" && b.action === "gruñir y gesticular");
            const hasWait = capeFlat.some((b) => b.type === "wait");
            const hasSay = capeFlat.some((b) => b.type === "say");
            if (!hasGrowl) {
              return { ok: false, msg: "En la pestaña El Lobo añade «gruñir y gesticular» para mostrar el malentendido." };
            }
            if (!hasWait) {
              return { ok: false, msg: "Añade un bloque «esperar» en Caperucita para que reaccione después del Lobo." };
            }
            if (finalState.characters.caperucita.costume !== "asustada") {
              return { ok: false, msg: "Pon el disfraz «asustada» en la pestaña de Caperucita." };
            }
            if (!hasSay) {
              return { ok: false, msg: "Añade un bloque «decir» en Caperucita para expresar su sorpresa." };
            }
            return { ok: true, msg: "¡Escena sincronizada de maravilla! Has coordinado dos personajes por turnos." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 5 · CAPERUCITA SE FIJA MEJOR: PISTAS VISUALES (CONDICIONAL)
     * ======================================================================= */
    {
      numero: 5,
      id: "escena-05",
      titulo: "Pistas visuales: ¡el Lobo tiene hambre!",
      concepto: "Condicionales sencillos y observación",
      audio: "./cuentos/caperucita/assets/escena-05.mp3",
      audioFacil: "./cuentos/caperucita/assets/escena-05-facil.mp3",
      texto:
        "Caperucita respiró hondo y miró con mucha atención, porque estaba acostumbrada a fijarse en cada gesto. El Lobo no quería asustarla: se señalaba la barriga con las dos patas, tenía las orejas caídas y parecía perdido y hambriento. —¡Ah! No está enfadado... ¡tiene hambre y está perdido!",
      textoFacil: [
        "Caperucita mira al Lobo con mucha calma.",
        "Ve las pistas: el Lobo se señala la barriga.",
        "Sus orejas están caídas. Está perdido y tiene hambre.",
        "Caperucita entiende que el Lobo solo necesita ayuda.",
      ],
      initialState: {
        backdrop: "Claro del encuentro",
        props: { loboHambriento: true, pistaBarriga: false, pistasObservadas: false },
        characters: baseChars({
          caperucita: { visible: true, x: -110, y: -32, costume: "asustada", hasBasket: true },
          lobo: { visible: true, x: 110, y: -28, costume: "fiero" },
        }),
      },
      printState: {
        backdrop: "Claro del encuentro",
        props: { loboHambriento: true, pistaBarriga: true, pistasObservadas: true },
        characters: baseChars({
          caperucita: {
            visible: true,
            x: -85,
            y: -32,
            costume: "curiosa",
            hasBasket: true,
            bubble: { text: "¡Ah! Se señala la barriga: tiene hambre.", mode: "say", sign: "comer" },
          },
          lobo: { visible: true, x: 110, y: -28, costume: "hambriento" },
        }),
      },
      actors: ["lobo", "caperucita"],
      defaultActor: "caperucita",
      conditionalSwitch: {
        levelMin: 3,
        propKey: "loboHambriento",
        label: "¿Muestra el Lobo las pistas de hambre y desorientación?",
        offText: "Sin pistas visuales (Caperucita guarda distancia)",
        onText: "Se señala la barriga (Caperucita observa y ayuda)",
      },
      levels: {
        1: {
          reto: "Cuando el Lobo se señala la barriga, Caperucita se fija mejor. Coloca «observar pistas» dentro de la rama SÍ del condicional y pulsa ⚑.",
          pista: "Toca el bloque rosa «observar pistas».",
          scripts: {
            lobo: [
              { type: "when_flag", locked: true },
              { type: "custom_action", action: "señalar la barriga", locked: true },
              { type: "think", text: "Qué hambre tengo... estoy perdido...", seconds: 2.2, locked: true },
            ],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2.2, waitFor: "gesto del Lobo", locked: true },
              {
                type: "if_else",
                condition: "el lobo tiene hambre",
                locked: true,
                children: [
                  { type: "slot", slotId: "pistas-si", hint: "🧩 ¿Qué hace Caperucita al fijarse mejor?" },
                  { type: "say", text: "¡Ah! No es malo: está perdido y tiene hambre.", seconds: 2.2, sign: "comer", locked: true },
                ],
                elseChildren: [
                  { type: "set_costume", costume: "asustada", locked: true },
                ],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "observar pistas" },
            { type: "custom_action", action: "poner gafas de estrella al lobo" },
            { type: "set_costume", costume: "asustada" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.caperucita)) {
              return { ok: false, msg: "Encaja el bloque que falta dentro de la rama SÍ de Caperucita." };
            }
            if (finalState.props.locuraUsada === "gafas-lobo") {
              return funnyReply(
                "¡Guau, jajaja! ¡El Lobo con gafas de estrella del rock! Qué estilo, pero para descubrir qué le pasa usa «observar pistas»."
              );
            }
            if (finalState.props.pistasObservadas) {
              return { ok: true, msg: "¡Qué gran observación! Al fijarse en las pistas visuales, el miedo se convierte en comprensión." };
            }
            return { ok: false, msg: "Caperucita siguió asustada sin mirar las pistas. Prueba con «observar pistas»." };
          },
        },
        2: {
          reto: "Detective: el Lobo sigue gruñendo en vez de señalar la barriga, y Caperucita se queda «asustada» en la rama SÍ del condicional. Corrige ambos errores.",
          pista: "En El Lobo cambia «gruñir y gesticular» por «señalar la barriga». En Caperucita cambia «asustada» por «observar pistas».",
          scripts: {
            lobo: [
              { type: "when_flag", locked: true },
              { type: "custom_action", action: "gruñir y gesticular" },
              { type: "think", text: "Qué hambre tengo... estoy perdido...", seconds: 2 },
            ],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2, waitFor: "gesto del Lobo" },
              {
                type: "if_else",
                condition: "el lobo tiene hambre",
                children: [
                  { type: "set_costume", costume: "asustada" },
                  { type: "say", text: "¡Ah! Tiene hambre y está perdido.", seconds: 2, sign: "comer" },
                ],
                elseChildren: [{ type: "set_costume", costume: "asustada" }],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "señalar la barriga" },
            { type: "custom_action", action: "observar pistas" },
            { type: "custom_action", action: "poner gafas de estrella al lobo" },
          ],
          check: (_scripts, finalState) => {
            if (finalState.props.locuraUsada === "gafas-lobo") {
              return funnyReply("¡Estrella del rock del bosque! Divertidísimo, pero pon «señalar la barriga» y «observar pistas».");
            }
            const errors = [];
            if (!finalState.props.pistaBarriga) {
              errors.push("En la pestaña El Lobo todavía gruñe en vez de «señalar la barriga».");
            }
            if (!finalState.props.pistasObservadas) {
              errors.push("En la rama SÍ de Caperucita falta «observar pistas» para comprender que tiene hambre.");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Misterio resuelto! Ya se ven las pistas del Lobo y la mirada atenta de Caperucita." };
          },
        },
        3: {
          reto: "Condicional de empatía (5.º–6.º): programa en Caperucita la rama SÍ («observar pistas» + ofrecer ayuda) y la rama SI NO («asustada» + guardar distancia). Después prueba con el interruptor activado.",
          pista: "Pulsa «+ añadir aquí dentro» en SÍ para meter «observar pistas» y «decir», y «+ añadir en si no» para poner «asustada».",
          scripts: {
            lobo: [
              { type: "when_flag", locked: true },
              { type: "custom_action", action: "señalar la barriga" },
              { type: "think", text: "Solo tengo hambre y no encuentro el camino...", seconds: 2 },
            ],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 2, waitFor: "gesto del Lobo", locked: true },
              {
                type: "if_else",
                condition: "el lobo tiene hambre",
                children: [],
                elseChildren: [],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "observar pistas" },
            { type: "say", text: "¡No tengas miedo! Veo que tienes hambre, te ayudo.", seconds: 2.2, sign: "ayuda" },
            { type: "set_costume", costume: "asustada" },
            { type: "say", text: "Voy a observar desde un poco más lejos.", seconds: 2, sign: "camino" },
            { type: "custom_action", action: "poner gafas de estrella al lobo" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.locuraUsada === "gafas-lobo") {
              return funnyReply("¡Gafas de estrella al lobo! Qué risas, pero rellena las dos ramas del condicional.");
            }
            const list = scripts.caperucita || [];
            const ifBlk = list.find((b) => b.type === "if_else");
            const yesKids = ifBlk?.children || [];
            const noKids = ifBlk?.elseChildren || [];
            const yesOk = yesKids.some((b) => b.type === "custom_action" && b.action === "observar pistas");
            const noOk = noKids.some((b) => b.type === "set_costume" && b.costume === "asustada");
            const topActions = list.filter((b) => b.type === "custom_action");

            if (!yesOk) {
              const outside = topActions.some((b) => b.action === "observar pistas");
              return {
                ok: false,
                msg: outside
                  ? "El bloque «observar pistas» quedó fuera del condicional. Pulsa «+ añadir aquí dentro» en la rama SÍ y tócalo desde la paleta."
                  : "Rellena la rama superior (SÍ) pulsando «+ añadir aquí dentro» y añadiendo «observar pistas».",
              };
            }
            if (!noOk) {
              return {
                ok: false,
                msg: "Rellena también la rama inferior (SI NO) pulsando «+ añadir en «si no»» y añadiendo «cambiar disfraz a asustada».",
              };
            }
            if (!finalState.props.loboHambriento) {
              return {
                ok: false,
                msg: "¡Ramas listas! Activa el interruptor «¿Muestra el Lobo las pistas de hambre y desorientación?» y pulsa ⚑.",
              };
            }
            return { ok: true, msg: "¡Impecable! Has programado las dos decisiones de Caperucita según las pistas visuales." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 6 · PRIMER INTENTO DE COMUNICACIÓN: «COMER» Y «AYUDA»
     * ======================================================================= */
    {
      numero: 6,
      id: "escena-06",
      titulo: "Dos signos mágicos: «comer» y «ayuda»",
      concepto: "Secuencias de comunicación y turnos",
      audio: "./cuentos/caperucita/assets/escena-06.mp3",
      audioFacil: "./cuentos/caperucita/assets/escena-06-facil.mp3",
      texto:
        "Caperucita se acercó despacio y le sonrió. Como el Lobo no entendía sus palabras, le enseñó dos signos claros con las manos: primero el signo de «comer» y después el signo de «ayuda». Los ojos del Lobo se iluminaron y, muy despacito, imitó los dos signos.",
      textoFacil: [
        "Caperucita se acerca despacio y sonríe al Lobo.",
        "Le enseña el signo de «comer» con las manos.",
        "Después le enseña el signo de «ayuda».",
        "El Lobo la imita feliz: ¡por fin se entienden!",
      ],
      initialState: {
        backdrop: "Claro del encuentro",
        props: { signoComer: false, signoAyuda: false, signoMostrado: null },
        characters: baseChars({
          caperucita: { visible: true, x: -75, y: -32, costume: "curiosa", hasBasket: true },
          lobo: { visible: true, x: 95, y: -28, costume: "hambriento" },
        }),
      },
      printState: {
        backdrop: "Claro del encuentro",
        props: { signoComer: true, signoAyuda: true, signoMostrado: "ayuda" },
        characters: baseChars({
          caperucita: {
            visible: true,
            x: -75,
            y: -32,
            costume: "signando",
            hasBasket: true,
            bubble: { text: "Mira: así se signa «comer» y «ayuda».", mode: "say", sign: "ayuda" },
          },
          lobo: {
            visible: true,
            x: 95,
            y: -28,
            costume: "alegre",
            bubble: { text: "¡Comer... ayuda! ¡Ya entiendo!", mode: "say", sign: "comer" },
          },
        }),
      },
      actors: ["caperucita", "lobo"],
      defaultActor: "caperucita",
      levels: {
        1: {
          reto: "Caperucita ya enseña el signo de «comer». Encaja el signo de «ayuda» en el hueco para que el Lobo pueda pedir ayuda sin gruñir.",
          pista: "Toca el bloque rosa «signar ayuda».",
          scripts: {
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "custom_action", action: "signar comer", locked: true },
              { type: "say", text: "Mira mis manos: esto es «comer».", seconds: 2, sign: "comer", locked: true },
              { type: "slot", slotId: "signo-ayuda", hint: "🧩 ¿Qué segundo signo le enseña Caperucita?" },
              { type: "say", text: "Y así se signa «ayuda».", seconds: 2, sign: "ayuda", locked: true },
            ],
            lobo: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 4.5, waitFor: "Caperucita enseña los signos", locked: true },
              { type: "set_costume", costume: "alegre", locked: true },
              { type: "say", text: "¡Comer... ayuda! ¡Sí, necesito ayuda!", seconds: 2.2, sign: "ayuda", locked: true },
            ],
          },
          palette: [
            { type: "custom_action", action: "signar ayuda" },
            { type: "custom_action", action: "hacer malabares con manzanas" },
            { type: "custom_action", action: "gruñir y gesticular" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.caperucita)) {
              return { ok: false, msg: "Encaja el segundo signo en el hueco de Caperucita." };
            }
            if (finalState.props.malabares || finalState.props.locuraUsada === "malabares") {
              return funnyReply(
                "¡Jajaja! ¡Malabares con manzanas volando por el bosque! Qué circo, pero el Lobo necesita aprender «signar ayuda»."
              );
            }
            if (finalState.props.signoComer && finalState.props.signoAyuda) {
              return { ok: true, msg: "¡Puente tendido! Con «comer» y «ayuda» en lengua de signos, por fin se entienden." };
            }
            return { ok: false, msg: "Con ese bloque el Lobo no aprende a pedir ayuda. Prueba con «signar ayuda»." };
          },
        },
        2: {
          reto: "Detective: Caperucita enseña «gruñir y gesticular» en vez de «signar ayuda», y el Lobo se queda con cara «fiero» en vez de «alegre». Corrige los dos fallos.",
          pista: "En Caperucita cambia «gruñir y gesticular» por «signar ayuda». En El Lobo cambia «fiero» por «alegre».",
          scripts: {
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "custom_action", action: "signar comer" },
              { type: "say", text: "Mira: esto es «comer».", seconds: 1.8, sign: "comer" },
              { type: "custom_action", action: "gruñir y gesticular" },
              { type: "say", text: "Y esto es «ayuda».", seconds: 1.8, sign: "ayuda" },
            ],
            lobo: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 4, waitFor: "Caperucita enseña los signos" },
              { type: "set_costume", costume: "fiero" },
              { type: "say", text: "¡Comer... ayuda! ¡Gracias por enseñarme!", seconds: 2, sign: "ayuda" },
            ],
          },
          palette: [
            { type: "custom_action", action: "signar ayuda" },
            { type: "set_costume", costume: "alegre" },
            { type: "custom_action", action: "hacer malabares con manzanas" },
          ],
          check: (_scripts, finalState) => {
            if (finalState.props.malabares || finalState.props.locuraUsada === "malabares") {
              return funnyReply("¡Manzanas por los aires! Qué risa, pero corrige el signo de «ayuda» y la cara «alegre» del Lobo.");
            }
            const errors = [];
            if (!finalState.props.signoAyuda) {
              errors.push("En Caperucita todavía falta cambiar «gruñir y gesticular» por «signar ayuda».");
            }
            if (finalState.characters.lobo.costume !== "alegre") {
              errors.push("En la pestaña El Lobo sigue con cara «fiero»: cámbiala a «alegre» al entender los signos.");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Doble bug cazado! Los dos signos funcionan y el Lobo sonríe aliviado." };
          },
        },
        3: {
          reto: "Construcción desde cero (5.º–6.º): programa a Caperucita para enseñar los dos signos («signar comer» y «signar ayuda») con sus explicaciones, y haz que el Lobo sonría («alegre») y responda.",
          pista: "En Caperucita pon «signar comer», «signar ayuda» y al menos un «decir». En El Lobo pon «esperar», «cambiar disfraz a alegre» y «decir».",
          scripts: {
            caperucita: [{ type: "when_flag", locked: true }],
            lobo: [{ type: "when_flag", locked: true }],
          },
          palette: [
            { type: "custom_action", action: "signar comer" },
            { type: "say", text: "Así se signa «comer».", seconds: 1.8, sign: "comer" },
            { type: "custom_action", action: "signar ayuda" },
            { type: "say", text: "Y así se signa «ayuda».", seconds: 1.8, sign: "ayuda" },
            { type: "wait", seconds: 3.6, waitFor: "signos de Caperucita" },
            { type: "set_costume", costume: "alegre" },
            { type: "say", text: "¡Comer y ayuda! ¡Qué fácil es así!", seconds: 2, sign: "ayuda" },
            { type: "custom_action", action: "hacer malabares con manzanas" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.malabares || finalState.props.locuraUsada === "malabares") {
              return funnyReply("¡Espectáculo de malabares! Qué divertido, pero enséñale «comer» y «ayuda» al Lobo.");
            }
            const capeFlat = flattenBlocks(scripts.caperucita);
            const loboFlat = flattenBlocks(scripts.lobo);
            if (!finalState.props.signoComer) {
              return { ok: false, msg: "Añade «signar comer» en la pestaña de Caperucita." };
            }
            if (!finalState.props.signoAyuda) {
              return { ok: false, msg: "Añade también «signar ayuda» en la pestaña de Caperucita." };
            }
            if (!capeFlat.some((b) => b.type === "say")) {
              return { ok: false, msg: "Añade un bloque «decir» en Caperucita para explicar los signos." };
            }
            if (finalState.characters.lobo.costume !== "alegre" || !loboFlat.some((b) => b.type === "say")) {
              return { ok: false, msg: "Ve a la pestaña El Lobo y prográmalo con disfraz «alegre» y un bloque «decir»." };
            }
            return { ok: true, msg: "¡Comunicación inclusiva de 10! Has programado el diálogo en lengua de signos desde cero." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 7 · EL LOBO CUENTA CON GESTOS QUE LA ABUELA LE CURÓ UNA PATA
     * ======================================================================= */
    {
      numero: 7,
      id: "escena-07",
      titulo: "El recuerdo de la pata curada",
      concepto: "Pensar vs. decir y empatía",
      audio: "./cuentos/caperucita/assets/escena-07.mp3",
      audioFacil: "./cuentos/caperucita/assets/escena-07-facil.mp3",
      texto:
        "Entonces el Lobo levantó con cuidado una pata delantera y dibujó una casita en el aire. Así contó con gestos su historia: tiempo atrás se había clavado una espina, y una señora muy lista con gafas en la frente se la curó con una venda. ¡Buscaba la casa de la Abuela!",
      textoFacil: [
        "El Lobo levanta una pata y hace gestos.",
        "Cuenta que una vez se hizo daño en la pata.",
        "La Abuela le curó la pata con mucho cariño.",
        "Por eso el Lobo buscaba la casa de la Abuela.",
      ],
      initialState: {
        backdrop: "Claro del encuentro",
        props: { recuerdoPata: false },
        characters: baseChars({
          caperucita: { visible: true, x: -85, y: -32, costume: "curiosa", hasBasket: true },
          lobo: { visible: true, x: 95, y: -28, costume: "normal" },
        }),
      },
      printState: {
        backdrop: "Claro del encuentro",
        props: { recuerdoPata: true },
        characters: baseChars({
          caperucita: {
            visible: true,
            x: -85,
            y: -32,
            costume: "alegre",
            hasBasket: true,
            bubble: { text: "¡Esa es mi Abuela! ¡Ven conmigo!", mode: "say", sign: "casa" },
          },
          lobo: { visible: true, x: 95, y: -28, costume: "pata" },
        }),
      },
      actors: ["lobo", "caperucita"],
      defaultActor: "lobo",
      levels: {
        1: {
          reto: "Ayuda al Lobo a contar con gestos por qué buscaba a la Abuela encajando «mostrar pata curada» y pulsa ⚑.",
          pista: "Toca el bloque rosa «mostrar pata curada» en la pestaña El Lobo.",
          scripts: {
            lobo: [
              { type: "when_flag", locked: true },
              { type: "think", text: "¿Cómo le explico que busco a la señora que me curó?", seconds: 2, locked: true },
              { type: "slot", slotId: "lobo-pata", hint: "🧩 ¿Qué gesto hace el Lobo para contar su historia?" },
              { type: "say", text: "Mira mi pata... ¡busco la casita de la Abuela!", seconds: 2.2, sign: "casa", locked: true },
            ],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 4.5, waitFor: "historia del Lobo", locked: true },
              { type: "set_costume", costume: "alegre", locked: true },
              { type: "say", text: "¡Es mi Abuela! ¡Yo voy hacia allí, ven conmigo!", seconds: 2.4, sign: "casa", locked: true },
            ],
          },
          palette: [
            { type: "custom_action", action: "mostrar pata curada" },
            { type: "custom_action", action: "cantar jota aragonesa" },
            { type: "custom_action", action: "gruñir y gesticular" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.lobo)) {
              return { ok: false, msg: "Encaja el gesto del Lobo en su hueco." };
            }
            if (finalState.props.jota || finalState.props.locuraUsada === "jota") {
              return funnyReply(
                "¡Olé esa jota aragonesa del Lobo! Qué salero, pero para contar su historia usa «mostrar pata curada»."
              );
            }
            if (finalState.props.recuerdoPata) {
              return { ok: true, msg: "¡Qué bonito recuerdo! Caperucita entendió enseguida que hablaba de su Abuela." };
            }
            return { ok: false, msg: "Con ese gesto Caperucita no sabe qué busca el Lobo. Prueba con «mostrar pata curada»." };
          },
        },
        2: {
          reto: "Detective: el Lobo gruñe en lugar de «mostrar pata curada», y Caperucita se esconde («esconder») en vez de ponerse «alegre». Corrige los dos fallos.",
          pista: "En El Lobo pon «mostrar pata curada». En Caperucita quita «esconder» y pon «cambiar disfraz a alegre».",
          scripts: {
            lobo: [
              { type: "when_flag", locked: true },
              { type: "think", text: "Quiero enseñarle mi pata...", seconds: 1.8 },
              { type: "custom_action", action: "gruñir y gesticular" },
              { type: "say", text: "Busco la casita de la Abuela.", seconds: 2, sign: "casa" },
            ],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 4, waitFor: "historia del Lobo" },
              { type: "hide" },
              { type: "say", text: "¡Es mi Abuela! ¡Vamos juntos!", seconds: 2, sign: "casa" },
            ],
          },
          palette: [
            { type: "custom_action", action: "mostrar pata curada" },
            { type: "set_costume", costume: "alegre" },
            { type: "custom_action", action: "cantar jota aragonesa" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.jota || finalState.props.locuraUsada === "jota") {
              return funnyReply("¡Qué jota con tanto ritmo! Cuando acabes de cantarla, muestra la pata curada y quita «esconder» en Caperucita.");
            }
            const capeHasHide = flattenBlocks(scripts.caperucita).some((b) => b.type === "hide");
            const errors = [];
            if (!finalState.props.recuerdoPata) {
              errors.push("En la pestaña El Lobo falta cambiar «gruñir y gesticular» por «mostrar pata curada».");
            }
            if (capeHasHide || finalState.characters.caperucita.costume !== "alegre") {
              errors.push("En la pestaña Caperucita quita «esconder» y pon «cambiar disfraz a alegre».");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Excelente detective! Historia entendida y amistad en marcha." };
          },
        },
        3: {
          reto: "Construye la historia (5.º–6.º): programa al Lobo para que piense («pensar»), muestre su pata curada («mostrar pata curada») y se lo cuente a Caperucita; y a Caperucita para que se ponga «alegre» y le invite a acompañarla.",
          pista: "En El Lobo: «pensar», «mostrar pata curada» y «decir». En Caperucita: «esperar», «cambiar disfraz a alegre» y «decir».",
          scripts: {
            lobo: [{ type: "when_flag", locked: true }],
            caperucita: [{ type: "when_flag", locked: true }],
          },
          palette: [
            { type: "think", text: "Le enseñaré la pata que me curó la Abuela...", seconds: 1.8 },
            { type: "custom_action", action: "mostrar pata curada" },
            { type: "say", text: "La Abuela me curó esta pata. ¡Busco su casa!", seconds: 2, sign: "casa" },
            { type: "wait", seconds: 3.8, waitFor: "recuerdo del Lobo" },
            { type: "set_costume", costume: "alegre" },
            { type: "say", text: "¡Es mi Abuela! ¡Ven conmigo!", seconds: 2, sign: "camino" },
            { type: "custom_action", action: "cantar jota aragonesa" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.jota || finalState.props.locuraUsada === "jota") {
              return funnyReply("¡Bravo por la jota! Ahora programa el recuerdo de la pata y la invitación de Caperucita.");
            }
            const loboFlat = flattenBlocks(scripts.lobo);
            const capeFlat = flattenBlocks(scripts.caperucita);
            if (!loboFlat.some((b) => b.type === "think")) {
              return { ok: false, msg: "Añade un bloque «pensar» en El Lobo para mostrar cómo recuerda su historia." };
            }
            if (!finalState.props.recuerdoPata) {
              return { ok: false, msg: "Añade «mostrar pata curada» en El Lobo para contar su historia con gestos." };
            }
            if (finalState.characters.caperucita.costume !== "alegre" || !capeFlat.some((b) => b.type === "say")) {
              return { ok: false, msg: "Completa la pestaña Caperucita con disfraz «alegre» y un bloque «decir» invitando al Lobo." };
            }
            return { ok: true, msg: "¡Preciosa escena programada desde cero! Pensar, gesticular y empatizar en perfecto orden." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 8 · VAN JUNTOS A CASA DE LA ABUELA (BUCLE REPETIR)
     * ======================================================================= */
    {
      numero: 8,
      id: "escena-08",
      titulo: "Juntos por el sendero hacia la Abuela",
      concepto: "Bucles «repetir» de movimiento en paralelo",
      audio: "./cuentos/caperucita/assets/escena-08.mp3",
      audioFacil: "./cuentos/caperucita/assets/escena-08-facil.mp3",
      texto:
        "Caperucita y el Lobo echaron a andar juntos por el sendero hacia casa de la Abuela. Paso a paso, ya sin miedo, Caperucita iba señalando los pájaros y los árboles mientras el Lobo caminaba tranquilo a su lado.",
      textoFacil: [
        "Caperucita y el Lobo caminan juntos por el bosque.",
        "Ya no hay miedo entre los dos.",
        "Siguen el sendero paso a paso hasta casa de la Abuela.",
      ],
      initialState: {
        backdrop: "Sendero hacia la Abuela",
        props: { pasosJuntos: 0 },
        characters: baseChars({
          caperucita: { visible: true, x: -165, y: -32, costume: "flores", hasBasket: true },
          lobo: { visible: true, x: -95, y: -28, costume: "alegre" },
        }),
      },
      printState: {
        backdrop: "Sendero hacia la Abuela",
        props: { pasosJuntos: 4 },
        characters: baseChars({
          caperucita: {
            visible: true,
            x: -10,
            y: -32,
            costume: "alegre",
            hasBasket: true,
            bubble: { text: "¡Mira, ya se ve la casa de la Abuela!", mode: "say", sign: "casa" },
          },
          lobo: { visible: true, x: 65, y: -28, costume: "alegre" },
        }),
      },
      actors: ["caperucita", "lobo"],
      defaultActor: "caperucita",
      levels: {
        1: {
          reto: "Ayuda a Caperucita a caminar junto al Lobo hacia la casa de la Abuela metiendo el bloque de caminar dentro de «repetir 4 veces».",
          pista: "Toca el bloque rosa «caminar juntos».",
          scripts: {
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Ven conmigo, ya casi llegamos!", seconds: 1.8, sign: "camino", locked: true },
              {
                type: "repeat",
                times: 4,
                locked: true,
                children: [
                  { type: "slot", slotId: "cape-pasos", hint: "🧩 ¿Cómo avanzan juntos por el sendero?" },
                ],
              },
            ],
            lobo: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 1.8, waitFor: "aviso de Caperucita", locked: true },
              {
                type: "repeat",
                times: 4,
                locked: true,
                children: [{ type: "move_steps", steps: 40, locked: true }],
              },
            ],
          },
          palette: [
            { type: "custom_action", action: "caminar juntos" },
            { type: "custom_action", action: "ir en patinete supersónico" },
            { type: "hide" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.caperucita)) {
              return { ok: false, msg: "Encaja un bloque dentro del bucle «repetir 4 veces» de Caperucita." };
            }
            if (finalState.props.patinete || finalState.props.locuraUsada === "patinete") {
              return funnyReply(
                "¡Zuuuum, jajaja! ¡En patinete supersónico a toda velocidad! Qué divertido, pero en el cuento van con «caminar juntos»."
              );
            }
            if (finalState.characters.caperucita.visible && finalState.characters.caperucita.x > -40) {
              return { ok: true, msg: "¡Qué buen paseo en paralelo! Los dos recorren el sendero juntos hasta casa de la Abuela." };
            }
            return { ok: false, msg: "Caperucita no avanzó por el sendero. Usa «caminar juntos» dentro del bucle." };
          },
        },
        2: {
          reto: "Detective: Caperucita camina hacia atrás (-35 pasos) y el Lobo tiene un bloque «esconder» al principio. Corrige los dos errores para que lleguen juntos.",
          pista: "En Caperucita cambia -35 por +35 (positivo). En El Lobo quita «esconder» y pon «mostrar».",
          scripts: {
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Sigamos el sendero juntos!", seconds: 1.8, sign: "camino" },
              {
                type: "repeat",
                times: 4,
                children: [
                  { type: "move_steps", steps: -35 },
                  { type: "play_sound", sound: "Pasos suaves" },
                ],
              },
            ],
            lobo: [
              { type: "when_flag", locked: true },
              { type: "hide" },
              { type: "wait", seconds: 1.8, waitFor: "aviso de Caperucita" },
              {
                type: "repeat",
                times: 4,
                children: [{ type: "move_steps", steps: 35 }],
              },
            ],
          },
          palette: [
            { type: "show" },
            { type: "move_steps", steps: 35 },
            { type: "custom_action", action: "ir en patinete supersónico" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.patinete || finalState.props.locuraUsada === "patinete") {
              return funnyReply("¡Patinete supersónico por el bosque! Qué risa, pero corrige los pasos negativos y muestra al Lobo.");
            }
            const capeHasNeg = flattenBlocks(scripts.caperucita).some((b) => b.type === "move_steps" && Number(b.steps) < 0);
            const loboHasHide = flattenBlocks(scripts.lobo).some((b) => b.type === "hide");
            const errors = [];
            if (capeHasNeg || finalState.characters.caperucita.x <= -100) {
              errors.push("Caperucita camina hacia atrás por los pasos negativos (-35): cambia el número a positivo (como +35).");
            }
            if (loboHasHide || !finalState.characters.lobo.visible) {
              errors.push("El Lobo tiene un bloque «esconder» al principio: quítalo y pon «mostrar» en su pestaña.");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Doble bug cazado! Pasos positivos y ambos personajes avanzando en paralelo." };
          },
        },
        3: {
          reto: "Construcción desde cero (5.º–6.º): programa a Caperucita para que avance por el sendero usando un bucle «repetir» con «caminar juntos» o «mover pasos» dentro, y diga que ya ven la casa de la Abuela.",
          pista: "Añade «repetir 4 veces», pulsa «+ añadir aquí dentro» y mete «caminar juntos» (o «mover 40 pasos»), y al final añade «decir».",
          scripts: {
            caperucita: [{ type: "when_flag", locked: true }],
            lobo: [
              { type: "when_flag", locked: true },
              {
                type: "repeat",
                times: 4,
                children: [{ type: "move_steps", steps: 38 }],
              },
            ],
          },
          palette: [
            { type: "repeat", times: 4, children: [] },
            { type: "custom_action", action: "caminar juntos" },
            { type: "move_steps", steps: 40 },
            { type: "play_sound", sound: "Pasos suaves" },
            { type: "say", text: "¡Mira, ya llegamos a casa de la Abuela!", seconds: 2, sign: "casa" },
            { type: "custom_action", action: "ir en patinete supersónico" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.patinete || finalState.props.locuraUsada === "patinete") {
              return funnyReply("¡A toda pastilla en patinete! Divertidísimo, pero usa un bucle «repetir» para caminar juntos.");
            }
            const list = scripts.caperucita || [];
            const flat = flattenBlocks(list);
            const isWalk = (b) =>
              (b.type === "custom_action" && b.action === "caminar juntos") ||
              (b.type === "move_steps" && Number(b.steps) > 0);
            const hasLoop = flat.some((b) => b.type === "repeat" || b.type === "repeat_until");
            const walkInLoop = hasBlockInLoop(list, isWalk, ["repeat", "repeat_until"]);
            const walkOutside = hasBlockOutsideLoops(list, isWalk);
            const emptyLoops = findEmptyLoops(list);
            const hasSay = flat.some((b) => b.type === "say");

            if (list.length <= 1) {
              return { ok: false, msg: "El guion de Caperucita está vacío. Añade un bucle «repetir» y mete «caminar juntos» dentro." };
            }
            if (emptyLoops.length && walkOutside) {
              return {
                ok: false,
                msg: "El bloque de caminar quedó fuera del bucle «repetir». Pulsa «+ añadir aquí dentro» en el bloque naranja y tócalo desde la paleta.",
              };
            }
            if (!hasLoop || !walkInLoop) {
              return {
                ok: false,
                msg: "Usa un bucle «repetir» y mete «caminar juntos» (o «mover pasos») dentro pulsando «+ añadir aquí dentro».",
              };
            }
            if (finalState.characters.caperucita.x <= -45) {
              return { ok: false, msg: "Caperucita aún no ha avanzado lo suficiente. Pon al menos 4 vueltas en el bucle «repetir»." };
            }
            if (!hasSay) {
              return { ok: false, msg: "¡Ya habéis llegado! Solo falta añadir un bloque «decir» al final." };
            }
            return { ok: true, msg: "¡Trayecto programado de diez! Has coordinado un bucle de movimiento en paralelo." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 9 · LA ABUELA INVENTORA, LA MERIENDA-MÁTICA Y EL SIGNO «GRACIAS»
     * ======================================================================= */
    {
      numero: 9,
      id: "escena-09",
      titulo: "El invento de la Abuela y el signo de «gracias»",
      concepto: "Bucle «repetir hasta que» y eventos (mensajes)",
      audio: "./cuentos/caperucita/assets/escena-09.mp3",
      audioFacil: "./cuentos/caperucita/assets/escena-09-facil.mp3",
      texto:
        "La Abuela abrió la puerta con sus gafas de inventora en la frente y una gran sonrisa: —¡Pero si eres mi amigo el de la pata! ¡Pasad! Sin perder un segundo, puso en marcha su Merienda-Mática llena de engranajes para preparar una merienda estupenda y le enseñó al Lobo el signo de «gracias».",
      textoFacil: [
        "La Abuela recibe a Caperucita y al Lobo sin miedo.",
        "Reconoce al Lobo al instante y sonríe contenta.",
        "Enciende su máquina inventora para preparar la merienda.",
        "Después enseña al Lobo el signo de «gracias».",
      ],
      initialState: {
        backdrop: "Casa de la Abuela",
        props: { mostrarInvento: true, inventoProgreso: 0, signoGracias: false },
        characters: baseChars({
          caperucita: { visible: true, x: -165, y: -36, costume: "alegre", hasBasket: true },
          lobo: { visible: true, x: -95, y: -30, costume: "alegre" },
          abuela: { visible: true, x: 95, y: -34, costume: "alegre" },
        }),
      },
      printState: {
        backdrop: "Casa de la Abuela",
        props: { mostrarInvento: true, inventoProgreso: 3, signoGracias: true, signoMostrado: "gracias" },
        characters: baseChars({
          caperucita: { visible: true, x: -165, y: -36, costume: "alegre", hasBasket: true },
          lobo: {
            visible: true,
            x: -95,
            y: -30,
            costume: "alegre",
            bubble: { text: "¡Gracias, Abuela!", mode: "say", sign: "gracias" },
          },
          abuela: {
            visible: true,
            x: 95,
            y: -34,
            costume: "alegre",
            bubble: { text: "¡Merienda lista! Así se signa «gracias».", mode: "say", sign: "gracias" },
          },
        }),
      },
      actors: ["abuela", "lobo", "caperucita"],
      defaultActor: "abuela",
      levels: {
        1: {
          reto: "Ayuda a la Abuela a poner en marcha su Merienda-Mática dentro de «repetir hasta que merienda lista» y a enseñar «gracias».",
          pista: "Toca el bloque rosa «activar invento merienda».",
          scripts: {
            abuela: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Bienvenidos! ¡Enciendo la Merienda-Mática!", seconds: 2, locked: true },
              {
                type: "repeat_until",
                condition: "merienda lista",
                locked: true,
                children: [
                  { type: "slot", slotId: "abuela-invento", hint: "🧩 ¿Qué acción activa el invento de la Abuela?" },
                ],
              },
              { type: "custom_action", action: "signar gracias", locked: true },
              { type: "broadcast", message: "merienda lista", locked: true },
            ],
            lobo: [
              { type: "when_receive", message: "merienda lista", locked: true },
              { type: "set_costume", costume: "alegre", locked: true },
              { type: "say", text: "¡Gracias, Abuela! ¡Qué invento tan genial!", seconds: 2.2, sign: "gracias", locked: true },
            ],
            caperucita: [
              { type: "when_receive", message: "merienda lista", locked: true },
              { type: "say", text: "¡Bravo, Abuela! ¡Qué bien huele!", seconds: 2, sign: "comer", locked: true },
            ],
          },
          palette: [
            { type: "custom_action", action: "activar invento merienda" },
            { type: "custom_action", action: "invento lanza-pompas gigantes" },
            { type: "custom_action", action: "elegir atajo oscuro" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.abuela)) {
              return { ok: false, msg: "Encaja la acción dentro del bucle «repetir hasta que merienda lista» de la Abuela." };
            }
            if (finalState.props.pompasGigantes || finalState.props.locuraUsada === "pompas") {
              return funnyReply(
                "¡Pop, pop, jajaja! ¡La máquina se puso a lanzar pompas de jabón gigantes! Qué divertida la Abuela, pero para merendar usa «activar invento merienda»."
              );
            }
            if ((finalState.props.inventoProgreso || 0) >= 3 && finalState.props.signoGracias) {
              return { ok: true, msg: "¡Invento en marcha! La Merienda-Mática preparó todo y el Lobo aprendió el signo de «gracias»." };
            }
            return { ok: false, msg: "La Merienda-Mática aún no se ha encendido. Prueba con «activar invento merienda»." };
          },
        },
        2: {
          reto: "Detective: dentro del bucle de la Abuela hay una acción equivocada («recoger flor») y el Lobo escucha el mensaje «a dormir» en vez de «merienda lista». Corrige ambos fallos.",
          pista: "En La Abuela cambia «recoger flor» por «activar invento merienda». En El Lobo cambia el mensaje amarillo a «merienda lista».",
          scripts: {
            abuela: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Marchando la merienda con mi invento!", seconds: 1.8 },
              {
                type: "repeat_until",
                condition: "merienda lista",
                children: [{ type: "custom_action", action: "recoger flor" }],
              },
              { type: "custom_action", action: "signar gracias" },
              { type: "broadcast", message: "merienda lista" },
            ],
            lobo: [
              { type: "when_receive", message: "a dormir" },
              { type: "set_costume", costume: "alegre" },
              { type: "say", text: "¡Gracias, Abuela!", seconds: 2, sign: "gracias" },
            ],
            caperucita: [
              { type: "when_receive", message: "merienda lista" },
              { type: "say", text: "¡Qué invento tan chulo!", seconds: 2, sign: "comer" },
            ],
          },
          palette: [
            { type: "custom_action", action: "activar invento merienda" },
            { type: "custom_action", action: "invento lanza-pompas gigantes" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.pompasGigantes || finalState.props.locuraUsada === "pompas") {
              return funnyReply("¡Pompas gigantes por el salón! Qué risa, pero corrige el invento y el mensaje del Lobo.");
            }
            const loboReceive = (scripts.lobo || [])[0];
            const errors = [];
            if ((finalState.props.inventoProgreso || 0) < 3) {
              errors.push("En La Abuela el invento no funciona porque dentro del bucle hay «recoger flor»: cámbialo por «activar invento merienda».");
            }
            if (!loboReceive || loboReceive.type !== "when_receive" || loboReceive.message !== "merienda lista") {
              errors.push("En El Lobo el bloque «al recibir» escucha otro mensaje: cámbialo a «merienda lista».");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Doble bug cazado! Bucle condicional y evento «merienda lista» sincronizados." };
          },
        },
        3: {
          reto: "Construcción desde cero (5.º–6.º): programa a la Abuela con «repetir hasta que merienda lista» (metiendo «activar invento merienda» dentro), después «signar gracias» y por último «enviar mensaje merienda lista».",
          pista: "1) Añade «repetir hasta que merienda lista». 2) Pulsa «+ añadir aquí dentro» y mete «activar invento merienda». 3) Añade debajo «signar gracias» y «enviar mensaje merienda lista».",
          scripts: {
            abuela: [{ type: "when_flag", locked: true }],
            lobo: [
              { type: "when_receive", message: "merienda lista", locked: true },
              { type: "set_costume", costume: "alegre" },
              { type: "say", text: "¡Gracias, Abuela!", seconds: 2, sign: "gracias" },
            ],
            caperucita: [
              { type: "when_receive", message: "merienda lista", locked: true },
              { type: "say", text: "¡Qué rica merienda!", seconds: 2, sign: "comer" },
            ],
          },
          palette: [
            { type: "repeat_until", condition: "merienda lista", children: [] },
            { type: "custom_action", action: "activar invento merienda" },
            { type: "custom_action", action: "signar gracias" },
            { type: "broadcast", message: "merienda lista" },
            { type: "say", text: "¡Así se signa «gracias»!", seconds: 1.8, sign: "gracias" },
            { type: "custom_action", action: "invento lanza-pompas gigantes" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.pompasGigantes || finalState.props.locuraUsada === "pompas") {
              return funnyReply("¡Fiesta de pompas gigantes! Muy divertido, pero programa «activar invento merienda» dentro del bucle.");
            }
            const list = scripts.abuela || [];
            const flat = flattenBlocks(list);
            const isInv = (b) => b.type === "custom_action" && b.action === "activar invento merienda";
            const hasLoop = flat.some((b) => b.type === "repeat_until" || b.type === "repeat");
            const invInLoop = hasBlockInLoop(list, isInv, ["repeat_until", "repeat"]);
            const invOutside = hasBlockOutsideLoops(list, isInv);
            const emptyLoops = findEmptyLoops(list);
            const sentMsg = flat.some((b) => b.type === "broadcast" && b.message === "merienda lista");

            if (list.length <= 1) {
              return { ok: false, msg: "El guion de La Abuela está vacío. Añade «repetir hasta que merienda lista» con «activar invento merienda» dentro." };
            }
            if (emptyLoops.length && invOutside) {
              return {
                ok: false,
                msg: "El bloque «activar invento merienda» quedó fuera del bucle. Pulsa «+ añadir aquí dentro» en el bloque naranja y tócalo desde la paleta.",
              };
            }
            if (!hasLoop || !invInLoop || (finalState.props.inventoProgreso || 0) < 3) {
              return {
                ok: false,
                msg: "Usa «repetir hasta que merienda lista» y mete «activar invento merienda» dentro (pulsando «+ añadir aquí dentro»).",
              };
            }
            if (!finalState.props.signoGracias) {
              return { ok: false, msg: "¡Merienda lista! Falta añadir «signar gracias» para enseñárselo al Lobo." };
            }
            if (!sentMsg) {
              return { ok: false, msg: "Casi listo: añade «enviar mensaje merienda lista» para avisar a Caperucita y al Lobo." };
            }
            return { ok: true, msg: "¡Ingeniería de inventora! Bucle condicional, lengua de signos y evento perfectamente combinados." };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 10 · MERIENDA JUNTOS: REPARTIR LA COMIDA ENTRE TODOS (REPETIR)
     * ======================================================================= */
    {
      numero: 10,
      id: "escena-10",
      titulo: "Merienda compartida entre los tres",
      concepto: "Bucles «repetir» para repartir por igual",
      audio: "./cuentos/caperucita/assets/escena-10.mp3",
      audioFacil: "./cuentos/caperucita/assets/escena-10-facil.mp3",
      texto:
        "Se sentaron alrededor de la mesa del porche con la cesta de Mamá y los dulces de la Merienda-Mática. Caperucita repartió tres platos iguales: uno para la Abuela, uno para el Lobo y uno para ella. Entre risas y signos, disfrutaron de la mejor merienda del bosque.",
      textoFacil: [
        "Caperucita, la Abuela y el Lobo se sientan a la mesa.",
        "Hay comida rica para compartir entre todos.",
        "Caperucita reparte 3 platos: uno para cada uno.",
        "Todos meriendan muy felices juntos.",
      ],
      initialState: {
        backdrop: "Casa de la Abuela",
        props: { mostrarMesa: true, racionesRepartidas: 0 },
        characters: baseChars({
          caperucita: { visible: true, x: -145, y: -36, costume: "alegre" },
          lobo: { visible: true, x: -25, y: -30, costume: "alegre" },
          abuela: { visible: true, x: 115, y: -34, costume: "alegre" },
        }),
      },
      printState: {
        backdrop: "Casa de la Abuela",
        props: { mostrarMesa: true, racionesRepartidas: 3 },
        characters: baseChars({
          caperucita: {
            visible: true,
            x: -145,
            y: -36,
            costume: "alegre",
            bubble: { text: "¡Uno para cada uno! ¡A merendar!", mode: "say", sign: "comer" },
          },
          lobo: { visible: true, x: -25, y: -30, costume: "alegre" },
          abuela: { visible: true, x: 115, y: -34, costume: "alegre" },
        }),
      },
      actors: ["caperucita", "lobo", "abuela"],
      defaultActor: "caperucita",
      levels: {
        1: {
          reto: "Somos 3 en la mesa: Caperucita, la Abuela y el Lobo. Encaja «repartir merienda» dentro del bucle «repetir 3 veces» y pulsa ⚑.",
          pista: "Toca el bloque rosa «repartir merienda».",
          scripts: {
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Reparto un plato para cada uno!", seconds: 1.8, sign: "comer", locked: true },
              {
                type: "repeat",
                times: 3,
                locked: true,
                children: [
                  { type: "slot", slotId: "reparto-plato", hint: "🧩 ¿Qué repite Caperucita 3 veces?" },
                ],
              },
            ],
            lobo: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 3.4, waitFor: "reparto de la merienda", locked: true },
              { type: "say", text: "¡Qué rico! ¡Gracias, gracias!", seconds: 2, sign: "gracias", locked: true },
            ],
            abuela: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 3.6, waitFor: "reparto de la merienda", locked: true },
              { type: "say", text: "¡Compartir sabe el doble de bien!", seconds: 2, locked: true },
            ],
          },
          palette: [
            { type: "custom_action", action: "repartir merienda" },
            { type: "custom_action", action: "servir torre de helado gigante" },
            { type: "custom_action", action: "elegir atajo oscuro" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.caperucita)) {
              return { ok: false, msg: "Encaja un bloque dentro de «repetir 3 veces» para servir los platos." };
            }
            if (finalState.props.torreHelado || finalState.props.locuraUsada === "helado") {
              return funnyReply(
                "¡Jajaja! ¡Una torre gigante de helado que se tambalea! Qué golosos, pero usa «repartir merienda» para servir los 3 platos."
              );
            }
            if ((finalState.props.racionesRepartidas || 0) >= 3) {
              return { ok: true, msg: "¡Tres platos repartidos por igual! Nadie se queda sin merienda gracias al bucle «repetir 3 veces»." };
            }
            return { ok: false, msg: "La mesa sigue vacía. Prueba con «repartir merienda» dentro del bucle." };
          },
        },
        2: {
          reto: "Detective: el bucle de reparto tiene «0 veces» y suena un «Gruñido» en vez de «Merienda». Corrige los dos fallos.",
          pista: "Cambia el 0 del bloque naranja «repetir» a 3 y cambia el sonido «Gruñido» por «Merienda».",
          scripts: {
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Vamos a merendar los tres!", seconds: 1.8, sign: "comer" },
              {
                type: "repeat",
                times: 0,
                children: [
                  { type: "custom_action", action: "repartir merienda" },
                  { type: "play_sound", sound: "Gruñido" },
                ],
              },
            ],
            lobo: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 3.2, waitFor: "reparto" },
              { type: "say", text: "¡Qué merienda tan rica!", seconds: 2, sign: "gracias" },
            ],
            abuela: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 3.4, waitFor: "reparto" },
              { type: "say", text: "¡Buen provecho!", seconds: 2 },
            ],
          },
          palette: [
            { type: "custom_action", action: "repartir merienda" },
            { type: "play_sound", sound: "Merienda" },
            { type: "custom_action", action: "servir torre de helado gigante" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.torreHelado || finalState.props.locuraUsada === "helado") {
              return funnyReply("¡Torre gigante de helado! Qué risa, pero cambia el 0 a 3 y el sonido a «Merienda».");
            }
            const flat = flattenBlocks(scripts.caperucita);
            const hasMeriendaSound = flat.some((b) => b.type === "play_sound" && b.sound === "Merienda");
            const errors = [];
            if ((finalState.props.racionesRepartidas || 0) < 3) {
              errors.push("Todavía no se han repartido los 3 platos: sube el número de «repetir» a 3.");
            }
            if (!hasMeriendaSound) {
              errors.push("Sigue sonando «Gruñido» en vez de «Merienda»: cámbialo en el desplegable.");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "¡Bugs cazados! Tres platos servidos y música alegre de merienda." };
          },
        },
        3: {
          reto: "Construcción desde cero (5.º–6.º): programa en Caperucita un bucle «repetir 3 veces» con «repartir merienda» dentro, y añade en el Lobo un mensaje de agradecimiento en signos.",
          pista: "En Caperucita añade «repetir 3 veces», pulsa «+ añadir aquí dentro» y mete «repartir merienda». En El Lobo añade «esperar» y «decir».",
          scripts: {
            caperucita: [{ type: "when_flag", locked: true }],
            lobo: [{ type: "when_flag", locked: true }],
            abuela: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 3.2, waitFor: "reparto" },
              { type: "say", text: "¡Qué bien se está entre amigos!", seconds: 2 },
            ],
          },
          palette: [
            { type: "repeat", times: 3, children: [] },
            { type: "custom_action", action: "repartir merienda" },
            { type: "play_sound", sound: "Merienda" },
            { type: "wait", seconds: 3, waitFor: "reparto de platos" },
            { type: "say", text: "¡Gracias por compartir conmigo!", seconds: 2, sign: "gracias" },
            { type: "custom_action", action: "servir torre de helado gigante" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.torreHelado || finalState.props.locuraUsada === "helado") {
              return funnyReply("¡Cuidado que se cae la torre de helado! Usa «repartir merienda» dentro del bucle.");
            }
            const list = scripts.caperucita || [];
            const flat = flattenBlocks(list);
            const isServe = (b) => b.type === "custom_action" && b.action === "repartir merienda";
            const hasLoop = flat.some((b) => b.type === "repeat" || b.type === "repeat_until");
            const serveInLoop = hasBlockInLoop(list, isServe, ["repeat", "repeat_until"]);
            const serveOutside = hasBlockOutsideLoops(list, isServe);
            const emptyLoops = findEmptyLoops(list);
            const loboSays = flattenBlocks(scripts.lobo).some((b) => b.type === "say");

            if (list.length <= 1) {
              return { ok: false, msg: "El guion de Caperucita está vacío. Añade un bucle «repetir 3 veces» con «repartir merienda» dentro." };
            }
            if (emptyLoops.length && serveOutside) {
              return {
                ok: false,
                msg: "El bloque «repartir merienda» ha quedado fuera del bucle. Pulsa «+ añadir aquí dentro» en el bloque naranja y tócalo desde la paleta.",
              };
            }
            if (!hasLoop || !serveInLoop || (finalState.props.racionesRepartidas || 0) < 3) {
              return {
                ok: false,
                msg: "Usa un bucle «repetir 3 veces» con «repartir merienda» dentro (pulsando «+ añadir aquí dentro») para servir los 3 platos.",
              };
            }
            if (!loboSays) {
              return { ok: false, msg: "¡Platos servidos! Ahora ve a la pestaña El Lobo y añade un bloque «decir» para dar las gracias." };
            }
            return { ok: true, msg: "¡Merienda compartida programada a la perfección!" };
          },
        },
      },
    },

    /* =======================================================================
     * ESCENA 11 · DESPEDIDA: EL SIGNO DE «AMIGO» Y ¡COLORÍN, COLORADO!
     * ======================================================================= */
    {
      numero: 11,
      id: "escena-11",
      titulo: "El signo de «amigo» y ¡Colorín, colorado!",
      concepto: "Bucle «repetir hasta que» y finalizar el programa",
      audio: "./cuentos/caperucita/assets/escena-11.mp3",
      audioFacil: "./cuentos/caperucita/assets/escena-11-facil.mp3",
      texto:
        "Al caer la tarde, antes de despedirse, Caperucita le enseñó al Lobo su signo favorito: «amigo». El Lobo lo practicó con una gran sonrisa hasta que le salió perfecto. Quedaron en volver a verse mañana para inventar juntos cosas nuevas. Y colorín, colorado, con signos y empatía un nuevo amigo han encontrado. FIN.",
      textoFacil: [
        "Antes de despedirse, Caperucita enseña al Lobo un signo nuevo.",
        "Es el signo de «amigo».",
        "El Lobo lo practica feliz y quedan para mañana.",
        "Colorín, colorado, este cuento se ha acabado. FIN.",
      ],
      initialState: {
        backdrop: "Casa de la Abuela",
        props: { practicaAmigo: 0, celebracion: false },
        characters: baseChars({
          caperucita: { visible: true, x: -145, y: -36, costume: "alegre" },
          lobo: { visible: true, x: -15, y: -30, costume: "alegre" },
          abuela: { visible: true, x: 120, y: -34, costume: "alegre" },
        }),
      },
      printState: {
        backdrop: "Casa de la Abuela",
        props: { practicaAmigo: 3, signoMostrado: "amigo", celebracion: true },
        characters: baseChars({
          caperucita: {
            visible: true,
            x: -145,
            y: -36,
            costume: "signando",
            bubble: { text: "¡Hasta mañana, amigo!", mode: "say", sign: "amigo" },
          },
          lobo: {
            visible: true,
            x: -15,
            y: -30,
            costume: "alegre",
            bubble: { text: "¡Amigo! ¡Nos vemos mañana!", mode: "say", sign: "amigo" },
          },
          abuela: { visible: true, x: 120, y: -34, costume: "alegre" },
        }),
      },
      actors: ["lobo", "caperucita", "abuela"],
      defaultActor: "lobo",
      levels: {
        1: {
          reto: "¡Gran final! Coloca «signar amigo» dentro del bucle «repetir hasta que signo amigo aprendido» del Lobo para cerrar el cuento con «detener todos».",
          pista: "Toca el bloque rosa «signar amigo» y pulsa ⚑.",
          scripts: {
            lobo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Voy a practicar el signo de «amigo»!", seconds: 2, sign: "amigo", locked: true },
              {
                type: "repeat_until",
                condition: "signo amigo aprendido",
                locked: true,
                children: [
                  { type: "slot", slotId: "lobo-amigo", hint: "🧩 ¿Qué signo practica el Lobo?" },
                ],
              },
              { type: "say", text: "¡Amigo! ¡Quedamos mañana!", seconds: 2, sign: "amigo", locked: true },
              { type: "stop_all", locked: true, note: "«detener todos» cierra el programa con el FIN del cuento" },
            ],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 4.5, waitFor: "práctica del Lobo", locked: true },
              { type: "set_costume", costume: "signando", locked: true },
              { type: "say", text: "¡Hasta mañana, amigo!", seconds: 2, sign: "amigo", locked: true },
            ],
            abuela: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 4.8, waitFor: "práctica del Lobo", locked: true },
              { type: "say", text: "¡Mañana inventaremos algo juntos!", seconds: 2, locked: true },
            ],
          },
          palette: [
            { type: "custom_action", action: "signar amigo" },
            { type: "custom_action", action: "lanzar confeti de zanahorias" },
            { type: "custom_action", action: "gruñir y gesticular" },
          ],
          check: (scripts, finalState) => {
            if (hasEmptySlot(scripts.lobo)) {
              return { ok: false, msg: "Encaja el signo que practica el Lobo dentro del bucle." };
            }
            if (finalState.props.lluviaConfetiLoco || finalState.props.locuraUsada === "confeti-loco") {
              return funnyReply(
                "¡Jajaja! ¡Llueven zanahorias por toda la despedida! Qué risa, pero coloca «signar amigo» para terminar el cuento."
              );
            }
            if ((finalState.props.practicaAmigo || 0) >= 3 && finalState.props.celebracion) {
              return { ok: true, msg: "🎉 ¡Colorín, colorado! Has completado todo el Piensacuento de Caperucita y el Lobo." };
            }
            return { ok: false, msg: "El Lobo aún no ha practicado el signo de «amigo». Usa «signar amigo»." };
          },
        },
        2: {
          reto: "Detective final: el Lobo practica «0 veces» el signo de «amigo» y falta el bloque «detener todos» para cerrar el cuento con confeti. ¡Corrige los dos fallos!",
          pista: "Cambia el 0 del bucle «repetir» por 3 y añade «detener todos» al final de la pestaña El Lobo.",
          scripts: {
            lobo: [
              { type: "when_flag", locked: true },
              { type: "say", text: "¡Practicaré el signo de «amigo»!", seconds: 2, sign: "amigo" },
              {
                type: "repeat",
                times: 0,
                children: [{ type: "custom_action", action: "signar amigo" }],
              },
              { type: "say", text: "¡Nos vemos mañana, amigos!", seconds: 2, sign: "amigo" },
            ],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 3.5, waitFor: "práctica del Lobo" },
              { type: "say", text: "¡Hasta mañana!", seconds: 1.8, sign: "amigo" },
            ],
            abuela: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 3.8, waitFor: "práctica del Lobo" },
              { type: "say", text: "¡Hasta mañana!", seconds: 1.8 },
            ],
          },
          palette: [
            { type: "stop_all" },
            { type: "custom_action", action: "signar amigo" },
            { type: "custom_action", action: "lanzar confeti de zanahorias" },
          ],
          check: (_scripts, finalState) => {
            if (finalState.props.lluviaConfetiLoco || finalState.props.locuraUsada === "confeti-loco") {
              return funnyReply("¡Lluvia de zanahorias! Qué ocurrencia, pero corrige el 0 a 3 y añade «detener todos».");
            }
            const errors = [];
            if ((finalState.props.practicaAmigo || 0) < 3) {
              errors.push("El Lobo no ha aprendido el signo todavía: cambia el 0 del bucle «repetir» a 3.");
            }
            if (!finalState.props.celebracion) {
              errors.push("Falta añadir el bloque naranja «detener todos» al final para cerrar el programa.");
            }
            if (errors.length) {
              return { ok: false, msg: formatDetectiveErrors(errors) };
            }
            return { ok: true, msg: "🏆 ¡Detective experto! Signo de «amigo» aprendido y cuento cerrado con «detener todos»." };
          },
        },
        3: {
          reto: "¡Gran final creador! (5.º–6.º): programa al Lobo con «repetir hasta que signo amigo aprendido» (metiendo «signar amigo» dentro), inventa la despedida de los amigos y cierra el cuento con «detener todos».",
          pista: "En El Lobo añade «repetir hasta que signo amigo aprendido», pulsa «+ añadir aquí dentro» para meter «signar amigo», añade un «decir» y acaba con «detener todos».",
          scripts: {
            lobo: [{ type: "when_flag", locked: true }],
            caperucita: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 3.5, waitFor: "práctica del Lobo" },
              { type: "say", text: "¡Hasta mañana, amigo!", seconds: 2, sign: "amigo" },
            ],
            abuela: [
              { type: "when_flag", locked: true },
              { type: "wait", seconds: 3.8, waitFor: "práctica del Lobo" },
              { type: "say", text: "¡Os espero mañana en el taller!", seconds: 2 },
            ],
          },
          palette: [
            { type: "repeat_until", condition: "signo amigo aprendido", children: [] },
            { type: "custom_action", action: "signar amigo" },
            { type: "say", text: "¡Amigo! ¡Mañana volvemos a vernos!", seconds: 2, sign: "amigo" },
            { type: "play_sound", sound: "celebración" },
            { type: "stop_all" },
            { type: "custom_action", action: "lanzar confeti de zanahorias" },
          ],
          check: (scripts, finalState) => {
            if (finalState.props.lluviaConfetiLoco || finalState.props.locuraUsada === "confeti-loco") {
              return funnyReply(
                "¡Confeti de zanahorias! Qué despedida más loca; para cerrar el cuento oficial practica «signar amigo» en el bucle y añade «detener todos»."
              );
            }
            const list = scripts.lobo || [];
            const isFriend = (b) => b.type === "custom_action" && b.action === "signar amigo";
            const friendInLoop = hasBlockInLoop(list, isFriend, ["repeat_until", "repeat"]);
            const friendOutside = hasBlockOutsideLoops(list, isFriend);
            const emptyLoops = findEmptyLoops(list);

            if (list.length <= 1) {
              return { ok: false, msg: "El guion del Lobo está vacío. Añade «repetir hasta que signo amigo aprendido» con «signar amigo» dentro y «detener todos» al final." };
            }
            if (emptyLoops.length && friendOutside) {
              return {
                ok: false,
                msg: "El bloque «signar amigo» quedó fuera del bucle. Pulsa «+ añadir aquí dentro» en el bloque naranja y después toca «signar amigo».",
              };
            }
            if ((finalState.props.practicaAmigo || 0) < 3 || !friendInLoop) {
              return {
                ok: false,
                msg: "Añade «repetir hasta que signo amigo aprendido» en El Lobo, pulsa «+ añadir aquí dentro» y mete «signar amigo».",
              };
            }
            if (!finalState.props.celebracion) {
              return { ok: false, msg: "¡Signo de «amigo» aprendido! Solo falta cerrar el programa con «detener todos»." };
            }
            return {
              ok: true,
              msg: "🎉 ¡Final brillante! Has programado el signo de «amigo» y cerrado el cuento con «detener todos».",
            };
          },
        },
      },
    },
  ],
};
