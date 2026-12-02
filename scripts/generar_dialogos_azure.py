#!/usr/bin/env python3
"""
Generador de voces individuales de personajes (Leo, Sam, Nía y Lupo) para todos
los bocadillos `decir` / `pensar` y bromas del cuento usando Microsoft Azure AI Speech.

Lee automáticamente las frases desde app/cuentos/tres-cerditos/cuento.js (vía Node),
genera los MP3 ligeros en app/cuentos/tres-cerditos/assets/dialogos/ y escribe
el índice manifest.json para que el motor los reproduzca al instante.
"""

from __future__ import annotations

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
OUT_DIR = ROOT / "app" / "cuentos" / "tres-cerditos" / "assets" / "dialogos"
ENV_FILE = ROOT / ".env"

VOICES = {
    "leo": ("es-ES-ArnauNeural", "+6%", "+2%"),
    "sam": ("es-ES-SaulNeural", "+2%", "0%"),
    "nia": ("es-ES-TrianaNeural", "+5%", "0%"),
    "lupo": ("es-ES-AlvaroNeural", "-9%", "-6%"),
    "escenario": ("es-ES-ElviraNeural", "0%", "-2%"),
}

FALLBACK_VOICES = {
    "leo": ("es-ES-AlvaroNeural", "+10%", "+2%"),
    "sam": ("es-ES-AlvaroNeural", "+4%", "0%"),
    "nia": ("es-ES-ElviraNeural", "+7%", "0%"),
    "lupo": ("es-ES-AlvaroNeural", "-10%", "-6%"),
    "escenario": ("es-ES-ElviraNeural", "0%", "-2%"),
}

EXTRA_GAG_LINES = [
    ("leo", "¡Boing, boing! ¡Mi casa rebota!"),
    ("nia", "¡Mmm... tejado con queso!"),
    ("lupo", "¡Uy, que veo el bosque al revés!"),
    ("leo", "¡Fiesta disco en el bosque!"),
    ("sam", "¡Laaaaa-laaaa-laaaa!"),
    ("lupo", "¡¿Sopa de calcetines?! ¡Qué risa!"),
    ("lupo", "¡Boing! ¡A rebotar en la gelatina!"),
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


def infer_actor(default_actor: str, text: str) -> str:
    low = text.lower()
    if "soy sam" in low:
        return "sam"
    if "soy leo" in low:
        return "leo"
    if "soy nía" in low or "soy nia" in low:
        return "nia"
    if "soy lupo" in low or "me llamo lupo" in low:
        return "lupo"
    return default_actor


def extract_story_lines() -> list[tuple[str, str]]:
    js = r"""
import { CUENTO_TRES_CERDITOS } from './app/cuentos/tres-cerditos/cuento.js';
const items = [];
function walk(actor, arr) {
  for (const b of arr || []) {
    if ((b.type === 'say' || b.type === 'think') && b.text) {
      items.push([actor, String(b.text).trim()]);
    }
    walk(actor, b.children);
    walk(actor, b.elseChildren);
  }
}
for (const sc of CUENTO_TRES_CERDITOS.escenas) {
  for (const lv of [1, 2, 3]) {
    const spec = sc.levels[lv];
    for (const [actor, blocks] of Object.entries(spec.scripts || {})) walk(actor, blocks);
    const fallbackActor = sc.defaultActor || sc.actors[0];
    for (const tpl of spec.palette || []) {
      if ((tpl.type === 'say' || tpl.type === 'think') && tpl.text) {
        items.push([fallbackActor, String(tpl.text).trim()]);
      }
    }
  }
}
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
        real_actor = infer_actor(actor, text)
        seen[(real_actor, text)] = None
        if real_actor != actor:
            seen[(actor, text)] = None
    for actor, text in EXTRA_GAG_LINES:
        seen[(actor, text)] = None
    return list(seen.keys())


def build_ssml(actor: str, text: str, *, use_fallback: bool = False) -> str:
    table = FALLBACK_VOICES if use_fallback else VOICES
    voice_name, pitch, rate = table.get(actor, table["leo"])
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


def main() -> int:
    env = load_env(ENV_FILE)
    key = os.environ.get("AZURE_SPEECH_KEY") or env.get("AZURE_SPEECH_KEY", "")
    region = os.environ.get("AZURE_SPEECH_REGION") or env.get("AZURE_SPEECH_REGION", "francecentral")

    if not key or "tu_clave" in key:
        print("Falta AZURE_SPEECH_KEY en .env")
        return 1

    lines = extract_story_lines()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    manifest = {"byActorText": {}, "byText": {}}
    print(f"Generando {len(lines)} voces de personajes con Microsoft Azure AI Speech ({region})...")

    generated = 0
    reused = 0
    for idx, (actor, text) in enumerate(lines, start=1):
        h = hashlib.sha1(f"{actor}|{text}".encode("utf-8")).hexdigest()[:10]
        fname = f"{actor}-{h}.mp3"
        out_path = OUT_DIR / fname
        rel_url = f"./cuentos/tres-cerditos/assets/dialogos/{fname}"

        if out_path.exists() and out_path.stat().st_size > 1500:
            reused += 1
        else:
            try:
                audio = synthesize(build_ssml(actor, text, use_fallback=False), key, region)
            except urllib.error.HTTPError as err:
                if err.code == 400:
                    audio = synthesize(build_ssml(actor, text, use_fallback=True), key, region)
                else:
                    print(f"  [ERROR] {fname} -> HTTP {err.code}: {err.reason}")
                    return 1
            out_path.write_bytes(audio)
            generated += 1
            if generated % 10 == 0 or idx == len(lines):
                print(f"  [OK {idx:02d}/{len(lines)}] {fname} ({len(audio)/1024:.1f} KB)")
            time.sleep(0.22)

        manifest["byActorText"][f"{actor}|{text}"] = rel_url
        if text not in manifest["byText"] or infer_actor(actor, text) == actor:
            manifest["byText"][text] = rel_url

    (OUT_DIR / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    total_kb = sum(p.stat().st_size for p in OUT_DIR.glob("*.mp3")) / 1024
    print(f"\n¡Listo! {generated} nuevos, {reused} reutilizados · Total: {total_kb:.1f} KB en {OUT_DIR}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
