# Piensacuentos · MagicSTEAM

**Aprende pensamiento computacional a través de la lectura, el juego inclusivo y el puente entre el papel y la pantalla.**

**Piensacuentos** es una aplicación educativa abierta impulsada desde Aragón por **Ricardo Aguado** y **Pepe Fernández** dentro de la familia abierta **MagicSTEAM**, diseñada para acercar la lectura comprensiva y la programación visual estilo **Scratch 3.0** desde **1.º de Primaria (6 años)** hasta **6.º de Primaria**, así como a alumnado con necesidades de **accesibilidad cognitiva, lectora o auditiva**.

---

## Qué hace especial a Piensacuentos

- **3 niveles progresivos sobre el mismo cuento:**
  1. **Explorador (1.º–2.º Primaria):** completar 1 bloque clave con toque simple o arrastre y ver cobrar vida al relato.
  2. **Detective (3.º–4.º Primaria):** detectar y corregir errores divertidos (*bugs*) que contradicen el texto leído.
  3. **Creador (5.º–6.º Primaria):** construir guiones desde cero, programar bucles, condicionales (`si... entonces / si no`) y escenas abiertas con guardado/carga `.json`.
- **Diseño Universal para el Aprendizaje (DUA) e inclusión real:**
  - **Modo `🌿 Lectura fácil / Calma`:** frases cortas (una idea por línea), reducción de estímulos visuales y objetivos táctiles amplios (≥48 px).
  - **Modo `👣 Paso a paso`:** la animación se detiene automáticamente en cada bocadillo y espera a que el lector pulse *Siguiente paso*.
  - **Modo `💬 Subtítulos`:** subtítulos visuales de alto contraste para todos los efectos sonoros y música del cuento (funciona incluso con volumen silenciado).
  - **3 tipografías de lectura:** imprenta clara, **MAYÚSCULAS** y **letra escolar ligada**.
  - **Representación inclusiva y educación en valores:** Leo, Sam (constructor en silla de ruedas), Nía (ingeniera ecológica) y Lupo, el lobo nuevo que invita a vencer los prejuicios.
  - **Aprendizaje sin miedo al error:** cada escena incluye un bloque disparatado y animado para explorar y reírse sin penalización.
- **Puente físico papel ↔ digital para escuelas rurales (CRA) y familias:**
  - Generador integrado de **libro imprimible con códigos QR sincronizados por escena** (incluyendo edición imprimible en **Lectura fácil**) y descarga individual de QR en PNG/SVG.
- **Privacidad infantil estricta (RGPD):**
  - Acceso 100 % libre, **sin cuentas, sin registro, sin cookies de seguimiento y sin recogida de datos personales de menores**.

---

## Arquitectura tecnológica (ecosistema Microsoft)

- **Alojamiento web, CDN y HTTPS gestionado:** Microsoft Azure Static Web Apps (región `Spain Central`).
- **Repositorio y despliegue continuo (CI/CD):** GitHub + GitHub Actions.
- **Narración neuronal multi-personaje (`es-ES` Neural SSML):** Microsoft Azure AI Speech (audios pregenerados en `.mp3` para 0 € de coste recurrente y máxima velocidad en aulas).
- **Motor interactivo:** web estática ligera (HTML5, CSS3, ES Modules, SVG vectorial, Web Audio API) sin dependencias pesadas ni servidores externos de pago.

---

## Estructura del proyecto

```text
Piensacuentos/
├── app/                                # Aplicación desplegada en Azure Static Web Apps
│   ├── index.html
│   ├── staticwebapp.config.json        # Cabeceras CSP, seguridad y rutas de Azure
│   ├── css/                            # Estilos responsive, bloques Scratch 3.0 e impresión
│   ├── js/                             # Motor de bloques, intérprete, SVG, QR y audio
│   └── cuentos/
│       ├── catalogo.js                 # Registro central de cuentos
│       └── tres-cerditos/              # Cuento autocontenido (guion + narraciones MP3)
├── scripts/
│   └── local_server.py                 # Servidor local seguro (127.0.0.1) para pruebas
├── abrir-piensacuentos.bat             # Arranque de doble clic en Windows
├── ARCHITECTURE.md                     # Especificación de arquitectura
├── ACCEPTANCE.md                       # Guía de pruebas funcionales
└── .env.example                        # Plantilla de variables para Azure AI Speech
```

---

## Cómo probar en local (Windows)

Haz doble clic en **`abrir-piensacuentos.bat`** (o ejecuta `python scripts/local_server.py`) y se abrirá automáticamente en `http://127.0.0.1:8180/`.

## Cómo añadir un nuevo Piensacuento a la colección

1. Duplica la carpeta `app/cuentos/tres-cerditos/` con el nuevo identificador (por ejemplo `app/cuentos/caperucita/`).
2. Define sus escenas (`texto`, `textoFacil`, `initialState`, `levels[1..3]`) en `cuento.js` y sus audios `.mp3` en `assets/`.
3. Registra la nueva ficha en `app/cuentos/catalogo.js`.

---

## Licencia

- **Código fuente:** licencia [MIT](./LICENSE).
- **Cuentos y materiales educativos propios:** uso libre educativo con atribución (CC BY-SA 4.0).
