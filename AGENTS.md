# Directrices del Proyecto: Piensacuentos (MagicSTEAM)

Este documento define las reglas específicas de mantenimiento y desarrollo para **Piensacuentos**. Complementa (sin repetir) las directivas globales de seguridad y despliegue del usuario.

## 1. Arquitectura y estructura intocable

La aplicación es una **web estática pura (HTML5 + CSS3 + JavaScript ES Modules)** sin paso de compilación obligatorio, sin backend y sin Docker:

- `abrir-piensacuentos.bat` y `scripts/local_server.py`: lanzador local de doble clic para Windows (enlazado estrictamente a `127.0.0.1`). Debe mantenerse siempre funcional sin exigir comandos manuales al usuario.
- `app/`: directorio desplegable tal cual en `magicsteam.org` (servido de forma estática por Caddy). **No colocar scripts de servidor ni secretos dentro de `app/`.**
- `app/cuentos/`: motor de colección. Cada cuento debe vivir autocontenido en su propia subcarpeta (`app/cuentos/<id>/cuento.js` + `assets/`) y registrarse únicamente en `app/cuentos/catalogo.js`.

## 2. Librerías permitidas y prohibidas

- **Permitido:** estándares nativos web (HTML5, CSS3, ES Modules, SVG, Web Audio API, Web Speech API, `localStorage`, Pointer Events).
- **Prohibido:**
  - Añadir frameworks pesados o cadenas de compilación innecesarias (`node_modules` dentro de `app/`) sin decisión explícita del usuario.
  - Introducir Docker en el entorno local de Windows.
  - Integrar llamadas en tiempo real a APIs externas de pago (IA, TTS de pago, generadores externos de QR) o rastreadores/analítica de terceros.

## 3. Privacidad infantil y cero secretos

- No recoger nunca datos personales de alumnos ni docentes (sin formularios de registro, sin nombres obligatorios, sin envío de datos a terceros).
- Si en futuras fases se añadiera alguna herramienta auxiliar con variables de entorno, las claves reales vivirán exclusivamente en `.env` (excluido en `.gitignore`, jamás leído ni mostrado por el agente) manteniendo siempre un `.env.example` ficticio.

## 4. Experiencia infantil, accesibilidad y mensajes humanos

- **Cero errores técnicos en pantalla:** ante cualquier fallo previsible (navegador sin voz española disponible, archivo de remix con formato incorrecto, falta de escena en la URL del QR), mostrar siempre un aviso amable y claro en español indicando qué pasó y cómo solucionarlo.
- **Usabilidad desde 1.º de Primaria (6 años):**
  - Todo bloque manipulable debe funcionar tanto con **arrastre** (ratón/dedo) como con **toque simple** (añadir, intercambiar, subir/bajar y quitar), además de teclado.
  - Mantener el selector de tipografía (**Letra escolar** / **Imprenta clara**) y el botón de **Escuchar** visibles y accesibles en todas las escenas.
  - Garantizar legibilidad en ordenador, pizarra digital, tablet y móvil vertical.

## 5. Preservación y verificación obligatoria

- **No borrar cuentos, ilustraciones ni el PDF original** (`Piensacuento computacional - Los 3 cerditos.pdf`) sin confirmación explícita del usuario.
- Antes de dar por terminado cualquier cambio, verificar:
  1. Arranque limpio del servidor local (`127.0.0.1`) y carga sin errores de consola en el navegador.
  2. Funcionamiento del tutorial interactivo, ejecución animada de escenas en los 3 niveles (Explorador, Detective, Creador) y navegación por parámetro de escena (enlaces QR).
  3. Generación correcta de QR (legibles y apuntando a la escena exacta) y maquetación limpia en la vista imprimible.
  4. Diseño responsive correcto en vista escritorio, tablet y móvil.
