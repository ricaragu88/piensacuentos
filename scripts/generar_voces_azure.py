#!/usr/bin/env python3
"""
Generador oficial de narraciones neuronales multi-personaje para Piensacuentos
usando Microsoft Azure AI Speech (REST API + SSML, sin dependencias externas).

Uso:
  1. Copia .env.example como .env (ignorado por Git).
  2. Rellena AZURE_SPEECH_KEY y AZURE_SPEECH_REGION (ej. francecentral).
  3. Ejecuta: python scripts/generar_voces_azure.py

Genera 22 archivos MP3 en app/cuentos/tres-cerditos/assets/:
  - escena-01.mp3 ... escena-11.mp3       (narración normal multi-personaje)
  - escena-01-facil.mp3 ... escena-11-facil.mp3 (narración pausada Lectura Fácil)
"""

from __future__ import annotations

import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "app" / "cuentos" / "tres-cerditos" / "assets"
ENV_FILE = ROOT / ".env"

# Voces neuronales oficiales de Microsoft Azure AI Speech (Español de España)
VOICES = {
    "narradora": ("es-ES-ElviraNeural", "0%", "-4%"),
    "leo": ("es-ES-ArnauNeural", "+4%", "+2%"),
    "sam": ("es-ES-SaulNeural", "+2%", "0%"),
    "nia": ("es-ES-TrianaNeural", "+4%", "-2%"),
    "lupo": ("es-ES-AlvaroNeural", "-9%", "-8%"),
}

# Respaldo automático con las 2 voces base universales si alguna voz secundaria no estuviera disponible
FALLBACK_VOICES = {
    "narradora": ("es-ES-ElviraNeural", "0%", "-4%"),
    "leo": ("es-ES-AlvaroNeural", "+8%", "+2%"),
    "sam": ("es-ES-AlvaroNeural", "+3%", "0%"),
    "nia": ("es-ES-ElviraNeural", "+7%", "0%"),
    "lupo": ("es-ES-AlvaroNeural", "-10%", "-8%"),
}

# Guiones normales con reparto de voces por personaje (fieles al texto de cuento.js)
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


def build_ssml(segments: list[tuple[str, str]], *, easy: bool = False, use_fallback: bool = False) -> str:
    table = FALLBACK_VOICES if use_fallback else VOICES
    pause_ms = 520 if easy else 260
    parts: list[str] = []
    for idx, (role, text) in enumerate(segments):
        voice_name, pitch, base_rate = table[role]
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


def main() -> int:
    env = load_env(ENV_FILE)
    key = os.environ.get("AZURE_SPEECH_KEY") or env.get("AZURE_SPEECH_KEY", "")
    region = os.environ.get("AZURE_SPEECH_REGION") or env.get("AZURE_SPEECH_REGION", "francecentral")

    if not key or "tu_clave" in key:
        print("Falta configurar AZURE_SPEECH_KEY en tu archivo .env local.")
        print("1) Copia .env.example como .env")
        print("2) Pega tu CLAVE 1 y tu región (ej. francecentral) del portal de Azure.")
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    jobs = [(name, segs, False) for name, segs in SCENES_NORMAL] + [
        (name, segs, True) for name, segs in SCENES_EASY
    ]

    print(f"Generando {len(jobs)} narraciones con Microsoft Azure AI Speech (región: {region})...")
    ok_count = 0

    for name, segs, is_easy in jobs:
        out_path = OUT_DIR / f"{name}.mp3"
        try:
            ssml = build_ssml(segs, easy=is_easy, use_fallback=False)
            audio_bytes = synthesize(ssml, key, region)
        except urllib.error.HTTPError as err:
            if err.code == 400:
                # Reintentar con voces neuronales base universales (Elvira / Álvaro)
                ssml = build_ssml(segs, easy=is_easy, use_fallback=True)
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

    print(f"\n¡Listo! {ok_count} archivos MP3 generados en {OUT_DIR}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
