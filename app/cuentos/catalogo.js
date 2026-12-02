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
  },
];
