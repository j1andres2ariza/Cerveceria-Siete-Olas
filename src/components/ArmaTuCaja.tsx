import { useEffect, useMemo, useRef, useState } from "react";
import { beers } from "@/lib/cervezas";
import {
  CAJAS,
  ENTREGAS,
  PRECIOS_PROVISIONALES,
  PAGO_BOLD_ACTIVO,
  pesos,
  resumenCaja,
  totalPedido,
  validarCaja,
  type Cantidades,
  type Entrega,
  type TipoCaja,
} from "@/lib/tienda";
import { prepararPagoBold, type PagoPreparado } from "@/lib/pago-bold";

/*
  Arma tu caja: six pack (6 cervezas, combinación libre) o caja x24 (mínimo 6 por sabor).
  Después del armado pide los datos de entrega y abre el pago con Bold.
  Si Bold no está configurado, ofrece enviar el pedido por WhatsApp.
  Con PAGO_BOLD_ACTIVO = false (src/lib/tienda.ts) solo se pide por WhatsApp.
*/

const WHATSAPP = "573235981754";
const BOLD_SCRIPT = "https://checkout.bold.co/library/boldPaymentButton.js";
export const PEDIDO_KEY = "siete-olas:pedido";

type PagoListo = Extract<PagoPreparado, { configurado: true }>;

/**
 * Pinta el botón oficial de Bold dentro de `caja` (integración documentada por Bold:
 * una etiqueta <script data-bold-button …> y después su librería).
 * Al tocarlo, Bold abre su ventana de pago encima de la página.
 */
function pintarBotonBold(caja: HTMLElement, p: PagoListo) {
  caja.innerHTML = "";
  const boton = document.createElement("script");
  const attrs: Record<string, string> = {
    "data-bold-button": "dark-L",
    "data-api-key": p.apiKey,
    "data-order-id": p.orderId,
    "data-currency": p.currency,
    "data-amount": p.amount,
    "data-integrity-signature": p.integritySignature,
    "data-description": p.description,
    "data-redirection-url": `${window.location.origin}/pago`,
    "data-origin-url": `${window.location.origin}/#tienda`,
    "data-render-mode": "embedded",
    "data-customer-data": p.customerData,
    "data-billing-address": p.billingAddress,
    "data-extra-data-1": p.extraData1,
    "data-extra-data-2": p.extraData2,
  };
  for (const [k, v] of Object.entries(attrs)) if (v) boton.setAttribute(k, v);
  caja.appendChild(boton);
  // La librería busca los botones al cargar: se vuelve a insertar en cada pedido
  document
    .querySelectorAll(`script[src="${BOLD_SCRIPT}"]`)
    .forEach((s) => s.remove());
  const lib = document.createElement("script");
  lib.src = BOLD_SCRIPT;
  lib.async = true;
  return new Promise<void>((resolve, reject) => {
    const t = setTimeout(
      () => reject(new Error("No se pudo cargar Bold.")),
      15000,
    );
    lib.onload = () => {
      clearTimeout(t);
      resolve();
    };
    lib.onerror = () => {
      clearTimeout(t);
      reject(
        new Error(
          "No se pudo cargar Bold. Revisa tu conexión e inténtalo de nuevo.",
        ),
      );
    };
    document.head.appendChild(lib);
  });
}

const vacio = (): Cantidades => Object.fromEntries(beers.map((b) => [b.id, 0]));

export function ArmaTuCaja() {
  const [tipo, setTipo] = useState<TipoCaja>("six");
  const [cant, setCant] = useState<Cantidades>(vacio);
  const [paso, setPaso] = useState<"armar" | "datos">("armar");
  const [entrega, setEntrega] = useState<Entrega>("domicilio");
  const [cliente, setCliente] = useState({
    nombre: "",
    celular: "",
    correo: "",
    direccion: "",
    notas: "",
  });
  const [mayor, setMayor] = useState(false);
  const [datosOk, setDatosOk] = useState(false);
  const [estado, setEstado] = useState<{
    cargando: boolean;
    error: string;
    sinBold: boolean;
  }>({
    cargando: false,
    error: "",
    sinBold: false,
  });

  const [boldListo, setBoldListo] = useState<PagoListo | null>(null);
  const cajaBold = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!boldListo || !cajaBold.current) return;
    pintarBotonBold(cajaBold.current, boldListo).catch((err: Error) =>
      setEstado({ cargando: false, error: err.message, sinBold: false }),
    );
  }, [boldListo]);
  // Si cambian la caja, la entrega o los datos, el pago firmado ya no vale
  useEffect(() => setBoldListo(null), [tipo, cant, entrega, cliente]);

  const caja = CAJAS[tipo];
  const total = Object.values(cant).reduce((a, b) => a + b, 0);
  const faltan = caja.tamano - total;
  const errores = useMemo(() => validarCaja(tipo, cant), [tipo, cant]);
  const lista = errores.length === 0;
  const sabores = beers.filter((b) => cant[b.id] > 0).length;

  const cambiarTipo = (t: TipoCaja) => {
    setTipo(t);
    setCant(vacio());
    setPaso("armar");
  };

  // En la caja x24 cada sabor entra de a 6 la primera vez y sale completo al bajar de 6
  const sumar = (id: string) =>
    setCant((c) => {
      const n = c[id];
      const libre = caja.tamano - Object.values(c).reduce((a, b) => a + b, 0);
      const paso = n === 0 ? caja.minPorSabor : 1;
      if (libre < paso) return c;
      return { ...c, [id]: n + paso };
    });
  const restar = (id: string) =>
    setCant((c) => {
      const n = c[id];
      if (!n) return c;
      return { ...c, [id]: n <= caja.minPorSabor ? 0 : n - 1 };
    });

  // Ranuras de la caja, en orden de sabor
  const ranuras = beers.flatMap((b) =>
    Array.from({ length: cant[b.id] }, () => b),
  );
  const totalFinal = totalPedido(tipo, entrega);

  const mensajeWhatsApp = () =>
    `Hola Siete Olas, quiero pedir una ${caja.nombre}:\n${beers
      .filter((b) => cant[b.id])
      .map((b) => `• ${cant[b.id]} × ${b.name}`)
      .join("\n")}\nEntrega: ${ENTREGAS[entrega].nombre}${
      entrega === "domicilio" && cliente.direccion
        ? ` (${cliente.direccion})`
        : ""
    }\nTotal: ${pesos(totalFinal)}${cliente.nombre ? `\nA nombre de: ${cliente.nombre}` : ""}${
      cliente.celular ? `\nCelular: ${cliente.celular}` : ""
    }${cliente.correo ? `\nCorreo: ${cliente.correo}` : ""}`;

  // Bold apagado: el formulario envía el pedido completo por WhatsApp
  const pedirPorWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(
      `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensajeWhatsApp())}`,
      "_blank",
      "noopener",
    );
  };

  const pagar = async (e: React.FormEvent) => {
    e.preventDefault();
    setEstado({ cargando: true, error: "", sinBold: false });
    try {
      const r = await prepararPagoBold({
        data: {
          tipo,
          cantidades: cant,
          entrega,
          cliente,
          mayorDeEdad: mayor,
          aceptaDatos: datosOk,
        },
      });
      if (!r.configurado) {
        setEstado({ cargando: false, error: r.motivo, sinBold: true });
        return;
      }
      try {
        localStorage.setItem(
          PEDIDO_KEY,
          JSON.stringify({
            orderId: r.orderId,
            caja: caja.nombre,
            detalle: resumenCaja(cant),
            entrega: ENTREGAS[entrega].nombre,
            total: totalFinal,
            nombre: cliente.nombre,
          }),
        );
      } catch {
        /* sin almacenamiento: el pago sigue igual */
      }
      setBoldListo(r);
      setEstado({ cargando: false, error: "", sinBold: false });
    } catch (err) {
      setEstado({
        cargando: false,
        error:
          err instanceof Error ? err.message : "No se pudo iniciar el pago.",
        sinBold: false,
      });
    }
  };

  const input =
    "mt-1.5 w-full rounded-xl border border-border/60 bg-background/70 px-4 py-3 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/50";

  return (
    <section id="tienda" className="py-24 md:py-32 border-t border-border/40">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-primary mb-4">
              Tienda en línea
            </p>
            <h2 className="font-display text-4xl md:text-6xl font-bold leading-[1.05]">
              Arma tu caja
              <span className="block italic font-normal text-muted-foreground">
                y llévala a casa.
              </span>
            </h2>
          </div>
          <div
            role="tablist"
            aria-label="Tamaño de la caja"
            className="inline-flex rounded-full border border-border/60 bg-card/60 p-1 self-start md:self-auto"
          >
            {(Object.keys(CAJAS) as TipoCaja[]).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tipo === t}
                onClick={() => cambiarTipo(t)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${tipo === t ? "bg-primary text-primary-foreground" : "text-foreground/75 hover:text-foreground"}`}
              >
                {CAJAS[t].nombre} · {pesos(CAJAS[t].precio)}
              </button>
            ))}
          </div>
        </div>

        {paso === "armar" ? (
          <div className="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-10">
            {/* sabores */}
            <div>
              <p className="mb-5 text-muted-foreground">{caja.regla}</p>
              <ul className="grid sm:grid-cols-2 gap-4">
                {beers.map((b) => {
                  const n = cant[b.id];
                  const pasoMas = n === 0 ? caja.minPorSabor : 1;
                  return (
                    <li
                      key={b.id}
                      className={`flex items-center gap-4 rounded-2xl border p-3 pr-4 transition ${n ? "border-primary/50 bg-card" : "border-border/60 bg-card/40"}`}
                    >
                      <div className="relative h-20 w-12 shrink-0">
                        <span
                          className="absolute inset-x-0 bottom-1 mx-auto h-8 w-8 rounded-full blur-xl opacity-60"
                          style={{ backgroundColor: b.color }}
                        />
                        <img
                          src={b.image}
                          alt=""
                          className="relative h-full w-full object-contain"
                          loading="lazy"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-lg font-semibold leading-tight">
                          {b.name}
                        </p>
                        <p className="text-xs uppercase tracking-widest text-muted-foreground truncate">
                          {b.style}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => restar(b.id)}
                          disabled={!n}
                          aria-label={`Quitar ${b.name}`}
                          className="grid h-10 w-10 place-items-center rounded-full border border-border/60 text-lg disabled:opacity-30 hover:bg-foreground/10"
                        >
                          −
                        </button>
                        <span
                          className="w-7 text-center font-semibold tabular-nums"
                          aria-live="polite"
                        >
                          {n}
                        </span>
                        <button
                          type="button"
                          onClick={() => sumar(b.id)}
                          disabled={faltan < pasoMas}
                          aria-label={
                            n === 0 && caja.minPorSabor > 1
                              ? `Agregar ${caja.minPorSabor} ${b.name}`
                              : `Agregar ${b.name}`
                          }
                          className="grid h-10 min-w-10 place-items-center rounded-full bg-primary px-2 text-sm font-bold text-primary-foreground disabled:opacity-30"
                        >
                          {n === 0 && caja.minPorSabor > 1
                            ? `+${caja.minPorSabor}`
                            : "+"}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* la caja */}
            <div className="lg:sticky lg:top-24 self-start rounded-3xl border border-border/60 bg-card p-6 md:p-8">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-2xl font-semibold">
                  {caja.nombre}
                </h3>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {total} / {caja.tamano}
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-foreground/10">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${(total / caja.tamano) * 100}%` }}
                />
              </div>
              <div
                className={`mx-auto mt-6 grid gap-2 rounded-2xl border-4 border-[#6b4a2b] bg-[#2a1c10] p-3 shadow-inner ${tipo === "six" ? "max-w-[260px]" : ""}`}
                style={{
                  gridTemplateColumns: `repeat(${tipo === "six" ? 3 : 6}, minmax(0, 1fr))`,
                }}
                aria-label={`Caja con ${total} de ${caja.tamano} cervezas`}
              >
                {Array.from({ length: caja.tamano }, (_, i) => {
                  const b = ranuras[i];
                  return (
                    <div
                      key={i}
                      className="aspect-square rounded-full border border-black/40 bg-black/40 grid place-items-center"
                    >
                      {b && (
                        <span
                          className="h-[78%] w-[78%] rounded-full shadow-[inset_0_-3px_6px_rgba(0,0,0,.45),inset_0_2px_3px_rgba(255,255,255,.35)] animate-[caja-in_0.25s_ease-out]"
                          style={{ backgroundColor: b.color }}
                          title={b.name}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              <ul className="mt-5 space-y-1 text-sm">
                {beers
                  .filter((b) => cant[b.id])
                  .map((b) => (
                    <li key={b.id} className="flex justify-between">
                      <span className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: b.color }}
                        />
                        {b.name}
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        × {cant[b.id]}
                      </span>
                    </li>
                  ))}
              </ul>
              {!lista && total > 0 && (
                <p className="mt-4 text-sm text-primary">{errores[0]}</p>
              )}
              {tipo === "x24" && sabores === 0 && (
                <p className="mt-4 text-sm text-muted-foreground">
                  Cada sabor entra de a 6. Luego puedes sumar de a una.
                </p>
              )}
              <div className="mt-6 flex items-end justify-between border-t border-border/60 pt-5">
                <span className="text-muted-foreground">Precio de la caja</span>
                <span className="font-display text-3xl font-bold">
                  {pesos(caja.precio)}
                </span>
              </div>
              {PRECIOS_PROVISIONALES && (
                <p className="mt-1 text-right text-xs text-muted-foreground">
                  Precio de ejemplo
                </p>
              )}
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={() => setCant(vacio())}
                  disabled={!total}
                  className="rounded-full border border-border/60 px-5 py-3 text-sm font-semibold disabled:opacity-40 hover:bg-foreground/5"
                >
                  Vaciar
                </button>
                <button
                  type="button"
                  onClick={() => setPaso("datos")}
                  disabled={!lista}
                  className="flex-1 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:shadow-glow disabled:opacity-40"
                >
                  {lista
                    ? PAGO_BOLD_ACTIVO
                      ? "Continuar al pago →"
                      : "Continuar con mis datos →"
                    : `Faltan ${Math.max(faltan, 0)}`}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={PAGO_BOLD_ACTIVO ? pagar : pedirPorWhatsApp}
            className="grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-10"
          >
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => setPaso("armar")}
                className="text-sm text-primary hover:underline"
              >
                ← Volver a la caja
              </button>
              <fieldset>
                <legend className="font-display text-2xl font-semibold mb-4">
                  ¿Cómo la recibes?
                </legend>
                <div className="grid sm:grid-cols-3 gap-3">
                  {(Object.keys(ENTREGAS) as Entrega[]).map((k) => (
                    <label
                      key={k}
                      className={`cursor-pointer rounded-2xl border p-4 transition ${entrega === k ? "border-primary bg-card" : "border-border/60 bg-card/40"}`}
                    >
                      <input
                        type="radio"
                        name="entrega"
                        value={k}
                        checked={entrega === k}
                        onChange={() => setEntrega(k)}
                        className="sr-only"
                      />
                      <span className="block font-semibold">
                        {ENTREGAS[k].nombre}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {ENTREGAS[k].detalle}
                      </span>
                      <span className="mt-2 block text-sm text-primary">
                        {ENTREGAS[k].costo
                          ? pesos(ENTREGAS[k].costo)
                          : "Sin costo"}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="block text-sm">
                  Nombre completo *
                  <input
                    required
                    autoComplete="name"
                    className={input}
                    value={cliente.nombre}
                    onChange={(e) =>
                      setCliente({ ...cliente, nombre: e.target.value })
                    }
                  />
                </label>
                <label className="block text-sm">
                  Celular *
                  <input
                    required
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="300 123 4567"
                    className={input}
                    value={cliente.celular}
                    onChange={(e) =>
                      setCliente({ ...cliente, celular: e.target.value })
                    }
                  />
                </label>
                <label className="block text-sm sm:col-span-2">
                  Correo *{" "}
                  <span className="text-muted-foreground">
                    {PAGO_BOLD_ACTIVO && "(ahí te llega el comprobante)"}
                  </span>
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    className={input}
                    value={cliente.correo}
                    onChange={(e) =>
                      setCliente({ ...cliente, correo: e.target.value })
                    }
                  />
                </label>
                {entrega === "domicilio" && (
                  <label className="block text-sm sm:col-span-2">
                    Dirección en Santa Marta *
                    <input
                      required
                      autoComplete="street-address"
                      placeholder="Calle, número, barrio, apto"
                      className={input}
                      value={cliente.direccion}
                      onChange={(e) =>
                        setCliente({ ...cliente, direccion: e.target.value })
                      }
                    />
                  </label>
                )}
                <label className="block text-sm sm:col-span-2">
                  Notas (opcional)
                  <textarea
                    rows={2}
                    className={input}
                    value={cliente.notas}
                    onChange={(e) =>
                      setCliente({ ...cliente, notas: e.target.value })
                    }
                  />
                </label>
              </div>
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  required
                  checked={mayor}
                  onChange={(e) => setMayor(e.target.checked)}
                  className="mt-0.5 h-5 w-5 accent-[var(--primary)]"
                />
                <span>
                  Confirmo que soy <b>mayor de 18 años</b>. La venta de bebidas
                  alcohólicas a menores de edad está prohibida (Ley 124 de
                  1994).
                </span>
              </label>
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  required
                  checked={datosOk}
                  onChange={(e) => setDatosOk(e.target.checked)}
                  className="mt-0.5 h-5 w-5 accent-[var(--primary)]"
                />
                <span>
                  Autorizo el uso de mis datos para gestionar este pedido y su
                  entrega (Ley 1581 de 2012).
                </span>
              </label>
            </div>

            <div className="lg:sticky lg:top-24 self-start rounded-3xl border border-border/60 bg-card p-6 md:p-8">
              <h3 className="font-display text-2xl font-semibold">Tu pedido</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {caja.nombre}: {resumenCaja(cant)}
              </p>
              <dl className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt>{caja.nombre}</dt>
                  <dd className="tabular-nums">{pesos(caja.precio)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>{ENTREGAS[entrega].nombre}</dt>
                  <dd className="tabular-nums">
                    {ENTREGAS[entrega].costo
                      ? pesos(ENTREGAS[entrega].costo)
                      : "Sin costo"}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-border/60 pt-3 text-lg font-semibold">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{pesos(totalFinal)}</dd>
                </div>
              </dl>
              {PRECIOS_PROVISIONALES && (
                <p className="mt-1 text-right text-xs text-muted-foreground">
                  Precios de ejemplo
                </p>
              )}
              {boldListo && (
                <div className="mt-6 rounded-2xl border border-primary/40 bg-primary/5 p-4 text-center">
                  <p className="text-sm font-semibold">
                    Pedido {boldListo.orderId}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Toca el botón de Bold para elegir cómo pagar.
                  </p>
                  <div
                    ref={cajaBold}
                    className="mt-3 flex min-h-12 justify-center"
                  />
                </div>
              )}
              <button
                type="submit"
                hidden={!!boldListo}
                disabled={estado.cargando}
                className="mt-6 w-full rounded-full bg-primary px-6 py-4 font-semibold text-primary-foreground transition hover:shadow-glow disabled:opacity-60"
              >
                {!PAGO_BOLD_ACTIVO
                  ? `Pedir por WhatsApp · ${pesos(totalFinal)}`
                  : estado.cargando
                    ? "Preparando el pago…"
                    : `Pagar ${pesos(totalFinal)} con Bold`}
              </button>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                {PAGO_BOLD_ACTIVO
                  ? "Tarjeta, PSE, Nequi y más. El pago se hace en la página segura de Bold."
                  : "Te escribimos por WhatsApp para confirmar tu pedido y la forma de pago."}
              </p>
              {estado.error && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-primary/40 bg-primary/10 p-3 text-sm"
                >
                  {estado.error}
                  {estado.sinBold &&
                    " Puedes enviarnos el pedido por WhatsApp y te enviamos el enlace de pago."}
                </div>
              )}
              {PAGO_BOLD_ACTIVO && (
                <a
                  href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensajeWhatsApp())}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 block text-center text-sm font-semibold text-primary hover:underline"
                >
                  Prefiero pedir por WhatsApp
                </a>
              )}
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
