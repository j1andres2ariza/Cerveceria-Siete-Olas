// ─────────────────────────────────────────────────────────────────────────────
// Ajustes del menú guardados en la base de datos (tabla menu_ajustes):
// precio, destacado y "agotado hoy". Se cambian desde /admin → Menú.
// Sin base de datos, el menú usa los datos de src/lib/menu.ts tal cual.
// ─────────────────────────────────────────────────────────────────────────────
import { createServerFn } from "@tanstack/react-start";
import { db } from "@/server/db";
import { exigirSesion } from "@/server/sesion";
import { PINTA, PLATOS, type AjustesMenu } from "@/lib/menu";

/** Fecha de hoy en Colombia (UTC-5), AAAA-MM-DD */
const hoyBogota = () =>
  new Date(Date.now() - 5 * 3600 * 1000).toISOString().slice(0, 10);

export const obtenerAjustesMenu = createServerFn({ method: "GET" }).handler(
  async (): Promise<AjustesMenu> => {
    const base = db();
    if (!base) return {};
    const { data, error } = await base
      .from("menu_ajustes")
      .select("plato_id,precio,destacado,agotado_el");
    if (error) {
      console.error("menu_ajustes", error);
      return {};
    }
    const hoy = hoyBogota();
    const out: AjustesMenu = {};
    for (const r of data ?? []) {
      out[r.plato_id as string] = {
        precio: r.precio as number | null,
        destacado: r.destacado as boolean | null,
        agotado: r.agotado_el === hoy,
      };
    }
    return out;
  },
);

// Platos del menú y la pinta de la casa (solo precio)
const IDS = new Set([...PLATOS.map((p) => p.id), PINTA.id]);

export const guardarAjusteMenu = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const x = (d ?? {}) as {
      id?: string;
      precio?: number | null;
      destacado?: boolean | null;
      agotado?: boolean;
    };
    const id = String(x.id ?? "");
    if (!IDS.has(id)) throw new Error("Plato no válido.");
    const cambios: {
      precio?: number | null;
      destacado?: boolean | null;
      agotado?: boolean;
    } = {};
    if ("precio" in x) {
      if (
        x.precio !== null &&
        (!Number.isInteger(x.precio) ||
          x.precio! < 1000 ||
          x.precio! > 2_000_000)
      )
        throw new Error("Precio no válido (entre $1.000 y $2.000.000).");
      cambios.precio = x.precio ?? null;
    }
    if ("destacado" in x)
      cambios.destacado = x.destacado === null ? null : x.destacado === true;
    if ("agotado" in x) cambios.agotado = x.agotado === true;
    return { id, cambios };
  })
  .handler(async ({ data }) => {
    await exigirSesion();
    const base = db();
    if (!base) throw new Error("La base de datos no está configurada.");
    const fila: Record<string, unknown> = {
      plato_id: data.id,
      actualizado_en: new Date().toISOString(),
    };
    if ("precio" in data.cambios) fila.precio = data.cambios.precio;
    if ("destacado" in data.cambios) fila.destacado = data.cambios.destacado;
    if ("agotado" in data.cambios)
      fila.agotado_el = data.cambios.agotado ? hoyBogota() : null;
    const { error } = await base
      .from("menu_ajustes")
      .upsert(fila, { onConflict: "plato_id" });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
