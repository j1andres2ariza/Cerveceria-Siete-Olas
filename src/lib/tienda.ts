// ─────────────────────────────────────────────────────────────────────────────
// TIENDA EN LÍNEA: cajas, precios y reglas
//
// Este archivo lo usan la página (para mostrar precios y validar la caja) y el
// servidor (para calcular el cobro). El servidor vuelve a calcular todo aquí, así
// que nadie puede cambiar el precio desde el navegador.
//
// ⚠️ PRECIOS DE EJEMPLO: cámbialos por los reales antes de activar los pagos.
// ─────────────────────────────────────────────────────────────────────────────
import { beers } from "@/lib/cervezas";

export const PRECIOS_PROVISIONALES = true;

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
    precio: number;
    regla: string;
  }
> = {
  six: {
    id: "six",
    nombre: "Six pack",
    tamano: 6,
    minPorSabor: 1,
    precio: 54000, // ejemplo
    regla: "Combina como quieras: 6 cervezas de uno o varios sabores.",
  },
  x24: {
    id: "x24",
    nombre: "Caja x24",
    tamano: 24,
    minPorSabor: 6,
    precio: 199000, // ejemplo
    regla:
      "24 cervezas, con mínimo 6 de cada sabor que elijas (hasta 4 sabores).",
  },
};

export type Entrega = "domicilio" | "recoge-principal" | "recoge-club";

export const ENTREGAS: Record<
  Entrega,
  { nombre: string; detalle: string; costo: number }
> = {
  domicilio: {
    nombre: "Domicilio en Santa Marta",
    detalle: "Te lo llevamos a la puerta.",
    costo: 8000,
  }, // ejemplo
  "recoge-principal": {
    nombre: "Recoger en la sede principal",
    detalle: "Calle 19 #4-12",
    costo: 0,
  },
  "recoge-club": {
    nombre: "Recoger en Club Siete Olas",
    detalle: "Calle 29b #8-20 Esquina",
    costo: 0,
  },
};

export type Cantidades = Record<string, number>;

/** Revisa una caja. Devuelve los problemas en lenguaje claro; vacío = caja lista. */
export function validarCaja(tipo: TipoCaja, cantidades: Cantidades): string[] {
  const caja = CAJAS[tipo];
  const errores: string[] = [];
  if (!caja) return ["Tipo de caja no válido."];
  const ids = new Set(beers.map((b) => b.id));
  let total = 0;
  for (const [id, n] of Object.entries(cantidades)) {
    if (!Number.isInteger(n) || n < 0) return ["Cantidad no válida."];
    if (n === 0) continue;
    if (!ids.has(id)) return ["Hay una cerveza que ya no está disponible."];
    total += n;
    if (n < caja.minPorSabor) {
      const nombre = beers.find((b) => b.id === id)?.name ?? id;
      errores.push(
        `${nombre}: lleva ${n}, el mínimo por sabor es ${caja.minPorSabor}.`,
      );
    }
  }
  if (total < caja.tamano)
    errores.push(
      `Faltan ${caja.tamano - total} cervezas para completar la caja.`,
    );
  if (total > caja.tamano)
    errores.push(`Sobran ${total - caja.tamano} cervezas.`);
  return errores;
}

export function totalPedido(tipo: TipoCaja, entrega: Entrega) {
  return CAJAS[tipo].precio + ENTREGAS[entrega].costo;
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
