/**
 * Motor de voz (archivos locales por cuento + Web Speech API)
 * y efectos de sonido alegres sintetizados con Web Audio API (0 € / 100 % offline).
 */

import { isEn, t, SOUND_CAPTIONS_EN } from "./i18n.js";

export const SOUND_CAPTIONS = {
  "Narración": "📖 [Comienza la narración del cuento]",
  inicio: "📖 [Comienza la escena]",
  "atar paja": "🌾 [Sonido: atando paja — ¡crish, crash!]",
  Martillo: "🔨 [Sonido: martillo — ¡toc, toc, toc!]",
  Barro: "🧱 [Sonido: moldeando barro — ¡plof, plof!]",
  Plantar: "🌱 [Sonido: plantando flores — ¡chof, chof!]",
  "Pasos suaves": "🐾 [Sonido: pasos suaves por el bosque]",
  "música de Leo": "🥁 [Música: tambor alegre de Leo — ¡pom, pom, pom!]",
  puerta: "🚪 [Sonido: puerta cerrándose — ¡PLAM!]",
  mensaje: "📬 [Sonido: mensaje enviado — ¡ding!]",
  Piscina: "💦 [Sonido: agua llenando la piscina — ¡splish, splash!]",
  "celebración": "🎉 [Música: fanfarria de celebración — ¡ta-chán!]",
  "Pato de goma": "🦆 [Sonido: pato de goma — ¡CUAC, CUAC!]",
  "Boing gelatina": "🍮 [Sonido: rebote de gelatina — ¡BOING, BOING!]",
  "Ovni Marte": "🛸 [Sonido: platillo volante espacial — ¡wiii-uuu!]",
  "Música disco": "🕺 [Música: ritmo disco de fiesta — ¡chunda, chunda!]",
  "Ópera": "🎭 [Música: canto de ópera — ¡LAAAA-LAAAA!]",
  Mareo: "🌀 [Sonido: giro loco — ¡wiuuu!]",
  Cesta: "🧺 [Sonido: preparando la cesta de merienda]",
  "Recoger flor": "🌸 [Sonido: recogiendo una flor del sendero — ¡plin!]",
  "Viento oscuro": "🌬️ [Sonido: viento del atajo oscuro — ¡uuuuuh!]",
  "Gruñido": "🐺 [Sonido: gruñido del lobo — ¡grrrr!]",
  Barriga: "😋 [Sonido: rugido de barriga con hambre — ¡gluglú!]",
  Descubrimiento: "💡 [Sonido: ¡ajá! pista visual descubierta — ¡clin!]",
  Signo: "🤟 [Sonido suave: nuevo signo en lengua de signos — ¡tilín!]",
  Recuerdo: "✨ [Música suave: recuerdo de la pata curada]",
  Invento: "⚙️ [Sonido: invento de la Abuela en marcha — ¡clic, clac, zum!]",
  Merienda: "🫖 [Sonido: repartiendo la merienda — ¡tintín!]",
  Cohete: "🚀 [Sonido: cesta cohete despegando — ¡fiuuuu!]",
  Flamenco: "💃 [Música: palmas y taconeo flamenco — ¡olé!]",
  Ballet: "🩰 [Música: cajita de música de ballet — ¡tilín, tilón!]",
  Malabares: "🍎 [Sonido: malabares con manzanas — ¡boing, plop!]",
  Jota: "🎶 [Música: ritmo alegre de jota aragonesa]",
  Pompas: "🫧 [Sonido: pompas gigantes — ¡pop, pop, pop!]",
};

class SoundAndSpeechEngine {
  constructor() {
    this.enabled = true;
    this.audioCtx = null;
    this.currentAudio = null;
    this._speaking = false;
    this._speakToken = 0;
    this.activeLineAudios = new Set();
    this.voices = [];
    this.onSpeechStatus = null;
    this.onSoundCaption = null;

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const loadVoices = () => {
        this.voices = window.speechSynthesis.getVoices() || [];
      };
      loadVoices();
      window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
    }
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
    if (!this.enabled) this.stopAll();
  }

  ensureCtx() {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      this.audioCtx = new Ctx();
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  isSpeaking() {
    if (this._speaking) return true;
    if (this.currentAudio && !this.currentAudio.paused && !this.currentAudio.ended) return true;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      return Boolean(window.speechSynthesis.speaking);
    }
    return false;
  }

  stopCharacterLines() {
    for (const audio of this.activeLineAudios) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignorar
      }
    }
    this.activeLineAudios.clear();
  }

  stopSpeech() {
    this._speakToken++;
    this._speaking = false;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignorar
      }
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // Ignorar
      }
      this.currentAudio = null;
    }
    if (this.onSpeechStatus) this.onSpeechStatus(false);
  }

  stopAll() {
    this.stopSpeech();
    this.stopCharacterLines();
  }

  pickVoice(lang = "es") {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const list = window.speechSynthesis.getVoices() || this.voices;
    if (!list.length) return null;
    if (lang === "en") {
      const enUS = list.find((v) => /^en[-_]US/i.test(v.lang));
      if (enUS) return enUS;
      const enGB = list.find((v) => /^en[-_]GB/i.test(v.lang));
      if (enGB) return enGB;
      return list.find((v) => /^en/i.test(v.lang)) || null;
    }
    const esES = list.find((v) => /^es[-_]ES/i.test(v.lang));
    if (esES) return esES;
    const anyEs = list.find((v) => /^es/i.test(v.lang));
    return anyEs || list[0] || null;
  }

  pickSpanishVoice() {
    return this.pickVoice("es");
  }

  /**
   * Reproduce un archivo de audio local del cuento si existe,
   * o lee el texto en voz alta con la voz del navegador.
   */
  async speak(text, { audioUrl = null, rate = 0.94, pitch = 1.05, lang = null } = {}) {
    const activeLang = lang || (isEn() ? "en" : "es");
    if (!this.enabled) return { ok: true, mode: "muted" };
    this.stopSpeech();
    this.stopCharacterLines();
    const token = ++this._speakToken;
    this._speaking = true;
    if (this.onSpeechStatus) this.onSpeechStatus(true);

    // Las voces pregeneradas de estudio son en español: solo se reproducen en modo ES
    const effectiveAudioUrl = activeLang === "es" ? audioUrl : null;
    if (effectiveAudioUrl) {
      try {
        const audio = new Audio(effectiveAudioUrl);
        this.currentAudio = audio;
        const finishAudio = () => {
          if (this.currentAudio === audio) this.currentAudio = null;
          if (token === this._speakToken) {
            this._speaking = false;
            if (this.onSpeechStatus) this.onSpeechStatus(false);
          }
        };
        audio.addEventListener("ended", finishAudio, { once: true });
        audio.addEventListener("error", finishAudio, { once: true });
        await audio.play();
        if (token !== this._speakToken) {
          audio.pause();
          return { ok: true, mode: "stopped" };
        }
        return { ok: true, mode: "file" };
      } catch {
        this.currentAudio = null;
        if (token !== this._speakToken) return { ok: true, mode: "stopped" };
        // Cae suavemente a la voz del navegador
      }
    }

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      if (token === this._speakToken) {
        this._speaking = false;
        if (this.onSpeechStatus) this.onSpeechStatus(false);
      }
      return {
        ok: false,
        reason: t("speech.no_api"),
      };
    }

    return new Promise((resolve) => {
      let finished = false;
      const done = (result) => {
        if (finished) return;
        finished = true;
        if (token === this._speakToken) {
          this._speaking = false;
          if (this.onSpeechStatus) this.onSpeechStatus(false);
        }
        resolve(result);
      };
      try {
        const cleanText = String(text).replace(/[🎨🔨🌱🏁⚑🧺🌸🐺⚙️🫖🤟]/g, "").trim();
        const utter = new SpeechSynthesisUtterance(cleanText);
        const voice = this.pickVoice(activeLang);
        if (!voice && (activeLang === "en" || (window.speechSynthesis.getVoices() || []).length === 0)) {
          done({
            ok: false,
            reason: t("speech.no_voice_es"),
          });
          return;
        }
        if (voice) utter.voice = voice;
        utter.lang = voice?.lang || (activeLang === "en" ? "en-US" : "es-ES");
        utter.rate = rate;
        utter.pitch = pitch;

        utter.onstart = () => {
          if (token === this._speakToken) {
            this._speaking = true;
            if (this.onSpeechStatus) this.onSpeechStatus(true);
          }
        };
        utter.onend = () => done({ ok: true, mode: activeLang === "en" ? "speech-en" : "speech" });
        utter.onerror = () =>
          done({
            ok: false,
            reason: t("speech.err"),
          });
        window.speechSynthesis.speak(utter);
      } catch {
        done({
          ok: false,
          reason: t("speech.start_err"),
        });
      }
    });
  }

  /**
   * Reproduce la voz de un personaje (Leo, Sam, Nía o Lupo) cuando habla o piensa
   * durante la animación. Usa el MP3 neuronal de Azure AI Speech si existe en el manifiesto,
   * o cae a la voz del navegador para frases inventadas por el alumno en Nivel 2/3.
   * En modo EN desactiva las voces pregeneradas en español para no mezclar idiomas.
   */
  playCharacterLine(audioUrl, { text = "", actorId = "leo", speedScale = 1.25 } = {}) {
    if (!this.enabled || typeof window === "undefined" || isEn()) {
      return { done: Promise.resolve(), stop: () => {} };
    }

    // Ritmo suave acorde a la velocidad elegida (Despacio / Normal / Rápido)
    const playbackRate = speedScale >= 1.7 ? 0.88 : speedScale <= 0.75 ? 1.15 : 1.0;

    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.playbackRate = playbackRate;
      this.activeLineAudios.add(audio);

      let settled = false;
      let finishFn = () => {};
      const cleanup = () => {
        if (settled) return;
        settled = true;
        this.activeLineAudios.delete(audio);
        finishFn();
      };

      const done = new Promise((resolve) => {
        finishFn = resolve;
        audio.addEventListener("ended", cleanup, { once: true });
        audio.addEventListener("error", cleanup, { once: true });
        audio.play().catch(cleanup);
      });

      const stop = () => {
        try {
          audio.pause();
          audio.currentTime = 0;
        } catch {
          // Ignorar
        }
        cleanup();
      };

      return { done, stop };
    }

    // Respaldo con voz del navegador cuando el niño inventa su propia frase o aún no hay MP3
    if (text && "speechSynthesis" in window) {
      const voice = this.pickSpanishVoice();
      if (!voice && (window.speechSynthesis.getVoices() || []).length === 0) {
        return { done: Promise.resolve(), stop: () => {} };
      }
      const pitchByActor = {
        lupo: 0.76,
        sam: 1.0,
        leo: 1.12,
        nia: 1.24,
        caperucita: 1.26,
        mama: 1.08,
        abuela: 0.96,
        lobo: 0.74,
      };
      let settled = false;
      const done = new Promise((resolve) => {
        try {
          const clean = String(text).replace(/[🎨🔨🌱🏁🧺🌸🐺⚙️🫖🤟]/g, "").trim();
          const utter = new SpeechSynthesisUtterance(clean);
          if (voice) utter.voice = voice;
          utter.lang = voice?.lang || "es-ES";
          utter.rate = playbackRate;
          utter.pitch = pitchByActor[actorId] ?? 1.05;
          const finish = () => {
            if (settled) return;
            settled = true;
            resolve();
          };
          utter.onend = finish;
          utter.onerror = finish;
          window.speechSynthesis.speak(utter);
        } catch {
          resolve();
        }
      });
      return {
        done,
        stop: () => {
          try {
            window.speechSynthesis.cancel();
          } catch {
            // Ignorar
          }
        },
      };
    }

    return { done: Promise.resolve(), stop: () => {} };
  }

  /**
   * Efectos sonoros suaves y amigables (sin archivos externos obligatorios)
   */
  playEffect(name) {
    // Emitir subtítulo visual ANTES de comprobar el audio para que funcione incluso con sonido apagado
    const caption = (isEn() ? SOUND_CAPTIONS_EN[name] : null) || SOUND_CAPTIONS[name];
    if (caption && this.onSoundCaption) {
      this.onSoundCaption(caption, name);
    }

    const ctx = this.ensureCtx();
    if (!ctx) return 0;

    const now = ctx.currentTime;
    const tone = (freq, start, dur, type = "sine", vol = 0.14, slideTo = null) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    const noiseBurst = (start, dur, filterFreq = 1200, vol = 0.09) => {
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = filterFreq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
    };

    switch (name) {
      case "snap":
        tone(520, now, 0.06, "triangle", 0.12, 740);
        return 70;
      case "Narración":
      case "inicio":
        tone(392, now, 0.14, "triangle", 0.12);
        tone(523.25, now + 0.12, 0.16, "triangle", 0.14);
        tone(659.25, now + 0.26, 0.24, "triangle", 0.15);
        return 520;
      case "atar paja":
        noiseBurst(now, 0.16, 2200, 0.11);
        noiseBurst(now + 0.14, 0.12, 1800, 0.08);
        return 280;
      case "Martillo":
        tone(220, now, 0.08, "square", 0.12, 110);
        noiseBurst(now, 0.05, 900, 0.12);
        tone(240, now + 0.15, 0.08, "square", 0.11, 115);
        return 260;
      case "Barro":
        tone(180, now, 0.12, "sine", 0.14, 100);
        tone(140, now + 0.1, 0.12, "sine", 0.12, 230);
        return 240;
      case "Plantar":
        tone(440, now, 0.09, "sine", 0.11, 620);
        tone(660, now + 0.09, 0.14, "sine", 0.12, 880);
        return 240;
      case "Pasos suaves":
        tone(150, now, 0.07, "sine", 0.11, 80);
        tone(170, now + 0.13, 0.07, "sine", 0.09, 85);
        return 220;
      case "música de Leo": {
        const notes = [523.25, 659.25, 783.99, 659.25, 880, 783.99];
        notes.forEach((f, idx) => {
          tone(f, now + idx * 0.13, 0.12, "triangle", 0.13);
          if (idx % 2 === 0) tone(130, now + idx * 0.13, 0.08, "sine", 0.13, 75);
        });
        return 840;
      }
      case "puerta":
        tone(120, now, 0.12, "sawtooth", 0.13, 55);
        noiseBurst(now, 0.08, 450, 0.14);
        return 180;
      case "mensaje":
        tone(660, now, 0.09, "sine", 0.12);
        tone(880, now + 0.09, 0.15, "sine", 0.13);
        return 250;
      case "Piscina":
        noiseBurst(now, 0.22, 1600, 0.1);
        tone(400, now + 0.05, 0.15, "sine", 0.1, 720);
        tone(560, now + 0.16, 0.16, "sine", 0.1, 840);
        return 340;
      case "celebración": {
        const chord = [523.25, 659.25, 783.99, 1046.5];
        chord.forEach((f, i) => tone(f, now + i * 0.1, 0.3, "triangle", 0.14));
        return 680;
      }
      case "Pato de goma":
        tone(680, now, 0.11, "sawtooth", 0.13, 390);
        tone(720, now + 0.15, 0.13, "sawtooth", 0.13, 360);
        return 340;
      case "Boing gelatina":
        tone(180, now, 0.18, "sine", 0.16, 520);
        tone(520, now + 0.16, 0.16, "sine", 0.14, 240);
        tone(240, now + 0.3, 0.15, "sine", 0.12, 460);
        return 480;
      case "Ovni Marte":
        tone(420, now, 0.16, "sine", 0.12, 880);
        tone(880, now + 0.16, 0.16, "sine", 0.12, 340);
        tone(340, now + 0.32, 0.18, "sine", 0.12, 920);
        return 520;
      case "Música disco": {
        const disco = [330, 440, 523.25, 659.25, 523.25, 784, 659.25];
        disco.forEach((f, i) => {
          tone(f, now + i * 0.1, 0.09, "square", 0.09);
          tone(110, now + i * 0.1, 0.06, "triangle", 0.11);
        });
        return 760;
      }
      case "Ópera":
        tone(440, now, 0.22, "triangle", 0.15, 587);
        tone(587, now + 0.22, 0.25, "triangle", 0.16, 880);
        tone(880, now + 0.47, 0.3, "sine", 0.14, 784);
        return 800;
      case "Mareo":
        tone(620, now, 0.12, "triangle", 0.13, 280);
        tone(280, now + 0.12, 0.12, "triangle", 0.13, 660);
        tone(660, now + 0.24, 0.16, "triangle", 0.13, 240);
        return 440;
      case "Cesta":
        noiseBurst(now, 0.1, 1700, 0.08);
        tone(480, now + 0.06, 0.12, "triangle", 0.11, 620);
        return 240;
      case "Recoger flor":
        tone(587.33, now, 0.09, "sine", 0.12, 783.99);
        tone(880, now + 0.09, 0.14, "sine", 0.12, 1046.5);
        return 260;
      case "Viento oscuro":
        noiseBurst(now, 0.32, 620, 0.1);
        tone(220, now, 0.3, "sine", 0.09, 145);
        return 360;
      case "Gruñido":
        tone(125, now, 0.18, "sawtooth", 0.12, 82);
        noiseBurst(now + 0.04, 0.22, 420, 0.1);
        tone(110, now + 0.18, 0.16, "sawtooth", 0.1, 76);
        return 380;
      case "Barriga":
        tone(160, now, 0.14, "sine", 0.12, 110);
        tone(115, now + 0.14, 0.16, "sine", 0.12, 185);
        tone(170, now + 0.3, 0.14, "sine", 0.11, 105);
        return 460;
      case "Descubrimiento":
        tone(523.25, now, 0.1, "triangle", 0.13);
        tone(783.99, now + 0.1, 0.12, "triangle", 0.14);
        tone(1046.5, now + 0.22, 0.2, "sine", 0.14);
        return 440;
      case "Signo":
        tone(659.25, now, 0.11, "sine", 0.12);
        tone(880, now + 0.11, 0.16, "sine", 0.12);
        return 300;
      case "Recuerdo": {
        const arp = [440, 554.37, 659.25, 880];
        arp.forEach((f, i) => tone(f, now + i * 0.12, 0.22, "sine", 0.1));
        return 560;
      }
      case "Invento":
        tone(330, now, 0.07, "square", 0.08, 440);
        tone(440, now + 0.09, 0.07, "square", 0.08, 550);
        noiseBurst(now + 0.16, 0.12, 2000, 0.07);
        tone(660, now + 0.22, 0.14, "triangle", 0.12, 880);
        return 400;
      case "Merienda":
        tone(740, now, 0.09, "sine", 0.11);
        tone(987.77, now + 0.1, 0.14, "sine", 0.12);
        return 280;
      case "Cohete":
        noiseBurst(now, 0.42, 1400, 0.11);
        tone(240, now, 0.42, "sawtooth", 0.1, 980);
        return 480;
      case "Flamenco": {
        const palmas = [0, 0.12, 0.24, 0.4, 0.52];
        palmas.forEach((t) => noiseBurst(now + t, 0.06, 2600, 0.12));
        tone(440, now + 0.05, 0.15, "triangle", 0.12, 466.16);
        tone(466.16, now + 0.28, 0.18, "triangle", 0.12, 587.33);
        return 620;
      }
      case "Ballet": {
        const notes = [783.99, 987.77, 1174.66, 987.77, 1318.51];
        notes.forEach((f, i) => tone(f, now + i * 0.12, 0.16, "sine", 0.11));
        return 660;
      }
      case "Malabares":
        tone(420, now, 0.1, "sine", 0.12, 620);
        tone(520, now + 0.14, 0.1, "sine", 0.12, 740);
        tone(620, now + 0.28, 0.12, "sine", 0.12, 860);
        return 440;
      case "Jota": {
        const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 783.99];
        notes.forEach((f, i) => {
          tone(f, now + i * 0.1, 0.09, "triangle", 0.12);
          noiseBurst(now + i * 0.1, 0.04, 2800, 0.07);
        });
        return 660;
      }
      case "Pompas":
        tone(420, now, 0.08, "sine", 0.11, 780);
        tone(540, now + 0.12, 0.08, "sine", 0.11, 920);
        tone(660, now + 0.24, 0.09, "sine", 0.11, 1080);
        return 380;
      case "error":
        tone(300, now, 0.14, "sawtooth", 0.09, 210);
        tone(210, now + 0.15, 0.18, "sawtooth", 0.09, 160);
        return 340;
      default:
        tone(520, now, 0.1, "sine", 0.11);
        return 120;
    }
  }
}

export const soundEngine = new SoundAndSpeechEngine();
