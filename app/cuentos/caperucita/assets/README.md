# Audios narrados de *Caperucita y el lobo que no sabía pedir ayuda*

Esta carpeta sigue exactamente el mismo patrón de nombres y estructura que `app/cuentos/tres-cerditos/assets/` para generar las narraciones y diálogos con **Microsoft Azure AI Speech** (`scripts/generar_voces_azure.py` y `scripts/generar_dialogos_azure.py`).

Mientras los archivos `.mp3` aún no estén aquí, **Piensacuentos** funciona con elegancia en modo silencioso o con la voz del navegador sin errores visibles ni roturas. En cuanto se coloquen los `.mp3` con estos nombres exactos, el motor los reproducirá automáticamente:

## Narraciones por escena (estándar y Lectura fácil)
- `escena-01.mp3` / `escena-01-facil.mp3` — La cesta de Mamá y el comienzo del viaje
- `escena-02.mp3` / `escena-02-facil.mp3` — El cruce del sendero del bosque
- `escena-03.mp3` / `escena-03-facil.mp3` — Flores para la Abuela
- `escena-04.mp3` / `escena-04-facil.mp3` — Aparece el Lobo: ¡menudo susto!
- `escena-05.mp3` / `escena-05-facil.mp3` — Pistas visuales: ¡el Lobo tiene hambre!
- `escena-06.mp3` / `escena-06-facil.mp3` — Dos signos mágicos: «comer» y «ayuda»
- `escena-07.mp3` / `escena-07-facil.mp3` — El recuerdo de la pata curada
- `escena-08.mp3` / `escena-08-facil.mp3` — Juntos por el sendero hacia la Abuela
- `escena-09.mp3` / `escena-09-facil.mp3` — El invento de la Abuela y el signo de «gracias»
- `escena-10.mp3` / `escena-10-facil.mp3` — Merienda compartida entre los tres
- `escena-11.mp3` / `escena-11-facil.mp3` — El signo de «amigo» y ¡Colorín, colorado!

## Diálogos individuales por personaje (`dialogos/manifest.json`)
Reparto sugerido de voces neuronales (`es-ES`):
- **Narradora (`escenario`)**: `es-ES-ElviraNeural`
- **Caperucita (`caperucita`)**: `es-ES-TrianaNeural`
- **Mamá (`mama`)**: `es-ES-AbrilNeural`
- **La Abuela (`abuela`)**: `es-ES-EstrellaNeural`
- **El Lobo (`lobo`)**: `es-ES-AlvaroNeural`
