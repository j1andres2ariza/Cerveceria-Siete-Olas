// ─────────────────────────────────────────────────────────────────────────────
// Pedido del menú ("Tu pedido"): platos y pintas que el cliente va sumando
// antes de enviarlos juntos por WhatsApp. Se guarda en el navegador
// (localStorage) para que siga ahí al pasar de la portada a /menu o al recargar.
// Solo guarda qué y cuánto: los precios se leen siempre del menú actual.
// ─────────────────────────────────────────────────────────────────────────────
import { useSyncExternalStore } from "react";

export type LineaPedido = {
  /** Identifica la línea: mismo plato con otras adiciones = otra línea */
  key: string;
  tipo: "plato" | "cerveza";
  /** id del plato, o nombre de la cerveza ("Cinto") */
  id: string;
  adiciones: string[];
  cantidad: number;
};

// Ojo: "siete-olas:pedido" (sin -menu) es del pago de la tienda con Bold
const CLAVE = "siete-olas:pedido-menu";
const MAX_CANTIDAD = 20;
const VACIO: LineaPedido[] = [];

let cache: LineaPedido[] | null = null;
const oyentes = new Set<() => void>();

function leer(): LineaPedido[] {
  if (cache) return cache;
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    cache = Array.isArray(crudo)
      ? crudo.filter(
          (l): l is LineaPedido =>
            !!l &&
            typeof l.key === "string" &&
            (l.tipo === "plato" || l.tipo === "cerveza") &&
            typeof l.id === "string" &&
            Array.isArray(l.adiciones) &&
            Number.isInteger(l.cantidad) &&
            l.cantidad > 0,
        )
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

function escribir(lineas: LineaPedido[]) {
  cache = lineas;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lineas));
  } catch {
    /* sin almacenamiento: el pedido vive mientras la página esté abierta */
  }
  oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
  oyentes.add(f);
  // Otra pestaña cambió el pedido
  const otraPestana = (e: StorageEvent) => {
    if (e.key === CLAVE) {
      cache = null;
      f();
    }
  };
  window.addEventListener("storage", otraPestana);
  return () => {
    oyentes.delete(f);
    window.removeEventListener("storage", otraPestana);
  };
}

export const clavePlato = (id: string, adiciones: string[]) =>
  `plato:${id}:${[...adiciones].sort().join("+")}`;
export const claveCerveza = (nombre: string) => `cerveza:${nombre}`;

/** Suma líneas al pedido (si ya existen, aumenta la cantidad) */
export function agregarAlPedido(nuevas: Omit<LineaPedido, "key">[]) {
  const lineas = leer().map((l) => ({ ...l }));
  for (const n of nuevas) {
    const key =
      n.tipo === "plato" ? clavePlato(n.id, n.adiciones) : claveCerveza(n.id);
    const ya = lineas.find((l) => l.key === key);
    if (ya) ya.cantidad = Math.min(MAX_CANTIDAD, ya.cantidad + n.cantidad);
    else lineas.push({ ...n, key });
  }
  escribir(lineas);
}

export function cambiarCantidad(key: string, delta: number) {
  escribir(
    leer()
      .map((l) =>
        l.key === key
          ? { ...l, cantidad: Math.min(MAX_CANTIDAD, l.cantidad + delta) }
          : l,
      )
      .filter((l) => l.cantidad > 0),
  );
}

export function vaciarPedido() {
  escribir([]);
}

/** Pedido actual; en el servidor siempre vacío */
export function usePedido() {
  return useSyncExternalStore(suscribir, leer, () => VACIO);
}
