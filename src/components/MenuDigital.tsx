// ─────────────────────────────────────────────────────────────────────────────
// Menú digital (/menu): buscador, filtros, más pedidos, combos, categorías,
// ficha del plato con adiciones, maridaje y pedido por WhatsApp. ES / EN.
// Los platos se editan en src/lib/menu.ts.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ADICIONES,
  CATEGORIAS,
  COMBOS,
  ETIQUETAS,
  FOTOS,
  aplicarAjustes,
  pesos,
  precioPinta,
  type AjustesMenu,
  type Idioma,
  type PlatoFinal,
} from "@/lib/menu";
import { agregarAlPedido } from "@/lib/pedido";
import { useIdioma } from "@/lib/idioma";
import { SelectorIdioma } from "@/components/SelectorIdioma";
import { BarraPedido, WHATSAPP } from "@/components/PedidoMenu";

const T = {
  es: {
    cocina: "Cocina",
    titulo: "Nuestro menú",
    intro:
      "Sabores del Caribe para acompañar tu cerveza. Toca un plato para ver detalles y pedirlo.",
    buscar: "Buscar en el menú",
    buscarPh: "Busca un plato o ingrediente",
    filtrar: "Filtrar platos",
    populares: "Los más pedidos",
    combos: "Combos con cerveza",
    categorias: "Categorías del menú",
    vacio: "No encontramos platos con esa búsqueda.",
    limpiar: "Ver todo el menú",
    offline:
      "Este menú queda guardado en tu celular: puedes verlo aunque te quedes sin señal.",
    pie: "Precios en pesos colombianos, sujetos a cambios. Avísanos si tienes alguna alergia.",
    cerrar: "Cerrar",
    vaCon: "Va con",
    vaConLargo: "Nuestra cerveza sugerida para este plato.",
    adiciones: "Adiciones",
    pedir: "Pedir por WhatsApp",
    agotado: "Agotado hoy",
    agotadoLargo: "Agotado por hoy · vuelve pronto",
    mesa: "Mesa",
    volver: "Volver al inicio",
    reservar: "Reservar mesa",
    hola: "Hola Siete Olas, quiero pedir",
    agregarCerveza: "Agregar una",
    cervezaAgregada: "agregada",
    quitar: "Quitar",
    pinta: "pinta",
    unaPinta: "una pinta de",
    agregarPedido: "Agregar al pedido",
    soloEste: "O pide solo este plato por WhatsApp",
  },
  en: {
    cocina: "Kitchen",
    titulo: "Our menu",
    intro:
      "Caribbean flavors to pair with your beer. Tap a dish for details and to order.",
    buscar: "Search the menu",
    buscarPh: "Search a dish or ingredient",
    filtrar: "Filter dishes",
    populares: "Most ordered",
    combos: "Beer combos",
    categorias: "Menu categories",
    vacio: "No dishes match your search.",
    limpiar: "Show the whole menu",
    offline:
      "This menu is saved on your phone, so you can see it even without signal.",
    pie: "Prices in Colombian pesos, subject to change. Please tell us about any allergies.",
    cerrar: "Close",
    vaCon: "Pairs with",
    vaConLargo: "Our suggested house beer for this dish.",
    adiciones: "Add-ons",
    pedir: "Order on WhatsApp",
    agotado: "Sold out today",
    agotadoLargo: "Sold out today · back soon",
    mesa: "Table",
    volver: "Back to home",
    reservar: "Book a table",
    hola: "Hi Siete Olas, I'd like to order",
    agregarCerveza: "Add a",
    cervezaAgregada: "added",
    quitar: "Remove",
    pinta: "pint",
    unaPinta: "a pint of",
    agregarPedido: "Add to order",
    soloEste: "Or order just this dish on WhatsApp",
  },
} as const;

type Filtro = "" | "grupo" | "picante" | "veg" | "sinmariscos" | "sincerdo";
const FILTROS: { id: Filtro; es: string; en: string }[] = [
  { id: "", es: "Todo", en: "All" },
  { id: "grupo", es: "Para compartir", en: "To share" },
  { id: "picante", es: "Picante", en: "Spicy" },
  { id: "veg", es: "Vegetariano", en: "Vegetarian" },
  { id: "sinmariscos", es: "Sin mariscos", en: "No shellfish" },
  { id: "sincerdo", es: "Sin cerdo", en: "No pork" },
];

const sinTildes = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

function pasaFiltro(p: PlatoFinal, f: Filtro) {
  if (f === "picante") return p.etiquetas.includes("picante");
  if (f === "veg") return p.etiquetas.includes("veg");
  if (f === "grupo")
    return p.etiquetas.includes("grupo") || p.cat === "compartir";
  if (f === "sinmariscos") return !p.etiquetas.includes("mariscos");
  if (f === "sincerdo") return !p.etiquetas.includes("cerdo");
  return true;
}

export function MenuDigital({
  ajustes,
  mesa,
}: {
  ajustes: AjustesMenu;
  mesa?: string;
}) {
  const lang = useIdioma();
  const [q, setQ] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("");
  const [selId, setSelId] = useState<string | null>(null);
  const t = T[lang];

  const platos = useMemo(() => aplicarAjustes(ajustes), [ajustes]);
  const pinta = precioPinta(ajustes);
  const busqueda = sinTildes(q.trim());
  const visibles = platos.filter(
    (p) =>
      pasaFiltro(p, filtro) &&
      (!busqueda ||
        sinTildes(
          `${p[lang].nombre} ${p[lang].desc} ${p.es.nombre} ${p.es.desc}`,
        ).includes(busqueda)),
  );
  const secciones = CATEGORIAS.map((c) => ({
    ...c,
    items: visibles.filter((p) => p.cat === c.id),
  })).filter((s) => s.items.length);
  const populares = platos.filter((p) => p.destacado && p.foto && !p.agotado);
  const combos = COMBOS.filter((c) => c.precio);
  const sinFiltros = !busqueda && !filtro;
  const sel = platos.find((p) => p.id === selId) ?? null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60">
        <div className="mx-auto max-w-6xl px-5 py-4 flex items-center justify-between gap-4">
          <a href="/" className="font-display text-lg font-semibold">
            <span aria-hidden>← </span>Siete Olas
            <span className="sr-only"> · {t.volver}</span>
          </a>
          <div className="flex items-center gap-3">
            {mesa && (
              <span className="rounded-full border border-primary/50 px-3 py-1 text-sm text-primary">
                {t.mesa} {mesa}
              </span>
            )}
            <SelectorIdioma />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pt-8 pb-16 md:pt-14 flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <p className="text-xs uppercase tracking-[0.28em] text-primary">
            {t.cocina}
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-bold leading-[1.05]">
            {t.titulo}
          </h1>
          <p className="max-w-xl text-[15px] md:text-lg text-muted-foreground">
            {t.intro}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <label htmlFor="menu-buscar" className="sr-only">
            {t.buscar}
          </label>
          <div className="relative">
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              id="menu-buscar"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.buscarPh}
              autoComplete="off"
              className="h-12 w-full rounded-2xl border border-border/70 bg-card pl-11 pr-4 text-[15px] placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
            />
          </div>
          <div
            role="group"
            aria-label={t.filtrar}
            className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {FILTROS.map((f) => (
              <button
                key={f.id || "todo"}
                type="button"
                aria-pressed={filtro === f.id}
                onClick={() => setFiltro(f.id)}
                className={`shrink-0 min-h-10 rounded-full px-4 text-sm transition ${
                  filtro === f.id
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "border border-border/70 text-foreground/90 hover:border-primary/60"
                }`}
              >
                {f[lang]}
              </button>
            ))}
          </div>
        </div>

        {sinFiltros && populares.length > 0 && (
          <section
            aria-labelledby="menu-populares"
            className="flex flex-col gap-3"
          >
            <h2
              id="menu-populares"
              className="font-display text-2xl md:text-3xl font-semibold"
            >
              {t.populares}
            </h2>
            <div className="-mx-5 px-5 scroll-px-5 flex gap-4 overflow-x-auto pb-1 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {populares.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelId(p.id)}
                  className="snap-start shrink-0 w-60 md:w-72 text-left rounded-2xl border border-border/60 bg-card overflow-hidden hover:border-primary/50 transition"
                >
                  <FotoPlato
                    plato={p}
                    lang={lang}
                    sizes="(min-width: 768px) 288px, 240px"
                    className="aspect-[4/3] w-full"
                  />
                  <span className="flex items-start justify-between gap-3 px-4 py-3">
                    <span className="font-semibold leading-snug">
                      {p[lang].nombre}
                    </span>
                    <span className="shrink-0 font-semibold text-primary">
                      {pesos(p.precio)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {sinFiltros && combos.length > 0 && (
          <section
            aria-labelledby="menu-combos"
            className="flex flex-col gap-3"
          >
            <h2
              id="menu-combos"
              className="font-display text-2xl md:text-3xl font-semibold"
            >
              {t.combos}
            </h2>
            <div className="grid gap-3 md:grid-cols-3">
              {combos.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-3"
                >
                  <img
                    src={FOTOS[c.foto].chica}
                    alt=""
                    loading="lazy"
                    className="size-16 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug">
                      {c[lang].nombre}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {c[lang].detalle}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-primary">
                    {pesos(c.precio!)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        <nav
          aria-label={t.categorias}
          className="sticky top-0 z-20 -mx-5 px-5 py-3 bg-background/95 backdrop-blur border-b border-border/60 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {secciones.map((s) => (
            <a
              key={s.id}
              href={`#menu-${s.id}`}
              className="shrink-0 min-h-10 inline-flex items-center gap-1.5 rounded-full border border-border/70 px-4 text-sm hover:border-primary/60 transition"
            >
              {s[lang]}{" "}
              <span className="text-xs text-muted-foreground">
                {s.items.length}
              </span>
            </a>
          ))}
        </nav>

        {secciones.map((s) => (
          <section
            key={s.id}
            id={`menu-${s.id}`}
            className="scroll-mt-20 flex flex-col gap-3"
          >
            <h2 className="font-display text-2xl md:text-3xl font-semibold">
              {s[lang]}
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {s.items.map((p) => (
                <TarjetaPlato
                  key={p.id}
                  plato={p}
                  lang={lang}
                  onAbrir={() => setSelId(p.id)}
                />
              ))}
            </div>
          </section>
        ))}

        {secciones.length === 0 && (
          <div className="py-10 text-center flex flex-col items-center gap-4">
            <p className="text-muted-foreground">{t.vacio}</p>
            <button
              type="button"
              onClick={() => {
                setQ("");
                setFiltro("");
              }}
              className="min-h-11 rounded-full border border-primary/60 px-5 text-sm font-semibold text-primary"
            >
              {t.limpiar}
            </button>
          </div>
        )}

        <footer className="border-t border-border/60 pt-5 flex flex-col gap-1.5">
          <p className="text-sm text-muted-foreground">{t.offline}</p>
          <p className="text-xs text-muted-foreground/80">{t.pie}</p>
        </footer>
      </main>

      {sel && (
        <FichaPlato
          plato={sel}
          lang={lang}
          mesa={mesa}
          precioPinta={pinta}
          onCerrar={() => setSelId(null)}
        />
      )}
      <BarraPedido
        platos={platos}
        lang={lang}
        mesa={mesa}
        precioPinta={pinta}
      />
    </div>
  );
}

export function FotoPlato({
  plato,
  lang,
  sizes,
  className,
}: {
  plato: PlatoFinal;
  lang: Idioma;
  sizes: string;
  className: string;
}) {
  if (!plato.foto) {
    return (
      <span
        aria-hidden
        className={`${className} flex items-center justify-center bg-[#16303a] font-display text-3xl text-[#8aa4ae]`}
      >
        {plato[lang].nombre.charAt(0)}
      </span>
    );
  }
  const f = FOTOS[plato.foto];
  return (
    <img
      src={f.chica}
      srcSet={`${f.chica} 480w, ${f.grande} 1200w`}
      sizes={sizes}
      alt={plato[lang].nombre}
      loading="lazy"
      decoding="async"
      width={480}
      height={360}
      className={`${className} block object-cover`}
    />
  );
}

function Etiquetas({ plato, lang }: { plato: PlatoFinal; lang: Idioma }) {
  const lista = plato.etiquetas.filter((e) => ETIQUETAS[e].visible);
  if (!lista.length && !plato.agotado) return null;
  return (
    <span className="flex flex-wrap gap-1">
      {plato.agotado && (
        <span className="rounded-full bg-[#3a3f42] px-2 py-1 text-[11px] font-semibold leading-none text-[#e6e6e6]">
          {T[lang].agotado}
        </span>
      )}
      {lista.map((e) => (
        <span
          key={e}
          className={`rounded-full px-2 py-1 text-[11px] font-semibold leading-none ${ETIQUETAS[e].clase}`}
        >
          {ETIQUETAS[e][lang]}
        </span>
      ))}
    </span>
  );
}

function TarjetaPlato({
  plato,
  lang,
  onAbrir,
}: {
  plato: PlatoFinal;
  lang: Idioma;
  onAbrir: () => void;
}) {
  const corta = plato[lang].desc.split(". ")[0].replace(/\.$/, "") + ".";
  return (
    <button
      type="button"
      onClick={onAbrir}
      className={`flex gap-3.5 rounded-2xl border border-border/60 bg-card p-2.5 text-left transition hover:border-primary/50 ${
        plato.agotado ? "opacity-60" : ""
      }`}
    >
      <FotoPlato
        plato={plato}
        lang={lang}
        sizes="(min-width: 768px) 120px, 100px"
        className="size-[100px] md:size-[120px] shrink-0 rounded-xl"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 self-stretch py-0.5 pr-1">
        <span className="font-semibold leading-snug">{plato[lang].nombre}</span>
        <Etiquetas plato={plato} lang={lang} />
        <span className="line-clamp-2 text-[13px] leading-snug text-muted-foreground">
          {corta}
        </span>
        <span className="mt-auto flex items-baseline justify-between gap-2">
          <span className="text-xs text-[#d9c08a]">
            {T[lang].vaCon} {plato.cerveza}
          </span>
          <span
            className={`font-semibold ${plato.agotado ? "text-muted-foreground" : "text-primary"}`}
          >
            {pesos(plato.precio)}
          </span>
        </span>
      </span>
    </button>
  );
}

export function FichaPlato({
  plato,
  lang,
  mesa,
  precioPinta,
  onCerrar,
}: {
  plato: PlatoFinal;
  lang: Idioma;
  mesa?: string;
  precioPinta: number;
  onCerrar: () => void;
}) {
  const t = T[lang];
  const [extras, setExtras] = useState<Record<string, boolean>>({});
  const [conCerveza, setConCerveza] = useState(false);
  const cerrarRef = useRef<HTMLButtonElement>(null);
  const titulo = `ficha-${plato.id}`;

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

  const elegidas = ADICIONES.filter((a) => extras[a.id]);
  const total =
    plato.precio +
    elegidas.reduce((s, a) => s + a.precio, 0) +
    (conCerveza ? precioPinta : 0);
  const mensaje =
    `${t.hola}: ${plato[lang].nombre}` +
    elegidas.map((a) => ` + ${a[lang]}`).join("") +
    (conCerveza ? ` + ${t.unaPinta} ${plato.cerveza}` : "") +
    ` (${pesos(total)}).` +
    (mesa ? ` ${t.mesa} ${mesa}.` : "");

  const agregar = () => {
    agregarAlPedido([
      {
        tipo: "plato",
        id: plato.id,
        adiciones: elegidas.map((a) => a.id),
        cantidad: 1,
      },
      ...(conCerveza
        ? [
            {
              tipo: "cerveza" as const,
              id: plato.cerveza,
              adiciones: [],
              cantidad: 1,
            },
          ]
        : []),
    ]);
    onCerrar();
  };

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
        aria-labelledby={titulo}
        className="relative w-full max-h-[92vh] overflow-y-auto border border-border/70 bg-card rounded-t-3xl md:max-w-xl md:rounded-3xl"
      >
        {plato.foto && (
          <img
            src={FOTOS[plato.foto].grande}
            alt={plato[lang].nombre}
            className="block aspect-[16/10] w-full object-cover"
          />
        )}
        <button
          ref={cerrarRef}
          type="button"
          aria-label={t.cerrar}
          onClick={onCerrar}
          className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full bg-background/85 text-foreground"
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
        <div className="flex flex-col gap-3.5 px-5 pb-6 pt-5">
          <div
            className={`flex items-baseline justify-between gap-3 ${plato.foto ? "" : "pr-12"}`}
          >
            <h3
              id={titulo}
              className="font-display text-2xl font-semibold leading-tight"
            >
              {plato[lang].nombre}
            </h3>
            <span className="shrink-0 text-lg font-semibold text-primary">
              {pesos(plato.precio)}
            </span>
          </div>
          <Etiquetas plato={plato} lang={lang} />
          <p className="text-[15px] leading-relaxed text-foreground/85">
            {plato[lang].desc}
          </p>

          <div className="flex flex-col gap-3 rounded-2xl border border-[#2f4a35] bg-[#1a2a20] px-4 py-3">
            <div className="flex items-center gap-3">
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 text-primary"
              >
                <path d="M6 8h10v10a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" />
                <path d="M16 11h2a2 2 0 0 1 0 4h-2" />
                <path d="M7 8a3 3 0 0 1 3-4 3 3 0 0 1 5 1 2.5 2.5 0 0 1 1 3" />
              </svg>
              <p className="text-sm leading-snug">
                <strong className="text-primary">
                  {t.vaCon}: {plato.cerveza}
                </strong>
                <br />
                <span className="text-muted-foreground">{t.vaConLargo}</span>
              </p>
            </div>
            {!plato.agotado && (
              <button
                type="button"
                aria-pressed={conCerveza}
                onClick={() => setConCerveza((v) => !v)}
                className={`flex min-h-11 items-center justify-between gap-3 rounded-full px-4 text-sm font-semibold transition ${
                  conCerveza
                    ? "bg-primary/15 text-primary ring-1 ring-primary/60"
                    : "border border-primary/60 text-primary hover:bg-primary/10"
                }`}
              >
                <span>
                  {conCerveza
                    ? `✓ ${plato.cerveza} ${t.cervezaAgregada}`
                    : `+ ${t.agregarCerveza} ${plato.cerveza}`}
                </span>
                <span className="font-normal">
                  {conCerveza ? t.quitar : `${t.pinta} · ${pesos(precioPinta)}`}
                </span>
              </button>
            )}
          </div>

          {!plato.agotado && (
            <fieldset className="flex flex-col gap-1">
              <legend className="mb-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                {t.adiciones}
              </legend>
              {ADICIONES.map((a) => (
                <label
                  key={a.id}
                  className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]"
                >
                  <input
                    type="checkbox"
                    checked={!!extras[a.id]}
                    onChange={() =>
                      setExtras((x) => ({ ...x, [a.id]: !x[a.id] }))
                    }
                    className="size-5 accent-[var(--primary)]"
                  />
                  <span className="flex-1">{a[lang]}</span>
                  <span className="text-muted-foreground">
                    + {pesos(a.precio)}
                  </span>
                </label>
              ))}
            </fieldset>
          )}

          {plato.agotado ? (
            <p className="flex min-h-[52px] items-center justify-center rounded-full border border-border/70 text-muted-foreground">
              {t.agotadoLargo}
            </p>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={agregar}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground hover:shadow-glow transition"
              >
                {t.agregarPedido} · {pesos(total)}
              </button>
              <a
                href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-11 inline-flex items-center px-3 text-sm text-primary underline-offset-4 hover:underline"
              >
                {t.soloEste}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
