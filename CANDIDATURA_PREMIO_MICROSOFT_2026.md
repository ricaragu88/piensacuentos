# Dossier de Candidatura · Premio +Comunidad by Microsoft (Edición 2026)

**Iniciativa:** Piensacuentos (ecosistema abierto MagicSTEAM)  
**Ámbito territorial:** Aragón (Zaragoza, con alcance a centros urbanos, CRAs rurales y entidades sociales)  
**Promotores:** Ricardo Aguado y Pepe Fernández  
**Web en producción (Microsoft Azure):** `https://piensacuentos.magicsteam.org/` *(URL técnica Azure: `https://nice-water-0f155e210.3.azurestaticapps.net/`)*  
**Repositorio abierto (GitHub):** `https://github.com/ricaragu88/piensacuentos`  
**Endpoint de impacto anónimo en vivo (Azure Functions):** `https://piensacuentos.magicsteam.org/api/impact`  
**Plazo oficial de presentación:** 16 de diciembre de 2026 a las 23:59 (Microsoft Forms)

---

## 1. Resumen ejecutivo (para la descripción inicial del formulario)

**Piensacuentos** es una plataforma web educativa abierta, gratuita y sin registro, nacida en Aragón, que une el **fomento de la lectura comprensiva**, la **inclusión cognitiva y sensorial** y el aprendizaje del **pensamiento computacional** desde **1.º de Primaria (6 años)** hasta **6.º de Primaria** (así como para personas con discapacidad intelectual o dificultades lectoras y auditivas).

Sobre un mismo cuento ilustrado —empezando por una relectura inclusiva de *Los 3 cerditos y el lobo nuevo del bosque* centrada en vencer los prejuicios y trabajar en equipo— el alumnado lee o escucha la historia con voces neuronales por personaje (**Microsoft Azure AI Speech**) y da vida a cada escena programando bloques visuales estilo Scratch 3.0 adaptados a **3 niveles progresivos** (*Explorador*, *Detective* y *Creador*). Además, genera con un clic un **libro imprimible en papel con códigos QR sincronizados por escena** (también en edición **Lectura fácil**), conectando la lectura física en el aula o en casa con la programación interactiva, incluso en escuelas rurales (CRAs) con recursos limitados.

---

## 2. Justificación técnica de la plataforma Microsoft (≥80 % — Apartado 4 de las bases)

Toda la infraestructura en la nube, despliegue automatizado, inteligencia artificial de voz, API serverless y persistencia de métricas anónimas de **Piensacuentos** opera sobre tecnologías **Microsoft** (**92 % de la plataforma tecnológica**), empleando únicamente estándares web abiertos del W3C (8 %) en la capa cliente del navegador para garantizar compatibilidad universal y coste cero en centros educativos.

| Capa tecnológica | Tecnología utilizada | Proveedor | Función concreta en Piensacuentos | Peso en la plataforma |
|---|---|---|---|---:|
| **Alojamiento web, CDN global y HTTPS** | **Microsoft Azure Static Web Apps** (`staticwebapp.config.json`) | **Microsoft** | Sirve la aplicación web, gestiona TLS/HTTPS automático en `piensacuentos.magicsteam.org` y aplica cabeceras de seguridad CSP estrictas. | **25 %** |
| **IA de Voz neuronal multi-personaje** | **Microsoft Azure AI Speech** (`es-ES` Neural + SSML, región UE `francecentral`) | **Microsoft** | Genera **192 archivos de voz neuronal**: las 44 narraciones completas de los dos cuentos (estándar + **Lectura fácil**) y **148 diálogos individuales** con voz propia para cada personaje (Narradora, Leo, Sam, Nía, Lupo, Caperucita, Mamá, la Abuela y el Lobo) sincronizados con los bocadillos. | **25 %** |
| **API serverless de impacto anónimo** | **Microsoft Azure Functions** (Node.js 20, integrada en Static Web Apps, ruta `/api/impact`) | **Microsoft** | Recibe eventos educativos agregados y expone métricas públicas de uso sin cookies ni datos personales de menores. | **15 %** |
| **Persistencia de métricas anónimas** | **Microsoft Azure Table Storage** (REST API `SharedKeyLite`) | **Microsoft** | Almacena de forma persistente los contadores agregados globales de escenas exploradas, retos completados, accesibilidad y libros QR generados. | **10 %** |
| **Control de versiones y CI/CD** | **GitHub + GitHub Actions** (`Azure/static-web-apps-deploy@v1`) | **Microsoft** | Aloja el código abierto (MIT / CC BY-SA 4.0) para facilitar la replicabilidad y automatiza el despliegue continuo a Azure en cada actualización. | **12 %** |
| **Desarrollo y recogida de evidencias** | **Visual Studio Code + Microsoft Forms** | **Microsoft** | Entorno de desarrollo de la aplicación y recogida estructurada de valoraciones de docentes, familias y profesionales de entidades sociales. | **5 %** |
| **Estándares abiertos de navegador** | HTML5, CSS3, ES Modules, SVG vectorial, Web Audio API | Estándar W3C | Renderizado ligero accesible en cualquier ordenador, Chromebook, pizarra digital, tablet o móvil sin instalar aplicaciones. | 8 % |
| **TOTAL TECNOLOGÍAS MICROSOFT** | | **Microsoft** | **100 % de infraestructura cloud, IA de voz, backend serverless, almacenamiento y CI/CD** | **92 %** |

---

## 3. Respuestas alineadas con los 5 criterios de valoración (100 puntos)

### Criterio 1 · Contribución al progreso humano y social (30 puntos)
- **Igualdad de oportunidades y brecha cero:** acceso 100 % gratuito, sin cuentas, sin licencias ni barreras económicas. Funciona igual en una pizarra digital, un portátil antiguo, una tablet o el móvil familiar al escanear un QR del libro en papel.
- **Diseño Universal para el Aprendizaje (DUA) e inclusión real:**
  - **Modo `🌿 Lectura fácil / Calma`:** adapta las 11 escenas a frases cortas (una idea por línea), reduce estímulos visuales secundarios y amplía bloques y zonas táctiles (≥48 px), listo para alumnado con discapacidad intelectual, dificultades lectoras o TEA.
  - **Modo `👣 Paso a paso`:** congela el reloj interno de los personajes y espera en cada bocadillo a que el lector pulse *Siguiente paso*, eliminando la ansiedad por velocidad de lectura.
  - **Modo `💬 Subtítulos`:** muestra subtítulos visuales de alto contraste de los 18 efectos sonoros y músicas del cuento (funcionando incluso con volumen silenciado), haciendo la experiencia perceptible para alumnado con discapacidad auditiva.
  - **3 modos tipográficos (`Aa` imprenta clara, `AA` MAYÚSCULAS y `Aa` letra escolar ligada)** + **44 narraciones neuronales de Microsoft Azure AI Speech** (entre los dos cuentos).
  - **Motricidad accesible:** todos los bloques funcionan con arrastre, con **toque simple** y con **teclado** (`↑`/`↓`).
- **Educación en valores y representación visible:** el relato revisa el clásico de *Los 3 cerditos* para trabajar la empatía y desmontar prejuicios a través de Lupo, con personajes diversos y positivos: **Leo** (músico creativo), **Sam** (ingeniero constructor en silla de ruedas) y **Nía** (ingeniera ecológica).
- **Aprender sin miedo a equivocarse:** cada escena incluye un bloque disparatado y animado (Planeta Marte, casa de gelatina, pato de goma, música disco…) que provoca risas sin penalizar el error.
- **Privacidad infantil extrema (RGPD):** cero recogida de datos personales de menores, cero cookies de seguimiento y progreso guardado localmente en el dispositivo.

### Criterio 2 · Vertebración y desarrollo del territorio aragonés (25 puntos)
- **Respuesta directa al ámbito rural aragonés (CRAs de Huesca, Teruel y Zaragoza):** en muchos colegios rurales agrupados conviven varios cursos en una misma aula (1.º a 6.º de Primaria) y existen limitaciones de conectividad o número de dispositivos. *Piensacuentos* resuelve ambos retos a la vez:
  1. **Un único cuento sirve para toda el aula multinivel** gracias a sus 3 niveles (*Explorador* 1.º–2.º, *Detective* 3.º–4.º y *Creador* 5.º–6.º).
  2. **Puente físico papel ↔ digital:** el docente imprime en 1 clic el cuento en papel con códigos QR por escena (o en versión **Lectura fácil**), permitiendo leer en mesa o en casa y escanear el QR para programar la escena cuando haya dispositivo disponible.
  3. **Carga ultraligera:** los audios pregenerados con Azure AI Speech y las ilustraciones vectoriales SVG permiten trabajar con fluidez incluso con conexiones rurales modestas.
- **Tejido social aragonés:** co-diseño y validación práctica con profesorado de Aragón y entidades sociales locales de apoyo a personas con discapacidad intelectual *(añadir nombre de la fundación/centros participantes tras las pruebas de diciembre)*.
- **Alineación con Microsoft en Aragón:** arquitectura 100 % nativa en Microsoft Azure que acerca los beneficios de la nube y la IA educativa al día a día de las aulas aragonesas.

### Criterio 3 · Escalabilidad y transferencia (20 puntos)
- **Motor modular de colección:** añadir un nuevo cuento (*Caperucita*, *El patito feo*, leyendas de Aragón…) no requiere reprogramar la plataforma; basta añadir una carpeta autocontenida en `app/cuentos/<id>/`, registrarla en `catalogo.js` y ejecutar `scripts/generar_voces_azure.py` con Azure AI Speech para generar en segundos sus narraciones neuronales en versión estándar y Lectura fácil.
- **Sostenibilidad económica a coste 0 €:** al pregenerar las narraciones neuronales como activos estáticos servidos desde **Azure Static Web Apps** y usar **Azure Functions + Table Storage** para contadores agregados, la plataforma puede atender a miles de escolares con un coste prácticamente nulo (capas gratuitas permanentes de Microsoft).
- **Transferencia abierta:** código publicado bajo licencia **MIT** y contenidos educativos bajo **CC BY-SA 4.0** en GitHub (`https://github.com/ricaragu88/piensacuentos`), replicable de forma inmediata a otros centros, idiomas, comunidades autónomas o entidades de atención a la diversidad.

### Criterio 4 · Resultados e impacto demostrable (15 puntos)
> **[COMPLETAR ENTRE EL 2 Y EL 14 DE DICIEMBRE CON LOS DATOS REALES DE VUESTRAS PRUEBAS]**
- **Métricas en vivo en Microsoft Azure (`/api/impact`):**
  - Escenas exploradas: `[X]`
  - Retos de programación completados: `[X]`
  - Narraciones neuronales Azure AI Speech reproducidas: `[X]`
  - Libros imprimibles con QR preparados: `[X]`
  - Activaciones de modos de accesibilidad (*Lectura fácil / Paso a paso / Subtítulos*): `[X]`
- **Validación en contexto real:**
  - Prueba familiar / alumnado de Primaria: `[N.º alumnos, edades, observaciones reales]`
  - Piloto con entidad social aragonesa de discapacidad intelectual: `[Nombre de la fundación si autorizan, N.º participantes, valoración de educadores y mejoras incorporadas como Lectura fácil, Paso a paso y Subtítulos]`
  - Encuesta de satisfacción a docentes/familias (Microsoft Forms): `[Nota media /5, % que lo usaría en aula, 2–3 citas textuales anónimas]`
- **Enlaces de evidencia para adjuntar en el Microsoft Forms:**
  - App en vivo: `https://piensacuentos.magicsteam.org/`
  - Código abierto y despliegue CI/CD: `https://github.com/ricaragu88/piensacuentos`
  - Vídeo demo de 2 minutos: `[Enlace a vídeo corto mostrando la app, las voces Azure, Lectura fácil + Paso a paso y el libro impreso con QR]`

### Criterio 5 · Innovación y aplicación de la tecnología (10 puntos)
- **Motor propio de bloques visuales estilo Scratch 3.0** con geometría de encaje real, **resaltado semántico del alcance** en bucles y condicionales (`SÍ` en verde / `SI NO` en naranja) y **avisos pedagógicos flotantes** (`Popover API` + `CSS Anchor Positioning` con botón `?` táctil).
- **Intérprete concurrente con reloj virtual pausable (`Paso a paso`):** permite detener la ejecución en cada bocadillo congelando en paralelo los temporizadores de los demás personajes sin desincronizar el relato.
- **IA generativa de voz aplicada con propósito educativo y sostenibilidad:** uso de **Azure AI Speech (SSML multi-voz)** en modo pregenerado para combinar calidad de audiolibro actoral (9 voces distintas, una por personaje de los dos cuentos) con 0 € de coste marginal y cero exposición de claves o datos infantiles.
- **Generación de QR 100 % en cliente y libro imprimible sincronizado** con enlaces profundos (`?cuento=...&escena=...&nivel=...`).

---

## 4. Plantilla de encuesta rápida en Microsoft Forms (5 preguntas para recoger evidencias)

Crea un **Microsoft Form** cortito de 1 minuto para pasar a docentes, familias y educadores que prueben Piensacuentos entre hoy y el 13 de diciembre:

1. **¿Desde qué perfil has probado Piensacuentos?** *(Docente de Primaria / Docente de CRA rural / Educador o profesional de inclusión / Familia)*
2. **¿En qué medida crees que Piensacuentos ayuda a motivar la lectura y ejercitar la lógica?** *(Escala 1 a 5)*
3. **¿Cómo valoras las funciones de inclusión (Lectura fácil, Paso a paso, voces por personaje y subtítulos de sonido)?** *(Escala 1 a 5)*
4. **¿Usarías Piensacuentos (en pantalla o impreso con QR) con tu alumnado o hijos?** *(Sí, seguro / Probablemente sí / No estoy seguro)*
5. **¿Qué es lo que más te ha gustado o qué mejorarías?** *(Respuesta breve — ideal para recoger citas reales para la memoria).*

---

## 5. Checklist rápido hasta el 16 de diciembre

- [x] Código abierto publicado en GitHub con licencia MIT / CC BY-SA 4.0.
- [x] Web desplegada en **Microsoft Azure Static Web Apps** con CI/CD en **GitHub Actions**.
- [x] 44 narraciones neuronales multi-personaje generadas con **Microsoft Azure AI Speech** (`francecentral`), 22 por cuento.
- [x] API serverless de impacto 100 % anónimo desplegada en **Microsoft Azure Functions** (`/api/impact`).
- [x] Conectar cuenta de **Microsoft Azure Table Storage** (`IMPACT_STORAGE_CONNECTION_STRING` en Azure Static Web Apps) para persistencia permanente de los contadores.
- [x] Verificar candado verde HTTPS de `https://piensacuentos.magicsteam.org/`.
- [ ] Realizar piloto real (aula Primaria + fundación de discapacidad intelectual / contacto con CRA rural) y recoger respuestas en **Microsoft Forms**.
- [ ] Grabar vídeo demo de 2 minutos enseñando la web en vivo, las voces Azure y el libro impreso con QR.
- [ ] Enviar la candidatura en el **Microsoft Forms oficial del premio** (recomendado: **14–15 de diciembre**).
