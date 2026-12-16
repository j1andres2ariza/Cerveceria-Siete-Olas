// ─────────────────────────────────────────────────────────────────────────────
// Funciones del panel de administración (/admin). Todas corren en el servidor y
// exigen la sesión iniciada con ADMIN_PASSWORD.
// ─────────────────────────────────────────────────────────────────────────────
import { createServerFn } from "@tanstack/react-start";
import { db, dbConfigurada } from "@/server/db";
import {
  cerrarSesion,
  exigirSesion,
  iniciarSesion,
  panelConfigurado,
  sesionValida,
} from "@/server/sesion";

export type PedidoAdmin = {
  order_id: string;
  creado_en: string;
  tipo_caja: string;
  resumen: string;
  entrega: string;
  direccion: string | null;
  nombre: string;
  celular: string;
  correo: string;
  notas: string | null;
  total: number;
  estado: string;
  metodo_pago: string | null;
  pagado_en: string | null;
  despachado_en: string | null;
};
export type ReservaAdmin = {
  id: string;
  creado_en: string;
  nombre: string;
  celular: string;
  fecha: string;
  hora: string;
  personas: string;
  sede: string;
  ocasion: string | null;
  notas: string | null;
  estado: string;
};
export type SuscriptorAdmin = {
  id: string;
  creado_en: string;
  correo: string;
  nombre: string | null;
  activo: boolean;
};

export const estadoPanel = createServerFn({ method: "GET" }).handler(
  async () => ({
    configurado: panelConfigurado(),
    baseDeDatos: dbConfigurada(),
    sesion: await sesionValida(),
  }),
);

export const entrarPanel = createServerFn({ method: "POST" })
  .validator((d: unknown) => ({
    clave: String((d as { clave?: unknown })?.clave ?? "").slice(0, 200),
  }))
  .handler(async ({ data }) => ({ ok: await iniciarSesion(data.clave) }));

export const salirPanel = createServerFn({ method: "POST" }).handler(
  async () => {
    cerrarSesion();
    return { ok: true };
  },
);

function base() {
  const b = db();
  if (!b) throw new Error("La base de datos no está configurada.");
  return b;
}

export const datosPanel = createServerFn({ method: "GET" }).handler(
  async () => {
    await exigirSesion();
    const b = base();
    const hace90 = new Date(Date.now() - 90 * 864e5).toISOString();
    const ayer = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    const [p, r, s] = await Promise.all([
      b
        .from("pedidos")
        .select(
          "order_id,creado_en,tipo_caja,resumen,entrega,direccion,nombre,celular,correo,notas,total,estado,metodo_pago,pagado_en,despachado_en",
        )
        .gte("creado_en", hace90)
        .order("creado_en", { ascending: false })
        .limit(500),
      b
        .from("reservas")
        .select(
          "id,creado_en,nombre,celular,fecha,hora,personas,sede,ocasion,notas,estado",
        )
        .gte("fecha", ayer)
        .order("fecha")
        .order("hora")
        .limit(500),
      b
        .from("suscriptores")
        .select("id,creado_en,correo,nombre,activo")
        .order("creado_en", { ascending: false })
        .limit(5000),
    ]);
    const err = p.error ?? r.error ?? s.error;
    if (err) throw new Error(err.message);
    return {
      pedidos: (p.data ?? []) as PedidoAdmin[],
      reservas: (r.data ?? []) as ReservaAdmin[],
      suscriptores: (s.data ?? []) as SuscriptorAdmin[],
    };
  },
);

const ESTADOS_PEDIDO_MANUALES = ["despachado", "cancelado", "pagado"] as const;

export const cambiarPedido = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const x = (d ?? {}) as { orderId?: string; estado?: string };
    if (!ESTADOS_PEDIDO_MANUALES.includes(x.estado as never))
      throw new Error("Estado no válido.");
    return {
      orderId: String(x.orderId ?? ""),
      estado: x.estado as (typeof ESTADOS_PEDIDO_MANUALES)[number],
    };
  })
  .handler(async ({ data }) => {
    await exigirSesion();
    const cambios: Record<string, unknown> = { estado: data.estado };
    if (data.estado === "despachado")
      cambios.despachado_en = new Date().toISOString();
    const { error } = await base()
      .from("pedidos")
      .update(cambios)
      .eq("order_id", data.orderId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const ESTADOS_RESERVA = [
  "nueva",
  "confirmada",
  "cancelada",
  "atendida",
] as const;

export const cambiarReserva = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const x = (d ?? {}) as { id?: string; estado?: string };
    if (!ESTADOS_RESERVA.includes(x.estado as never))
      throw new Error("Estado no válido.");
    if (!/^[0-9a-f-]{36}$/.test(String(x.id)))
      throw new Error("Reserva no válida.");
    return {
      id: String(x.id),
      estado: x.estado as (typeof ESTADOS_RESERVA)[number],
    };
  })
  .handler(async ({ data }) => {
    await exigirSesion();
    const { error } = await base()
      .from("reservas")
      .update({ estado: data.estado })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const cambiarSuscriptor = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const x = (d ?? {}) as { id?: string; activo?: boolean };
    if (!/^[0-9a-f-]{36}$/.test(String(x.id)))
      throw new Error("Suscriptor no válido.");
    return { id: String(x.id), activo: x.activo === true };
  })
  .handler(async ({ data }) => {
    await exigirSesion();
    const { error } = await base()
      .from("suscriptores")
      .update({ activo: data.activo })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
