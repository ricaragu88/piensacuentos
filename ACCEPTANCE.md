# Guía de Comprobación Manual — Piensacuentos (Fase 1)

Esta lista está pensada para que Ricardo y Pepe podáis comprobar paso a paso, sin mirar nada de código, que el piloto de **Piensacuentos** funciona como acordamos.

---

## Prueba 1 · Arranque de doble clic (sin consola manual)
1. Abre la carpeta `Piensacuentos` en Windows.
2. Haz doble clic en **`abrir-piensacuentos.bat`**.
3. **Resultado esperado:** en menos de 3 segundos se abre automáticamente tu navegador mostrando la pantalla principal de *Piensacuentos* con la tarjeta del cuento *Los 3 cerditos y el lobo nuevo del bosque*.

## Prueba 2 · Tutorial inicial ("Escuela de Bloques")
1. Pulsa en **"Aprender a usar bloques (Tutorial)"** (o acepta la guía de bienvenida la primera vez que entres).
2. Sigue los 3 pasos cortos (añadir un bloque tocándolo o arrastrándolo, pulsar la bandera verde 🏁 y probar un cambio de disfraz/emoción).
3. **Resultado esperado:** en menos de 1 minuto ves cómo Leo reacciona en el escenario con animación, bocadillo y sonido, y puedes abrir el **Glosario de bloques** para consultar qué hace cada color.

## Prueba 3 · Recorrido completo de *Los 3 cerditos* + audio y tipografía
1. Entra en **Los 3 cerditos y el lobo nuevo del bosque** en nivel **1 · Explorador**.
2. Pulsa el botón **"Escuchar escena"** para oír la lectura en voz alta.
3. Prueba el botón de cambio de letra (**Letra escolar** ↔ **Imprenta clara**).
4. Pulsa la **bandera verde (🏁)** y observa cómo cada bloque se ilumina mientras Leo, Sam, Nía y Lupo se mueven, hablan, piensan, construyen sus casas y cambian de expresión.
5. Recorre las escenas hasta el final, incluyendo las escenas nuevas de la **casa colaborativa de Lupo**, la **piscina vecinal** y el final (`detener todos`).
6. **Resultado esperado:** todas las escenas cargan al instante, las casas se construyen visualmente, las emociones cambian de forma coherente y los sonidos acompañan la historia.

## Prueba 4 · Los 3 niveles progresivos sobre el mismo cuento
1. En la escena de **Nía recibe a Lupo** o **Leo y el tambor**, cambia el selector superior de nivel:
   - **Nivel 1 · Explorador:** ves el código casi completo con 1 hueco fácil de completar con un toque o arrastre.
   - **Nivel 2 · Detective:** el código tiene un *error divertido* que contradice el texto (por ejemplo, Nía se pone enfadada en vez de curiosa); al pulsar Play ves la incoherencia en la animación y, al corregir el bloque, recibes confirmación positiva.
   - **Nivel 3 · Creador:** puedes añadir bloques desde la paleta, editar textos/tiempos, probar decisiones condicionales (**si... entonces... si no...** para descubrir reacciones alternativas de Leo o Sam) y programar la casa colaborativa y la piscina de Lupo.
2. **Resultado esperado:** el mismo cuento adapta el reto desde 1.º hasta 6.º de Primaria sin romperse ni mostrar mensajes técnicos.

## Prueba 5 · Libro en papel y códigos QR sincronizados
1. Pulsa en **"Libro en papel y QR"** en la barra superior.
2. Comprueba que aparece el cuento maquetado página a página con su texto, ilustración y un **código QR distinto** para cada escena.
3. Prueba a cambiar la dirección destino entre **Local** y **`https://magicsteam.org/piensacuentos/`** y pulsa **Descargar QR** en una escena (se descarga un archivo de imagen listo para pegar en Canva o Word) y **Imprimir / Guardar en PDF**.
4. Pulsa **"Probar enlace de escena"** (o copia el enlace de la escena 6 en otra pestaña del navegador).
5. **Resultado esperado:** el enlace abre directamente la escena exacta que indica ese QR, sin pasar por la portada.

## Prueba 6 · Tablet, móvil y avisos claros ante errores
1. Reduce el ancho de la ventana del navegador al tamaño de una **tablet** y luego al de un **móvil** (estrecha).
2. Comprueba que la escena queda arriba y los bloques debajo, y que puedes añadir, reordenar (↑/↓) y quitar bloques fácilmente con un solo clic/toque.
3. Prueba a abrir una dirección de escena inexistente (por ejemplo añadiendo `?cuento=no-existe` en la barra del navegador) o importar un archivo no válido en el botón de cargar creación.
4. **Resultado esperado:** aparece un aviso amable en español explicando qué ha pasado y un botón directo para volver al cuento, sin pantallas en blanco ni errores técnicos.
