#!/usr/bin/env python3
"""
Generador de voces individuales de personajes para todos los bocadillos
`decir` / `pensar` y bloques disparatados de cada cuento usando Microsoft Azure AI Speech.

Uso:
  python scripts/generar_dialogos_azure.py --cuento tres-cerditos   (por defecto)
  python scripts/generar_dialogos_azure.py --cuento caperucita

Lee automáticamente las frases desde app/cuentos/<cuento>/cuento.js (vía Node),
genera los MP3 ligeros en app/cuentos/<cuento>/assets/dialogos/ y escribe
el índice manifest.json para que el motor los reproduzca al instante.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = ROOT / ".env"

STORY_CONFIG: dict[str, dict] = {
    "tres-cerditos": {
        "default_voice": "leo",
        "voices": {
            "leo": ("es-ES-ArnauNeural", "+6%", "+2%"),
            "sam": ("es-ES-SaulNeural", "+2%", "0%"),
            "nia": ("es-ES-TrianaNeural", "+5%", "0%"),
            "lupo": ("es-ES-AlvaroNeural", "-9%", "-6%"),
            "escenario": ("es-ES-ElviraNeural", "0%", "-2%"),
        },
        "fallback_voices": {
            "leo": ("es-ES-AlvaroNeural", "+10%", "+2%"),
            "sam": ("es-ES-AlvaroNeural", "+4%", "0%"),
            "nia": ("es-ES-ElviraNeural", "+7%", "0%"),
            "lupo": ("es-ES-AlvaroNeural", "-10%", "-6%"),
            "escenario": ("es-ES-ElviraNeural", "0%", "-2%"),
        },
        "extra_gag_lines": [
            ("leo", "¡Boing, boing! ¡Mi casa rebota!"),
            ("nia", "¡Mmm... tejado con queso!"),
            ("lupo", "¡Uy, que veo el bosque al revés!"),
            ("leo", "¡Fiesta disco en el bosque!"),
            ("sam", "¡Laaaaa-laaaa-laaaa!"),
            ("lupo", "¡¿Sopa de calcetines?! ¡Qué risa!"),
            ("lupo", "¡Boing! ¡A rebotar en la gelatina!"),
        ],
    },
    "caperucita": {
        "default_voice": "caperucita",
        "voices": {
            "escenario": ("es-ES-ElviraNeural", "0%", "-2%"),
            "caperucita": ("es-ES-TrianaNeural", "+5%", "0%"),
            "mama": ("es-ES-AbrilNeural", "0%", "-2%"),
            "abuela": ("es-ES-EstrellaNeural", "-3%", "-5%"),
            "lobo": ("es-ES-AlvaroNeural", "-9%", "-6%"),
        },
        "fallback_voices": {
            "escenario": ("es-ES-ElviraNeural", "0%", "-2%"),
            "caperucita": ("es-ES-ElviraNeural", "+7%", "0%"),
            "mama": ("es-ES-ElviraNeural", "-2%", "-2%"),
            "abuela": ("es-ES-ElviraNeural", "-6%", "-5%"),
            "lobo": ("es-ES-AlvaroNeural", "-10%", "-6%"),
        },
        "extra_gag_lines": [
            ("mama", "¡Fiuuu! ¡La cesta ha despegado al espacio!"),
            ("caperucita", "¡Ñam! ¡Un atajo de chocolate con nubes dulces!"),
            ("caperucita", "¡Olé! ¡Taconeo flamenco entre las flores!"),
            ("lobo", "¡Tralalá! ¡Qué pirueta tan elegante!"),
            ("lobo", "¡Guau! ¡Soy una estrella del rock del bosque!"),
            ("caperucita", "¡Uy, que se me escapan las manzanas!"),
            ("lobo", "¡A la jota, jota del bosque encantado!"),
            ("caperucita", "¡Zuuuum! ¡A toda pastilla por el sendero!"),
            ("abuela", "¡Ups! ¡La máquina se puso a lanzar pompas!"),
            ("caperucita", "¡Cuidado que se tambalea la torre de helado!"),
            ("lobo", "¡Jajaja! ¡Llueven zanahorias en la despedida!"),
        ],
    },
}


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


def infer_actor(story_id: str, default_actor: str, text: str) -> str:
    low = text.lower()
    if story_id == "tres-cerditos":
        if "soy sam" in low:
            return "sam"
        if "soy leo" in low:
            return "leo"
        if "soy nía" in low or "soy nia" in low:
            return "nia"
        if "soy lupo" in low or "me llamo lupo" in low:
            return "lupo"
        return default_actor

    if story_id == "caperucita":
        if "¡gracias, mamá!" in low or "¡es mi abuela!" in low:
            return "caperucita"
        if "grrrr" in low or "¡comer y ayuda!" in low or "gracias por compartir conmigo" in low:
            return "lobo"
        return default_actor

    return default_actor


def extract_story_lines(story_id: str) -> list[tuple[str, str]]:
    js = f"""
import * as mod from './app/cuentos/{story_id}/cuento.js';
const story = Object.values(mod).find((v) => v && typeof v === 'object' && Array.isArray(v.escenas));
if (!story) {{
  console.error('No se encontró el objeto del cuento en ./app/cuentos/{story_id}/cuento.js');
  process.exit(1);
}}
const items = [];
function walk(actor, arr) {{
  for (const b of arr || []) {{
    if ((b.type === 'say' || b.type === 'think') && b.text) {{
      items.push([actor, String(b.text).trim()]);
    }}
    walk(actor, b.children);
    walk(actor, b.elseChildren);
  }}
}}
for (const sc of story.escenas) {{
  for (const lv of [1, 2, 3]) {{
    const spec = sc.levels[lv];
    for (const [actor, blocks] of Object.entries(spec.scripts || {{}})) walk(actor, blocks);
    const fallbackActor = sc.defaultActor || sc.actors[0];
    for (const tpl of spec.palette || []) {{
      if ((tpl.type === 'say' || tpl.type === 'think') && tpl.text) {{
        items.push([fallbackActor, String(tpl.text).trim()]);
      }}
    }}
  }}
}}
console.log(JSON.stringify(items));
"""
    proc = subprocess.run(
        ["node", "--input-type=module", "-e", js],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    raw = json.loads(proc.stdout)
    seen: dict[tuple[str, str], None] = {}
    for actor, text in raw:
        real_actor = infer_actor(story_id, actor, text)
        seen[(real_actor, text)] = None
        if story_id == "tres-cerditos" and real_actor != actor:
            seen[(actor, text)] = None
    for actor, text in STORY_CONFIG[story_id]["extra_gag_lines"]:
        seen[(actor, text)] = None
    return list(seen.keys())


def build_ssml(story_id: str, actor: str, text: str, *, use_fallback: bool = False) -> str:
    cfg = STORY_CONFIG[story_id]
    table = cfg["fallback_voices"] if use_fallback else cfg["voices"]
    voice_name, pitch, rate = table.get(actor, table[cfg["default_voice"]])
    return (
        '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="es-ES">'
        f'<voice name="{voice_name}">'
        f'<prosody pitch="{pitch}" rate="{rate}">{escape(text)}</prosody>'
        "</voice></speak>"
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
            "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
            "User-Agent": "Piensacuentos-MagicSTEAM/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read()


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Genera las voces individuales de personajes y manifest.json con Microsoft Azure AI Speech."
    )
    parser.add_argument(
        "--cuento",
        choices=sorted(STORY_CONFIG.keys()),
        default="tres-cerditos",
        help="Identificador del cuento a sintetizar (por defecto: tres-cerditos).",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    story_id = args.cuento
    out_dir = ROOT / "app" / "cuentos" / story_id / "assets" / "dialogos"

    env = load_env(ENV_FILE)
    key = os.environ.get("AZURE_SPEECH_KEY") or env.get("AZURE_SPEECH_KEY", "")
    region = os.environ.get("AZURE_SPEECH_REGION") or env.get("AZURE_SPEECH_REGION", "francecentral")

    if not key or "tu_clave" in key:
        print("Falta AZURE_SPEECH_KEY en .env")
        return 1

    lines = extract_story_lines(story_id)
    out_dir.mkdir(parents=True, exist_ok=True)

    manifest = {"byActorText": {}, "byText": {}}
    print(f"Generando {len(lines)} voces de personajes para «{story_id}» con Microsoft Azure AI Speech ({region})...")

    generated = 0
    reused = 0
    for idx, (actor, text) in enumerate(lines, start=1):
        h = hashlib.sha1(f"{actor}|{text}".encode("utf-8")).hexdigest()[:10]
        fname = f"{actor}-{h}.mp3"
        out_path = out_dir / fname
        rel_url = f"./cuentos/{story_id}/assets/dialogos/{fname}"

        if out_path.exists() and out_path.stat().st_size > 1500:
            reused += 1
        else:
            try:
                audio = synthesize(build_ssml(story_id, actor, text, use_fallback=False), key, region)
            except urllib.error.HTTPError as err:
                if err.code == 400:
                    audio = synthesize(build_ssml(story_id, actor, text, use_fallback=True), key, region)
                else:
                    print(f"  [ERROR] {fname} -> HTTP {err.code}: {err.reason}")
                    return 1
            out_path.write_bytes(audio)
            generated += 1
            if generated % 10 == 0 or idx == len(lines):
                print(f"  [OK {idx:02d}/{len(lines)}] {fname} ({len(audio)/1024:.1f} KB)")
            time.sleep(0.22)

        manifest["byActorText"][f"{actor}|{text}"] = rel_url
        if text not in manifest["byText"] or infer_actor(story_id, actor, text) == actor:
            manifest["byText"][text] = rel_url

    (out_dir / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    total_kb = sum(p.stat().st_size for p in out_dir.glob("*.mp3")) / 1024
    print(f"\n¡Listo! {generated} nuevos, {reused} reutilizados · Total: {total_kb:.1f} KB en {out_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
