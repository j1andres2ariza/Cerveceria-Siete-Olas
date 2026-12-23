// ─────────────────────────────────────────────────────────────────────────────
// Reservas y boletín: se guardan en la base de datos (si está configurada).
// Las funciones corren en el servidor; los formularios están en routes/index.tsx.
// ─────────────────────────────────────────────────────────────────────────────
import { createServerFn } from "@tanstack/react-start";
import { db } from "@/server/db";
import { ahoraBogota, horasParaReservar } from "@/lib/horario";

const limpiar = (s: unknown, max: number) =>
  String(s ?? "")
    .replace(/[<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

export type ReservaInput = {
  nombre: string;
  celular: string;
  fecha: string; // AAAA-MM-DD
  hora: string; // HH:MM
  personas: string;
  sede: "principal" | "club";
  ocasion: string;
  notas: string;
  sitio?: string; // trampa para robots: debe llegar vacío
};

export const guardarReserva = createServerFn({ method: "POST" })
  .validator((d: unknown): ReservaInput => {
    const x = (d ?? {}) as Partial<ReservaInput>;
    const r: ReservaInput = {
      nombre: limpiar(x.nombre, 80),
      celular: limpiar(x.celular, 25),
      fecha: limpiar(x.fecha, 10),
      hora: limpiar(x.hora, 5),
      personas: limpiar(x.personas, 3),
      sede: x.sede === "club" ? "club" : "principal",
      ocasion: limpiar(x.ocasion, 80),
      notas: limpiar(x.notas, 300),
      sitio: limpiar(x.sitio, 50),
    };
    if (r.nombre.length < 2) throw new Error("Escribe tu nombre.");
    if (r.celular.replace(/\D/g, "").length < 7)
      throw new Error("Escribe un teléfono válido.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.fecha))
      throw new Error("Fecha no válida.");
    if (!/^\d{2}:\d{2}$/.test(r.hora)) throw new Error("Hora no válida.");
    if (!/^(10\+|[1-9])$/.test(r.personas))
      throw new Error("Número de personas no válido.");
    // Bogotá es UTC-5: comparamos contra la fecha de hoy en Colombia
    if (r.fecha < ahoraBogota().fecha) throw new Error("La fecha ya pasó.");
    // Solo horas en que el local está abierto (src/lib/horario.ts)
    if (!horasParaReservar(r.fecha).includes(r.hora))
      throw new Error("Ese día y hora no recibimos reservas.");
    return r;
  })
  .handler(async ({ data }) => {
    if (data.sitio) return { guardada: false }; // robot
    const base = db();
    if (!base) return { guardada: false };
    const { error } = await base.from("reservas").insert({
      nombre: data.nombre,
      celular: data.celular,
      fecha: data.fecha,
      hora: data.hora,
      personas: data.personas,
      sede: data.sede,
      ocasion: data.ocasion || null,
      notas: data.notas || null,
    });
    if (error) {
      console.error("Reserva", error);
      return { guardada: false };
    }
    return { guardada: true };
  });

export const suscribirBoletin = createServerFn({ method: "POST" })
  .validator((d: unknown) => {
    const x = (d ?? {}) as {
      correo?: string;
      nombre?: string;
      aceptaDatos?: boolean;
      sitio?: string;
    };
    const correo = limpiar(x.correo, 120).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo))
      throw new Error("Escribe un correo válido.");
    if (x.aceptaDatos !== true)
      throw new Error("Debes autorizar el uso de tus datos.");
    return {
      correo,
      nombre: limpiar(x.nombre, 80),
      sitio: limpiar(x.sitio, 50),
    };
  })
  .handler(async ({ data }) => {
    if (data.sitio) return { ok: true }; // robot: fingimos que sí
    const base = db();
    if (!base)
      throw new Error(
        "El boletín todavía no está activo. Síguenos en Instagram.",
      );
    const { error } = await base.from("suscriptores").upsert(
      {
        correo: data.correo,
        nombre: data.nombre || null,
        acepta_datos: true,
        activo: true,
      },
      { onConflict: "correo" },
    );
    if (error) {
      console.error("Boletín", error);
      throw new Error("No pudimos guardar tu correo. Intenta de nuevo.");
    }
    return { ok: true };
  });
