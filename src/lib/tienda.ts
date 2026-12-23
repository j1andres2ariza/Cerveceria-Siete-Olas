// ─────────────────────────────────────────────────────────────────────────────
// TIENDA EN LÍNEA: cajas, precios y reglas
//
// Este archivo lo usan la página (para mostrar precios y validar la caja) y el
// servidor (para calcular el cobro). El servidor vuelve a calcular todo aquí, así
// que nadie puede cambiar el precio desde el navegador.
//
// PRECIOS: un precio en null significa "por definir". La web muestra
// "Precio por confirmar", el pedido se hace por WhatsApp y Bold no cobra
// hasta que la caja y la entrega tengan precio.
// ─────────────────────────────────────────────────────────────────────────────
import { beers } from "@/lib/cervezas";

// ─── PAGO EN LÍNEA CON BOLD ──────────────────────────────────────────────────
// false = Bold apagado: la tienda solo recibe pedidos por WhatsApp.
// true  = Bold encendido (necesita BOLD_API_KEY y BOLD_SECRET_KEY en Cloudflare).
export const PAGO_BOLD_ACTIVO = false;

export type TipoCaja = "six" | "x24";

export const CAJAS: Record<
  TipoCaja,
  {
    id: TipoCaja;
    nombre: string;
    tamano: number;
    minPorSabor: number;
    /** null = precio por definir */
    precio: number | null;
    regla: string;
    en: { nombre: string; regla: string };
  }
> = {
  six: {
    id: "six",
    nombre: "Six pack",
    tamano: 6,
    minPorSabor: 1,
    precio: null, // por definir
    regla: "Combina como quieras: 6 cervezas de uno o varios sabores.",
    en: {
      nombre: "Six pack",
      regla: "Mix as you like: 6 beers of one or more flavors.",
    },
  },
  x24: {
    id: "x24",
    nombre: "Caja x24",
    tamano: 24,
    minPorSabor: 6,
    precio: null, // por definir
    regla:
      "24 cervezas, con mínimo 6 de cada sabor que elijas (hasta 4 sabores).",
    en: {
      nombre: "Box of 24",
      regla:
        "24 beers, at least 6 of each flavor you choose (up to 4 flavors).",
    },
  },
};

export type Entrega = "domicilio" | "recoge-principal" | "recoge-club";

export const ENTREGAS: Record<
  Entrega,
  {
    nombre: string;
    detalle: string;
    /** 0 = gratis · null = según la zona (se confirma por WhatsApp) */
    costo: number | null;
    en: { nombre: string; detalle: string };
  }
> = {
  domicilio: {
    nombre: "Domicilio en Santa Marta",
    detalle: "Te lo llevamos a la puerta.",
    costo: null, // depende de la zona
    en: {
      nombre: "Delivery in Santa Marta",
      detalle: "We bring it to your door.",
    },
  },
  "recoge-principal": {
    nombre: "Recoger en la sede principal",
    detalle: "Calle 19 #4-12",
    costo: 0,
    en: { nombre: "Pick up at the main location", detalle: "Calle 19 #4-12" },
  },
  "recoge-club": {
    nombre: "Recoger en Club Siete Olas",
    detalle: "Calle 29b #8-20 Esquina",
    costo: 0,
    en: {
      nombre: "Pick up at Club Siete Olas",
      detalle: "Calle 29b #8-20 Esquina",
    },
  },
};

export type Cantidades = Record<string, number>;

/** Revisa una caja. Devuelve los problemas en lenguaje claro; vacío = caja lista. */
export function validarCaja(
  tipo: TipoCaja,
  cantidades: Cantidades,
  lang: "es" | "en" = "es",
): string[] {
  const en = lang === "en";
  const caja = CAJAS[tipo];
  const errores: string[] = [];
  if (!caja) return [en ? "Invalid box type." : "Tipo de caja no válido."];
  const ids = new Set(beers.map((b) => b.id));
  let total = 0;
  for (const [id, n] of Object.entries(cantidades)) {
    if (!Number.isInteger(n) || n < 0)
      return [en ? "Invalid quantity." : "Cantidad no válida."];
    if (n === 0) continue;
    if (!ids.has(id))
      return [
        en
          ? "One of the beers is no longer available."
          : "Hay una cerveza que ya no está disponible.",
      ];
    total += n;
    if (n < caja.minPorSabor) {
      const nombre = beers.find((b) => b.id === id)?.name ?? id;
      errores.push(
        en
          ? `${nombre}: ${n} added, the minimum per flavor is ${caja.minPorSabor}.`
          : `${nombre}: lleva ${n}, el mínimo por sabor es ${caja.minPorSabor}.`,
      );
    }
  }
  if (total < caja.tamano)
    errores.push(
      en
        ? `Add ${caja.tamano - total} more beers to complete the box.`
        : `Faltan ${caja.tamano - total} cervezas para completar la caja.`,
    );
  if (total > caja.tamano)
    errores.push(
      en
        ? `${total - caja.tamano} beers too many.`
        : `Sobran ${total - caja.tamano} cervezas.`,
    );
  return errores;
}

/** Total de la caja más la entrega; null si algo no tiene precio todavía */
export function totalPedido(tipo: TipoCaja, entrega: Entrega): number | null {
  const precio = CAJAS[tipo].precio;
  const costo = ENTREGAS[entrega].costo;
  return precio === null || costo === null ? null : precio + costo;
}

/** Resumen legible: "6 Cinto, 12 Gayraca, 6 Granate". */
export function resumenCaja(cantidades: Cantidades) {
  return beers
    .filter((b) => (cantidades[b.id] ?? 0) > 0)
    .map((b) => `${cantidades[b.id]} ${b.name}`)
    .join(", ");
}

export const pesos = (n: number) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(n);
