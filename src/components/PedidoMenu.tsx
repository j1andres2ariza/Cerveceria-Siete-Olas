// ─────────────────────────────────────────────────────────────────────────────
// "Tu pedido": barra fija abajo (cuántos platos y el total) y hoja con el
// detalle, cantidades, nota y el botón que envía todo en un solo WhatsApp.
// Se usa en /menu y en la portada (adelanto del menú). Ver src/lib/pedido.ts.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useRef, useState } from "react";
import {
  ADICIONES,
  PINTA,
  pesos,
  type Idioma,
  type PlatoFinal,
} from "@/lib/menu";
import {
  cambiarCantidad,
  usePedido,
  vaciarPedido,
  type LineaPedido,
} from "@/lib/pedido";

export const WHATSAPP = "573024866088";

const T = {
  es: {
    tuPedido: "Tu pedido",
    plato: ["plato", "platos"],
    pinta: ["pinta", "pintas"],
    ver: "Ver pedido",
    cerrar: "Cerrar",
    mesa: "Mesa",
    quitarUno: "Quitar uno de",
    sumarUno: "Sumar uno de",
    agotado: "Agotado hoy · no se incluye en el pedido",
    mesaONombre: "Mesa o nombre (opcional)",
    mesaPh: "Ej.: mesa 4 o Laura",
    nota: "Nota para la cocina (opcional)",
    notaPh: "Ej.: sin cebolla, la salsa aparte",
    total: "Total",
    enviar: "Enviar pedido por WhatsApp",
    seguir: "Seguir viendo el menú",
    vaciar: "Vaciar pedido",
    confirmarVaciar: "Toca otra vez para vaciar",
    yaEnviado:
      "¿Ya enviaste el mensaje en WhatsApp? Vacía el pedido para empezar uno nuevo.",
    vacio: "Tu pedido está vacío.",
    aviso:
      "El pedido se confirma por WhatsApp. Los precios pueden cambiar sin previo aviso.",
  },
  en: {
    tuPedido: "Your order",
    plato: ["dish", "dishes"],
    pinta: ["pint", "pints"],
    ver: "View order",
    cerrar: "Close",
    mesa: "Table",
    quitarUno: "Remove one",
    sumarUno: "Add one",
    agotado: "Sold out today · not included in the order",
    mesaONombre: "Table or name (optional)",
    mesaPh: "E.g. table 4 or Laura",
    nota: "Note for the kitchen (optional)",
    notaPh: "E.g. no onion, sauce on the side",
    total: "Total",
    enviar: "Send order on WhatsApp",
    seguir: "Keep browsing the menu",
    vaciar: "Clear order",
    confirmarVaciar: "Tap again to clear",
    yaEnviado:
      "Already sent it on WhatsApp? Clear the order to start a new one.",
    vacio: "Your order is empty.",
    aviso:
      "Your order is confirmed on WhatsApp. Prices may change without notice.",
  },
} as const;

type LineaVista = {
  linea: LineaPedido;
  nombre: string;
  nombreEs: string;
  detalle: string;
  detalleEs: string;
  unitario: number;
  agotado: boolean;
};

function armarLineas(
  lineas: LineaPedido[],
  platos: PlatoFinal[],
  lang: Idioma,
  precioPinta: number,
): LineaVista[] {
  const out: LineaVista[] = [];
  // Primero los platos y al final las cervezas
  const ordenadas = [
    ...lineas.filter((l) => l.tipo === "plato"),
    ...lineas.filter((l) => l.tipo === "cerveza"),
  ];
  for (const l of ordenadas) {
    if (l.tipo === "cerveza") {
      out.push({
        linea: l,
        nombre: l.id,
        nombreEs: l.id,
        detalle: lang === "es" ? "Pinta" : "Pint",
        detalleEs: PINTA.es,
        unitario: precioPinta,
        agotado: false,
      });
      continue;
    }
    const p = platos.find((x) => x.id === l.id);
    if (!p) continue; // plato que ya no está en el menú
    const ad = ADICIONES.filter((a) => l.adiciones.includes(a.id));
    out.push({
      linea: l,
      nombre: p[lang].nombre,
      nombreEs: p.es.nombre,
      detalle: ad.map((a) => `+ ${a[lang]}`).join(" "),
      detalleEs: ad.map((a) => `+ ${a.es}`).join(" "),
      unitario: p.precio + ad.reduce((s, a) => s + a.precio, 0),
      agotado: p.agotado,
    });
  }
  return out;
}

const plural = (n: number, [uno, varios]: readonly [string, string]) =>
  `${n} ${n === 1 ? uno : varios}`;

/** Mensaje para el restaurante: siempre en español */
function mensaje(
  vista: LineaVista[],
  total: number,
  quien: string,
  nota: string,
  lang: Idioma,
) {
  const lineas = vista
    .filter((v) => !v.agotado)
    .map(
      (v) =>
        `• ${v.linea.cantidad} × ${v.nombreEs}` +
        (v.linea.tipo === "cerveza" ? ` (${v.detalleEs})` : "") +
        (v.linea.tipo === "plato" && v.detalleEs ? ` ${v.detalleEs}` : "") +
        ` — ${pesos(v.unitario * v.linea.cantidad)}`,
    );
  return [
    `Hola Siete Olas, quiero hacer este pedido${quien ? ` (${quien})` : ""}:`,
    ...lineas,
    `Total: ${pesos(total)}`,
    ...(nota.trim() ? [`Nota: ${nota.trim()}`] : []),
    ...(lang === "en" ? ["(El cliente habla inglés)"] : []),
  ].join("\n");
}

export function BarraPedido({
  platos,
  lang,
  mesa,
  precioPinta,
}: {
  platos: PlatoFinal[];
  lang: Idioma;
  mesa?: string;
  precioPinta: number;
}) {
  const t = T[lang];
  const lineas = usePedido();
  const [abierto, setAbierto] = useState(false);
  const vista = armarLineas(lineas, platos, lang, precioPinta);
  const validas = vista.filter((v) => !v.agotado);
  const nPlatos = validas
    .filter((v) => v.linea.tipo === "plato")
    .reduce((s, v) => s + v.linea.cantidad, 0);
  const nPintas = validas
    .filter((v) => v.linea.tipo === "cerveza")
    .reduce((s, v) => s + v.linea.cantidad, 0);
  const total = validas.reduce((s, v) => s + v.unitario * v.linea.cantidad, 0);
  const hay = vista.length > 0;
  const resumen = [
    nPlatos ? plural(nPlatos, t.plato) : "",
    nPintas ? plural(nPintas, t.pinta) : "",
  ]
    .filter(Boolean)
    .join(" · ");

  // Deja espacio abajo para que la barra no tape el final de la página
  useEffect(() => {
    if (!hay) return;
    const antes = document.body.style.paddingBottom;
    document.body.style.paddingBottom = "88px";
    return () => {
      document.body.style.paddingBottom = antes;
    };
  }, [hay]);

  return (
    <>
      <p role="status" className="sr-only">
        {hay ? `${t.tuPedido}: ${resumen}, ${pesos(total)}` : ""}
      </p>
      {hay && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <button
            type="button"
            onClick={() => setAbierto(true)}
            aria-haspopup="dialog"
            className="mx-auto flex min-h-[52px] w-full max-w-xl items-center justify-between gap-3 rounded-full bg-primary px-5 text-left font-semibold text-primary-foreground transition hover:shadow-glow"
          >
            <span className="min-w-0 truncate">
              {t.tuPedido} · {resumen || t.vacio}
            </span>
            <span className="shrink-0">
              {pesos(total)} <span aria-hidden>→</span>
              <span className="sr-only">. {t.ver}</span>
            </span>
          </button>
        </div>
      )}
      {abierto && (
        <HojaPedido
          vista={vista}
          total={total}
          lang={lang}
          mesa={mesa}
          onCerrar={() => setAbierto(false)}
        />
      )}
    </>
  );
}

function HojaPedido({
  vista,
  total,
  lang,
  mesa,
  onCerrar,
}: {
  vista: LineaVista[];
  total: number;
  lang: Idioma;
  mesa?: string;
  onCerrar: () => void;
}) {
  const t = T[lang];
  const [quien, setQuien] = useState("");
  const [nota, setNota] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const cerrarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    cerrarRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && onCerrar();
    window.addEventListener("keydown", tecla);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", tecla);
      previo?.focus();
    };
  }, [onCerrar]);

  // Si se vacía (desde aquí o desde otra pestaña), se cierra sola
  useEffect(() => {
    if (!vista.length) onCerrar();
  }, [vista.length, onCerrar]);

  const etiquetaQuien = mesa ? `${T.es.mesa} ${mesa}` : quien.trim();
  const texto = mensaje(vista, total, etiquetaQuien, nota, lang);
  const puedeEnviar = total > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center md:p-8">
      <button
        type="button"
        aria-label={t.cerrar}
        tabIndex={-1}
        onClick={onCerrar}
        className="absolute inset-0 bg-[rgba(3,10,14,0.72)]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="hoja-pedido-titulo"
        className="relative flex max-h-[92vh] w-full flex-col overflow-y-auto rounded-t-3xl border border-border/70 bg-card md:max-w-xl md:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-3 px-5 pt-5">
          <h2
            id="hoja-pedido-titulo"
            className="font-display text-2xl font-semibold"
          >
            {t.tuPedido}
            {mesa && (
              <span className="ml-3 align-middle rounded-full border border-primary/50 px-3 py-1 font-sans text-sm font-normal text-primary">
                {t.mesa} {mesa}
              </span>
            )}
          </h2>
          <button
            ref={cerrarRef}
            type="button"
            aria-label={t.cerrar}
            onClick={onCerrar}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-background/85 text-foreground"
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <ul className="mt-2 divide-y divide-border/50 px-5">
          {vista.map((v) => (
            <li
              key={v.linea.key}
              className={`flex items-center gap-3 py-3.5 ${v.agotado ? "opacity-60" : ""}`}
            >
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug">{v.nombre}</p>
                {v.detalle && (
                  <p className="text-[13px] text-muted-foreground">
                    {v.detalle}
                  </p>
                )}
                {v.agotado ? (
                  <p className="text-[13px] text-[#ff9b7a]">{t.agotado}</p>
                ) : (
                  <p className="text-[13px] text-muted-foreground">
                    {pesos(v.unitario)}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center rounded-full border border-border/70">
                <button
                  type="button"
                  aria-label={`${t.quitarUno} ${v.nombre}`}
                  onClick={() => cambiarCantidad(v.linea.key, -1)}
                  className="flex size-10 items-center justify-center rounded-full text-lg hover:text-primary"
                >
                  −
                </button>
                <span className="min-w-6 text-center font-semibold tabular-nums">
                  {v.linea.cantidad}
                </span>
                <button
                  type="button"
                  aria-label={`${t.sumarUno} ${v.nombre}`}
                  onClick={() => cambiarCantidad(v.linea.key, 1)}
                  className="flex size-10 items-center justify-center rounded-full text-lg hover:text-primary"
                >
                  +
                </button>
              </div>
              <span className="w-20 shrink-0 text-right font-semibold tabular-nums">
                {v.agotado ? "—" : pesos(v.unitario * v.linea.cantidad)}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-3 border-t border-border/60 px-5 pb-6 pt-4">
          {!mesa && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pedido-quien"
                className="text-sm text-muted-foreground"
              >
                {t.mesaONombre}
              </label>
              <input
                id="pedido-quien"
                value={quien}
                maxLength={40}
                onChange={(e) => setQuien(e.target.value)}
                placeholder={t.mesaPh}
                className="h-11 rounded-xl border border-border/70 bg-background/60 px-3 text-[15px] placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none"
              />
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="pedido-nota"
              className="text-sm text-muted-foreground"
            >
              {t.nota}
            </label>
            <input
              id="pedido-nota"
              value={nota}
              maxLength={160}
              onChange={(e) => setNota(e.target.value)}
              placeholder={t.notaPh}
              className="h-11 rounded-xl border border-border/70 bg-background/60 px-3 text-[15px] placeholder:text-muted-foreground focus:border-primary/60 focus:outline-none"
            />
          </div>

          <div className="flex items-baseline justify-between pt-1">
            <span className="text-muted-foreground">{t.total}</span>
            <span className="font-display text-2xl font-semibold text-primary">
              {pesos(total)}
            </span>
          </div>

          {puedeEnviar && (
            <a
              href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setEnviado(true)}
              className="flex min-h-[52px] items-center justify-center rounded-full bg-primary px-5 font-semibold text-primary-foreground transition hover:shadow-glow"
            >
              {t.enviar} · {pesos(total)}
            </a>
          )}

          {enviado && (
            <p className="rounded-2xl border border-border/60 bg-background/50 px-4 py-3 text-sm text-muted-foreground">
              {t.yaEnviado}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onCerrar}
              className="min-h-11 rounded-full px-2 text-sm font-semibold text-primary"
            >
              {t.seguir}
            </button>
            <button
              type="button"
              onClick={() =>
                enviado || confirmar ? vaciarPedido() : setConfirmar(true)
              }
              className={`min-h-11 rounded-full px-4 text-sm ${
                enviado || confirmar
                  ? "border border-primary/60 font-semibold text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {confirmar && !enviado ? t.confirmarVaciar : t.vaciar}
            </button>
          </div>
          <p className="text-xs text-muted-foreground/80">{t.aviso}</p>
        </div>
      </div>
    </div>
  );
}
