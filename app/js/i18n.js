/**
 * Motor ligero de internacionalización (ES / EN) para Piensacuentos (MagicSTEAM).
 * - Español ("es") es siempre el idioma por defecto.
 * - Mantiene intactas las claves canónicas de bloques y lógica interna para que
 *   cambiar de idioma a mitad de una escena no rompa ningún guion ni reto.
 */

let currentLang = "es";
const storyMaps = new Map();

export function getLang() {
  return currentLang;
}

export function isEn() {
  return currentLang === "en";
}

export function setLang(lang) {
  currentLang = lang === "en" ? "en" : "es";
  if (typeof document !== "undefined") {
    document.documentElement.lang = currentLang;
    document.documentElement.dataset.lang = currentLang;
  }
  return currentLang;
}

export function registerStoryTranslations(storyId, map) {
  if (storyId && map && typeof map === "object") {
    storyMaps.set(storyId, map);
  }
}

/* =========================================================================
 * 1. TEXTOS ESTÁTICOS DE index.html (por id o selector)
 * ========================================================================= */
const STATIC_TEXT_EN = {
  "#btn-home": "← Home",
  ".brand-sub": "MagicSTEAM · Ages 6+ (Primary)",
  "#btn-easy-read": "🌿 Easy Read",
  "#btn-sound-captions": "💬 Captions",
  "#btn-tutorial": "🎓 Tutorial",
  "#btn-glossary": "🎨 Blocks",
  "#btn-print-book": "🖨️ Book & QR",
  ".hero-kicker": "MagicSTEAM Ecosystem · Reading + Coding",
  "#home-view .hero-copy h1": "Read the story, code the plot, and bring it to life",
  "#btn-hero-start": "🚀 Open “The 3 Little Pigs”",
  "#btn-hero-tutorial": "🎓 Learn to use blocks (1 min)",
  "#home-view .catalog-section .section-head h2": "Piensacuentos Collection",
  "#home-view .catalog-section .muted-note": "No accounts or sign-up · Progress saved only on this device",
  ".impact-kicker": "☁️ Open impact on Microsoft Azure",
  ".impact-privacy": "100% anonymous · 0 personal data or cookies",
  "#btn-prev-scene": "← Previous",
  "#btn-next-scene": "Next →",
  ".step-badge": "👣 Step by step",
  "#btn-next-step": "▶ Next step",
  "#btn-step-auto": "⏩ Keep going",
  "#easy-read-tag": "🌿 Easy Read mode",
  ".challenge-badge": "🎯 Scene challenge",
  "#hint-details > summary": "💡 Show hint",
  "#btn-play": "⚑ Run story",
  "#btn-stop": "⏹ Stop",
  "#btn-reset": "↺ Reset",
  '[data-speed="paso"]': "👣 Step by step",
  '[data-speed="lento"]': "🐢 Slow",
  '[data-speed="normal"]': "🦊 Normal",
  '[data-speed="rapido"]': "🐇 Fast",
  "#btn-export-json": "💾 Save creation (.json)",
  "#btn-import-json": "📂 Load creation",
  "#tutorial-title": "Block School",
  "#tutorial-dialog .dialog-sub": "Learn in under 1 minute how to bring the characters to life.",
  "#tut-tab-practice": "🚀 Quick practice (3 steps)",
  "#tut-tab-glossary": "🎨 Block colors",
  "#tut-panel-practice .palette-title": "Tap a block to try it:",
  "#tut-run-btn": "⚑ Test green flag",
  "#tut-finish-btn": "Ready for the story!",
  "#print-dialog-title": "Print edition & QR codes",
  "#print-dialog .dialog-sub": "Print the story as a PDF with a unique QR on every scene, or download individual QR codes for Canva/Word.",
  ".print-edition-label": "Printable book edition:",
  "#print-ed-standard": "📖 Standard edition",
  "#print-ed-easy": "🌿 Easy Read edition",
  'label[for="qr-base-url"]': "Web address the QR codes point to:",
  "#qr-use-magicsteam": "Use piensacuentos.magicsteam.org",
  "#qr-use-local": "Use local address",
  "#print-book-now": "🖨️ Print / Save as PDF",
  "#print-preview-sub": "If the print dialog didn't open automatically, press the button or Ctrl+P / ⌘+P.",
  "#print-preview-trigger": "🖨️ Print / Save as PDF",
  "#print-preview-back-modal": "⚙ Change edition or QR",
  "#print-preview-close": "← Back to story",
};

const STATIC_HTML_EN = {
  "#home-view .hero-copy p":
    "An interactive adventure designed from <strong>1st Grade (age 6)</strong> through upper Primary: discover how events, loops, emotions, and decisions work inside classic fairy tales — both on screen and in their <strong>printed edition with QR codes</strong>.",
  ".hero-steps": `
    <div class="mini-step"><span>1</span><strong>Read or listen</strong> to the story page in the font style you prefer.</div>
    <div class="mini-step"><span>2</span><strong>Complete or debug</strong> the characters' colorful code blocks.</div>
    <div class="mini-step"><span>3</span><strong>Press ⚑ Run</strong> and watch them come alive on stage.</div>
  `,
  '[data-level="1"]': "<strong>1 · Explorer</strong><span>Ages 6–8</span>",
  '[data-level="2"]': "<strong>2 · Detective</strong><span>Ages 8–10</span>",
  '[data-level="3"]': "<strong>3 · Creator</strong><span>Ages 10–12</span>",
};

const STATIC_ATTR_EN = [
  ["#btn-home", "aria-label", "Back to home"],
  [".font-switcher", "aria-label", "Reading font style"],
  ['[data-font-btn="imprenta"]', "title", "Clear print font"],
  ['[data-font-btn="mayusculas"]', "title", "ALL CAPS (early readers)"],
  ['[data-font-btn="escolar"]', "title", "School cursive handwriting"],
  ["#btn-easy-read", "title", "Short sentences, fewer distractions, and bigger buttons"],
  ["#btn-sound-captions", "title", "Show visual captions for every sound and music cue"],
  ["#notice-close", "aria-label", "Close notice"],
  [".hero-steps", "aria-label", "How it works"],
  ["#impact-strip", "aria-label", "Anonymous community impact"],
  [".scene-toolbar", "aria-label", "Story controls and difficulty"],
  [".level-switcher", "aria-label", "Difficulty level"],
  [".scene-nav-bar", "aria-label", "Story pages"],
  [".page-code", "aria-label", "Block coding workspace"],
  [".speed-switcher", "aria-label", "Animation and reading speed"],
  ['[data-speed="paso"]', "title", "Pauses at each speech bubble until you tap Next step"],
  ['[data-speed="lento"]', "title", "More time to read every speech bubble"],
  ['[data-speed="normal"]', "title", "Comfortable reading speed"],
  ['[data-speed="rapido"]', "title", "Faster playback to test changes"],
  ["#actor-tabs", "aria-label", "Scene characters"],
  ["#tutorial-dialog .btn-close-dialog", "aria-label", "Close dialog"],
  ["#print-dialog .btn-close-dialog", "aria-label", "Close dialog"],
  [".print-edition-switcher", "aria-label", "Printable book edition"],
  ["#print-preview-bar", "aria-label", "Print preview controls"],
  [".lang-switcher", "aria-label", "Interface language"],
];

const cachedEsText = new Map();
const cachedEsHtml = new Map();
const cachedEsAttr = new Map();

export function applyStaticDomTranslations() {
  if (typeof document === "undefined") return;
  const en = isEn();

  for (const [sel, enText] of Object.entries(STATIC_TEXT_EN)) {
    const el = document.querySelector(sel);
    if (!el) continue;
    if (!cachedEsText.has(sel)) cachedEsText.set(sel, el.textContent);
    el.textContent = en ? enText : cachedEsText.get(sel);
  }

  for (const [sel, enHtml] of Object.entries(STATIC_HTML_EN)) {
    const el = document.querySelector(sel);
    if (!el) continue;
    if (!cachedEsHtml.has(sel)) cachedEsHtml.set(sel, el.innerHTML);
    el.innerHTML = en ? enHtml : cachedEsHtml.get(sel);
  }

  for (const [sel, attr, enVal] of STATIC_ATTR_EN) {
    const el = document.querySelector(sel);
    if (!el) continue;
    const key = `${sel}::${attr}`;
    if (!cachedEsAttr.has(key)) cachedEsAttr.set(key, el.getAttribute(attr) ?? "");
    el.setAttribute(attr, en ? enVal : cachedEsAttr.get(key));
  }
}

/* =========================================================================
 * 2. CLAVES DINÁMICAS DE INTERFAZ
 * ========================================================================= */
const UI_STRINGS = {
  // Títulos de página
  "title.home": {
    es: "Piensacuentos · MagicSTEAM — Lectura y Pensamiento Computacional",
    en: "Piensacuentos · MagicSTEAM — Reading & Computational Thinking",
  },
  "title.scene": {
    es: "Escena {n}: {title} | Piensacuentos",
    en: "Scene {n}: {title} | Piensacuentos",
  },

  // Barra superior y avisos
  "sound.on": { es: "🔊 Sonido: Sí", en: "🔊 Sound: On" },
  "sound.off": { es: "🔇 Sonido: No", en: "🔇 Sound: Off" },
  "speak.idle": { es: "🔊 Escuchar escena", en: "🔊 Listen to scene" },
  "speak.reading": { es: "⏹ Leyendo...", en: "⏹ Reading..." },
  "speed.lento": { es: "Despacio", en: "Slow" },
  "speed.normal": { es: "Normal", en: "Normal" },
  "speed.rapido": { es: "Rápido", en: "Fast" },
  "sr.step_on": { es: "Modo Paso a paso activado.", en: "Step-by-step mode enabled." },
  "sr.step_off": {
    es: "Modo Paso a paso desactivado. Velocidad {speed}.",
    en: "Step-by-step mode disabled. Speed: {speed}.",
  },
  "sr.easy_on": { es: "Modo Lectura fácil activado.", en: "Easy Read mode enabled." },
  "sr.easy_off": { es: "Modo Lectura fácil desactivado.", en: "Easy Read mode disabled." },
  "notice.easy_on": {
    es: "Modo Lectura fácil activado: frases cortas y pantalla más tranquila. Prueba también «👣 Paso a paso» para leer cada bocadillo a tu ritmo.",
    en: "Easy Read mode enabled: shorter sentences and a calmer layout. Also try “👣 Step by step” to read every speech bubble at your own pace.",
  },
  "sr.captions_on": { es: "Subtítulos visuales de sonido activados.", en: "Visual sound captions enabled." },
  "sr.captions_off": { es: "Subtítulos visuales de sonido desactivados.", en: "Visual sound captions disabled." },
  "notice.captions_on": {
    es: "Subtítulos de sonido activados: verás en el escenario qué sonido o música suena en cada momento, incluso con el volumen apagado.",
    en: "Sound captions enabled: you will see on stage which sound or music plays at each moment, even with sound muted.",
  },
  "notice.en_voices": {
    es: "",
    en: "English mode active. Sound effects & captions are on; pre-recorded studio voices are currently in Spanish, so “Listen to scene” uses your browser's English voice when available.",
  },
  "notice.en_browser_voice": {
    es: "",
    en: "Reading aloud with your browser's English voice (pre-recorded Azure AI studio voices are currently in Spanish).",
  },
  "notice.muted_speak": {
    es: "El sonido está silenciado ahora mismo. Pulsa «🔇 Sonido: No» en la barra superior para activar la narración.",
    en: "Sound is currently muted. Tap “🔇 Sound: Off” in the top bar to turn narration on.",
  },
  "notice.print_load_err": {
    es: "No hemos podido cargar el cuento para generar el libro con QR.",
    en: "We couldn't load the story to build the QR book.",
  },
  "notice.print_open_err": {
    es: "No se pudo abrir la ventana de Libro y QR en este momento. Inténtalo de nuevo.",
    en: "Could not open the Book & QR window right now. Please try again.",
  },
  "notice.story_not_found": {
    es: "No hemos encontrado el cuento «{id}». Te hemos llevado a la portada para elegir uno disponible.",
    en: "We couldn't find the story “{id}”. We brought you back to the home library.",
  },
  "notice.scene_not_found": {
    es: "El enlace indicaba una escena que no existe en este cuento («{id}»). Empezamos desde la Escena 1.",
    en: "That link pointed to a scene that doesn't exist in this story (“{id}”). Starting at Scene 1.",
  },
  "notice.add_inside": {
    es: "Ahora toca cualquier bloque de la paleta de abajo para meterlo dentro de ese bloque.",
    en: "Now tap any block in the palette below to place it inside that block.",
  },
  "notice.slot_full": {
    es: "El hueco ya está completo. Pulsa la bandera verde ⚑ para probar, o el botón ↺ del bloque para cambiarlo.",
    en: "That slot is already filled. Press the green flag ⚑ to test it, or tap ↺ on the block to swap it.",
  },
  "notice.outside_container": {
    es: "💡 «{block}» quedó fuera del {container}. Para meterlo dentro, pulsa «{cue}» en el bloque naranja y luego elige el bloque.",
    en: "💡 “{block}” was added outside the {container}. To put it inside, tap “{cue}” on the orange block and then choose the block.",
  },
  "notice.empty_loop": { es: "bucle vacío", en: "empty loop" },
  "notice.empty_cond": { es: "bloque condicional vacío", en: "empty conditional block" },
  "notice.put_in_loop": { es: "📥 Meter dentro del bucle", en: "📥 Move inside loop" },
  "notice.put_in_block": { es: "📥 Meter dentro del bloque", en: "📥 Move inside block" },
  "notice.run_err": {
    es: "🔍 Hubo un pequeño tropiezo al ejecutar esta escena. Pulsa «Ejecutar cuento» de nuevo.",
    en: "🔍 Something tripped while running this scene. Press “Run story” to try again.",
  },
  "notice.fallback_fail": {
    es: "Todavía no se ha cumplido el objetivo de esta escena. Revisa tus bloques o abre la pista 💡 e inténtalo de nuevo.",
    en: "The scene goal isn't met yet. Check your blocks or open the hint 💡 and try again.",
  },
  "notice.reset": {
    es: "Escena restaurada a su punto de partida.",
    en: "Scene restored to its starting point.",
  },
  "notice.exported": {
    es: "Creación guardada en tu carpeta de Descargas.",
    en: "Creation saved to your Downloads folder.",
  },
  "notice.imported": {
    es: "¡Creación cargada! Pulsa la bandera verde ⚑ para verla en marcha.",
    en: "Creation loaded! Press the green flag ⚑ to see it in action.",
  },
  "notice.import_err": {
    es: "No se pudo abrir ese archivo.",
    en: "Could not open that file.",
  },

  // Portada / Catálogo / Impacto
  "catalog.scenes_badge": { es: "{n} escenas interactivas", en: "{n} interactive scenes" },
  "catalog.progress_aria": { es: "Progreso guardado en este dispositivo", en: "Progress saved on this device" },
  "catalog.lv1": { es: "🌱 Explorador:", en: "🌱 Explorer:" },
  "catalog.lv2": { es: "🔍 Detective:", en: "🔍 Detective:" },
  "catalog.lv3": { es: "✨ Creador:", en: "✨ Creator:" },
  "catalog.btn_open": { es: "Empezar a leer y programar", en: "Start reading & coding" },
  "catalog.btn_print": { es: "Libro en papel y QR", en: "Print book & QR" },
  "impact.scenes": { es: "escenas exploradas", en: "scenes explored" },
  "impact.completed": { es: "retos completados", en: "challenges completed" },
  "impact.audio": { es: "narraciones Azure AI", en: "Azure AI narrations" },
  "impact.books": { es: "libros QR preparados", en: "QR books prepared" },
  "impact.a11y": { es: "usos de accesibilidad", en: "accessibility uses" },

  // Lector de escenas
  "reader.scene_counter": { es: "Escena {n} de {total}", en: "Scene {n} of {total}" },
  "reader.scene_title_aria": { es: "Escena {n}: {title}", en: "Scene {n}: {title}" },
  "reader.dot_aria": { es: "Ir a escena {n}: {title}{done}", en: "Go to scene {n}: {title}{done}" },
  "reader.dot_done": { es: " (completada)", en: " (completed)" },
  "reader.badge_done": { es: "⭐ Completada", en: "⭐ Completed" },
  "reader.badge_variant": { es: "⭐ Ya superada · probando variante", en: "⭐ Already solved · testing variant" },
  "reader.stage_default": { es: "🎬 Escena", en: "🎬 Scene" },
  "reader.palette_lv1": {
    es: "Toca un bloque para encajarlo en el hueco 🧩:",
    en: "Tap a block to snap it into the slot 🧩:",
  },
  "reader.palette_lv2": {
    es: "Bloques de ayuda (toca para añadir si falta alguno):",
    en: "Helper blocks (tap to add if one is missing):",
  },
  "reader.palette_lv3": {
    es: "Paleta creativa (toca para añadir al guion):",
    en: "Creative palette (tap to add to the script):",
  },

  // Runtime paso a paso / badges
  "rt.backdrop": { es: "cambia el escenario a", en: "switches backdrop to" },
  "rt.say": { es: "dice", en: "says" },
  "rt.think": { es: "piensa", en: "thinks" },
  "rt.sound": { es: "sonido", en: "sound" },
  "rt.plays": { es: "suena", en: "plays" },
  "rt.broadcast": { es: "envía el mensaje", en: "broadcasts" },
  "rt.action": { es: "acción", en: "action" },
  "rt.step_count": { es: "paso {n}", en: "step {n}" },
  "rt.yes": { es: "SÍ", en: "YES" },
  "rt.no": { es: "NO", en: "NO" },

  // Motor de voz
  "speech.no_api": {
    es: "Este navegador no incluye lectura automática en voz alta. Puedes leer el texto en pantalla o añadir audios grabados en la carpeta del cuento.",
    en: "This browser does not include automatic text-to-speech. You can read and play all scenes normally.",
  },
  "speech.no_voice_es": {
    es: "El audio narrado de este cuento aún no está cargado y este equipo no tiene voz automática en español. Puedes leer y jugar con total normalidad.",
    en: "Pre-recorded studio narration is currently in Spanish only, and this browser has no English voice installed. Sound effects and all interactive scenes work normally!",
  },
  "speech.err": {
    es: "Tu equipo no tiene ninguna voz en español activada ahora mismo. Puedes seguir leyendo y jugando con total normalidad.",
    en: "No English voice is active on this device right now (studio voices are currently in Spanish). You can keep reading and playing normally!",
  },
  "speech.start_err": {
    es: "No se pudo iniciar la lectura en voz alta en este navegador.",
    en: "Could not start text-to-speech in this browser.",
  },

  // Storage import errors
  "storage.invalid_json": {
    es: "El archivo elegido no parece ser una creación de Piensacuentos. Prueba con un archivo .json guardado desde esta aplicación.",
    en: "The selected file doesn't look like a Piensacuentos creation. Please choose a .json file exported from this app.",
  },
  "storage.invalid_format": {
    es: "Este archivo no tiene el formato de una escena de Piensacuentos. Asegúrate de cargar un archivo exportado desde aquí.",
    en: "This file does not match the Piensacuentos scene format. Make sure to load a file exported from here.",
  },

  // Errores múltiples Detective
  "detective.multi": {
    es: "Todavía hay {n} errores en esta escena: {list}",
    en: "There are still {n} bugs in this scene: {list}",
  },

  // Bloques (motor visual)
  "blk.when_flag": { es: "al hacer clic en", en: "when clicked" },
  "blk.when_receive": { es: "al recibir", en: "when I receive" },
  "blk.broadcast": { es: "enviar mensaje", en: "broadcast" },
  "blk.wait": { es: "esperar", en: "wait" },
  "blk.seconds": { es: "segundos", en: "seconds" },
  "blk.repeat": { es: "repetir", en: "repeat" },
  "blk.times": { es: "veces", en: "times" },
  "blk.repeat_until": { es: "repetir hasta que", en: "repeat until" },
  "blk.forever": { es: "por siempre", en: "forever" },
  "blk.if": { es: "si", en: "if" },
  "blk.then": { es: "entonces", en: "then" },
  "blk.else": { es: "si no", en: "else" },
  "blk.stop": { es: "detener", en: "stop" },
  "blk.all": { es: "todos", en: "all" },
  "blk.go_to_x": { es: "ir a x:", en: "go to x:" },
  "blk.y": { es: "y:", en: "y:" },
  "blk.move": { es: "mover", en: "move" },
  "blk.steps": { es: "pasos", en: "steps" },
  "blk.glide_in": { es: "deslizar en", en: "glide" },
  "blk.secs_to_x": { es: "segs a x:", en: "secs to x:" },
  "blk.set_backdrop": { es: "cambiar fondo a", en: "switch backdrop to" },
  "blk.show": { es: "mostrar", en: "show" },
  "blk.hide": { es: "esconder", en: "hide" },
  "blk.set_costume": { es: "cambiar disfraz a", en: "switch costume to" },
  "blk.say": { es: "decir", en: "say" },
  "blk.think": { es: "pensar", en: "think" },
  "blk.for": { es: "durante", en: "for" },
  "blk.secs": { es: "segs", en: "secs" },
  "blk.play_sound": { es: "iniciar sonido", en: "start sound" },
  "blk.play_sound_until_a": { es: "tocar sonido", en: "play sound" },
  "blk.play_sound_until_b": { es: "hasta que termine", en: "until done" },
  "blk.slot_default": {
    es: "🧩 Toca un bloque abajo para encajarlo aquí",
    en: "🧩 Tap a block below to snap it here",
  },
  "blk.slot_retry": {
    es: "🧩 Toca un bloque abajo para probar otro",
    en: "🧩 Tap a block below to try another",
  },
  "blk.drag_title": { es: "Arrastra para cambiar el orden", en: "Drag to reorder" },
  "blk.drag_aria": { es: "Arrastrar bloque {desc}", en: "Drag block {desc}" },
  "blk.moved_sr": {
    es: "Bloque {desc} movido a la posición {pos}.",
    en: "Block {desc} moved to position {pos}.",
  },
  "blk.up_title": { es: "Subir bloque", en: "Move block up" },
  "blk.up_aria": { es: "Subir {desc}", en: "Move {desc} up" },
  "blk.up_sr": {
    es: "Bloque {desc} subido a la posición {pos}.",
    en: "Block {desc} moved up to position {pos}.",
  },
  "blk.down_title": { es: "Bajar bloque", en: "Move block down" },
  "blk.down_aria": { es: "Bajar {desc}", en: "Move {desc} down" },
  "blk.down_sr": {
    es: "Bloque {desc} bajado a la posición {pos}.",
    en: "Block {desc} moved down to position {pos}.",
  },
  "blk.clear_slot_title": { es: "Vaciar hueco para probar otro bloque", en: "Clear slot to try another block" },
  "blk.clear_slot_aria": { es: "Cambiar bloque del hueco", en: "Swap block in slot" },
  "blk.rm_title": { es: "Quitar bloque", en: "Remove block" },
  "blk.rm_aria": { es: "Quitar {desc}", en: "Remove {desc}" },
  "blk.drag_cancelled": { es: "Movimiento cancelado.", en: "Move cancelled." },
  "blk.add_inside": { es: "+ añadir aquí dentro", en: "+ add inside here" },
  "blk.add_inside_empty": { es: "✨ + añadir aquí dentro", en: "✨ + add inside here" },
  "blk.add_inside_target": {
    es: "📍 Listo: toca un bloque abajo para meterlo aquí",
    en: "📍 Ready: tap a block below to place it here",
  },
  "blk.add_else": { es: "+ añadir en «si no»", en: "+ add in “else”" },
  "blk.add_else_empty": { es: "✨ + añadir en «si no»", en: "✨ + add in “else”" },
  "blk.add_else_target": {
    es: "📍 Listo: toca un bloque abajo para meterlo en «si no»",
    en: "📍 Ready: tap a block below to place it in “else”",
  },
  "blk.tip_aria": { es: "Explicación de {badge}", en: "Explanation for {badge}" },

  // Explicaciones y scope chips de bloques
  "exp.repeat_badge": { es: "🔁 Repetir ({n} {unit})", en: "🔁 Repeat ({n} {unit})" },
  "exp.repeat_text": {
    es: "Todo lo que está aquí dentro se repite {n} {unit} seguidas.",
    en: "Everything inside this block repeats {n} {unit} in a row.",
  },
  "exp.time_one": { es: "vez", en: "time" },
  "exp.time_many": { es: "veces", en: "times" },
  "exp.repeat_until_badge": { es: "🔁 Repetir hasta que", en: "🔁 Repeat until" },
  "exp.repeat_until_text": {
    es: "Repite todo lo que está aquí dentro una y otra vez hasta que «{cond}».",
    en: "Repeats everything inside again and again until “{cond}”.",
  },
  "exp.forever_badge": { es: "♾️ Por siempre", en: "♾️ Forever" },
  "exp.forever_text": {
    es: "Todo lo que está dentro de este bloque se repite sin parar.",
    en: "Everything inside this block keeps repeating nonstop.",
  },
  "exp.else_badge": { es: "↪️ Si NO se cumple", en: "↪️ If NOT true" },
  "exp.else_text": {
    es: "Si NO se cumple «{cond}», salta arriba y hace solo los bloques de aquí abajo.",
    en: "If “{cond}” is NOT true, it skips the top and runs only the blocks down here.",
  },
  "exp.if_badge": { es: "🔀 Si se cumple esta condición", en: "🔀 If this condition is true" },
  "exp.if_text": {
    es: "Si se cumple «{cond}», hace solo los bloques de arriba (SÍ). Si no, baja a «si no».",
    en: "If “{cond}” is true, it runs only the top blocks (YES). Otherwise, it runs “else”.",
  },
  "exp.flag_badge": { es: "🏁 Inicio del guion", en: "🏁 Start of script" },
  "exp.flag_text": {
    es: "Cuando pulsas la bandera verde ⚑, empiezan en orden todos los bloques de debajo.",
    en: "When you press the green flag ⚑, all the blocks underneath run in order.",
  },
  "exp.receive_badge": { es: "📬 Al recibir mensaje", en: "📬 When message received" },
  "exp.receive_text": {
    es: "Este personaje espera hasta que alguien envíe el mensaje «{msg}».",
    en: "This character waits until someone broadcasts the message “{msg}”.",
  },
  "exp.broadcast_badge": { es: "📣 Enviar mensaje", en: "📣 Broadcast message" },
  "exp.broadcast_text": {
    es: "Manda el aviso «{msg}» para despertar a otros personajes.",
    en: "Sends the signal “{msg}” to trigger other characters.",
  },
  "exp.wait_badge": { es: "⏳ Pausa de turno", en: "⏳ Wait for turn" },
  "exp.wait_text": {
    es: "Espera {sec} s{extra} para dejar hablar o actuar antes a otro personaje.",
    en: "Waits {sec} s{extra} so another character can speak or act first.",
  },
  "exp.stop_badge": { es: "🛑 Detener todos", en: "🛑 Stop all" },
  "exp.stop_text": {
    es: "Cierra el guion y detiene todos los bloques de la escena.",
    en: "Ends the script and stops all blocks in the scene.",
  },
  "exp.slot_badge": { es: "🧩 Hueco del reto", en: "🧩 Challenge slot" },
  "exp.slot_text": {
    es: "Toca uno de los bloques de la paleta de abajo para encajarlo en este hueco.",
    en: "Tap one of the blocks in the palette below to snap it into this slot.",
  },
  "scope.repeat": {
    es: "🔁 Todo lo de dentro se repite {n} {unit}",
    en: "🔁 Everything inside repeats {n} {unit}",
  },
  "scope.repeat_until": { es: "🔁 Se repite hasta «{cond}»", en: "🔁 Repeats until “{cond}”" },
  "scope.forever": { es: "♾️ Se repite sin parar todo lo de dentro", en: "♾️ Everything inside repeats nonstop" },
  "scope.else": { es: "↪️ Si NO se cumple «{cond}»", en: "↪️ If “{cond}” is NOT true" },
  "scope.then": { es: "✅ Si SÍ se cumple «{cond}»", en: "✅ If “{cond}” IS true" },

  // Tutorial
  "tut.stage_title": { es: "Escenario de práctica con Leo", en: "Practice stage with Leo" },
  "tut.step_badge": { es: "Paso {n} de 3", en: "Step {n} of 3" },
  "tut.step1": {
    es: "Paso 1: Toca uno de los bloques de abajo para encajarlo debajo de la bandera verde ⚑.",
    en: "Step 1: Tap one of the blocks below to snap it under the green flag ⚑.",
  },
  "tut.step2": {
    es: "Paso 2: ¡Genial, encajado! Ahora pulsa el botón verde «Probar bandera ⚑» para ver qué hace Leo.",
    en: "Step 2: Great, snapped in! Now press the green button “Test green flag ⚑” to see what Leo does.",
  },
  "tut.step3": {
    es: "Paso 3: ¡Lo conseguiste! Prueba a tocar otro bloque para cambiar lo que hace Leo, o pulsa «¡Listo para el cuento!».",
    en: "Step 3: You did it! Try tapping another block to change what Leo does, or press “Ready for the story!”.",
  },
  "tut.slot": {
    es: "🧩 Toca un bloque de abajo para ponerlo aquí",
    en: "🧩 Tap a block below to place it here",
  },
  "tut.opt_greet": { es: 'decir "¡Hola, soy Leo!"', en: 'say "Hi, I\'m Leo!"' },
  "tut.opt_happy": { es: "cambiar disfraz a alegre", en: "switch costume to happy" },
  "tut.opt_music": { es: "tocar música con el tambor", en: "play music on the drum" },
  "tut.bubble_greet": { es: "¡Hola! ¡Ya sabes programar!", en: "Hi! You know how to code!" },
  "tut.bubble_happy": { es: "¡Mira mi sonrisa!", en: "Look at my smile!" },
  "tut.bubble_music": { es: "¡Pom, pom! ¡A bailar!", en: "Boom, boom! Let's dance!" },

  // Libro imprimible y QR
  "print.preview_title": {
    es: "Vista de impresión · {pages} páginas ({edition})",
    en: "Print preview · {pages} pages ({edition})",
  },
  "print.ed_easy": { es: "🌿 Edición Lectura fácil", en: "🌿 Easy Read edition" },
  "print.ed_std": { es: "📖 Edición estándar", en: "📖 Standard edition" },
  "print.hint_easy": {
    es: "🌿 Edición Lectura fácil activa: las 11 escenas del libro imprimible usarán frases cortas (una idea por línea), letra más amplia y sus códigos QR.",
    en: "🌿 Easy Read edition active: all 11 printable book scenes will use short sentences (one idea per line), larger text, and QR codes.",
  },
  "print.hint_std": {
    es: "📖 Edición estándar activa: las 11 escenas del libro imprimible mostrarán el relato completo y sus códigos QR.",
    en: "📖 Standard edition active: all 11 printable book scenes will show the full story text and QR codes.",
  },
  "print.url_local": {
    es: "Modo pruebas locales: los enlaces funcionarán en este ordenador. Antes de imprimir el libro definitivo para familias, pulsa «Usar piensacuentos.magicsteam.org».",
    en: "Local testing mode: links will work on this computer. Before printing the final book for families, tap “Use piensacuentos.magicsteam.org”.",
  },
  "print.url_ready": {
    es: "Listo para imprenta y aula: cada QR abrirá directamente su escena en {url}",
    en: "Ready for print & classroom: every QR code opens its scene directly at {url}",
  },
  "print.cover_sub_easy": {
    es: "Edición en Lectura fácil con frases cortas. Escanea cada código QR para programar la escena.",
    en: "Easy Read edition with short sentences. Scan each QR code to code the scene.",
  },
  "print.cover_sub_std": {
    es: "Lee el cuento, escanea el código QR de cada página y programa la historia por bloques.",
    en: "Read the story, scan each page's QR code, and bring the plot to life with code blocks.",
  },
  "print.cover_start": { es: "Empieza el cuento interactivo", en: "Start the interactive story" },
  "print.footer_easy": { es: "Edición Lectura fácil en papel con QR", en: "Easy Read print edition with QR" },
  "print.footer_std": { es: "Edición en papel sincronizada con QR", en: "Print edition synced with QR codes" },
  "print.scene_num": { es: "Escena {n}", en: "Scene {n}" },
  "print.easy_pill": { es: "🌿 Lectura fácil", en: "🌿 Easy Read" },
  "print.btn_png": { es: "Descargar PNG", en: "Download PNG" },
  "print.btn_svg": { es: "Descargar SVG", en: "Download SVG" },
  "print.btn_open": { es: "Probar enlace", en: "Test link" },
  "print.ct_tag": { es: "Pensamiento computacional: {concept}", en: "Computational thinking: {concept}" },
  "print.reto_label": { es: "Reto en pantalla:", en: "On-screen challenge:" },
  "print.scan_caption": { es: "Escanea para programar la escena {n}", en: "Scan to code scene {n}" },
  "print.slot_summary": { es: "[🧩 reto para completar]", en: "[🧩 challenge slot]" },
};

export function t(key, params = {}) {
  const entry = UI_STRINGS[key];
  let str = entry ? (entry[currentLang] ?? entry.es ?? key) : key;
  for (const [k, v] of Object.entries(params)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

/* =========================================================================
 * 3. CATÁLOGO, PERSONAJES Y GLOSARIO
 * ========================================================================= */
const CATALOG_EN = {
  "tres-cerditos": {
    titulo: "The 3 Little Pigs and the New Wolf in the Forest",
    subtitulo: "Empathy, teamwork, and your very first block-coding programs",
    edades: "Ages 6–12 (Primary)",
    conceptos: ["Events", "Sequences", "Loops", "Costumes", "Messages", "Conditionals"],
  },
  caperucita: {
    titulo: "Little Red Riding Hood and the Wolf Who Didn't Know How to Ask for Help",
    subtitulo: "Sign language, visual clues, inventions, and empathy through blocks",
    edades: "Ages 6–12 (Primary)",
    conceptos: ["Sequences", "Conditionals", "Loops", "Sign language", "Events"],
  },
};

export function tCatalogItem(item) {
  if (!isEn() || !item) return item;
  const tr = CATALOG_EN[item.id];
  if (!tr) return item;
  return { ...item, ...tr };
}

const ACTORS_EN = {
  escenario: "Stage",
  leo: "Leo",
  sam: "Sam",
  nia: "Nia",
  lupo: "Lupo",
  caperucita: "Little Red",
  mama: "Mom",
  abuela: "Grandma",
  lobo: "The Wolf",
};

export function tActorName(actorId, fallback) {
  if (!isEn()) return fallback || actorId;
  return ACTORS_EN[actorId] || fallback || actorId;
}

export const GLOSSARY_EN = [
  {
    cat: "event",
    nombre: "Events (Yellow)",
    queHace: "Tell the story when the program starts or when one character signals another.",
    ejemplo: "when ⚑ clicked · broadcast message · when I receive",
  },
  {
    cat: "control",
    nombre: "Control (Orange)",
    queHace: "Wait, repeat actions with loops, make decisions (if... else...), or end the scene.",
    ejemplo: "wait · repeat · repeat until · if ... then · stop all",
  },
  {
    cat: "motion",
    nombre: "Motion (Blue)",
    queHace: "Place and move characters across the forest step by step or smoothly gliding.",
    ejemplo: "go to x / y · move steps · glide",
  },
  {
    cat: "looks",
    nombre: "Looks (Purple)",
    queHace: "Switch backdrops, show or hide characters, change emotions, and show speech bubbles.",
    ejemplo: "switch backdrop · switch costume to sad · say · think",
  },
  {
    cat: "sound",
    nombre: "Sound (Pink-Violet)",
    queHace: "Play story music and sound effects: hammer, soft steps, straw, or splashes.",
    ejemplo: "start sound Hammer · play sound Leo's music",
  },
  {
    cat: "custom",
    nombre: "My Blocks (Coral)",
    queHace: "Special story actions that combine several steps into one friendly block.",
    ejemplo: "build straw house · close door · serve lemonade · build pool",
  },
];

/* =========================================================================
 * 4. OPCIONES DE DESPLEGABLES DE BLOQUES (mantiene claves internas en ES)
 * ========================================================================= */
const OPTIONS_EN = {
  // Backdrops (3 Pigs)
  "Bosque": "Forest",
  "Campo de paja": "Straw Field",
  "Claro de madera": "Woodland Clearing",
  "Huerto de Nía": "Nia's Garden",
  "Camino del bosque": "Forest Path",
  "Camino oscuro": "Dark Path",
  "Planeta Marte": "Planet Mars",
  "Casa de Leo": "Leo's House",
  "Casa de Sam": "Sam's House",
  "Casa de Nía": "Nia's House",
  "Claro de Lupo": "Lupo's Clearing",
  "Piscina vecinal": "Neighborhood Pool",
  // Backdrops (Little Red)
  "Casa de Caperucita": "Little Red's House",
  "Cruce del bosque": "Forest Crossroads",
  "Atajo oscuro": "Dark Shortcut",
  "Sendero de flores": "Flower Trail",
  "Claro del encuentro": "Meeting Clearing",
  "Sendero hacia la Abuela": "Path to Grandma's",
  "Casa de la Abuela": "Grandma's House",

  // Costumes
  normal: "normal",
  alegre: "happy",
  triste: "sad",
  asustado: "scared",
  asustada: "scared",
  enfadado: "angry",
  curiosa: "curious",
  musica: "music",
  construyendo: "building",
  jardin: "gardening",
  fiesta: "party",
  signando: "signing",
  flores: "flowers",
  fiero: "fierce",
  hambriento: "hungry",
  pata: "paw",
  tutu: "tutu",
  flamenco: "flamenco",
  cesta: "basket",
  amable: "kind",

  // Sounds
  "Narración": "Narration",
  inicio: "start",
  "atar paja": "tie straw",
  Martillo: "Hammer",
  Barro: "Clay",
  Plantar: "Plant",
  "Pasos suaves": "Soft steps",
  "música de Leo": "Leo's music",
  puerta: "door",
  mensaje: "message",
  Piscina: "Pool",
  "celebración": "celebration",
  "Pato de goma": "Rubber duck",
  "Boing gelatina": "Jello boing",
  "Ovni Marte": "Mars UFO",
  "Música disco": "Disco music",
  "Ópera": "Opera",
  Mareo: "Dizzy spin",
  Cesta: "Basket",
  "Recoger flor": "Pick flower",
  "Viento oscuro": "Dark wind",
  "Gruñido": "Growl",
  Barriga: "Tummy rumble",
  Descubrimiento: "Discovery",
  Signo: "Sign",
  Recuerdo: "Memory",
  Invento: "Invention",
  Merienda: "Snack time",
  Cohete: "Rocket",
  Flamenco: "Flamenco",
  Ballet: "Ballet",
  Malabares: "Juggling",
  Jota: "Folk dance",
  Pompas: "Bubbles",

  // Custom actions (3 Pigs)
  "construir casa de paja": "build straw house",
  "construir casa de madera": "build wooden house",
  "hacer ladrillo ecológico": "make eco-brick",
  "construir casa": "build house",
  "poner planta en tejado": "put plant on roof",
  "tocar música": "play music",
  "cerrar puerta": "close door",
  "abrir puerta": "open door",
  "servir limonada": "serve lemonade",
  "construir estructura": "build structure",
  "decorar con arte": "decorate with art",
  "plantar flores": "plant flowers",
  "construir piscina": "build pool",
  "construir casa de gelatina": "build jello house",
  "poner pizzas en tejado": "put pizzas on roof",
  "hacer voltereta loca": "do a silly flip",
  "bailar música disco": "dance disco",
  "cantar ópera": "sing opera",
  "servir sopa de calcetines": "serve sock soup",
  "pintar casa de lunares": "paint polka-dot house",
  "llenar piscina de gelatina": "fill pool with jello",

  // Custom actions (Little Red)
  "preparar cesta": "pack basket",
  "elegir camino de flores": "choose flower path",
  "elegir atajo oscuro": "choose dark shortcut",
  "recoger flor": "pick flower",
  "gruñir y gesticular": "growl and wave paws",
  "señalar la barriga": "point to tummy",
  "observar pistas": "observe clues",
  "signar comer": "sign “eat”",
  "signar ayuda": "sign “help”",
  "mostrar pata curada": "show healed paw",
  "caminar juntos": "walk together",
  "activar invento merienda": "run snack invention",
  "signar gracias": "sign “thank you”",
  "repartir merienda": "share snack",
  "signar amigo": "sign “friend”",
  "cesta con cohete": "rocket-powered basket",
  "atajo de chocolate": "chocolate shortcut",
  "bailar flamenco en el sendero": "dance flamenco on the trail",
  "lobo con tutú de ballet": "wolf in a ballet tutu",
  "poner gafas de estrella al lobo": "put star sunglasses on wolf",
  "hacer malabares con manzanas": "juggle apples",
  "cantar jota aragonesa": "sing lively folk song",
  "ir en patinete supersónico": "ride supersonic scooter",
  "invento lanza-pompas gigantes": "giant bubble-blaster invention",
  "servir torre de helado gigante": "serve giant ice-cream tower",
  "lanzar confeti de zanahorias": "launch carrot confetti",

  // Conditions
  "casa de paja terminada": "straw house finished",
  "casa de madera terminada": "wooden house finished",
  "casa terminada": "house finished",
  "tejado lleno de plantas": "roof full of plants",
  "piscina llena": "pool full",
  "sin prejuicios": "no prejudices",
  "camino de flores": "flower path open",
  "el lobo tiene hambre": "wolf is hungry",
  "cesta llena de flores": "basket full of flowers",
  "merienda lista": "snack ready",
  "signo amigo aprendido": "“friend” sign learned",

  // Messages
  "venid hermanos": "come here siblings",
  "ayuda a Lupo": "help Lupo",
  "fiesta en la piscina": "pool party",
  "vamos juntos": "let's go together",
  "hora de merendar": "snack time",
  "a dormir": "bedtime",

  // Misc
  todos: "all",
};

export function tOption(val) {
  if (!isEn() || val == null) return val;
  return OPTIONS_EN[val] ?? val;
}

/* =========================================================================
 * 5. SUBTÍTULOS VISUALES DE SONIDO
 * ========================================================================= */
export const SOUND_CAPTIONS_EN = {
  "Narración": "📖 [Story narration begins]",
  inicio: "📖 [Scene begins]",
  "atar paja": "🌾 [Sound: tying straw — crish, crash!]",
  Martillo: "🔨 [Sound: hammer — tap, tap, tap!]",
  Barro: "🧱 [Sound: shaping clay — plop, plop!]",
  Plantar: "🌱 [Sound: planting flowers — squish, squish!]",
  "Pasos suaves": "🐾 [Sound: soft footsteps in the forest]",
  "música de Leo": "🥁 [Music: Leo's cheerful drum — boom, boom, boom!]",
  puerta: "🚪 [Sound: door slamming shut — BAM!]",
  mensaje: "📬 [Sound: message sent — ding!]",
  Piscina: "💦 [Sound: water filling the pool — splish, splash!]",
  "celebración": "🎉 [Music: celebration fanfare — ta-da!]",
  "Pato de goma": "🦆 [Sound: rubber duck — QUACK, QUACK!]",
  "Boing gelatina": "🍮 [Sound: jello bounce — BOING, BOING!]",
  "Ovni Marte": "🛸 [Sound: space saucer — wheee-ooo!]",
  "Música disco": "🕺 [Music: party disco beat — untz, untz!]",
  "Ópera": "🎭 [Music: opera singing — LAAAA-LAAAA!]",
  Mareo: "🌀 [Sound: dizzy spin — wheee!]",
  Cesta: "🧺 [Sound: packing the snack basket]",
  "Recoger flor": "🌸 [Sound: picking a trail flower — pling!]",
  "Viento oscuro": "🌬️ [Sound: dark shortcut wind — oooooh!]",
  "Gruñido": "🐺 [Sound: wolf growl — grrrr!]",
  Barriga: "😋 [Sound: hungry tummy rumble — grumble!]",
  Descubrimiento: "💡 [Sound: aha! visual clue discovered — ding!]",
  Signo: "🤟 [Soft chime: new sign in sign language — ting!]",
  Recuerdo: "✨ [Soft music: memory of the healed paw]",
  Invento: "⚙️ [Sound: Grandma's invention starting — click, clack, whir!]",
  Merienda: "🫖 [Sound: sharing the snack — clink!]",
  Cohete: "🚀 [Sound: rocket basket taking off — whooosh!]",
  Flamenco: "💃 [Music: flamenco clapping & stomping — olé!]",
  Ballet: "🩰 [Music: ballet music box — ting-a-ling!]",
  Malabares: "🍎 [Sound: juggling apples — boing, plop!]",
  Jota: "🎶 [Music: joyful folk dance rhythm]",
  Pompas: "🫧 [Sound: giant bubbles — pop, pop, pop!]",
};

/* =========================================================================
 * 6. ETIQUETAS DEL ESCENARIO SVG Y DIÁLOGOS CREADOS EN RUNTIME
 * ========================================================================= */
const STAGE_EN = {
  "¡CLAC!": "CLACK!",
  "¡BOING!": "BOING!",
  "Parcela de Lupo": "Lupo's Plot",
  "¡GELATINA BOING!": "BOING JELLO!",
  "Zona de la piscina": "Pool Area",
  "🚀 ¡FIIUUU!": "🚀 WHOOOSH!",
  "Merienda-Mática": "Snack-Matic",
  "🫧 ¡POMPAS!": "🫧 BUBBLES!",
  "✅ ¡LISTA!": "✅ READY!",
  "⚙️ INVENTO": "⚙️ GADGET",
  "🍦 ¡TORRE DE HELADO!": "🍦 ICE-CREAM TOWER!",
  "¡CUAC!": "QUACK!",
  "¡Sopa rara!": "Weird soup!",
  "🌸 Flores": "🌸 Flowers",
  "🌑 Oscuro": "🌑 Dark",
  "🍫 ¡ATAJO DE CHOCOLATE!": "🍫 CHOCOLATE SHORTCUT!",
  "🌸 Flores en la cesta": "🌸 Flowers in basket",
  "¡LAAA-LAAA!": "LAAA-LAAA!",
  "¡GRRRRR!": "GRRRRR!",
  "🍽️ ¡Gluglú! Tiene hambre": "🍽️ Grumble! He's hungry",
  "🔍 ¡Pistas vistas: está perdido!": "🔍 Clues spotted: he's lost!",
  "✨ Recuerdo del Lobo:": "✨ The Wolf's memory:",
  "🩹 La Abuela le curó una pata ❤️": "🩹 Grandma healed his paw ❤️",
  "Lengua de signos": "Sign language",
  "Signo:": "Sign:",
  "💃 ¡OLÉ!": "💃 OLÉ!",
  "♪ ♫ ¡TACA-TÁ!": "♪ ♫ CLAP-CLAP!",
  "🍎 ¡MALABARES!": "🍎 JUGGLING!",
  "🎶 ¡A LA JOTA, JOTA DEL BOSQUE! 🎶": "🎶 DANCING THROUGH THE FOREST! 🎶",
  "🛴💨 ¡PATINETE SUPERSÓNICO!": "🛴💨 SUPERSONIC SCOOTER!",
  "🫧 ¡LLUVIA DE POMPAS GIGANTES!": "🫧 GIANT BUBBLE SHOWER!",
  "🥕 ¡CONFETI DE ZANAHORIAS! 🥕": "🥕 CARROT CONFETTI! 🥕",
  "✉ Mensaje:": "✉ Message:",
  "¡FIN! Colorín, colorado": "THE END! Happily ever after",
  "Escena del cuento": "Story scene",
  // Sign glyph labels
  COMER: "EAT",
  AYUDA: "HELP",
  GRACIAS: "THANKS",
  AMIGO: "FRIEND",
  FLORES: "FLOWERS",
  CASA: "HOUSE",
  CAMINO: "PATH",
  CESTA: "BASKET",
  "¡AY!": "OH!",
  HOLA: "HI",
  SIGNO: "SIGN",
};

export function tStage(esText) {
  if (!isEn() || !esText) return esText;
  return STAGE_EN[esText] ?? esText;
}

const RUNTIME_DIALOGUES_EN = {
  "¡Boing, boing! ¡Mi casa rebota!": "Boing, boing! My house is bouncing!",
  "¡Mmm... tejado con queso!": "Mmm... a cheesy roof!",
  "¡Uy, que veo el bosque al revés!": "Whoa, the whole forest is upside down!",
  "¡Fiesta disco en el bosque!": "Disco party in the forest!",
  "¡Laaaaa-laaaa-laaaa!": "Laaaaa-laaaa-laaaa!",
  "¡¿Sopa de calcetines?! ¡Qué risa!": "Sock soup?! What a laugh!",
  "¡Boing! ¡A rebotar en la gelatina!": "Boing! Let's bounce in the jello!",
  "¡Fiuuu! ¡La cesta ha despegado al espacio!": "Whooosh! The basket blasted off to space!",
  "¡Ñam! ¡Un atajo de chocolate con nubes dulces!": "Yum! A chocolate shortcut with marshmallow clouds!",
  "¡Olé! ¡Taconeo flamenco entre las flores!": "Olé! Flamenco dancing among the flowers!",
  "¡Tralalá! ¡Qué pirueta tan elegante!": "Tra-la-la! What an elegant twirl!",
  "¡Guau! ¡Soy una estrella del rock del bosque!": "Woof! I'm a forest rock star!",
  "¡Uy, que se me escapan las manzanas!": "Oops, the apples are getting away!",
  "¡A la jota, jota del bosque encantado!": "Singing and dancing through the enchanted forest!",
  "¡Zuuuum! ¡A toda pastilla por el sendero!": "Zoooom! Full speed down the trail!",
  "¡Ups! ¡La máquina se puso a lanzar pompas!": "Oops! The machine started blowing giant bubbles!",
  "¡Cuidado que se tambalea la torre de helado!": "Watch out, the ice-cream tower is wobbling!",
  "¡Jajaja! ¡Llueven zanahorias en la despedida!": "Hahaha! It's raining carrots at our goodbye!",
  "¡Hola, amigo!": "Hi, friend!",
  "¡Hola!": "Hi!",
  "Mmm...": "Hmm...",
};

/* =========================================================================
 * 7. TRADUCCIÓN DE TEXTOS DE CUENTOS (tStory)
 * ========================================================================= */
export function tStory(esText) {
  if (!isEn() || !esText) return esText;
  if (typeof esText !== "string") return esText;
  for (const map of storyMaps.values()) {
    if (Object.prototype.hasOwnProperty.call(map, esText)) {
      return map[esText];
    }
  }
  if (Object.prototype.hasOwnProperty.call(RUNTIME_DIALOGUES_EN, esText)) {
    return RUNTIME_DIALOGUES_EN[esText];
  }
  if (Object.prototype.hasOwnProperty.call(OPTIONS_EN, esText)) {
    return OPTIONS_EN[esText];
  }
  return esText;
}

export function formatLocalizedDetectiveErrors(errors) {
  const translated = errors.map((e) => tStory(e));
  if (translated.length === 1) return translated[0];
  return t("detective.multi", {
    n: translated.length,
    list: translated.map((e, i) => `${i + 1}) ${e}`).join(" "),
  });
}
