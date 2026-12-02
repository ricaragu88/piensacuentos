"""Servidor web local seguro (solo 127.0.0.1) para probar Piensacuentos en Windows."""

from __future__ import annotations

import functools
import http.server
import mimetypes
import socket
import sys
import threading
import time
import webbrowser
from pathlib import Path
from urllib.parse import unquote, urlsplit

HOST = "127.0.0.1"
PORT_RANGE = range(8180, 8200)
ROOT_DIR = Path(__file__).resolve().parent.parent
APP_DIR = ROOT_DIR / "app"
BLOCKED_EXTENSIONS = {
    ".py", ".pyc", ".db", ".sqlite", ".wal", ".shm",
    ".bat", ".vbs", ".sh", ".env", ".bak", ".key", ".pem",
}
BLOCKED_SEGMENTS = {
    "core", "services", "data", "temp", "uploads_temp",
    "documentos_generados", "__pycache__",
}


def find_free_port() -> int:
    for port in PORT_RANGE:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sock.bind((HOST, port))
                return port
            except OSError:
                continue
    raise RuntimeError(
        "No se encontró ningún puerto libre entre 8180 y 8199. "
        "Cierra otras ventanas de Piensacuentos e inténtalo de nuevo."
    )


class QuietAppHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
        ".svg": "image/svg+xml",
        ".json": "application/json; charset=utf-8",
        ".png": "image/png",
        ".mp3": "audio/mpeg",
        ".ogg": "audio/ogg",
        ".wav": "audio/wav",
    }

    def _is_blocked_path(self) -> bool:
        raw_path = unquote(urlsplit(self.path).path)
        parts = [p for p in raw_path.split("/") if p]
        for seg in parts:
            if seg.startswith(".") or seg in BLOCKED_SEGMENTS:
                return True
        if parts:
            suffix = Path(parts[-1]).suffix.lower()
            if suffix in BLOCKED_EXTENSIONS:
                return True
        return False

    def do_GET(self) -> None:
        if self._is_blocked_path():
            self.send_error(403, "Acceso prohibido")
            return
        super().do_GET()

    def do_HEAD(self) -> None:
        if self._is_blocked_path():
            self.send_error(403, "Acceso prohibido")
            return
        super().do_HEAD()

    def end_headers(self) -> None:
        # Evita caché agresiva al trastear cambios en local
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def log_message(self, format: str, *args) -> None:
        # Mantiene la consola limpia para usuarios no técnicos
        pass


def open_browser_soon(url: str) -> None:
    time.sleep(0.55)
    webbrowser.open(url)


def main() -> int:
    mimetypes.init()
    if not APP_DIR.is_dir():
        print("Error: No se encuentra la carpeta 'app' junto a este lanzador.")
        return 1

    try:
        port = find_free_port()
    except RuntimeError as exc:
        print(f"Aviso: {exc}")
        return 1

    handler = functools.partial(QuietAppHandler, directory=str(APP_DIR))
    url = f"http://{HOST}:{port}/"

    print("============================================================", flush=True)
    print("  PIENSACUENTOS · MagicSTEAM (Modo local)")
    print("============================================================", flush=True)
    print(f"  Abierto en tu navegador: {url}")
    print("  Solo accesible desde este ordenador (127.0.0.1).")
    print("")
    print("  Deja esta ventana abierta mientras usas Piensacuentos.")
    print("  Para cerrar, cierra esta ventana o pulsa Ctrl + C.")
    print("============================================================", flush=True)

    if "--no-browser" not in sys.argv:
        threading.Thread(target=open_browser_soon, args=(url,), daemon=True).start()

    with http.server.ThreadingHTTPServer((HOST, port), handler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nPiensacuentos cerrado correctamente. ¡Hasta pronto!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
