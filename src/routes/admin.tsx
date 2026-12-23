// ─────────────────────────────────────────────────────────────────────────────
// Panel privado: /admin
// Pedidos de la tienda, reservas, suscriptores del boletín y menú del restaurante.
// Se entra con la contraseña de la variable de entorno ADMIN_PASSWORD.
// ─────────────────────────────────────────────────────────────────────────────
import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  cambiarPedido,
  cambiarReserva,
  cambiarSuscriptor,
  datosPanel,
  entrarPanel,
  estadoPanel,
  salirPanel,
  type PedidoAdmin,
  type ReservaAdmin,
  type SuscriptorAdmin,
} from "@/lib/admin";
import { pesos } from "@/lib/tienda";
import { MenuAdmin } from "@/components/MenuAdmin";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Panel — Siete Olas" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Admin,
});

type Estado = Awaited<ReturnType<typeof estadoPanel>>;
type Datos = Awaited<ReturnType<typeof datosPanel>>;
type Pestana = "pedidos" | "reservas" | "boletin" | "menu";

const ETIQUETA_PEDIDO: Record<string, { t: string; c: string }> = {
  pendiente: {
    t: "Pendiente de pago",
    c: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  pagado: {
    t: "Pagado · por despachar",
    c: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  },
  despachado: {
    t: "Despachado",
    c: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  rechazado: {
    t: "Rechazado",
    c: "bg-red-500/10 text-red-300 border-red-500/30",
  },
  anulado: { t: "Anulado", c: "bg-red-500/10 text-red-300 border-red-500/30" },
  cancelado: {
    t: "Cancelado",
    c: "bg-foreground/5 text-muted-foreground border-border",
  },
};
const ETIQUETA_RESERVA: Record<string, { t: string; c: string }> = {
  nueva: {
    t: "Nueva",
    c: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  confirmada: {
    t: "Confirmada",
    c: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  },
  atendida: {
    t: "Atendida",
    c: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  cancelada: {
    t: "Cancelada",
    c: "bg-foreground/5 text-muted-foreground border-border",
  },
};
const ENTREGA: Record<string, string> = {
  domicilio: "Domicilio",
  "recoge-principal": "Recoge en sede principal",
  "recoge-club": "Recoge en el Club",
};

const fechaHora = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("es-CO", {
        timeZone: "America/Bogota",
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";
const fechaLarga = (d: string) => {
  const t = new Date(`${d}T12:00:00-05:00`).toLocaleDateString("es-CO", {
    timeZone: "America/Bogota",
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const wa = (cel: string) =>
  `https://wa.me/${cel.replace(/\D/g, "").replace(/^(?!57)(\d{10})$/, "57$1")}`;

function Admin() {
  const [estado, setEstado] = useState<Estado | null>(null);
  const [error, setError] = useState("");

  const revisar = useCallback(async () => {
    try {
      setEstado(await estadoPanel());
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void revisar();
  }, [revisar]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60">
        <div className="mx-auto max-w-6xl px-5 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="font-display text-lg font-semibold">
            Siete Olas <span className="text-primary">· Panel</span>
          </Link>
          {estado?.sesion && (
            <button
              onClick={async () => {
                await salirPanel();
                void revisar();
              }}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Cerrar sesión
            </button>
          )}
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-8">
        {error && <Aviso>{error}</Aviso>}
        {!estado ? (
          <p className="text-muted-foreground">Cargando…</p>
        ) : !estado.configurado ? (
          <Aviso>
            El panel no está activado. Guarda la variable{" "}
            <code>ADMIN_PASSWORD</code> (mínimo 12 caracteres) como secreto en
            Cloudflare y vuelve a publicar.
          </Aviso>
        ) : !estado.sesion ? (
          <Entrar onListo={revisar} />
        ) : !estado.baseDeDatos ? (
          <Aviso>
            Falta conectar la base de datos: guarda <code>SUPABASE_URL</code> y{" "}
            <code>SUPABASE_SERVICE_ROLE_KEY</code> como secretos en Cloudflare.
          </Aviso>
        ) : (
          <Tablero onSesionVencida={revisar} />
        )}
      </div>
    </main>
  );
}

function Aviso({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-primary/40 bg-primary/10 px-5 py-4 text-sm mb-6">
      {children}
    </div>
  );
}

function Entrar({ onListo }: { onListo: () => void }) {
  const [clave, setClave] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      className="mx-auto max-w-sm mt-16 rounded-2xl border border-border/60 bg-card p-8"
      onSubmit={async (e) => {
        e.preventDefault();
        setEnviando(true);
        setError("");
        try {
          const r = await entrarPanel({ data: { clave } });
          if (r.ok) onListo();
          else setError("Contraseña incorrecta.");
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setEnviando(false);
        }
      }}
    >
      <h1 className="font-display text-2xl font-bold">Entrar al panel</h1>
      <label className="block mt-6">
        <span className="block text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">
          Contraseña
        </span>
        <input
          type="password"
          autoComplete="current-password"
          required
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          className="w-full rounded-lg border border-border/60 bg-background/60 px-4 py-2.5 text-sm focus:outline-none focus:border-primary/60"
        />
      </label>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {error}
        </p>
      )}
      <button
        disabled={enviando}
        className="mt-6 w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
      >
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}

function Tablero({ onSesionVencida }: { onSesionVencida: () => void }) {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [pestana, setPestana] = useState<Pestana>("pedidos");
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    try {
      setDatos(await datosPanel());
      setError("");
    } catch (e) {
      const m = (e as Error).message;
      if (/sesi[oó]n/i.test(m)) onSesionVencida();
      else setError(m);
    }
  }, [onSesionVencida]);
  useEffect(() => {
    void cargar();
    const t = setInterval(() => void cargar(), 60_000); // se actualiza cada minuto
    return () => clearInterval(t);
  }, [cargar]);

  const accion = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await cargar();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const porDespachar =
    datos?.pedidos.filter((p) => p.estado === "pagado").length ?? 0;
  const reservasNuevas =
    datos?.reservas.filter((r) => r.estado === "nueva").length ?? 0;
  const activos = datos?.suscriptores.filter((s) => s.activo).length ?? 0;

  return (
    <>
      {error && <Aviso>{error}</Aviso>}
      <div role="tablist" className="flex flex-wrap gap-2 mb-6">
        {(
          [
            [
              "pedidos",
              `Pedidos${porDespachar ? ` · ${porDespachar} por despachar` : ""}`,
            ],
            [
              "reservas",
              `Reservas${reservasNuevas ? ` · ${reservasNuevas} nuevas` : ""}`,
            ],
            ["boletin", `Boletín · ${activos}`],
            ["menu", "Menú"],
          ] as [Pestana, string][]
        ).map(([id, txt]) => (
          <button
            key={id}
            role="tab"
            aria-selected={pestana === id}
            onClick={() => setPestana(id)}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              pestana === id
                ? "border-primary bg-primary text-primary-foreground font-semibold"
                : "border-border/60 text-muted-foreground hover:text-foreground"
            }`}
          >
            {txt}
          </button>
        ))}
        <button
          onClick={() => void cargar()}
          className="ml-auto text-sm text-muted-foreground hover:text-foreground"
        >
          Actualizar
        </button>
      </div>
      {pestana === "menu" ? (
        <MenuAdmin onError={setError} />
      ) : !datos ? (
        <p className="text-muted-foreground">Cargando…</p>
      ) : pestana === "pedidos" ? (
        <Pedidos pedidos={datos.pedidos} accion={accion} />
      ) : pestana === "reservas" ? (
        <Reservas reservas={datos.reservas} accion={accion} />
      ) : (
        <Boletin suscriptores={datos.suscriptores} accion={accion} />
      )}
    </>
  );
}

type Accion = (fn: () => Promise<unknown>) => Promise<void>;

function Chip({
  e,
  mapa,
}: {
  e: string;
  mapa: Record<string, { t: string; c: string }>;
}) {
  const x = mapa[e] ?? { t: e, c: "border-border" };
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs ${x.c}`}
    >
      {x.t}
    </span>
  );
}

function Pedidos({
  pedidos,
  accion,
}: {
  pedidos: PedidoAdmin[];
  accion: Accion;
}) {
  const [filtro, setFiltro] = useState("activos");
  const lista = useMemo(
    () =>
      pedidos.filter((p) =>
        filtro === "activos"
          ? p.estado === "pagado" || p.estado === "pendiente"
          : filtro === "todos" || p.estado === filtro,
      ),
    [pedidos, filtro],
  );
  const vendido = pedidos
    .filter((p) => p.estado === "pagado" || p.estado === "despachado")
    .reduce((s, p) => s + p.total, 0);

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <select
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          aria-label="Filtrar pedidos"
          className="rounded-lg border border-border/60 bg-background px-3 py-2 text-sm"
        >
          <option value="activos">Por atender (pagados y pendientes)</option>
          <option value="pagado">Pagados por despachar</option>
          <option value="despachado">Despachados</option>
          <option value="pendiente">Pendientes de pago</option>
          <option value="rechazado">Rechazados</option>
          <option value="cancelado">Cancelados</option>
          <option value="todos">Todos</option>
        </select>
        <p className="text-sm text-muted-foreground">
          Vendido en los últimos 90 días:{" "}
          <strong className="text-foreground">{pesos(vendido)}</strong>
        </p>
      </div>
      {!lista.length ? (
        <p className="text-muted-foreground py-10 text-center">
          No hay pedidos en esta vista.
        </p>
      ) : (
        <ul className="space-y-3">
          {lista.map((p) => (
            <li
              key={p.order_id}
              className="rounded-xl border border-border/60 bg-card p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {p.nombre}{" "}
                    <span className="text-muted-foreground font-normal">
                      · {p.order_id}
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {fechaHora(p.creado_en)}
                  </p>
                </div>
                <div className="sm:text-right">
                  <Chip e={p.estado} mapa={ETIQUETA_PEDIDO} />
                  <p className="mt-1 font-display text-xl font-bold">
                    {pesos(p.total)}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm">
                <strong>
                  {p.tipo_caja === "x24" ? "Caja x24" : "Six pack"}:
                </strong>{" "}
                {p.resumen}
              </p>
              <p className="text-sm text-muted-foreground">
                {ENTREGA[p.entrega] ?? p.entrega}
                {p.direccion ? ` · ${p.direccion}` : ""}
                {p.notas ? ` · Nota: ${p.notas}` : ""}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <a
                  href={wa(p.celular)}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-border/60 px-3 py-1.5 hover:border-primary"
                >
                  WhatsApp {p.celular}
                </a>
                <a
                  href={`mailto:${p.correo}`}
                  className="rounded-full border border-border/60 px-3 py-1.5 hover:border-primary"
                >
                  {p.correo}
                </a>
                {p.estado === "pagado" && (
                  <button
                    onClick={() =>
                      accion(() =>
                        cambiarPedido({
                          data: { orderId: p.order_id, estado: "despachado" },
                        }),
                      )
                    }
                    className="ml-auto rounded-full bg-primary px-4 py-1.5 font-semibold text-primary-foreground"
                  >
                    Marcar despachado
                  </button>
                )}
                {p.estado === "pendiente" && (
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          `¿Cancelar el pedido ${p.order_id}? Hazlo solo si no se pagó.`,
                        )
                      )
                        void accion(() =>
                          cambiarPedido({
                            data: { orderId: p.order_id, estado: "cancelado" },
                          }),
                        );
                    }}
                    className="ml-auto rounded-full border border-border/60 px-4 py-1.5 text-muted-foreground hover:text-foreground"
                  >
                    Cancelar
                  </button>
                )}
              </div>
              {p.metodo_pago && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Pagado con {p.metodo_pago} · {fechaHora(p.pagado_en)}
                  {p.despachado_en
                    ? ` · Despachado ${fechaHora(p.despachado_en)}`
                    : ""}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Reservas({
  reservas,
  accion,
}: {
  reservas: ReservaAdmin[];
  accion: Accion;
}) {
  const visibles = reservas.filter((r) => r.estado !== "cancelada");
  const porDia = useMemo(() => {
    const m = new Map<string, ReservaAdmin[]>();
    for (const r of visibles) m.set(r.fecha, [...(m.get(r.fecha) ?? []), r]);
    return [...m.entries()];
  }, [visibles]);
  if (!porDia.length)
    return (
      <p className="text-muted-foreground py-10 text-center">
        No hay reservas próximas.
      </p>
    );
  return (
    <section className="space-y-8">
      {porDia.map(([dia, lista]) => (
        <div key={dia}>
          <h2 className="font-display text-xl font-semibold mb-3">
            {fechaLarga(dia)}
          </h2>
          <ul className="space-y-3">
            {lista.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-border/60 bg-card p-5 flex flex-wrap items-center gap-x-6 gap-y-2"
              >
                <p className="font-display text-2xl font-bold w-16">{r.hora}</p>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {r.nombre} · {r.personas}{" "}
                    {r.personas === "1" ? "persona" : "personas"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {r.sede === "club" ? "Club Siete Olas" : "Sede principal"}
                    {r.ocasion ? ` · ${r.ocasion}` : ""}
                    {r.notas ? ` · ${r.notas}` : ""}
                  </p>
                </div>
                <Chip e={r.estado} mapa={ETIQUETA_RESERVA} />
                <div className="flex gap-2 text-sm">
                  <a
                    href={wa(r.celular)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-border/60 px-3 py-1.5 hover:border-primary"
                  >
                    WhatsApp
                  </a>
                  {r.estado === "nueva" && (
                    <button
                      onClick={() =>
                        accion(() =>
                          cambiarReserva({
                            data: { id: r.id, estado: "confirmada" },
                          }),
                        )
                      }
                      className="rounded-full bg-primary px-4 py-1.5 font-semibold text-primary-foreground"
                    >
                      Confirmar
                    </button>
                  )}
                  {r.estado === "confirmada" && (
                    <button
                      onClick={() =>
                        accion(() =>
                          cambiarReserva({
                            data: { id: r.id, estado: "atendida" },
                          }),
                        )
                      }
                      className="rounded-full border border-border/60 px-3 py-1.5"
                    >
                      Atendida
                    </button>
                  )}
                  {r.estado !== "atendida" && (
                    <button
                      onClick={() => {
                        if (confirm(`¿Cancelar la reserva de ${r.nombre}?`))
                          void accion(() =>
                            cambiarReserva({
                              data: { id: r.id, estado: "cancelada" },
                            }),
                          );
                      }}
                      className="rounded-full border border-border/60 px-3 py-1.5 text-muted-foreground"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function Boletin({
  suscriptores,
  accion,
}: {
  suscriptores: SuscriptorAdmin[];
  accion: Accion;
}) {
  const descargar = () => {
    const filas = [
      ["correo", "nombre", "fecha"],
      ...suscriptores
        .filter((s) => s.activo)
        .map((s) => [s.correo, s.nombre ?? "", s.creado_en.slice(0, 10)]),
    ];
    const csv = filas
      .map((f) => f.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(
      new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: "suscriptores-siete-olas.csv",
    });
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section>
      <div className="flex items-center justify-between gap-3 mb-4">
        <p className="text-sm text-muted-foreground">
          Personas que autorizaron recibir novedades. Quien pida salir se marca
          como dado de baja.
        </p>
        <button
          onClick={descargar}
          className="rounded-full border border-border/60 px-4 py-2 text-sm hover:border-primary"
        >
          Descargar CSV
        </button>
      </div>
      {!suscriptores.length ? (
        <p className="text-muted-foreground py-10 text-center">
          Todavía no hay suscriptores.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/60">
          <table className="w-full text-sm">
            <thead className="bg-card text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Correo</th>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Desde</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {suscriptores.map((s) => (
                <tr
                  key={s.id}
                  className={`border-t border-border/60 ${s.activo ? "" : "opacity-50"}`}
                >
                  <td className="px-4 py-3">{s.correo}</td>
                  <td className="px-4 py-3">{s.nombre ?? ""}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {fechaHora(s.creado_en)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() =>
                        accion(() =>
                          cambiarSuscriptor({
                            data: { id: s.id, activo: !s.activo },
                          }),
                        )
                      }
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      {s.activo ? "Dar de baja" : "Reactivar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
