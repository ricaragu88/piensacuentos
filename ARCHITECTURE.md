# Arquitectura de Piensacuentos (MagicSTEAM)

**Estado:** Piloto Fase 1 (uso local en Windows, preparado para publicación estática en `magicsteam.org`).  
**Fecha:** 2026-12-01  
**Autores del proyecto educativo:** Ricardo Aguado y Pepe Fernández (`magicsteam.org`).

---

## 1. Resumen funcional y flujo de trabajo

**Piensacuentos** es la tercera herramienta educativa del ecosistema **MagicSTEAM**, diseñada como puerta de entrada desde **1.º de Primaria (6–7 años)** hasta niveles superiores para unir **comprensión lectora** y **pensamiento computacional**.

Flujo diario de uso:
1. **Inicio directo sin cuentas:** el niño o docente abre la aplicación (en local con doble clic o desde `magicsteam.org` / un código QR del libro en papel) y empieza a leer y programar al instante, sin usuario ni contraseña.
2. **Tutorial inicial opcional ("Escuela de Bloques"):** un recorrido guiado de menos de un minuto enseña a arrastrar o tocar bloques, encajarlos y pulsar la bandera verde (🏁), acompañado de un glosario visual de colores de bloques.
3. **Lectura y programación por escenas (libro abierto):**
   - **Izquierda (El Cuento):** texto del cuento (con cambio entre tipografía escolar legible e imprenta clara), botón de **escucha en voz alta** y un **escenario ilustrado animado** donde Leo, Sam, Nía y Lupo se mueven, hablan, piensan, cambian de emoción y construyen sus casas.
   - **Derecha (El Código):** bloques visuales fieles al lenguaje de Scratch 3.0 organizados por personaje, con **resaltado en vivo** del bloque que se está ejecutando en cada instante.
4. **Dificultad progresiva sobre el mismo cuento (3 niveles):**
   - **Nivel 1 · Explorador (1.º–2.º Primaria):** lectura guiada con audio, observación del código en ejecución y retos de completar 1 bloque sencillo.
   - **Nivel 2 · Detective (3.º–4.º Primaria):** ordenar secuencias y cazar errores divertidos (*bugs*) donde el código contradice lo que dice el texto.
   - **Nivel 3 · Creador (5.º–6.º Primaria):** eventos/mensajes entre personajes, decisiones condicionales (*si... entonces... si no...*) con finales alternativos y escenas abiertas (casa colaborativa de Lupo y piscina vecinal).
5. **Puente Papel ↔ Digital (Libro imprimible y QR):** desde la propia app se puede imprimir o guardar en PDF el cuento completo con un código QR sincronizado en cada escena, o descargar cada QR suelto para maquetarlo aparte (Canva, Word, etc.). Escanear cualquier QR lleva directamente a esa escena concreta.

---

## 2. Justificación de simplicidad

Se elige una **aplicación web estática autocontenida** (HTML, CSS y JavaScript estándar, sin servidor de base de datos, sin contenedores Docker y sin servicios externos de pago):

- **Por qué es la opción más simple que cumple:**
  - En local funciona con un simple doble clic en `abrir-piensacuentos.bat` (que levanta un mini-servidor local seguro con el Python ya instalado en Windows y abre el navegador automáticamente).
  - Cuando esté lista para `magicsteam.org`, basta con subir la carpeta `app/` como web estática servida directamente por Caddy en `agy-server`, sin consumir puertos ni mantener bases de datos.
  - Añadir un cuento nuevo consiste en duplicar una carpeta en `app/cuentos/` y registrar la entrada en `catalogo.js`, sin tocar el motor.
- **Alternativas descartadas y motivo:**
  - *Aplicación con backend y base de datos de usuarios:* innecesaria sin registro; añade mantenimiento, complejidad y riesgos de protección de datos con menores (RGPD).
  - *Docker Desktop en Windows:* descartado por exigir permisos de administrador y alto consumo de RAM en ordenadores de trabajo.
  - *Integrar un motor externo pesado (Scratch GUI completo / APIs externas de voz):* demasiado complejo para 6 años en pantallas táctiles/móviles y crearía dependencias externas o costes por uso.

---

## 3. Especificación técnica

| Pieza | Elección | Función |
| :--- | :--- | :--- |
| **Interfaz** | HTML5 + CSS3 moderno (Grid, Container Queries, `<dialog>`, `@media print`) | Diseño de libro abierto adaptable a ordenador, pizarra digital, tablet táctil y móvil vertical. |
| **Motor de bloques e intérprete** | JavaScript ES Modules propio (`block-engine.js` + `story-runtime.js`) | Bloques visuales estilo Scratch 3.0 con doble interacción (**arrastrar** y **toque simple** para manos pequeñas), ejecución paralela por personaje, bucles con contador vivo, mensajes y condicionales. |
| **Escenario animado** | Ilustraciones vectoriales SVG dinámicas (`stage-svg.js`) | Fondos del bosque, construcción progresiva de casas/piscina y personajes consistentes con sus disfraces emocionales (`normal`, `alegre`, `triste`, `asustado`, `enfadado`, `curioso`). |
| **Voz y sonidos** | Web Speech API (voz integrada del navegador) + archivos de audio opcionales por cuento + efectos Web Audio (`speech-audio.js`) | Lectura en voz alta y efectos sonoros (`martillo`, `atar paja`, `pasos suaves`, `música de Leo`, `barro`, `plantar`, `puerta`, `piscina`) con coste 0 €. |
| **Generación de QR e impresión** | Generador QR vectorial 100 % local (`qr.js`) + vista de impresión (`print-book.js` y `print.css`) | Genera QR en SVG sin internet ni APIs de terceros, permitiendo configurar la URL base (`local` o `magicsteam.org`) antes de imprimir o descargar. |
| **Almacenamiento** | Carpetas por cuento en `app/cuentos/<id>/` + `localStorage` en el navegador (`storage.js`) | Guarda solo en el dispositivo del usuario sus escenas completadas, nivel preferido, tipografía y remixes locales (exportables en archivo JSON). |
| **Arranque local (Windows)** | `abrir-piensacuentos.bat` + `scripts/local_server.py` (Python estándar en `127.0.0.1`) | Arranque de doble clic sin consola manual, seleccionando automáticamente un puerto libre en `127.0.0.1:8180–8199`. |

---

## 4. Experiencia de arranque diario

- **En local (fase piloto):** haz doble clic en `abrir-piensacuentos.bat` dentro de la carpeta del proyecto. Se abrirá automáticamente tu navegador en la pantalla de bienvenida de *Piensacuentos*. Para cerrarlo, basta con cerrar la pequeña ventana auxiliar o pulsar `Ctrl + C`.
- **En web (`magicsteam.org`, fase de publicación):** acceso directo mediante enlace web o escaneando cualquier QR del cuento en papel desde ordenador, tablet, pizarra digital o móvil.

---

## 5. Privacidad y seguridad

- **Datos personales:** **ninguno**. No hay cuentas, correos, nombres de alumnos, analítica invasiva ni cookies de seguimiento. Cumple de raíz con la protección de menores y el RGPD en centros educativos.
- **Datos que salen a terceros:** **ninguno**. Tanto la generación de QR como los sonidos, los bloques, el guardado local y la lectura en voz alta operan íntegramente en el dispositivo del usuario.
- **Seguridad de red:**
  - En local, el servidor auxiliar se enlaza exclusivamente a `127.0.0.1` (nunca a `0.0.0.0`).
  - Al publicar en `agy-server` (`magicsteam.org`), deberá aplicarse previamente la revisión de seguridad de Caddy (`audit-security`) y servir únicamente el contenido estático de la carpeta `app/`.

---

## 6. Matriz de costes y "peros"

**Tope de gasto acordado:** 0,00 € adicionales.  
**Fecha de verificación:** 2026-12-01.

| Pieza / Servicio | Tipo de coste | Importe | Semáforo | Limitaciones ("peros") y mitigación |
| :--- | :--- | :--- | :--- | :--- |
| **Uso local en Windows** (Python estándar + navegador) | Fijo / Puntual / Uso | 0,00 € | **Verde** | Solo accesible desde ese PC salvo publicación en web. Ideal para prototipado. |
| **Voz automática del navegador** (Web Speech API) | Uso | 0,00 € | **Amarillo** | La calidad de la voz española varía según el sistema operativo (Windows, iPad, Android, Chromebook). **Mitigación:** el motor admite soltar audios `.mp3` grabados por docentes en `app/cuentos/<id>/assets/` para sustituirla cuando se quiera. |
| **Guardado local en el dispositivo** (`localStorage`) | Uso | 0,00 € | **Amarillo** | Si se borra el historial del navegador o se cambia de tablet, se reinicia el progreso. **Mitigación:** incluye botón para exportar/importar el trabajo del nivel Creador en un pequeño archivo. |
| **Alojamiento futuro en `magicsteam.org`** (`agy-server` propio + Caddy) | Fijo (ya existente) | 0,00 € extra | **Verde** | Requiere mantener copias de seguridad del repositorio/carpeta de cuentos (GitHub + backup de servidor). |

---

## 7. Garantía de velocidad

- **Cero descargas pesadas:** todas las ilustraciones del escenario, personajes y códigos QR se renderizan en SVG ligero (< 200 KB en total).
- **Sin llamadas de red bloqueantes:** toda interacción (arrastrar bloques, pulsar Play, generar QR, cambiar de nivel) responde en milisegundos, incluso con redes escolares saturadas.
- **Sin bloquear la pantalla:** el intérprete ejecuta las animaciones de forma asíncrona con botón inmediato de **Detener (🛑)** y **Reiniciar**.

---

## 8. Despliegue y mantenimiento

- **Copia de seguridad:** la carpeta del proyecto puede guardarse íntegramente en un repositorio Git de Ricardo y Pepe (no contiene secretos ni datos personales).
- **Añadir un cuento nuevo:** copiar `app/cuentos/tres-cerditos/` a una carpeta nueva, editar `cuento.js` (escenas, textos, bloques y retos) y añadir una línea en `app/cuentos/catalogo.js`.
- **Paso futuro a `magicsteam.org` (Microsoft Azure o `agy-server`):** la carpeta `app/` es 100 % estática y se puede publicar tal cual tanto en **Microsoft Azure** (junto al resto de `magicsteam.org`) como en `agy-server` con Caddy. Al desplegar en Azure, basta con generar las narraciones con **Azure AI Speech** y dejar los archivos `escena-01.mp3`…`escena-11.mp3` dentro de `app/cuentos/<id>/assets/`: el motor los detecta y reproduce automáticamente sin modificar una sola línea de código.

---

## 9. Plan por fases

| Fase | Qué se construye | Por qué | Cómo se hará | Qué notarás en tu experiencia diaria |
| :--- | :--- | :--- | :--- | :--- |
| **Fase 1 (Piloto local actual)** | Aplicación completa con *Los 3 cerditos y el lobo nuevo del bosque* (11 escenas completas, incluida la casa de Lupo y la piscina), 3 niveles de dificultad, tutorial interactivo, glosario de bloques, escenario SVG animado con voces/sonidos y generador de libro imprimible + QR. | Validar en local con Pepe y con niños reales que la lectura, los bloques y el papel con QR enganchan desde 1.º de Primaria. | Web estática autocontenida en `app/` + lanzador de doble clic `abrir-piensacuentos.bat`. | Harás doble clic y verás el cuento completo listo para jugar, cambiar niveles, escuchar, programar y sacar el PDF con códigos QR. |
| **Fase 2 (Colección y audios propios)** | Incorporación de narraciones grabadas de alta calidad y 2.º / 3.º cuento clásico reinterpretado (ej. *Caperucita*, *Ricitos de Oro*). | Ampliar biblioteca sin tocar la base de la app y dar calidez humana a la lectura en voz alta. | Añadiendo carpetas en `app/cuentos/` y archivos `.mp3` en `assets/`. | Aparecerán nuevos cuentos en la portada con un clic y voz narrada natural. |
| **Fase 3 (Publicación en `magicsteam.org` + puente Studio)** | Despliegue en `magicsteam.org`, enlace en la portada junto a Studio y Platform, y opción futura de exportar escenas hacia *MagicSTEAM Studio*. | Abrir *Piensacuentos* a colegios y familias y cerrar la escalera completa de MagicSTEAM. | Subida estática a `agy-server` + auditoría de seguridad en Caddy. | Cualquier QR impreso en el libro físico abrirá directamente esa escena desde cualquier móvil o tablet del aula. |

---

## 10. Supuestos y riesgos

- **Supuesto:** se trabaja primero con *Los 3 cerditos y el lobo nuevo del bosque* tomando el guion del PDF original y completando las escenas abiertas (casa colaborativa de Lupo y piscina) como retos interactivos.
- **Riesgo 1 (voz del navegador en equipos antiguos):** algunos PCs sin paquete de voz en español pueden no leer en voz alta. *Mitigación:* aviso claro en español si el navegador no tiene voz disponible y soporte inmediato para audios `.mp3` locales.
- **Riesgo 2 (escaneo de QR durante pruebas locales):** un QR que apunte a `127.0.0.1` solo abre en el propio ordenador. *Mitigación:* el generador de QR permite elegir la dirección web destino (por defecto lista para `magicsteam.org` o editable a cualquier URL).

---

## Glosario mínimo

- **Web estática:** conjunto de archivos (páginas, estilos e imágenes) que se abren directamente en el navegador sin necesitar programas pesados ni bases de datos en el servidor.
- **SVG:** formato de dibujo ligero que se ve siempre nítido a cualquier tamaño, tanto en pantalla como al imprimir el libro en papel.
- **LocalStorage:** pequeño espacio privado dentro del propio navegador del usuario donde se guarda su avance sin enviarlo a internet.
- **QR sincronizado:** código escaneable generado automáticamente con el enlace directo a un cuento y una escena concretos.
