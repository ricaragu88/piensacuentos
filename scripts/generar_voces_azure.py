#!/usr/bin/env python3
"""
Generador oficial de narraciones neuronales multi-personaje para Piensacuentos
usando Microsoft Azure AI Speech (REST API + SSML, sin dependencias externas).

Uso:
  1. Copia .env.example como .env (ignorado por Git).
  2. Rellena AZURE_SPEECH_KEY y AZURE_SPEECH_REGION (ej. francecentral).
  3. Ejecuta:
       python scripts/generar_voces_azure.py --cuento tres-cerditos   (por defecto)
       python scripts/generar_voces_azure.py --cuento caperucita

Genera 22 archivos MP3 en app/cuentos/<cuento>/assets/:
  - escena-01.mp3 ... escena-11.mp3       (narración normal multi-personaje)
  - escena-01-facil.mp3 ... escena-11-facil.mp3 (narración pausada Lectura Fácil)
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = ROOT / ".env"

# Voces neuronales oficiales de Microsoft Azure AI Speech (Español de España) por cuento
STORY_VOICES: dict[str, dict[str, tuple[str, str, str]]] = {
    "tres-cerditos": {
        "narradora": ("es-ES-ElviraNeural", "0%", "-4%"),
        "leo": ("es-ES-ArnauNeural", "+4%", "+2%"),
        "sam": ("es-ES-SaulNeural", "+2%", "0%"),
        "nia": ("es-ES-TrianaNeural", "+4%", "-2%"),
        "lupo": ("es-ES-AlvaroNeural", "-9%", "-8%"),
    },
    "caperucita": {
        "narradora": ("es-ES-ElviraNeural", "0%", "-4%"),
        "escenario": ("es-ES-ElviraNeural", "0%", "-4%"),
        "caperucita": ("es-ES-TrianaNeural", "+5%", "0%"),
        "mama": ("es-ES-AbrilNeural", "0%", "-2%"),
        "abuela": ("es-ES-EstrellaNeural", "-3%", "-6%"),
        "lobo": ("es-ES-AlvaroNeural", "-9%", "-7%"),
    },
}

# Respaldo automático con las 2 voces base universales si alguna voz secundaria no estuviera disponible
STORY_FALLBACK_VOICES: dict[str, dict[str, tuple[str, str, str]]] = {
    "tres-cerditos": {
        "narradora": ("es-ES-ElviraNeural", "0%", "-4%"),
        "leo": ("es-ES-AlvaroNeural", "+8%", "+2%"),
        "sam": ("es-ES-AlvaroNeural", "+3%", "0%"),
        "nia": ("es-ES-ElviraNeural", "+7%", "0%"),
        "lupo": ("es-ES-AlvaroNeural", "-10%", "-8%"),
    },
    "caperucita": {
        "narradora": ("es-ES-ElviraNeural", "0%", "-4%"),
        "escenario": ("es-ES-ElviraNeural", "0%", "-4%"),
        "caperucita": ("es-ES-ElviraNeural", "+7%", "0%"),
        "mama": ("es-ES-ElviraNeural", "-2%", "-2%"),
        "abuela": ("es-ES-ElviraNeural", "-6%", "-6%"),
        "lobo": ("es-ES-AlvaroNeural", "-10%", "-7%"),
    },
}

# Compatibilidad con nombres previos para tres-cerditos
VOICES = STORY_VOICES["tres-cerditos"]
FALLBACK_VOICES = STORY_FALLBACK_VOICES["tres-cerditos"]

# Excepción fija de guiones de tres-cerditos (conserva exactamente el reparto multi-voz,
# limpieza de emojis y supresión de «Lupo dice: —» en Lectura fácil respecto a cuento.js)
SCENES_NORMAL: list[tuple[str, list[tuple[str, str]]]] = [
    ("escena-01", [
        ("narradora", "Los 3 cerditos y el lobo nuevo del bosque. Todo gran cuento, igual que todo programa, necesita un primer evento que lo ponga en marcha. ¡Al pulsar la bandera verde aparece el bosque y comienza la narración!"),
    ]),
    ("escena-02", [
        ("narradora", "Érase una vez tres cerditos que decidieron comenzar una nueva etapa en sus vidas. Aunque eran hermanos, eran muy distintos entre sí, ¡y eso les encantaba! Cada uno tenía una pasión diferente: Leo amaba el arte y la música, Sam disfrutaba resolviendo problemas y construyendo cosas, y Nía era feliz cultivando y cuidando la naturaleza."),
    ]),
    ("escena-03", [
        ("narradora", "Cada uno construyó su casa como quiso, reflejando quién era. Leo hizo una casa de paja, rápida de montar, para tener más tiempo para pintar y tocar el tambor."),
    ]),
    ("escena-04", [
        ("narradora", "Sam diseñó una casa de madera con herramientas, planos e ideas originales."),
    ]),
    ("escena-05", [
        ("narradora", "Nía usó ladrillos ecológicos y puso un tejado lleno de plantas, creando un rincón verde lleno de vida."),
    ]),
    ("escena-06", [
        ("narradora", "Un día, llegó un nuevo habitante al bosque: un lobo llamado Lupo. Era alto, con voz grave y aspecto desaliñado, pero su corazón era amable. Venía de un lugar lejano y buscaba hacer amistades. Sin embargo, por su aspecto, muchos animales pensaban que era peligroso."),
    ]),
    ("escena-07", [
        ("narradora", "Lupo, con mucha ilusión, se acercó a la casa de Leo:"),
        ("lupo", "¡Hola! ¡Tu música es genial! ¿Puedo quedarme a escuchar tu música?"),
        ("narradora", "Pero Leo, asustado, cerró la puerta con rapidez:"),
        ("leo", "¡No quiero problemas, lobo!"),
        ("narradora", "Triste, Lupo siguió su camino."),
    ]),
    ("escena-08", [
        ("narradora", "Luego se acercó a la casa de Sam:"),
        ("lupo", "¡Hola! ¡Tu casa es una maravilla! Me encantaría aprender a construir algo así."),
        ("sam", "¡Vete, lobo! ¡No me engañas!"),
        ("narradora", "Lupo bajó la mirada, sintiéndose solo otra vez."),
    ]),
    ("escena-09", [
        ("narradora", "Finalmente, llegó a la casa de Nía, que regaba su huerto."),
        ("lupo", "Hola, soy nuevo en el bosque. No quiero molestar... solo me siento un poco perdido."),
        ("narradora", "Nía lo miró con curiosidad, sin miedo."),
        ("nia", "¿Te gustaría tomar una limonada y contarme tu historia?"),
        ("narradora", "Lupo sonrió y se sentó. Le explicó que soñaba con construir una casa, pero no sabía cómo empezar."),
    ]),
    ("escena-10", [
        ("narradora", "Entonces Nía tuvo una idea. Llamó a sus hermanos:"),
        ("nia", "Venid, por favor. Quiero que conozcáis a Lupo."),
        ("narradora", "Al principio, Leo y Sam dudaban, pero al escuchar su historia entendieron que se habían dejado llevar por prejuicios. Así, los tres cerditos ayudaron a Lupo a construir su hogar: Leo lo decoró con arte y color, Sam diseñó una estructura firme, y Nía plantó flores y verduras a su alrededor."),
    ]),
    ("escena-11", [
        ("narradora", "Y con lo aprendido gracias a los tres cerditos, Lupo se animó a construir una piscina para que la usara toda la vecindad. Desde entonces, Lupo fue uno más en la comunidad. Jugaban, trabajaban juntos, compartían cuentos, y aprendieron que la apariencia no define a nadie, que todos merecen una oportunidad, y que la diversidad hace del bosque un lugar mejor. Y colorín, colorado, un nuevo amigo se había quedado. Fin."),
    ]),
]

# Guiones de Lectura Fácil (frases cortas, ritmo pausado y pausas claras entre ideas)
SCENES_EASY: list[tuple[str, list[tuple[str, str]]]] = [
    ("escena-01-facil", [
        ("narradora", "Este cuento es sobre 3 cerditos y un lobo llamado Lupo."),
        ("narradora", "Todo cuento necesita empezar en un lugar."),
        ("narradora", "Pulsa la bandera verde para abrir el bosque."),
    ]),
    ("escena-02-facil", [
        ("narradora", "Tres hermanos cerditos viven en el bosque."),
        ("narradora", "Cada hermano es diferente y especial."),
        ("narradora", "A Leo le gusta el arte y la música."),
        ("narradora", "A Sam le gusta construir cosas."),
        ("narradora", "A Nía le gusta cuidar las plantas."),
    ]),
    ("escena-03-facil", [
        ("narradora", "Cada cerdito hace su propia casa."),
        ("narradora", "Leo construye una casa de paja muy rápido."),
        ("narradora", "Así tiene tiempo para pintar y tocar el tambor."),
    ]),
    ("escena-04-facil", [
        ("narradora", "Sam piensa bien cómo hacer su casa."),
        ("narradora", "Construye una casa de madera con su martillo."),
        ("narradora", "Sam tiene muy buenas ideas para construir."),
    ]),
    ("escena-05-facil", [
        ("narradora", "Nía construye una casa ecológica."),
        ("narradora", "Hace ladrillos con paciencia y cuidado."),
        ("narradora", "Después pone plantas verdes en el tejado."),
    ]),
    ("escena-06-facil", [
        ("narradora", "Un día llega un lobo nuevo al bosque."),
        ("narradora", "Se llama Lupo y es muy amable."),
        ("narradora", "Lupo quiere hacer nuevos amigos."),
        ("narradora", "Pero otros animales tienen miedo solo por su aspecto."),
    ]),
    ("escena-07-facil", [
        ("narradora", "Lupo llega contento a la casa de Leo."),
        ("lupo", "¡Tu música es genial! ¿Puedo escuchar?"),
        ("narradora", "Leo se asusta y cierra la puerta rápido."),
        ("narradora", "Lupo se va muy triste."),
    ]),
    ("escena-08-facil", [
        ("narradora", "Lupo llega a la casa de Sam."),
        ("lupo", "¡Tu casa es genial! ¿Me enseñas a construir?"),
        ("narradora", "Sam se enfada y cierra la puerta."),
        ("narradora", "Lupo se siente muy solo."),
    ]),
    ("escena-09-facil", [
        ("narradora", "Lupo llega a la casa de Nía."),
        ("lupo", "No quiero molestar. Estoy perdido."),
        ("narradora", "Nía no tiene miedo. Siente curiosidad."),
        ("narradora", "Nía invita a Lupo a tomar limonada y hablar."),
    ]),
    ("escena-10-facil", [
        ("narradora", "Nía llama a sus hermanos Leo y Sam."),
        ("narradora", "Todos escuchan la historia de Lupo."),
        ("narradora", "Entienden que Lupo es un buen amigo."),
        ("narradora", "Los tres hermanos ayudan a construir la casa de Lupo."),
    ]),
    ("escena-11-facil", [
        ("narradora", "Lupo construye una piscina para todo el bosque."),
        ("narradora", "Todos juegan y celebran juntos."),
        ("narradora", "Aprenden que todos merecen una oportunidad."),
        ("narradora", "Colorín, colorado, este cuento se ha acabado. Fin."),
    ]),
]


def load_env(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    if not path.exists():
        return values
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        values[k.strip()] = v.strip().strip('"').strip("'")
    return values


def clean_tts_text(text: str) -> str:
    # Limpia iconos/símbolos no verbales y evita que TTS deletree palabras en mayúsculas sostenidas
    cleaned = re.sub(r"[🎨🔨🌱🏁⚑🌿💬🔊🖨️✨⭐🎉🐺👧👵🧺🌸]", "", str(text))
    cleaned = re.sub(r"\bFIN\.", "Fin.", cleaned)
    cleaned = re.sub(r"¡GRRRRR!", "¡Grrrrr!", cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def infer_quote_speaker(before_text: str, quote_text: str, story_id: str) -> str:
    if story_id != "caperucita":
        return "narradora"
    ctx = before_text.lower()
    qt = quote_text.lower()
    if "grrrr" in qt or "gruñido" in ctx or "lobo" in ctx[-50:]:
        if "abuela" not in ctx[-40:] and "ah!" not in qt:
            return "lobo"
    if "abuela" in ctx[-90:] and ("abrió la puerta" in ctx or "sonrisa" in ctx):
        return "abuela"
    if "mamá" in ctx[-90:] or "mama" in ctx[-90:]:
        return "mama"
    if "ah!" in qt or "caperucita" in ctx[-120:]:
        return "caperucita"
    return "narradora"


def split_direct_speech_segments(text: str, story_id: str) -> list[tuple[str, str]]:
    """
    Lee el texto original de cuento.js y reparte los diálogos con raya (—...)
    a la voz del personaje correspondiente sin alterar ni omitir el texto.
    """
    cleaned = clean_tts_text(text)
    if "—" not in cleaned:
        return [("narradora", cleaned)]

    # Detecta diálogos con raya: «—frase.» o «—¡Frase! ¡Otra!»
    segments: list[tuple[str, str]] = []
    idx = 0
    while idx < len(cleaned):
        dash = cleaned.find("—", idx)
        if dash < 0:
            tail = cleaned[idx:].strip()
            if tail:
                segments.append(("narradora", tail))
            break

        before = cleaned[idx:dash].strip()
        if before:
            segments.append(("narradora", before))

        # El diálogo termina al cierre de oración/exclamación que antecede a nueva narración
        rest = cleaned[dash + 1 :]
        # Captura el parlamento del personaje (incluye exclamaciones seguidas como «¡Pero...! ¡Pasad!»
        # o pausas con puntos suspensivos como «¡Ah! No está enfadado... ¡tiene hambre...!»).
        m = re.match(
            r'^([¡¿]?[^.!?]+[.!?]+(?:\s+[^.!?]+\.{3}\s+[¡¿][^!?]+[!?.]+|\s+[¡¿][^!?]+[!?.]+)*)(?:\s+(?=[A-ZÁÉÍÓÚÑ])|$)',
            rest,
        )
        if m:
            quote = m.group(1).strip()
            consumed = m.end(1)
        else:
            quote = rest.strip()
            consumed = len(rest)

        speaker = infer_quote_speaker(cleaned[:dash], quote, story_id)
        if quote:
            segments.append((speaker, quote))
        idx = dash + 1 + consumed

    return segments or [("narradora", cleaned)]


def load_story_narrations_from_js(story_id: str) -> tuple[list[tuple[str, list[tuple[str, str]]]], list[tuple[str, list[tuple[str, str]]]]]:
    js = f"""
import * as mod from './app/cuentos/{story_id}/cuento.js';
const story = Object.values(mod).find((v) => v && typeof v === 'object' && Array.isArray(v.escenas));
if (!story) {{
  console.error('No se encontró el objeto del cuento en ./app/cuentos/{story_id}/cuento.js');
  process.exit(1);
}}
const out = story.escenas.map((sc) => ({{
  id: sc.id,
  texto: sc.texto || '',
  textoFacil: Array.isArray(sc.textoFacil) ? sc.textoFacil : [],
}}));
console.log(JSON.stringify(out));
"""
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", js],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    scenes = json.loads(proc.stdout)
    normal_list: list[tuple[str, list[tuple[str, str]]]] = []
    easy_list: list[tuple[str, list[tuple[str, str]]]] = []
    for sc in scenes:
        sid = sc["id"]
        normal_list.append((sid, split_direct_speech_segments(sc["texto"], story_id)))
        easy_segs = [("narradora", clean_tts_text(line)) for line in sc["textoFacil"] if clean_tts_text(line)]
        easy_list.append((f"{sid}-facil", easy_segs))
    return normal_list, easy_list


def build_ssml(
    segments: list[tuple[str, str]],
    *,
    story_id: str = "tres-cerditos",
    easy: bool = False,
    use_fallback: bool = False,
) -> str:
    table = (STORY_FALLBACK_VOICES if use_fallback else STORY_VOICES)[story_id]
    pause_ms = 520 if easy else 260
    parts: list[str] = []
    for idx, (role, text) in enumerate(segments):
        voice_name, pitch, base_rate = table.get(role, table["narradora"])
        rate = "-12%" if easy else base_rate
        break_tag = f'<break time="{pause_ms}ms"/>' if idx < len(segments) - 1 else ""
        parts.append(
            f'<voice name="{voice_name}">'
            f'<prosody pitch="{pitch}" rate="{rate}">{escape(text)}</prosody>'
            f"{break_tag}"
            f"</voice>"
        )
    return (
        '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="es-ES">'
        + "".join(parts)
        + "</speak>"
    )


def synthesize(ssml: str, key: str, region: str) -> bytes:
    url = f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1"
    req = urllib.request.Request(
        url,
        data=ssml.encode("utf-8"),
        method="POST",
        headers={
            "Ocp-Apim-Subscription-Key": key,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3",
            "User-Agent": "Piensacuentos-MagicSTEAM/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read()


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Genera las 22 narraciones neuronales (estándar + Lectura fácil) con Microsoft Azure AI Speech."
    )
    parser.add_argument(
        "--cuento",
        choices=sorted(STORY_VOICES.keys()),
        default="tres-cerditos",
        help="Identificador del cuento a sintetizar (por defecto: tres-cerditos).",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    story_id = args.cuento
    out_dir = ROOT / "app" / "cuentos" / story_id / "assets"

    env = load_env(ENV_FILE)
    key = os.environ.get("AZURE_SPEECH_KEY") or env.get("AZURE_SPEECH_KEY", "")
    region = os.environ.get("AZURE_SPEECH_REGION") or env.get("AZURE_SPEECH_REGION", "francecentral")

    if not key or "tu_clave" in key:
        print("Falta configurar AZURE_SPEECH_KEY en tu archivo .env local.")
        print("1) Copia .env.example como .env")
        print("2) Pega tu CLAVE 1 y tu región (ej. francecentral) del portal de Azure.")
        return 1

    if story_id == "tres-cerditos":
        scenes_normal, scenes_easy = SCENES_NORMAL, SCENES_EASY
    else:
        scenes_normal, scenes_easy = load_story_narrations_from_js(story_id)

    out_dir.mkdir(parents=True, exist_ok=True)
    jobs = [(name, segs, False) for name, segs in scenes_normal] + [
        (name, segs, True) for name, segs in scenes_easy
    ]

    print(f"Generando {len(jobs)} narraciones para «{story_id}» con Microsoft Azure AI Speech (región: {region})...")
    ok_count = 0

    for name, segs, is_easy in jobs:
        out_path = out_dir / f"{name}.mp3"
        try:
            ssml = build_ssml(segs, story_id=story_id, easy=is_easy, use_fallback=False)
            audio_bytes = synthesize(ssml, key, region)
        except urllib.error.HTTPError as err:
            if err.code == 400:
                # Reintentar con voces neuronales base universales (Elvira / Álvaro)
                ssml = build_ssml(segs, story_id=story_id, easy=is_easy, use_fallback=True)
                audio_bytes = synthesize(ssml, key, region)
            else:
                print(f"  [ERROR] {name}.mp3 -> HTTP {err.code}: {err.reason}")
                return 1
        except Exception as exc:
            print(f"  [ERROR] {name}.mp3 -> {exc}")
            return 1

        out_path.write_bytes(audio_bytes)
        ok_count += 1
        kb = len(audio_bytes) / 1024
        print(f"  [OK {ok_count:02d}/{len(jobs)}] {out_path.name} ({kb:.1f} KB)")
        # Pausa suave para respetar cómodamente el límite de peticiones/segundo de la capa Free F0
        time.sleep(0.35)

    print(f"\n¡Listo! {ok_count} archivos MP3 generados en {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
