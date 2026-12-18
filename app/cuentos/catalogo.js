/**
 * Catálogo de cuentos disponibles en Piensacuentos.
 * Para añadir un cuento nuevo a la colección:
 *   1. Crea una carpeta nueva en app/cuentos/<id-del-cuento>/ con su archivo cuento.js y carpeta assets/.
 *   2. Añade una entrada nueva en este array.
 */

export const CATALOGO_CUENTOS = [
  {
    id: "tres-cerditos",
    titulo: "Los 3 cerditos y el lobo nuevo del bosque",
    subtitulo: "Empatía, cooperación y tus primeros programas por bloques",
    edades: "Desde 1.º de Primaria (6–12 años)",
    escenasTotal: 11,
    conceptos: ["Eventos", "Secuencias", "Bucles", "Disfraces", "Mensajes", "Condicionales"],
    portadaBackdrop: "Bosque",
    loader: () => import("./tres-cerditos/cuento.js").then((m) => m.CUENTO_TRES_CERDITOS),
    enLoader: () => import("./tres-cerditos/en.js").then((m) => m.TRES_CERDITOS_EN),
  },
  {
    id: "caperucita",
    titulo: "Caperucita y el lobo que no sabía pedir ayuda",
    subtitulo: "Lengua de signos, pistas visuales, inventos y empatía por bloques",
    edades: "Desde 1.º de Primaria (6–12 años)",
    escenasTotal: 11,
    conceptos: ["Secuencias", "Condicionales", "Bucles", "Lengua de signos", "Eventos"],
    portadaBackdrop: "Casa de la Abuela",
    portadaState: {
      backdrop: "Casa de la Abuela",
      props: { mostrarInvento: true, inventoProgreso: 3 },
      characters: {
        caperucita: {
          visible: true,
          x: -145,
          y: -36,
          costume: "signando",
          hasBasket: true,
          bubble: { text: "¡Hola, amigo!", mode: "say", sign: "amigo" },
        },
        lobo: { visible: true, x: -10, y: -30, costume: "alegre" },
        abuela: { visible: true, x: 120, y: -34, costume: "alegre" },
      },
    },
    loader: () => import("./caperucita/cuento.js").then((m) => m.CUENTO_CAPERUCITA),
    enLoader: () => import("./caperucita/en.js").then((m) => m.CAPERUCITA_EN),
  },
];
