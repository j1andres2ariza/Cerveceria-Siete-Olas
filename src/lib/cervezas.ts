// ─────────────────────────────────────────────────────────────────────────────
// LAS CERVEZAS DE SIETE OLAS
//
// Este es el único lugar donde se definen las cervezas. La animación de botellas
// que se deslizan (BeerParade) y la lista para Google se arman desde aquí.
//
// Para CAMBIAR UNA IMAGEN:
//   1. Pon la foto nueva en src/assets/ (JPG, PNG o WEBP).
//   2. Cambia el nombre del archivo en el import de abajo.
//   La animación se adapta sola: la foto se muestra completa y centrada, sea
//   vertical u horizontal. Si tiene fondo transparente (PNG o WEBP recortado) se
//   ve flotando; si tiene fondo, sus bordes se funden con la página.
//
// Para AGREGAR o QUITAR una cerveza, agrega o borra su bloque { ... } en la lista.
// Cada cerveza necesita un "id" corto y único (lo usa la tienda en línea).
//
// "color" es el color de la luz que acompaña a la botella en la animación
// (normalmente el de su etiqueta). Si lo borras, se calcula solo a partir de la foto.
// ─────────────────────────────────────────────────────────────────────────────
// Botellas recortadas sobre fondo transparente (WEBP), de frente.
// Una foto normal con fondo también sirve: la animación le funde los bordes.
import cinto from "@/assets/cervezas/botella-cinto.webp";
import gayraca from "@/assets/cervezas/botella-gayraca.webp";
import neguaje from "@/assets/cervezas/botella-neguaje.webp";
import granate from "@/assets/cervezas/botella-granate.webp";
import chengue from "@/assets/cervezas/botella-chengue.webp";
import inca from "@/assets/cervezas/botella-inca.webp";

export type Beer = {
  /** Identificador corto y fijo (sin espacios). Lo usa la tienda: no lo cambies una vez publicado. */
  id: string;
  name: string;
  style: string;
  abv: string;
  ibu?: string;
  notes: string;
  image: string;
  /** Color de la luz en la animación (ej. "#f2c230"). Opcional. */
  color?: string;
};

export const beers: Beer[] = [
  {
    id: "cinto",
    name: "Cinto",
    style: "PALE ALE",
    abv: "4.3%",
    notes: "Suave, floral y refrescante como la brisa de El Rodadero.",
    image: cinto,
    color: "#f2c230",
  },
  {
    id: "gayraca",
    name: "Gayraca",
    style: "Red Ale",
    abv: "5.0%",
    notes: "Maltas tostadas, caramelo suave y un cierre seco.",
    image: gayraca,
    color: "#d8342c",
  },
  {
    id: "neguaje",
    name: "Neguaje",
    style: "Con Maracuyá",
    abv: "4.0%",
    ibu: "25",
    notes: "Maltas tostadas, caramelo suave y un cierre seco.",
    image: neguaje,
    color: "#b5cf2a",
  },
  {
    id: "granate",
    name: "Granate",
    style: "Café",
    abv: "6.0%",
    notes: "Café, cacao y notas de panela sobre un cuerpo sedoso.",
    image: granate,
    color: "#4a5fd6",
  },
  {
    id: "chengue",
    name: "Chengue",
    style: "Lulo",
    abv: "5.0%",
    notes: "Plátano y clavo, turbia y refrescante en cada sorbo.",
    image: chengue,
    color: "#3f9a5c",
  },
  {
    id: "inca",
    name: "Inca Inca",
    style: "Miel",
    abv: "4.3%",
    notes: "Nuestra rotativa. Cada mes, una nueva ola por descubrir.",
    image: inca,
    color: "#f07f1d",
  },
];
