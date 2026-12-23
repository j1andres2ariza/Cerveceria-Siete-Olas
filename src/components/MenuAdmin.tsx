// Pestaña "Menú" del panel /admin: precio, destacado y "agotado hoy" de cada
// plato, y códigos QR para las mesas. Los platos se agregan en src/lib/menu.ts.
import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  CATEGORIAS,
  FOTOS,
  PINTA,
  aplicarAjustes,
  pesos,
  precioPinta,
  type AjustesMenu,
  type PlatoFinal,
  MENU_PAGINA_ACTIVA,
} from "@/lib/menu";
import { guardarAjusteMenu, obtenerAjustesMenu } from "@/lib/menu-ajustes";

const SITIO = "https://cerveceriasieteolas.com";

function Interruptor({
  on,
  etiqueta,
  onCambio,
  colorOn,
}: {
  on: boolean;
  etiqueta: string;
  onCambio: (v: boolean) => void;
  colorOn: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={etiqueta}
      onClick={() => onCambio(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? colorOn : "bg-border"}`}
    >
      <span
        className={`absolute top-1 size-5 rounded-full bg-white transition-all ${on ? "left-6" : "left-1"}`}
      />
    </button>
  );
}

function FilaPlato({
  plato,
  onGuardar,
}: {
  plato: PlatoFinal;
  onGuardar: (cambios: {
    precio?: number | null;
    destacado?: boolean;
    agotado?: boolean;
  }) => Promise<void>;
}) {
  const [precio, setPrecio] = useState(String(plato.precio));
  useEffect(() => setPrecio(String(plato.precio)), [plato.precio]);
  const guardarPrecio = () => {
    const n = Number(precio.replace(/\D/g, ""));
    if (n && n !== plato.precio) void onGuardar({ precio: n });
    else setPrecio(String(plato.precio));
  };
  return (
    <tr>
      <th scope="row" className="py-3 pr-3 text-left font-medium">
        <div className="flex items-center gap-3">
          {plato.foto ? (
            <img
              src={FOTOS[plato.foto].chica}
              alt=""
              className="size-12 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <span
              aria-hidden
              className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-[#16303a] font-display text-xl text-[#8aa4ae]"
            >
              {plato.es.nombre.charAt(0)}
            </span>
          )}
          <span>
            {plato.es.nombre}
            {!plato.foto && (
              <span className="block text-xs text-primary">sin foto</span>
            )}
          </span>
        </div>
      </th>
      <td className="py-3 pr-3">
        <label className="sr-only" htmlFor={`precio-${plato.id}`}>
          Precio de {plato.es.nombre}
        </label>
        <div className="flex h-10 items-center rounded-lg border border-border/70 bg-background/60 px-3 focus-within:border-primary/60">
          <span className="text-muted-foreground">$</span>
          <input
            id={`precio-${plato.id}`}
            inputMode="numeric"
            value={Number(precio || 0).toLocaleString("es-CO")}
            onChange={(e) => setPrecio(e.target.value.replace(/\D/g, ""))}
            onBlur={guardarPrecio}
            onKeyDown={(e) =>
              e.key === "Enter" && (e.target as HTMLInputElement).blur()
            }
            className="w-full bg-transparent pl-1 text-sm focus:outline-none"
          />
        </div>
      </td>
      <td className="py-3 pr-3">
        <Interruptor
          on={!!plato.destacado}
          etiqueta={`${plato.es.nombre}: mostrar en Los más pedidos`}
          onCambio={(v) => void onGuardar({ destacado: v })}
          colorOn="bg-primary"
        />
      </td>
      <td className="py-3">
        <Interruptor
          on={!plato.agotado}
          etiqueta={`${plato.es.nombre}: disponible hoy`}
          onCambio={(v) => void onGuardar({ agotado: !v })}
          colorOn="bg-emerald-600"
        />
        {plato.agotado && (
          <span className="mt-1 block text-xs text-[#ff9b7a]">Agotado hoy</span>
        )}
      </td>
    </tr>
  );
}

/** Precio de la pinta que suma el botón "+ Agregar una Cinto" de cada plato */
function PrecioPinta({
  precio,
  onGuardar,
}: {
  precio: number;
  onGuardar: (n: number) => Promise<void>;
}) {
  const [valor, setValor] = useState(String(precio));
  useEffect(() => setValor(String(precio)), [precio]);
  const guardar = () => {
    const n = Number(valor.replace(/\D/g, ""));
    if (n && n !== precio) void onGuardar(n);
    else setValor(String(precio));
  };
  return (
    <section className="flex flex-col gap-2 rounded-2xl border border-border/60 p-4">
      <h2 className="font-display text-xl font-semibold">Pinta de la casa</h2>
      <p className="text-sm text-muted-foreground">
        Precio de la pinta que el cliente suma con el botón «+ Agregar una
        Cinto» en la ficha de cada plato.
      </p>
      <label className="sr-only" htmlFor="precio-pinta">
        Precio de la pinta
      </label>
      <div className="flex h-10 max-w-48 items-center rounded-lg border border-border/70 bg-background/60 px-3 focus-within:border-primary/60">
        <span className="text-muted-foreground">$</span>
        <input
          id="precio-pinta"
          inputMode="numeric"
          value={Number(valor || 0).toLocaleString("es-CO")}
          onChange={(e) => setValor(e.target.value.replace(/\D/g, ""))}
          onBlur={guardar}
          onKeyDown={(e) =>
            e.key === "Enter" && (e.target as HTMLInputElement).blur()
          }
          className="w-full bg-transparent pl-1 text-sm focus:outline-none"
        />
      </div>
    </section>
  );
}

function GeneradorQR() {
  const [mesa, setMesa] = useState("1");
  const [svg, setSvg] = useState("");
  const url = `${SITIO}/menu${mesa ? `?mesa=${encodeURIComponent(mesa)}` : ""}`;
  useEffect(() => {
    QRCode.toString(url, {
      type: "svg",
      margin: 2,
      color: { dark: "#0b1a21", light: "#ffffff" },
    })
      .then(setSvg)
      .catch(() => setSvg(""));
  }, [url]);
  const descarga = svg
    ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
    : "";
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-border/60 bg-card p-5 text-center">
      <h3 className="text-lg font-semibold">QR para las mesas</h3>
      <label className="flex items-center gap-2 text-sm">
        Mesa
        <input
          value={mesa}
          onChange={(e) =>
            setMesa(e.target.value.replace(/[^0-9A-Za-z-]/g, "").slice(0, 6))
          }
          className="h-10 w-20 rounded-lg border border-border/70 bg-background/60 px-3 text-center focus:outline-none focus:border-primary/60"
        />
      </label>
      {svg && (
        <div
          role="img"
          aria-label={`Código QR que abre el menú de la mesa ${mesa}`}
          className="size-48 rounded-xl bg-white p-2 [&_svg]:size-full"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      )}
      <p className="break-all text-xs text-muted-foreground">{url}</p>
      {descarga && (
        <a
          href={descarga}
          download={`qr-menu-mesa-${mesa || "general"}.svg`}
          className="min-h-11 inline-flex items-center rounded-full border border-primary/60 px-5 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground transition"
        >
          Descargar para imprimir
        </a>
      )}
      <p className="text-xs text-muted-foreground">
        Deja la mesa vacía para un QR general (carta, volantes, redes).
      </p>
    </div>
  );
}

export function MenuAdmin({ onError }: { onError: (m: string) => void }) {
  const [ajustes, setAjustes] = useState<AjustesMenu | null>(null);
  const [aviso, setAviso] = useState("");

  const cargar = useCallback(async () => {
    try {
      setAjustes(await obtenerAjustesMenu());
    } catch (e) {
      onError((e as Error).message);
    }
  }, [onError]);
  useEffect(() => {
    void cargar();
  }, [cargar]);

  const guardar =
    (id: string) =>
    async (cambios: {
      precio?: number | null;
      destacado?: boolean;
      agotado?: boolean;
    }) => {
      try {
        await guardarAjusteMenu({ data: { id, ...cambios } });
        setAviso("Guardado. Ya se ve en la web.");
        setTimeout(() => setAviso(""), 2500);
        await cargar();
      } catch (e) {
        onError((e as Error).message);
      }
    };

  if (!ajustes) return <p className="text-muted-foreground">Cargando…</p>;
  const platos = aplicarAjustes(ajustes);

  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="min-w-0 flex-[999_1_640px] flex flex-col gap-8">
        <p className="text-sm text-muted-foreground">
          Cambia el precio (se guarda al salir del campo), muestra un plato en{" "}
          <strong className="text-foreground">Los más pedidos</strong> o márcalo
          agotado por hoy (vuelve solo al día siguiente). Para agregar platos o
          fotos, edita <code>src/lib/menu.ts</code>.
          <span role="status" className="ml-2 text-emerald-400">
            {aviso}
          </span>
        </p>
        <PrecioPinta
          precio={precioPinta(ajustes)}
          onGuardar={(n) => guardar(PINTA.id)({ precio: n })}
        />
        {CATEGORIAS.map((c) => {
          const lista = platos.filter((p) => p.cat === c.id);
          return (
            <section key={c.id} className="flex flex-col gap-2">
              <h2 className="font-display text-xl font-semibold">
                {c.es}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  · {lista.length}
                </span>
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-border/60 px-4">
                <table className="w-full min-w-[620px] text-sm">
                  <thead>
                    <tr className="border-b border-border/60 text-left text-xs uppercase tracking-[0.08em] text-muted-foreground">
                      <th scope="col" className="w-[46%] py-3 font-medium">
                        Plato
                      </th>
                      <th scope="col" className="w-[22%] py-3 font-medium">
                        Precio
                      </th>
                      <th scope="col" className="w-[16%] py-3 font-medium">
                        Más pedidos
                      </th>
                      <th scope="col" className="w-[16%] py-3 font-medium">
                        Disponible hoy
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {lista.map((p) => (
                      <FilaPlato
                        key={p.id}
                        plato={p}
                        onGuardar={guardar(p.id)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>
      <aside className="flex flex-[1_1_280px] flex-col gap-4 lg:sticky lg:top-6">
        {MENU_PAGINA_ACTIVA ? (
          <>
            <GeneradorQR />
            <a
              href="/menu"
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl border border-border/60 p-4 text-sm text-muted-foreground hover:text-foreground"
            >
              Ver el menú como lo ven los clientes →
            </a>
          </>
        ) : (
          <p className="rounded-2xl border border-border/60 p-4 text-sm text-muted-foreground">
            La página <code>/menu</code> y los QR de las mesas están apagados (
            <code>MENU_PAGINA_ACTIVA</code> en <code>src/lib/menu.ts</code>).
            Los precios, «Más pedidos» y agotados de aquí se ven en la sección
            Cocina de la portada.
          </p>
        )}
      </aside>
    </div>
  );
}
