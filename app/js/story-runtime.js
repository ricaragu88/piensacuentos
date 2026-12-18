/**
 * Intérprete en vivo de bloques de Piensacuentos.
 * Ejecuta scripts en paralelo por personaje, resalta el bloque activo en pantalla,
 * muestra contadores de bucle en directo y dispara mensajes/eventos entre personajes.
 */

import { soundEngine } from "./speech-audio.js";
import { isEn, t, tOption, tStory } from "./i18n.js";

export class StoryRuntime {
  constructor({ onStageUpdate, onHighlightBlock, onLog, onStepWait, onFinish }) {
    this.onStageUpdate = onStageUpdate;
    this.onHighlightBlock = onHighlightBlock;
    this.onLog = onLog;
    this.onStepWait = onStepWait;
    this.onFinish = onFinish;
    this.runToken = 0;
    this.running = false;
    this.state = null;
    this.receivers = new Map(); // message -> Array<{ actorId, blocks }>
    this.activeHighlights = new Set();
    this.stepMode = false;
    this.isPausedForStep = false;
    this._stepQueue = [];
    this._activeStep = null;
    this.dialogueManifest = null;
    this.voiceSpeedScale = 1.25;
  }

  resolveDialogueUrl(actorId, text) {
    if (isEn() || !this.dialogueManifest || !text) return null;
    const clean = String(text).trim();
    return (
      this.dialogueManifest.byActorText?.[`${actorId}|${clean}`] ||
      this.dialogueManifest.byText?.[clean] ||
      null
    );
  }

  _clearStepWaiters() {
    if (this._activeStep) {
      const fn = this._activeStep.resolve;
      this._activeStep = null;
      fn();
    }
    while (this._stepQueue.length) {
      const item = this._stepQueue.shift();
      item.resolve();
    }
    this.isPausedForStep = false;
    this.onStepWait?.(null);
  }

  _pumpStepQueue() {
    if (this._activeStep) return;
    while (this._stepQueue.length) {
      const next = this._stepQueue.shift();
      if (this.isCancelled(next.token) || !this.stepMode) {
        next.resolve();
        continue;
      }
      this._activeStep = next;
      this.isPausedForStep = true;
      this.onStepWait?.(next.info);
      return;
    }
    this.isPausedForStep = false;
    this.onStepWait?.(null);
  }

  waitForNextStep(info, token) {
    if (!this.stepMode || this.isCancelled(token)) return Promise.resolve();
    return new Promise((resolve) => {
      this._stepQueue.push({ info, token, resolve });
      this._pumpStepQueue();
    });
  }

  async pauseOrSleep(ms, stepInfo, token) {
    if (this.stepMode && stepInfo) {
      await this.waitForNextStep(stepInfo, token);
    } else {
      await this.sleep(ms, token);
    }
  }

  advanceStep() {
    if (!this._activeStep) return;
    soundEngine.stopCharacterLines();
    const current = this._activeStep;
    this._activeStep = null;
    current.resolve();
    this._pumpStepQueue();
  }

  finishStepsFast() {
    this.stepMode = false;
    this._clearStepWaiters();
  }

  stop() {
    this.runToken++;
    this.running = false;
    this.stepMode = false;
    this.activeHighlights.clear();
    this._clearStepWaiters();
    this.onHighlightBlock?.(null, null);
    soundEngine.stopAll();
  }

  isCancelled(token) {
    return token !== this.runToken;
  }

  sleep(ms, token) {
    return new Promise((resolve) => {
      let remaining = Math.max(40, ms);
      let lastTick = Date.now();
      const interval = window.setInterval(() => {
        if (this.isCancelled(token)) {
          window.clearInterval(interval);
          resolve();
          return;
        }
        const now = Date.now();
        const dt = now - lastTick;
        lastTick = now;
        if (!this.isPausedForStep) {
          remaining -= dt;
          if (remaining <= 0) {
            window.clearInterval(interval);
            resolve();
          }
        }
      }, 40);
    });
  }

  evaluateCondition(condition) {
    const p = this.state.props;
    switch (condition) {
      case "casa de paja terminada":
        return (p.paja || 0) >= 3;
      case "casa de madera terminada":
        return (p.madera || 0) >= 3;
      case "casa terminada":
        return (p.ladrillo || 0) >= 2;
      case "tejado lleno de plantas":
        return (p.ladrillo || 0) >= 4;
      case "piscina llena":
        return (p.piscina || 0) >= 3;
      case "sin prejuicios":
        return Boolean(p.sinPrejuicios);
      case "camino de flores":
        return Boolean(p.caminoFlores);
      case "el lobo tiene hambre":
        return Boolean(p.loboHambriento);
      case "cesta llena de flores":
        return (p.floresRecogidas || 0) >= 3;
      case "merienda lista":
        return (p.inventoProgreso || 0) >= 3;
      case "signo amigo aprendido":
        return (p.practicaAmigo || 0) >= 3;
      default:
        return true;
    }
  }

  async runScene({
    initialState,
    scriptsByActor,
    speedScale = 1.25,
    stepMode = false,
    dialogueManifest = null,
  }) {
    this.stop();
    const token = ++this.runToken;
    this.running = true;
    this.stepMode = Boolean(stepMode);
    this.dialogueManifest = dialogueManifest || null;
    this.voiceSpeedScale = this.stepMode ? 1.0 : speedScale;
    this.state = structuredClone(initialState);
    this.receivers.clear();
    this.onStageUpdate?.(this.state);

    const effectiveScale = this.stepMode ? 0.24 : speedScale;
    const flagThreads = [];

    for (const [actorId, blocks] of Object.entries(scriptsByActor)) {
      if (!Array.isArray(blocks) || blocks.length === 0) continue;
      const first = blocks[0];
      if (first.type === "when_receive") {
        const msg = first.message || "venid hermanos";
        if (!this.receivers.has(msg)) this.receivers.set(msg, []);
        this.receivers.get(msg).push({ actorId, blocks: blocks.slice(1) });
      } else {
        const body = first.type === "when_flag" ? blocks.slice(1) : blocks;
        flagThreads.push(this.execList(actorId, body, token, effectiveScale));
      }
    }

    await Promise.all(flagThreads);

    if (!this.isCancelled(token)) {
      this.running = false;
      this.stepMode = false;
      this._clearStepWaiters();
      this.onHighlightBlock?.(null, null);
      this.onFinish?.(this.state);
    }
  }

  async execList(actorId, blocks, token, speedScale) {
    for (const block of blocks) {
      if (this.isCancelled(token)) return;
      if (block.type === "slot") continue;
      await this.execBlock(actorId, block, token, speedScale);
    }
  }

  async execBlock(actorId, block, token, speedScale) {
    if (this.isCancelled(token)) return;
    this.onHighlightBlock?.(block.uid, null);

    const ch = this.state.characters?.[actorId];
    const emit = () => this.onStageUpdate?.(this.state);

    switch (block.type) {
      case "set_backdrop": {
        this.state.backdrop = block.backdrop || "Bosque";
        if (this.state.backdrop === "Planeta Marte") {
          this.state.props.locuraUsada = "marte";
          soundEngine.playEffect("Ovni Marte");
        }
        emit();
        await this.pauseOrSleep(
          420 * speedScale,
          { actorId, label: t("rt.backdrop"), text: tOption(this.state.backdrop) },
          token
        );
        break;
      }

      case "show": {
        if (ch) {
          ch.visible = true;
          emit();
        }
        await this.sleep(240 * speedScale, token);
        break;
      }

      case "hide": {
        if (ch) {
          ch.visible = false;
          ch.bubble = null;
          emit();
        }
        await this.sleep(160 * speedScale, token);
        break;
      }

      case "go_to": {
        if (ch) {
          ch.x = Number(block.x ?? 0);
          ch.y = Number(block.y ?? 0);
          emit();
        }
        await this.sleep(180 * speedScale, token);
        break;
      }

      case "move_steps": {
        if (ch) {
          ch.x = Number(ch.x || 0) + Number(block.steps ?? 20);
          emit();
        }
        await this.sleep(260 * speedScale, token);
        break;
      }

      case "glide": {
        if (ch) {
          const steps = 10;
          const totalMs = Math.max(350, Number(block.seconds ?? 1.5) * 1000 * speedScale);
          const startX = Number(ch.x || 0);
          const startY = Number(ch.y || 0);
          const destX = Number(block.x ?? 120);
          const destY = Number(block.y ?? startY);
          for (let i = 1; i <= steps; i++) {
            if (this.isCancelled(token)) return;
            const t = i / steps;
            ch.x = startX + (destX - startX) * t;
            ch.y = startY + (destY - startY) * t;
            emit();
            await this.sleep(totalMs / steps, token);
          }
        }
        break;
      }

      case "set_costume": {
        if (ch) {
          ch.costume = block.costume || "normal";
          if (ch.costume === "fiesta") {
            this.state.props.locuraUsada = "fiesta";
            soundEngine.playEffect("Música disco");
          }
          emit();
        }
        await this.sleep(280 * speedScale, token);
        break;
      }

      case "say":
      case "think": {
        if (ch) {
          ch.visible = true;
          const rawText = block.text || "";
          const lineText = block._customText ? rawText : tStory(rawText);
          ch.bubble = {
            text: lineText,
            mode: block.type === "think" ? "think" : "say",
            sign: block.sign || null,
          };
          if (/calcetines|marciano|galleta|volador|chocolate espacial|croqueta voladora|socks|martian|cookie|flying|space chocolate/i.test(rawText) ||
              /socks|martian|cookie|flying|space chocolate/i.test(lineText)) {
            this.state.props.locuraUsada = "frase-loca";
            soundEngine.playEffect("Boing gelatina");
          }
          emit();
          const lineUrl = this.resolveDialogueUrl(actorId, rawText);
          const voice = soundEngine.playCharacterLine(lineUrl, {
            text: lineText,
            actorId,
            speedScale: this.voiceSpeedScale,
          });
          const waitMs = Math.max(900, Number(block.seconds ?? 2) * 1000 * speedScale);
          if (this.stepMode) {
            await this.waitForNextStep(
              {
                actorId,
                label: block.type === "think" ? t("rt.think") : t("rt.say"),
                text: lineText,
              },
              token
            );
            voice.stop();
          } else {
            const voiceCap = Math.max(waitMs + 2800, 6000);
            await Promise.all([
              this.sleep(waitMs, token),
              Promise.race([voice.done, this.sleep(voiceCap, token)]),
            ]);
          }
          if (!this.isCancelled(token)) {
            ch.bubble = null;
            emit();
          }
        }
        break;
      }

      case "wait": {
        const secs = Math.max(0, Number(block.seconds ?? 1));
        this.onHighlightBlock?.(block.uid, block.waitFor ? `⏳ ${tStory(block.waitFor)}` : `${secs} s`);
        await this.sleep(secs * 1000 * speedScale, token);
        break;
      }

      case "play_sound": {
        const sfx = block.sound || "Narración";
        soundEngine.playEffect(sfx);
        if (sfx === "Pato de goma") {
          this.state.props.patoGoma = true;
          this.state.props.locuraUsada = "pato";
          emit();
          await this.pauseOrSleep(480 * speedScale, { actorId, label: t("rt.sound"), text: tOption(sfx) }, token);
        } else if (sfx === "Música disco" || sfx === "Ópera" || sfx === "Boing gelatina") {
          this.state.props.locuraUsada = "sonido-loco";
          await this.pauseOrSleep(420 * speedScale, { actorId, label: t("rt.sound"), text: tOption(sfx) }, token);
        } else {
          await this.sleep(260 * speedScale, token);
        }
        break;
      }

      case "play_sound_until": {
        const sfx = block.sound || "música de Leo";
        const ms = soundEngine.playEffect(sfx);
        await this.pauseOrSleep(Math.max(400, ms), { actorId, label: t("rt.plays"), text: tOption(sfx) }, token);
        break;
      }

      case "broadcast": {
        const msg = block.message || "venid hermanos";
        soundEngine.playEffect("mensaje");
        this.state.props.mensajeActivo = msg;
        emit();
        const targets = this.receivers.get(msg) || [];
        if (this.stepMode) {
          await this.waitForNextStep({ actorId, label: t("rt.broadcast"), text: tOption(msg) }, token);
          if (!this.isCancelled(token)) {
            this.state.props.mensajeActivo = null;
            emit();
          }
          const jobs = targets.map((t) => this.execList(t.actorId, t.blocks, token, speedScale));
          await Promise.all(jobs);
        } else {
          const jobs = targets.map((t) => this.execList(t.actorId, t.blocks, token, speedScale));
          await this.sleep(600 * speedScale, token);
          if (!this.isCancelled(token)) {
            this.state.props.mensajeActivo = null;
            emit();
          }
          await Promise.all(jobs);
        }
        break;
      }

      case "repeat": {
        const times = Math.max(0, Math.min(12, Math.round(Number(block.times ?? 3))));
        for (let i = 1; i <= times; i++) {
          if (this.isCancelled(token)) return;
          this.onHighlightBlock?.(block.uid, `${i}/${times}`);
          await this.execList(actorId, block.children || [], token, speedScale);
        }
        break;
      }

      case "repeat_until": {
        const maxGuard = 6;
        let count = 0;
        while (!this.evaluateCondition(block.condition) && count < maxGuard) {
          if (this.isCancelled(token)) return;
          count++;
          this.onHighlightBlock?.(block.uid, t("rt.step_count", { n: count }));
          await this.execList(actorId, block.children || [], token, speedScale);
        }
        break;
      }

      case "forever": {
        // En modo cuento educativo ejecuta 3 vueltas suaves para mostrar el bucle continuo sin colgar el escenario
        for (let i = 1; i <= 3; i++) {
          if (this.isCancelled(token)) return;
          this.onHighlightBlock?.(block.uid, `∞ #${i}`);
          await this.execList(actorId, block.children || [], token, speedScale);
        }
        break;
      }

      case "if_else": {
        const branch = this.evaluateCondition(block.condition)
          ? block.children || []
          : block.elseChildren || [];
        this.onHighlightBlock?.(block.uid, this.evaluateCondition(block.condition) ? t("rt.yes") : t("rt.no"));
        await this.sleep(240 * speedScale, token);
        await this.execList(actorId, branch, token, speedScale);
        break;
      }

      case "custom_action": {
        await this.execCustomAction(actorId, block.action, token, speedScale);
        break;
      }

      case "stop_all": {
        soundEngine.playEffect("celebración");
        this.state.props.celebracion = true;
        this.state.props.musica = false;
        emit();
        await this.sleep(500, token);
        this.running = false;
        break;
      }

      default:
        break;
    }
  }

  async execCustomAction(actorId, action, token, speedScale) {
    const p = this.state.props;
    const ch = this.state.characters?.[actorId];
    const emit = () => this.onStageUpdate?.(this.state);

    const actionLabel = tOption(action);
    const step = (text) => ({ actorId, label: t("rt.action"), text: text === action ? actionLabel : text });

    switch (action) {
      case "construir casa de paja":
        p.paja = Math.min(3, (p.paja || 0) + 1);
        emit();
        await this.pauseOrSleep(360 * speedScale, step(`${actionLabel} (${p.paja}/3)`), token);
        break;
      case "construir casa de madera":
        if (ch) ch.costume = "construyendo";
        p.madera = Math.min(3, (p.madera || 0) + 1);
        emit();
        await this.pauseOrSleep(360 * speedScale, step(`${actionLabel} (${p.madera}/3)`), token);
        break;
      case "hacer ladrillo ecológico":
        p.ladrillosHechos = (p.ladrillosHechos || 0) + 1;
        p.ladrillo = Math.max(p.ladrillo || 0, 1);
        emit();
        await this.sleep(200 * speedScale, token);
        break;
      case "construir casa":
        p.ladrillo = Math.min(2, Math.max(1, (p.ladrillo || 0) + 1));
        emit();
        await this.pauseOrSleep(360 * speedScale, step(action), token);
        break;
      case "poner planta en tejado":
        p.ladrillo = Math.min(4, Math.max(3, (p.ladrillo || 2) + 1));
        emit();
        await this.pauseOrSleep(340 * speedScale, step(action), token);
        break;
      case "tocar música":
        if (ch) ch.costume = "musica";
        p.musica = true;
        emit();
        await this.pauseOrSleep(240 * speedScale, step(action), token);
        break;
      case "cerrar puerta":
        p.puerta = "cerrada";
        soundEngine.playEffect("puerta");
        emit();
        await this.pauseOrSleep(360 * speedScale, step(action), token);
        break;
      case "abrir puerta":
        p.puerta = "abierta";
        soundEngine.playEffect("snap");
        emit();
        await this.pauseOrSleep(320 * speedScale, step(action), token);
        break;
      case "servir limonada":
        p.limonada = true;
        soundEngine.playEffect("Plantar");
        emit();
        await this.pauseOrSleep(360 * speedScale, step(action), token);
        break;
      case "construir estructura":
        p.casaLupo = { ...(p.casaLupo || {}), estructura: true };
        soundEngine.playEffect("Martillo");
        emit();
        await this.pauseOrSleep(420 * speedScale, step(action), token);
        break;
      case "decorar con arte":
        p.casaLupo = { ...(p.casaLupo || {}), arte: true };
        soundEngine.playEffect("música de Leo");
        emit();
        await this.pauseOrSleep(420 * speedScale, step(action), token);
        break;
      case "plantar flores":
        p.casaLupo = { ...(p.casaLupo || {}), jardin: true };
        soundEngine.playEffect("Plantar");
        emit();
        await this.pauseOrSleep(420 * speedScale, step(action), token);
        break;
      case "construir piscina":
        p.piscina = Math.min(3, (p.piscina || 0) + 1);
        soundEngine.playEffect("Piscina");
        emit();
        await this.pauseOrSleep(420 * speedScale, step(`${actionLabel} (${p.piscina}/3)`), token);
        break;
      case "construir casa de gelatina": {
        const msg = "¡Boing, boing! ¡Mi casa rebota!";
        p.casaGelatina = true;
        p.locuraUsada = "gelatina";
        soundEngine.playEffect("Boing gelatina");
        if (ch) ch.bubble = { text: msg, mode: "say" };
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1200 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      case "poner pizzas en tejado": {
        const msg = "¡Mmm... tejado con queso!";
        p.tejadoPizzas = true;
        p.locuraUsada = "pizzas";
        soundEngine.playEffect("Boing gelatina");
        if (ch) ch.bubble = { text: msg, mode: "say" };
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1200 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      case "hacer voltereta loca": {
        const msg = "¡Uy, que veo el bosque al revés!";
        p.locuraUsada = "voltereta";
        soundEngine.playEffect("Mareo");
        if (ch) {
          ch.rotation = 180;
          ch.bubble = { text: msg, mode: "say" };
          emit();
          const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
          await this.pauseOrSleep(1300 * speedScale, step(action), token);
          if (this.stepMode) v.stop();
          if (!this.isCancelled(token)) {
            ch.rotation = 0;
            ch.bubble = null;
            emit();
          }
        }
        break;
      }
      case "bailar música disco": {
        const msg = "¡Fiesta disco en el bosque!";
        p.musica = true;
        p.locuraUsada = "disco";
        soundEngine.playEffect("Música disco");
        if (ch) {
          ch.costume = "fiesta";
          ch.bubble = { text: msg, mode: "say" };
          emit();
          const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
          await this.pauseOrSleep(1300 * speedScale, step(action), token);
          if (this.stepMode) v.stop();
          if (!this.isCancelled(token)) {
            ch.bubble = null;
            emit();
          }
        }
        break;
      }
      case "cantar ópera": {
        const msg = "¡Laaaaa-laaaa-laaaa!";
        p.opera = true;
        p.locuraUsada = "opera";
        soundEngine.playEffect("Ópera");
        if (ch) {
          ch.costume = "alegre";
          ch.bubble = { text: msg, mode: "say" };
          emit();
          const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
          await this.pauseOrSleep(1300 * speedScale, step(action), token);
          if (this.stepMode) v.stop();
          if (!this.isCancelled(token)) {
            ch.bubble = null;
            emit();
          }
        }
        break;
      }
      case "servir sopa de calcetines": {
        const msg = "¡¿Sopa de calcetines?! ¡Qué risa!";
        p.sopaCalcetines = true;
        p.locuraUsada = "sopa";
        soundEngine.playEffect("Boing gelatina");
        if (this.state.characters?.lupo) {
          this.state.characters.lupo.costume = "asustado";
          this.state.characters.lupo.bubble = { text: msg, mode: "say" };
        }
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl("lupo", msg), { text: msg, actorId: "lupo", speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1400 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (this.state.characters?.lupo && !this.isCancelled(token)) {
          this.state.characters.lupo.bubble = null;
          emit();
        }
        break;
      }
      case "pintar casa de lunares":
        p.casaLupo = { ...(p.casaLupo || {}), estructura: true, lunares: true };
        p.locuraUsada = "lunares";
        soundEngine.playEffect("Boing gelatina");
        emit();
        await this.pauseOrSleep(550 * speedScale, step(action), token);
        break;
      case "llenar piscina de gelatina": {
        const msg = "¡Boing! ¡A rebotar en la gelatina!";
        p.piscinaGelatina = true;
        p.locuraUsada = "piscina-gelatina";
        soundEngine.playEffect("Boing gelatina");
        if (ch) ch.bubble = { text: msg, mode: "say" };
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1300 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      /* === Acciones propias del cuento de Caperucita === */
      case "preparar cesta":
        p.cestaLista = true;
        if (this.state.characters?.caperucita) {
          this.state.characters.caperucita.hasBasket = true;
        }
        soundEngine.playEffect("Cesta");
        emit();
        await this.pauseOrSleep(380 * speedScale, step(action), token);
        break;
      case "elegir camino de flores":
        p.caminoElegido = "flores";
        soundEngine.playEffect("Pasos suaves");
        if (ch) {
          ch.x = Math.min(130, Number(ch.x || 0) + 95);
          ch.y = 10;
          ch.costume = "alegre";
        }
        emit();
        await this.pauseOrSleep(420 * speedScale, step(action), token);
        break;
      case "elegir atajo oscuro":
        p.caminoElegido = "oscuro";
        soundEngine.playEffect("Viento oscuro");
        if (ch) {
          ch.x = Math.min(130, Number(ch.x || 0) + 85);
          ch.y = -62;
          ch.costume = "asustada";
        }
        emit();
        await this.pauseOrSleep(420 * speedScale, step(action), token);
        break;
      case "recoger flor":
        p.floresRecogidas = Math.min(5, (p.floresRecogidas || 0) + 1);
        if (ch) {
          ch.costume = "flores";
          ch.x = Math.min(145, Number(ch.x || -130) + 48);
        }
        soundEngine.playEffect("Recoger flor");
        emit();
        await this.pauseOrSleep(380 * speedScale, step(`${actionLabel} (${p.floresRecogidas})`), token);
        break;
      case "gruñir y gesticular":
        p.rugido = true;
        if (ch) ch.costume = "fiero";
        soundEngine.playEffect("Gruñido");
        emit();
        await this.pauseOrSleep(480 * speedScale, step(action), token);
        break;
      case "señalar la barriga":
        p.pistaBarriga = true;
        p.rugido = false;
        if (ch) ch.costume = "hambriento";
        soundEngine.playEffect("Barriga");
        emit();
        await this.pauseOrSleep(460 * speedScale, step(action), token);
        break;
      case "observar pistas":
        p.pistasObservadas = true;
        if (ch) ch.costume = "curiosa";
        soundEngine.playEffect("Descubrimiento");
        emit();
        await this.pauseOrSleep(420 * speedScale, step(action), token);
        break;
      case "signar comer":
        p.signoComer = true;
        p.signoMostrado = "comer";
        if (ch) ch.costume = "signando";
        soundEngine.playEffect("Signo");
        emit();
        await this.pauseOrSleep(520 * speedScale, step(tOption("signar comer")), token);
        break;
      case "signar ayuda":
        p.signoAyuda = true;
        p.signoMostrado = "ayuda";
        if (ch) ch.costume = "signando";
        soundEngine.playEffect("Signo");
        emit();
        await this.pauseOrSleep(520 * speedScale, step(tOption("signar ayuda")), token);
        break;
      case "mostrar pata curada":
        p.recuerdoPata = true;
        if (ch) ch.costume = "pata";
        soundEngine.playEffect("Recuerdo");
        emit();
        await this.pauseOrSleep(540 * speedScale, step(action), token);
        break;
      case "caminar juntos":
        p.pasosJuntos = (p.pasosJuntos || 0) + 1;
        if (ch) {
          ch.x = Math.min(130, Number(ch.x || -140) + 42);
        }
        soundEngine.playEffect("Pasos suaves");
        emit();
        await this.pauseOrSleep(320 * speedScale, step(`${actionLabel} (${p.pasosJuntos})`), token);
        break;
      case "activar invento merienda":
        p.mostrarInvento = true;
        p.inventoProgreso = Math.min(3, (p.inventoProgreso || 0) + 1);
        soundEngine.playEffect("Invento");
        emit();
        await this.pauseOrSleep(420 * speedScale, step(`${actionLabel} (${p.inventoProgreso}/3)`), token);
        break;
      case "signar gracias":
        p.signoGracias = true;
        p.signoMostrado = "gracias";
        if (ch) ch.costume = "signando";
        soundEngine.playEffect("Signo");
        emit();
        await this.pauseOrSleep(520 * speedScale, step(tOption("signar gracias")), token);
        break;
      case "repartir merienda":
        p.mostrarMesa = true;
        p.racionesRepartidas = Math.min(4, (p.racionesRepartidas || 0) + 1);
        soundEngine.playEffect("Merienda");
        emit();
        await this.pauseOrSleep(380 * speedScale, step(`${actionLabel} (${p.racionesRepartidas}/3)`), token);
        break;
      case "signar amigo":
        p.practicaAmigo = (p.practicaAmigo || 0) + 1;
        p.signoAmigo = true;
        p.signoMostrado = "amigo";
        if (ch) ch.costume = "alegre";
        soundEngine.playEffect("Signo");
        emit();
        await this.pauseOrSleep(460 * speedScale, step(`${tOption("signar amigo")} (${p.practicaAmigo}/3)`), token);
        break;
      /* === Bloques disparatados (humor sin penalizar) de Caperucita === */
      case "cesta con cohete": {
        const msg = "¡Fiuuu! ¡La cesta ha despegado al espacio!";
        p.coheteCesta = true;
        p.locuraUsada = "cohete";
        soundEngine.playEffect("Cohete");
        if (ch) ch.bubble = { text: msg, mode: "say", sign: actorId === "caperucita" ? "cesta" : null };
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1300 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      case "atajo de chocolate": {
        const msg = "¡Ñam! ¡Un atajo de chocolate con nubes dulces!";
        p.caminoElegido = "chocolate";
        p.locuraUsada = "chocolate";
        soundEngine.playEffect("Boing gelatina");
        if (ch) ch.bubble = { text: msg, mode: "say", sign: actorId === "caperucita" ? "camino" : null };
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1300 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      case "bailar flamenco en el sendero": {
        const msg = "¡Olé! ¡Taconeo flamenco entre las flores!";
        p.flamenco = true;
        p.locuraUsada = "flamenco";
        soundEngine.playEffect("Flamenco");
        if (ch) {
          ch.costume = "flamenco";
          ch.bubble = { text: msg, mode: "say", sign: actorId === "caperucita" ? "flores" : null };
        }
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1300 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      case "lobo con tutú de ballet": {
        const msg = "¡Tralalá! ¡Qué pirueta tan elegante!";
        p.tutuLobo = true;
        p.locuraUsada = "tutu";
        soundEngine.playEffect("Ballet");
        const wolf = this.state.characters?.lobo || ch;
        if (wolf) {
          wolf.costume = "tutu";
          wolf.bubble = { text: msg, mode: "say" };
        }
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl("lobo", msg), { text: msg, actorId: "lobo", speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1350 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (wolf && !this.isCancelled(token)) {
          wolf.bubble = null;
          emit();
        }
        break;
      }
      case "poner gafas de estrella al lobo": {
        const msg = "¡Guau! ¡Soy una estrella del rock del bosque!";
        p.locuraUsada = "gafas-lobo";
        soundEngine.playEffect("Música disco");
        const wolf = this.state.characters?.lobo || ch;
        if (wolf) {
          wolf.costume = "fiesta";
          wolf.bubble = { text: msg, mode: "say" };
        }
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl("lobo", msg), { text: msg, actorId: "lobo", speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1300 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (wolf && !this.isCancelled(token)) {
          wolf.bubble = null;
          emit();
        }
        break;
      }
      case "hacer malabares con manzanas": {
        const msg = "¡Uy, que se me escapan las manzanas!";
        p.malabares = true;
        p.locuraUsada = "malabares";
        soundEngine.playEffect("Malabares");
        if (ch) ch.bubble = { text: msg, mode: "say", sign: actorId === "caperucita" ? "comer" : null };
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1300 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      case "cantar jota aragonesa": {
        const msg = "¡A la jota, jota del bosque encantado!";
        p.jota = true;
        p.locuraUsada = "jota";
        soundEngine.playEffect("Jota");
        if (ch) {
          ch.costume = "alegre";
          ch.bubble = { text: msg, mode: "say" };
        }
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1350 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      case "ir en patinete supersónico": {
        const msg = "¡Zuuuum! ¡A toda pastilla por el sendero!";
        p.patinete = true;
        p.locuraUsada = "patinete";
        soundEngine.playEffect("Cohete");
        if (ch) {
          ch.x = 120;
          ch.bubble = { text: msg, mode: "say", sign: actorId === "caperucita" ? "camino" : null };
        }
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1300 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      case "invento lanza-pompas gigantes": {
        const msg = "¡Ups! ¡La máquina se puso a lanzar pompas!";
        p.mostrarInvento = true;
        p.pompasGigantes = true;
        p.locuraUsada = "pompas";
        soundEngine.playEffect("Pompas");
        if (ch) ch.bubble = { text: msg, mode: "say" };
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1350 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      case "servir torre de helado gigante": {
        const msg = "¡Cuidado que se tambalea la torre de helado!";
        p.mostrarMesa = true;
        p.torreHelado = true;
        p.locuraUsada = "helado";
        soundEngine.playEffect("Boing gelatina");
        if (ch) ch.bubble = { text: msg, mode: "say", sign: actorId === "caperucita" ? "comer" : null };
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1350 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      case "lanzar confeti de zanahorias": {
        const msg = "¡Jajaja! ¡Llueven zanahorias en la despedida!";
        p.lluviaConfetiLoco = true;
        p.locuraUsada = "confeti-loco";
        soundEngine.playEffect("Pato de goma");
        if (ch) ch.bubble = { text: msg, mode: "say", sign: actorId === "caperucita" ? "amigo" : null };
        emit();
        const v = soundEngine.playCharacterLine(this.resolveDialogueUrl(actorId, msg), { text: msg, actorId, speedScale: this.voiceSpeedScale });
        await this.pauseOrSleep(1350 * speedScale, step(action), token);
        if (this.stepMode) v.stop();
        if (ch && !this.isCancelled(token)) {
          ch.bubble = null;
          emit();
        }
        break;
      }
      default:
        break;
    }
  }
}
