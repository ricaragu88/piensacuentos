/**
 * Motor de voz (archivos locales por cuento + Web Speech API)
 * y efectos de sonido alegres sintetizados con Web Audio API (0 € / 100 % offline).
 */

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

  pickSpanishVoice() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
    const list = window.speechSynthesis.getVoices() || this.voices;
    if (!list.length) return null;
    const esES = list.find((v) => /^es[-_]ES/i.test(v.lang));
    if (esES) return esES;
    const anyEs = list.find((v) => /^es/i.test(v.lang));
    return anyEs || list[0] || null;
  }

  /**
   * Reproduce un archivo de audio local del cuento si existe,
   * o lee el texto en voz alta con la voz del navegador.
   */
  async speak(text, { audioUrl = null, rate = 0.94, pitch = 1.05 } = {}) {
    if (!this.enabled) return { ok: true, mode: "muted" };
    this.stopSpeech();
    this.stopCharacterLines();
    const token = ++this._speakToken;
    this._speaking = true;
    if (this.onSpeechStatus) this.onSpeechStatus(true);

    if (audioUrl) {
      try {
        const audio = new Audio(audioUrl);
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
        reason:
          "Este navegador no incluye lectura automática en voz alta. Puedes leer el texto en pantalla o añadir audios grabados en la carpeta del cuento.",
      };
    }

    return new Promise((resolve) => {
      try {
        const cleanText = String(text).replace(/[🎨🔨🌱🏁]/g, "").trim();
        const utter = new SpeechSynthesisUtterance(cleanText);
        const voice = this.pickSpanishVoice();
        if (voice) utter.voice = voice;
        utter.lang = voice?.lang || "es-ES";
        utter.rate = rate;
        utter.pitch = pitch;

        utter.onstart = () => {
          if (token === this._speakToken) {
            this._speaking = true;
            if (this.onSpeechStatus) this.onSpeechStatus(true);
          }
        };
        utter.onend = () => {
          if (token === this._speakToken) {
            this._speaking = false;
            if (this.onSpeechStatus) this.onSpeechStatus(false);
          }
          resolve({ ok: true, mode: "speech" });
        };
        utter.onerror = () => {
          if (token === this._speakToken) {
            this._speaking = false;
            if (this.onSpeechStatus) this.onSpeechStatus(false);
          }
          resolve({
            ok: false,
            reason:
              "Tu equipo no tiene ninguna voz en español activada ahora mismo. Puedes seguir leyendo y jugando con total normalidad.",
          });
        };
        window.speechSynthesis.speak(utter);
      } catch {
        if (token === this._speakToken) {
          this._speaking = false;
          if (this.onSpeechStatus) this.onSpeechStatus(false);
        }
        resolve({
          ok: false,
          reason: "No se pudo iniciar la lectura en voz alta en este navegador.",
        });
      }
    });
  }

  /**
   * Reproduce la voz de un personaje (Leo, Sam, Nía o Lupo) cuando habla o piensa
   * durante la animación. Usa el MP3 neuronal de Azure AI Speech si existe en el manifiesto,
   * o cae a la voz del navegador para frases inventadas por el alumno en Nivel 2/3.
   */
  playCharacterLine(audioUrl, { text = "", actorId = "leo", speedScale = 1.25 } = {}) {
    if (!this.enabled || typeof window === "undefined") {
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

    // Respaldo con voz del navegador cuando el niño inventa su propia frase
    if (text && "speechSynthesis" in window) {
      const pitchByActor = { lupo: 0.76, sam: 1.0, leo: 1.12, nia: 1.24 };
      let settled = false;
      const done = new Promise((resolve) => {
        try {
          const clean = String(text).replace(/[🎨🔨🌱🏁]/g, "").trim();
          const utter = new SpeechSynthesisUtterance(clean);
          const voice = this.pickSpanishVoice();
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
    const caption = SOUND_CAPTIONS[name];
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
