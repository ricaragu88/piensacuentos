# Traspaso de Proyecto: Piensacuentos (MagicSTEAM) → AGY Servidor Oracle + Tarconi

**Fecha de traspaso:** 2 de diciembre de 2026  
**Destinatarios:** Tarconi (muse.ai) y agente AGY en servidor Oracle (`agy-server`, usuario `ricar`)  
**Objetivo:** Continuar el desarrollo y cierre de candidatura al **Premio +Comunidad by Microsoft 2026 (TECNARA + Microsoft · Aragón)** (plazo límite: **16 de diciembre de 2026**).

---

## 1. Estado actual del proyecto e infraestructura

- **Repositorio GitHub (público):** `https://github.com/ricaragu88/piensacuentos.git` (rama principal: `main`).
- **Commit de código desplegado y verificado en producción:** `9aa7217` (*fix: 4 correcciones y 3 mejoras de usabilidad, impresion Lectura facil e impacto Azure*) — seguido únicamente por el commit de documentación que añade este archivo `TRASPASO_TARCONI_SERVIDOR.md`.
- **Ruta recomendada en el servidor Oracle:** `/srv/datos/ricar/proyectos/piensacuentos/` (respetando la directiva obligatoria de trabajar siempre en `/srv/datos/`, nunca en `/` ni en `/home/ricar/`).
  ```bash
  git clone https://github.com/ricaragu88/piensacuentos.git /srv/datos/ricar/proyectos/piensacuentos
  ```
- **Web en producción (Microsoft Azure Static Web Apps · plan Free, 0 €/mes):**
  - URL oficial (dominio personalizado con HTTPS/TLS automático): **`https://piensacuentos.magicsteam.org/`**
  - Despliegue automático vía **GitHub Actions** (`.github/workflows/azure-static-web-apps-*.yml`): cada `git push origin main` compila/publica `app/` y `api/` en ~1 minuto.
  - Endpoint serverless de impacto anónimo (Microsoft Azure Functions Node 20 + Microsoft Azure Table Storage `stpiensacuentos2026` en `francecentral`): **`https://piensacuentos.magicsteam.org/api/impact`** (`"storage": "azure-table-storage"`).
- **Arquitectura intocable (ver `AGENTS.md` y `ARCHITECTURE.md`):**
  - Web estática pura en `app/` (HTML5 + CSS3 + Vanilla ES Modules, sin frameworks, sin `node_modules` dentro de `app/`, sin Docker local).
  - Motor de colección en `app/cuentos/`: cada cuento vive autocontenido en `app/cuentos/<id>/cuento.js` + `assets/` y se registra únicamente en `app/cuentos/catalogo.js`.
  - Privacidad infantil estricta (RGPD): **0 cookies, 0 cuentas de usuario, 0 datos personales**.
- **Documentos clave del repo para leer al arrancar:**
  - `AGENTS.md` (reglas del proyecto y arquitectura).
  - `ARCHITECTURE.md` (estructura técnica).
  - `CANDIDATURA_PREMIO_MICROSOFT_2026.md` (dossier completo de la candidatura).

---

## 2. Qué funciona y está verificado actualmente

- **Cuento 1 completo y verificado:** *«Los 3 cerditos y el lobo nuevo del bosque»* (`app/cuentos/tres-cerditos/cuento.js`), con **11 escenas interactivas × 3 niveles progresivos** (33 retos totales):
  - **Nivel 1 · Explorador (1.º–2.º Primaria):** encajar el bloque en el hueco, con bloque alocado humorístico en cada escena.
  - **Nivel 2 · Detective (3.º–4.º Primaria):** depuración lectora (cazar errores que contradicen el cuento).
  - **Nivel 3 · Creador (5.º–6.º Primaria):** construcción desde cero, bucles (`repetir`, `repetir hasta que`, `por siempre`), condicionales (`si... entonces / si no`) con interruptor «¿Y si...?», eventos por mensajes e importación/exportación `.json`.
  - Probados **ambos caminos (bien y mal)** con 0 errores de consola y 12/12 pruebas automáticas de lógica en verde.
- **87 voces neuronales generadas con Microsoft Azure AI Speech (`francecentral`):**
  - **22 narraciones de escena** (`app/cuentos/tres-cerditos/assets/escena-01.mp3` … `escena-11-facil.mp3`, edición estándar + Lectura fácil) con botón `🔊 Escuchar escena` / `⏹ Leyendo...` que detiene la reproducción limpiamente al volver a pulsar.
  - **65 diálogos de personajes** (`app/cuentos/tres-cerditos/assets/dialogos/*.mp3` + `manifest.json`) con voces diferenciadas para Leo, Sam, Nía y Lupo durante las animaciones, y bocadillos anti-solape (`layoutSpeechBubbles` en `app/js/stage-svg.js`).
- **Ilustraciones vectoriales inclusivas (SVG):** Leo (tambor), Sam (silla de ruedas deportiva y martillo), Nía (melena larga castaña, lazo y brote) y Lupo.
- **Accesibilidad DUA completa:**
  - 3 tipografías (`imprenta`, `mayúsculas`, `escolar ligada`).
  - **🌿 Lectura fácil / Calma** (`textoFacil` frase a frase en las 11 escenas, menor carga visual, botones más amplios).
  - **👣 Paso a paso** (pausa en cada bocadillo/acción con botones `▶ Siguiente paso` y `⏩ Seguir solo`).
  - **💬 Subtítulos de sonido** (18 descripciones visuales de efectos/música, incluso con volumen silenciado).
  - Bloques operables por toque simple, teclado (`↑`/`↓`) y arrastre accesible (Pointer Events + FLIP).
- **Libro imprimible en papel y códigos QR 100 % offline (`app/js/qr.js` + `app/js/print-book.js`):**
  - 12 páginas (portada + 11 escenas con ilustración SVG, texto, reto y QR único a `?cuento=...&escena=...`), descarga individual en PNG/SVG y soporte en **Edición estándar** y **Edición Lectura fácil**.

---

## 3. Las 4 correcciones y 3 mejoras aplicadas y verificadas el 2/12/2026

Todas validadas en ambos caminos (**bien** y **mal**) en navegador real (local + producción en Azure) sin alterar el contenido del cuento, ni las voces, ni los textos de éxito previos:

1. **Creador, Escena 6 y resto de escenas de Creador — Cero ejecuciones silenciosas:**
   - Si el bloque `mover` (o cualquier acción en Escenas 3, 4, 5, 7, 8 y 11) queda **fuera** de un bucle vacío, ahora aparece siempre una pista específica explicando que debe meterse dentro pulsando **`+ añadir aquí dentro`** en el bloque naranja y después tocando el bloque en la paleta.
   - `runCurrentScene()`, `onRuntimeFinish()` y `stopActiveRun()` garantizan que ninguna ejecución termina en silencio ni deja `btnPlay` bloqueado.
   - *Verificado:* mal (bloque fuera → pista específica visible en `warn`; 5 `mover` fuera no engañan al validador) y bien (bloque dentro + `pensar` → mensaje original de éxito `ok`).
2. **Modo «👣 Paso a paso» como interruptor real:**
   - Segundo clic sobre `👣 Paso a paso` lo desactiva y restaura la velocidad previa (`lastRegularSpeed`, por defecto `Normal`), persistiéndolo en `localStorage` y sincronizando `aria-pressed` y `.is-active`.
   - *Verificado:* activar + `F5` (sigue activo), segundo clic + `F5` (queda desactivado y en `Normal`).
3. **«🖨️ Libro y QR» con «Paso a paso» activo + vista de impresión real:**
   - Abrir `Libro y QR` detiene limpiamente cualquier pausa activa de `Paso a paso`, cierra tooltips/otros diálogos y abre el modal siempre (verificado en **2 intentos consecutivos** estando pausado en `Paso a paso`).
   - Se eliminó el `setTimeout(..., 120)` al imprimir: **`🖨️ Imprimir / Guardar en PDF`** muestra inmediatamente la vista real de impresión de 12 páginas en pantalla (con barra de impresión y retorno) y dispara `window.print()` de forma síncrona dentro del clic, ocultando `.no-print`, `dialog` y `dialog::backdrop` en `@media print`.
   - *Verificado:* abre la vista de 12 páginas en ambas ediciones y permite volver al modal (`⚙ Cambiar edición o QR`) o al cuento (`← Volver al cuento`).
4. **Detective, Escena 6 (y resto de escenas multi-error):**
   - Detecta y muestra **todos** los errores coexistentes (en Escena 6: `esconder` al principio + pasos negativos `-25`, corrigiendo el fallo por el que `decir` tapaba `esconder` al forzar `visible = true`).
   - *Verificado:* con 2 errores señala ambos; al arreglar solo `-25 → 25` señala `esconder` sin aprobar en falso; al arreglar ambos aprueba con el mensaje original.
5. **Atajo y guía visual en Creador para bucles vacíos:**
   - El botón **`✨ + añadir aquí dentro`** de cualquier bucle/rama vacía en Nivel 3 se resalta suavemente (`.is-empty-hint`, respetando `prefers-reduced-motion` y modo calma en Lectura fácil) hasta que se coloca un bloque dentro.
   - Si el alumno toca un bloque de la paleta habiendo un bucle vacío, aparece un aviso con énfasis visual (`.is-empty-nudge`) y botón directo **`📥 Meter dentro del bucle`**.
   - *Verificado:* tanto el atajo de 1 clic como el flujo manual con `+ añadir aquí dentro`.
6. **Edición en Lectura fácil dentro del diálogo «🖨️ Libro y QR»:**
   - Añadido selector visible **`📖 Edición estándar`** / **`🌿 Edición Lectura fácil`** dentro del propio diálogo, con vista previa en las 11 tarjetas QR y generación de las 12 páginas imprimibles usando `textoFacil` (una idea por línea, letra ampliada y 11 QR).
   - *Verificado:* cambio en vivo entre 12 páginas estándar y 12 páginas `.is-easy-read`.
7. **Contadores de impacto `/api/impact` fiables y concurrentes en Azure Table Storage:**
   - Corregido `MERGE` en `api/impact/index.js` con cabecera obligatoria **`If-Match` + ETag (`odata=minimalmetadata`) y reintentos en `412`** para no perder incrementos simultáneos, más parseo robusto de `req.body` (objeto o cadena JSON).
   - Afinados disparadores en `app/js/main.js` y `app/js/impact.js`: `step_mode_on` solo cuenta en activación del usuario (no al recargar), `audio_play` no suma si el sonido está silenciado, `scene_open` no suma al reiniciar escena y `fetchImpactSummary()` espera escrituras en vuelo antes de leer.
   - *Verificado en vivo en Azure:* los 7 eventos subieron exactamente `+1` mediante clics reales en la web, y un evento inválido devolvió HTTP `400` sin alterar contadores.

---

## 4. Contadores actuales en vivo de `/api/impact`

Lectura directa de **`https://piensacuentos.magicsteam.org/api/impact`** a fecha **2/12/2026 · 20:54 CET** (`"storage": "azure-table-storage"`):

| Métrica (`key`) | Valor actual |
|---|---:|
| Escenas exploradas (`scene_open`) | **23** |
| Retos completados — Nivel 1 Explorador (`scene_complete_l1`) | **5** |
| Retos completados — Nivel 2 Detective (`scene_complete_l2`) | **3** |
| Retos completados — Nivel 3 Creador (`scene_complete_l3`) | **3** |
| **Total retos completados (`total_completed`)** | **11** |
| Narraciones Azure AI reproducidas (`audio_play`) | **4** |
| Libros QR generados/abiertos (`book_qr_open`) | **4** |
| Activaciones de Lectura fácil (`easy_read_on`) | **4** |
| Activaciones de Paso a paso (`step_mode_on`) | **6** |
| Activaciones de Subtítulos (`captions_on`) | **2** |
| **Total usos de accesibilidad** (`easy_read_on + step_mode_on + captions_on`) | **12** |

---

## 5. Hoja de ruta pendiente hasta el 16 de diciembre de 2026

1. **Cuento nuevo: *Caperucita* (motor multi-cuento en `app/cuentos/`):**
   - La instrucción de diseño ya está redactada por Ricardo.
   - **Código e ilustraciones (AGY del servidor Oracle + Tarconi):** crear el cuento autocontenido en `app/cuentos/<id-caperucita>/cuento.js` (con `texto`, `textoFacil`, 3 niveles, validaciones sin silencios, soporte de Libro/QR) y registrarlo en `app/cuentos/catalogo.js`, subiendo los cambios a `main`.
   - **Voces neuronales de Azure AI Speech (PC local Windows de Ricardo):** las claves reales en `.env` de Azure AI Speech viven únicamente en el PC local. Una vez el AGY del servidor suba el cuento de Caperucita al repo, Ricardo hará `git pull` en el PC local, ejecutará/adaptará `scripts/generar_voces_azure.py` y `scripts/generar_dialogos_azure.py` para generar los MP3 neuronales (narraciones + Lectura fácil + diálogos de personajes) y los subirá al repo (`git push`) para su despliegue automático en Azure.
2. **Piloto real con usuarios + encuesta en Microsoft Forms:**
   - Pasar el enlace **`https://piensacuentos.magicsteam.org/`** a los grupos piloto (centro de educación especial / alumnado y docentes) y recoger respuestas anónimas en el cuestionario de **Microsoft Forms** (plantilla de preguntas ya incluida en `CANDIDATURA_PREMIO_MICROSOFT_2026.md`).
3. **Completar el apartado 4 de `CANDIDATURA_PREMIO_MICROSOFT_2026.md`:**
   - Volcar las cifras finales reales de `/api/impact` (Azure Table Storage) junto con los resultados cuantitativos y testimonios del piloto en Microsoft Forms.
4. **Vídeo demo de 2 minutos:**
   - Grabar el recorrido mostrando lectura + 3 niveles + accesibilidad (Lectura fácil, Paso a paso, Subtítulos, voces Azure AI Speech) + libro imprimible con QR (estándar y Lectura fácil) + banda de impacto en Azure.
5. **Envío oficial de la candidatura:**
   - Objetivo: presentar el formulario oficial los días **14–15 de diciembre de 2026** (con margen de seguridad antes del cierre el **16 de diciembre**).

---

## 6. Avisos prácticos de trabajo y seguridad

- **Un solo sitio toca el repo a la vez:** nunca editar simultáneamente en el PC Windows y en el servidor Oracle. Antes de empezar cualquier sesión en cualquiera de los dos equipos, ejecutar siempre **`git pull --ff-only origin main`**, y al terminar hacer `git push origin main` para que despliegue en Azure y el otro equipo quede sincronizado.
- **Archivos excluidos de GitHub a propósito (NO subir nunca):**
  - `.env` (credenciales reales de Azure AI Speech — permanece solo en el PC local de Ricardo; en Git solo existe `.env.example` con valores ficticios).
  - `Piensacuento computacional - Los 3 cerditos.pdf` (borrador PDF original de 22 MB, excluido en `.gitignore`).
- **Despliegue automático en Azure:** cada `git push origin main` lanza GitHub Actions y actualiza `https://piensacuentos.magicsteam.org/` en ~60 segundos. Verificar siempre que el run termine en `success` y probar en vivo antes de dar por cerrado un hito.
- **Convivencia en `agy-server`:** trabajar exclusivamente dentro de `/srv/datos/ricar/proyectos/piensacuentos/`, respetar el rango de puertos de `ricar` (`8100–8199`) enlazados a `127.0.0.1` si se levanta un servidor de pruebas local, y no tocar nada de otros usuarios.
