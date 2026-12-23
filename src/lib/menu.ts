// ─────────────────────────────────────────────────────────────────────────────
// MENÚ DEL RESTAURANTE — aquí se editan los platos.
//
// Cada plato tiene: categoría, foto (opcional), precio, etiquetas, cerveza
// sugerida y textos en español e inglés. Precios y textos tomados de la carta
// de Pirpos (diciembre de 2026).
//
// Precio, "destacado" y "agotado hoy" también se pueden cambiar desde el panel
// /admin → Menú (se guardan en Supabase y mandan sobre lo de este archivo).
//
// Para agregar una foto: pon dos archivos en src/assets/menu/ (nombre.webp de
// 1200 px de ancho y nombre-480.webp de 480 px), impórtalos abajo y agrégalos
// a FOTOS. Para agregar un plato: copia una línea de PLATOS y cambia el id.
// ─────────────────────────────────────────────────────────────────────────────
import ceviche from "@/assets/menu/ceviche-chicharron.webp";
import ceviche480 from "@/assets/menu/ceviche-chicharron-480.webp";
import langostinos from "@/assets/menu/langostinos-dinamita.webp";
import langostinos480 from "@/assets/menu/langostinos-dinamita-480.webp";
import canoa from "@/assets/menu/canoa-caribena.webp";
import canoa480 from "@/assets/menu/canoa-caribena-480.webp";
import calamares from "@/assets/menu/calamares-tempura.webp";
import calamares480 from "@/assets/menu/calamares-tempura-480.webp";
import coctel from "@/assets/menu/coctel-camaron.webp";
import coctel480 from "@/assets/menu/coctel-camaron-480.webp";
import brocheta from "@/assets/menu/brocheta-pulpo.webp";
import brocheta480 from "@/assets/menu/brocheta-pulpo-480.webp";
import bandeja from "@/assets/menu/bandeja-mar.webp";
import bandeja480 from "@/assets/menu/bandeja-mar-480.webp";
import tenders from "@/assets/menu/tenders-pescado.webp";
import tenders480 from "@/assets/menu/tenders-pescado-480.webp";
import asado from "@/assets/menu/asado-parrillero.webp";
import asado480 from "@/assets/menu/asado-parrillero-480.webp";
import picana from "@/assets/menu/picana.webp";
import picana480 from "@/assets/menu/picana-480.webp";
import steak from "@/assets/menu/steak-pimienta.webp";
import steak480 from "@/assets/menu/steak-pimienta-480.webp";
import costilla from "@/assets/menu/costilla-bbq.webp";
import costilla480 from "@/assets/menu/costilla-bbq-480.webp";
import arrozCamaron from "@/assets/menu/arroz-camaron.webp";
import arrozCamaron480 from "@/assets/menu/arroz-camaron-480.webp";
import arrozCaribe from "@/assets/menu/arroz-caribe.webp";
import arrozCaribe480 from "@/assets/menu/arroz-caribe-480.webp";
import crispy from "@/assets/menu/crispy-chicken.webp";
import crispy480 from "@/assets/menu/crispy-chicken-480.webp";
import slyders from "@/assets/menu/slyders.webp";
import slyders480 from "@/assets/menu/slyders-480.webp";
import cata from "@/assets/menu/cata-cerveza.webp";
import cata480 from "@/assets/menu/cata-cerveza-480.webp";

// ─── PÁGINA DEL MENÚ DIGITAL (/menu) ─────────────────────────────────────────
// false = la página /menu está apagada: quien entre a /menu va a la carta de
//         Pirpos, y los enlaces "Ver el menú completo" llevan allá. La sección
//         Cocina de la portada (más pedidos, ficha y pedido) sigue funcionando.
// true  = la página /menu está encendida (con QR de mesas y modo sin conexión).
export const MENU_PAGINA_ACTIVA = false;
export const CARTA_PIRPOS =
  "https://menu.pirpos.com/menu/699f817611792336c05a9a21";
/** A dónde lleva "Ver el menú completo" */
export const ENLACE_MENU = MENU_PAGINA_ACTIVA ? "/menu" : CARTA_PIRPOS;

export type Foto = { grande: string; chica: string };
const f = (grande: string, chica: string): Foto => ({ grande, chica });

export const FOTOS = {
  ceviche: f(ceviche, ceviche480),
  langostinos: f(langostinos, langostinos480),
  canoa: f(canoa, canoa480),
  calamares: f(calamares, calamares480),
  coctel: f(coctel, coctel480),
  brocheta: f(brocheta, brocheta480),
  bandeja: f(bandeja, bandeja480),
  tenders: f(tenders, tenders480),
  asado: f(asado, asado480),
  picana: f(picana, picana480),
  steak: f(steak, steak480),
  costilla: f(costilla, costilla480),
  arrozCamaron: f(arrozCamaron, arrozCamaron480),
  arrozCaribe: f(arrozCaribe, arrozCaribe480),
  crispy: f(crispy, crispy480),
  slyders: f(slyders, slyders480),
  cata: f(cata, cata480),
} satisfies Record<string, Foto>;

export type Idioma = "es" | "en";
export type Etiqueta = "picante" | "veg" | "mariscos" | "grupo" | "cerdo";
export type CategoriaId =
  "compartir" | "mar" | "parrilla" | "arroces" | "burger" | "veggie";

export const CATEGORIAS: { id: CategoriaId; es: string; en: string }[] = [
  { id: "compartir", es: "Para compartir", en: "To share" },
  { id: "mar", es: "Mar", en: "Sea" },
  { id: "parrilla", es: "Parrilla tierra", en: "Grill" },
  { id: "arroces", es: "Arroces", en: "Rice" },
  { id: "burger", es: "Burger y salchipapa", en: "Burgers & fries" },
  { id: "veggie", es: "Veggie", en: "Veggie" },
];

/** Cómo se muestra cada etiqueta. "cerdo" solo sirve para el filtro "Sin cerdo". */
export const ETIQUETAS: Record<
  Etiqueta,
  { es: string; en: string; clase: string; visible: boolean }
> = {
  picante: {
    es: "Picante",
    en: "Spicy",
    clase: "bg-[#3a1a14] text-[#ff9b7a]",
    visible: true,
  },
  veg: {
    es: "Vegetariano",
    en: "Vegetarian",
    clase: "bg-[#152e1d] text-[#8fdca3]",
    visible: true,
  },
  mariscos: {
    es: "Mariscos",
    en: "Shellfish",
    clase: "bg-[#132b36] text-[#8fcfe6]",
    visible: true,
  },
  grupo: {
    es: "Para 2+",
    en: "Serves 2+",
    clase: "bg-[#2a2212] text-primary",
    visible: true,
  },
  cerdo: { es: "Cerdo", en: "Pork", clase: "", visible: false },
};

export type Plato = {
  id: string;
  cat: CategoriaId;
  foto?: keyof typeof FOTOS;
  precio: number;
  etiquetas: Etiqueta[];
  /** Cerveza de la casa que mejor le va */
  cerveza: string;
  es: { nombre: string; desc: string };
  en: { nombre: string; desc: string };
  /** Sale en "Los más pedidos" */
  destacado?: boolean;
};

const p = (
  id: string,
  cat: CategoriaId,
  foto: keyof typeof FOTOS | undefined,
  precio: number,
  etiquetas: Etiqueta[],
  cerveza: string,
  es: [string, string],
  en: [string, string],
  destacado = false,
): Plato => ({
  id,
  cat,
  foto,
  precio,
  etiquetas,
  cerveza,
  es: { nombre: es[0], desc: es[1] },
  en: { nombre: en[0], desc: en[1] },
  destacado,
});

export const PLATOS: Plato[] = [
  // ── Para compartir ──
  p(
    "ceviche-chicharron",
    "compartir",
    "ceviche",
    35000,
    ["cerdo"],
    "Cinto",
    [
      "Ceviche de chicharrón",
      "Chicharrón crocante marinado en limón, con cebolla roja en pluma, pimentones, cilantro y ají. Se termina con aguacate y patacón.",
    ],
    [
      "Warm Pork Belly Ceviche",
      "Crispy pork belly in fresh lime with red onion, peppers, cilantro and mild chili. Finished with avocado and fried plantain.",
    ],
    true,
  ),
  p(
    "langostinos-dinamita",
    "compartir",
    "langostinos",
    38000,
    ["picante", "mariscos"],
    "Chengue",
    [
      "Langostinos en salsa dinamita",
      "Langostinos al ajo en tempura y panko, con salsa dinamita, cebolla roja, jalapeño y cilantro fresco.",
    ],
    [
      "Crispy Prawns, Dynamite Sauce",
      "Garlic prawns in tempura and panko with dynamite sauce, red onion, jalapeño and fresh cilantro.",
    ],
    true,
  ),
  p(
    "canoa-caribena",
    "compartir",
    "canoa",
    32000,
    ["cerdo"],
    "Gayraca",
    [
      "Canoa caribeña",
      "Plátano maduro dorado con chicharrón crocante, suero costeño, salsa de ajo y queso costeño rallado.",
    ],
    [
      "Caribbean Plantain Canoe",
      "Golden sweet plantain with crispy pork belly, suero costeño, garlic sauce and grated coastal cheese.",
    ],
    true,
  ),
  p(
    "calamares-tempura",
    "compartir",
    "calamares",
    27000,
    ["mariscos"],
    "Neguanje",
    [
      "Calamares tempura",
      "Anillos de calamar en tempura ligera, fritos al momento, con alioli de limón.",
    ],
    [
      "Tempura Calamari",
      "Calamari rings in light tempura, fried to order, with lemon aioli.",
    ],
  ),
  p(
    "coctel-camaron",
    "compartir",
    "coctel",
    40000,
    ["mariscos"],
    "Neguanje",
    [
      "Cóctel de camarón criollo",
      "Camarones marinados en cítricos con salsa cóctel y cebolla roja, con aguacate y patacón.",
    ],
    [
      "Traditional Shrimp Cocktail",
      "Citrus-marinated shrimp in house cocktail sauce with red onion, avocado and fried plantain.",
    ],
  ),
  p(
    "brocheta-pulpo",
    "compartir",
    "brocheta",
    40000,
    ["mariscos"],
    "Cinto",
    [
      "Brocheta de pulpo",
      "Pulpo terminado al fuego, con papa salteada en mantequilla y ajo, pesto y salsa de pimentón tatemado.",
    ],
    [
      "Octopus Skewer",
      "Fire-finished octopus with garlic butter potatoes, fresh pesto and charred red pepper sauce.",
    ],
    true,
  ),
  p(
    "alitas-bbq",
    "compartir",
    undefined,
    32000,
    [],
    "Inca Inca",
    [
      "Alitas BBQ de maracuyá",
      "Alitas crujientes bañadas en BBQ de maracuyá, con papas francesas.",
    ],
    [
      "Passion Fruit BBQ Wings",
      "Crispy wings in passion fruit BBQ sauce, with French fries.",
    ],
  ),
  p(
    "alitas-sweet-chili",
    "compartir",
    undefined,
    32000,
    ["picante"],
    "Chengue",
    [
      "Alitas sweet chili picante",
      "Alitas en salsa sweet chili picante, con papas francesas. Puedes pedirlas sin picante.",
    ],
    [
      "Spicy Sweet Chili Wings",
      "Wings in spicy sweet chili sauce, with French fries. Ask for them mild.",
    ],
  ),
  p(
    "mini-picada",
    "compartir",
    undefined,
    20000,
    ["cerdo"],
    "Gayraca",
    ["Mini picada", "Yuca cocida, chorizo y morcilla."],
    ["Mini Platter", "Boiled cassava, chorizo and blood sausage."],
  ),
  // ── Mar ──
  p(
    "bandeja-mar",
    "mar",
    "bandeja",
    150000,
    ["mariscos", "grupo"],
    "Neguanje",
    [
      "Bandeja Mar",
      "Langostinos, camarones, pulpo, medregal, calamar, langosta y mejillones, fritos y salteados en mantequilla. Para compartir.",
    ],
    [
      "Sea Platter",
      "Prawns, shrimp, octopus, amberjack, calamari, lobster and mussels, fried and butter-sautéed. For sharing.",
    ],
  ),
  p(
    "medregal-encocado",
    "mar",
    undefined,
    45000,
    ["mariscos"],
    "Inca Inca",
    [
      "Medregal encocado",
      "Medregal a la parrilla sobre arroz encocado de mariscos, con chips de plátano verde.",
    ],
    [
      "Caribbean Coconut Amberjack",
      "Grilled amberjack over coconut seafood rice, with green plantain chips.",
    ],
  ),
  p(
    "tenders-pescado",
    "mar",
    "tenders",
    35000,
    [],
    "Cinto",
    ["Tenders de pescado", "Pescado de temporada apanado y crocante."],
    ["Fish Tenders", "Crispy breaded catch of the day."],
  ),
  // ── Parrilla tierra ──
  p(
    "asado-parrillero",
    "parrilla",
    "asado",
    90000,
    ["cerdo", "grupo"],
    "Gayraca",
    [
      "Asado parrillero",
      "Pollo, cerdo, chorizo, morcilla, costilla y chicharrón, con yuca, arepa, bollo y maduro caramelizado.",
    ],
    [
      "Mixed Grill Platter",
      "Chicken, pork, chorizo, blood sausage, ribs and pork belly with cassava, arepa, bollo and sweet plantain.",
    ],
  ),
  p(
    "picana",
    "parrilla",
    "picana",
    60000,
    [],
    "Granate",
    [
      "Picaña, piña asada y bollo",
      "Picaña nacional a la parrilla con bollo limpio, piña asada al fuego y cebolla encurtida.",
    ],
    [
      "Picanha, Pineapple & Bollo",
      "Grilled picanha with bollo limpio, fire-roasted pineapple and pickled onion.",
    ],
    true,
  ),
  p(
    "steak-pimienta",
    "parrilla",
    "steak",
    60000,
    [],
    "Granate",
    [
      "Steak a la pimienta",
      "Steak sellado a la parrilla con salsa de pimienta tostada, crema y vino tinto reducido. Con papas rostizadas.",
    ],
    [
      "Pepper Steak",
      "Seared steak with toasted pepper, cream and red wine sauce. With roasted potatoes.",
    ],
  ),
  p(
    "costilla-bbq",
    "parrilla",
    "costilla",
    48000,
    ["cerdo"],
    "Gayraca",
    [
      "Costilla BBQ de maracuyá",
      "Costilla asada lentamente y glaseada con BBQ de maracuyá, con papas crocantes y cebolla encurtida.",
    ],
    [
      "Passion Fruit BBQ Ribs",
      "Slow-roasted ribs glazed with passion fruit BBQ, crispy potatoes and pickled onion.",
    ],
  ),
  p(
    "pechuga-grill",
    "parrilla",
    undefined,
    35000,
    [],
    "Inca Inca",
    [
      "Pechuga grill con piña asada",
      "Pechuga a la parrilla con papas casco, ensalada criolla y piña asada caramelizada.",
    ],
    [
      "Grilled Chicken & Pineapple",
      "Grilled chicken breast with potato wedges, Colombian salad and caramelized pineapple.",
    ],
  ),
  p(
    "chicharron-barril",
    "parrilla",
    undefined,
    38000,
    ["cerdo"],
    "Granate",
    [
      "Chicharrón al barril",
      "Chicharrón cocinado lentamente al barril, con yuca cocida y suero costeño.",
    ],
    [
      "Barrel-Roasted Pork Belly",
      "Slow barrel-roasted pork belly with boiled cassava and suero costeño.",
    ],
  ),
  // ── Arroces ──
  p(
    "arroz-camaron",
    "arroces",
    "arrozCamaron",
    45000,
    ["mariscos"],
    "Chengue",
    [
      "Arroz cremoso de camarón",
      "Arroz cremoso con camarones en una salsa suave y llena de sabor.",
    ],
    [
      "Creamy Shrimp Rice",
      "Creamy rice with shrimp in a smooth, flavorful sauce.",
    ],
  ),
  p(
    "arroz-caribe",
    "arroces",
    "arrozCaribe",
    32000,
    ["cerdo"],
    "Gayraca",
    [
      "Arroz Caribe",
      "Arroz al wok con chicharrón crocante, maduro, chorizo artesanal y papa en cascos.",
    ],
    [
      "Caribbean Rice",
      "Wok-fried rice with crispy pork belly, sweet plantain, chorizo and potato wedges.",
    ],
  ),
  p(
    "arroz-criollo",
    "arroces",
    undefined,
    12000,
    ["veg"],
    "Inca Inca",
    [
      "Arroz criollo",
      "Arroz con huevo revuelto, queso costeño, maduro y cebollín fresco.",
    ],
    [
      "Creole Rice",
      "Rice with scrambled egg, coastal cheese, sweet plantain and fresh scallions.",
    ],
  ),
  // ── Burger y salchipapa ──
  p(
    "crispy-chicken",
    "burger",
    "crispy",
    32000,
    [],
    "Chengue",
    [
      "Crispy Chicken Burger",
      "Pollo apanado en pan tostado con tzatziki, BBQ de maracuyá, tomate y cebolla roja. Con papas.",
    ],
    [
      "Crispy Chicken Burger",
      "Breaded chicken on toasted bun with tzatziki, passion fruit BBQ, tomato and red onion. With fries.",
    ],
    true,
  ),
  p(
    "slyders",
    "burger",
    "slyders",
    32000,
    [],
    "Cinto",
    [
      "Slyders Burger",
      "Tres minihamburguesas selladas a la plancha con cheddar fundido y salsa de la casa. Con papas.",
    ],
    [
      "Slyders Burger",
      "Three seared mini burgers with melted cheddar and house sauce. With fries.",
    ],
  ),
  p(
    "bacon-burger",
    "burger",
    undefined,
    35000,
    ["cerdo"],
    "Gayraca",
    [
      "Bacon Burger",
      "Carne a la parrilla, tocineta, cheddar y cebolla caramelizada, con salsa especial y papas.",
    ],
    [
      "Bacon Burger",
      "Grilled beef, bacon, cheddar and caramelized onion with signature sauce and fries.",
    ],
  ),
  p(
    "barrilera-burger",
    "burger",
    undefined,
    38000,
    ["cerdo"],
    "Granate",
    [
      "Barrilera Burger",
      "Carne y cerdo desmechado con mozzarella fundida y piña asada. Con papas.",
    ],
    [
      "Barrilera Burger",
      "Beef patty and pulled pork with melted mozzarella and grilled pineapple. With fries.",
    ],
  ),
  p(
    "chicharronada",
    "burger",
    undefined,
    37000,
    ["cerdo", "grupo"],
    "Gayraca",
    [
      "Chicharronada",
      "Papas francesas con chicharrón en BBQ de maracuyá, carne, chorizo, maíz, lechuga y queso costeño.",
    ],
    [
      "Chicharronada Loaded Fries",
      "Fries topped with pork belly in passion fruit BBQ, beef, chorizo, corn, lettuce and coastal cheese.",
    ],
  ),
  // ── Veggie ──
  p(
    "ensalada-vegana",
    "veggie",
    undefined,
    28000,
    ["veg"],
    "Neguanje",
    [
      "Ensalada vegana",
      "Ensalada fresca de la casa, sin ingredientes de origen animal.",
    ],
    ["Vegan Salad", "Fresh house salad, fully plant-based."],
  ),
  p(
    "bowl-vegano",
    "veggie",
    undefined,
    24000,
    ["veg"],
    "Inca Inca",
    ["Bowl vegano", "Bowl de la casa, sin ingredientes de origen animal."],
    ["Vegan Bowl", "House bowl, fully plant-based."],
  ),
  p(
    "ensalada-pollo",
    "veggie",
    undefined,
    37000,
    [],
    "Neguanje",
    ["Ensalada con pollo", "Ensalada fresca de la casa con pollo."],
    ["Chicken Salad", "Fresh house salad with chicken."],
  ),
  p(
    "bowl-bondiola",
    "veggie",
    undefined,
    35000,
    ["cerdo"],
    "Gayraca",
    ["Bowl con bondiola", "Bowl de la casa con bondiola de cerdo."],
    ["Pork Shoulder Bowl", "House bowl with pork shoulder."],
  ),
];

/** Adiciones que el cliente puede sumar desde la ficha del plato */
export const ADICIONES = [
  { id: "patacon", es: "Patacón", en: "Fried plantain", precio: 7000 },
  { id: "guacamole", es: "Guacamole", en: "Guacamole", precio: 5000 },
  { id: "papa", es: "Papa francesa", en: "French fries", precio: 8000 },
];

/**
 * Pinta de la casa: el botón "+ Agregar una Cinto" de la ficha del plato suma
 * una pinta de la cerveza sugerida a este precio. El precio también se cambia
 * desde /admin → Menú (fila "Pinta de la casa").
 */
export const PINTA = {
  id: "pinta",
  precio: 20000,
  es: "pinta",
  en: "pint",
};

export function precioPinta(ajustes: AjustesMenu) {
  const p = ajustes[PINTA.id]?.precio;
  return typeof p === "number" && p > 0 ? p : PINTA.precio;
}

/**
 * Combos con cerveza. Solo se muestran los que tienen precio: pon el precio del
 * combo (en pesos) para que aparezca en la web.
 */
export const COMBOS: {
  id: string;
  foto: keyof typeof FOTOS;
  precio: number | null;
  es: { nombre: string; detalle: string };
  en: { nombre: string; detalle: string };
}[] = [
  {
    id: "cata-canoa",
    foto: "cata",
    precio: null,
    es: {
      nombre: "Cata de 3 cervezas + Canoa caribeña",
      detalle: "Por separado $57.000",
    },
    en: {
      nombre: "Beer flight + Plantain canoe",
      detalle: "Separately $57.000",
    },
  },
  {
    id: "asado-pintas",
    foto: "asado",
    precio: null,
    es: {
      nombre: "Asado parrillero + 4 pintas",
      detalle: "Por separado $170.000",
    },
    en: { nombre: "Mixed grill + 4 pints", detalle: "Separately $170.000" },
  },
  {
    id: "burger-pinta",
    foto: "crispy",
    precio: null,
    es: {
      nombre: "Burger + pinta de la casa",
      detalle: "Desde $52.000 por separado",
    },
    en: {
      nombre: "Any burger + a house pint",
      detalle: "From $52.000 separately",
    },
  },
];

/** Ajustes que se cambian desde /admin y mandan sobre los datos de arriba */
export type AjusteMenu = {
  precio?: number | null;
  destacado?: boolean | null;
  agotado?: boolean;
};
export type AjustesMenu = Record<string, AjusteMenu>;

export type PlatoFinal = Plato & { agotado: boolean };

export function aplicarAjustes(ajustes: AjustesMenu): PlatoFinal[] {
  return PLATOS.map((pl) => {
    const a = ajustes[pl.id] ?? {};
    return {
      ...pl,
      precio:
        typeof a.precio === "number" && a.precio > 0 ? a.precio : pl.precio,
      destacado: typeof a.destacado === "boolean" ? a.destacado : pl.destacado,
      agotado: a.agotado === true,
    };
  });
}

export const pesos = (n: number) => "$" + n.toLocaleString("es-CO");
