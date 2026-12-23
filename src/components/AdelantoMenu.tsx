// ─────────────────────────────────────────────────────────────────────────────
// Adelanto del menú en la página principal (sección Cocina): los platos
// marcados como "Más pedidos" con foto y precio, botones de categoría que
// llevan a /menu (si está encendida) y la misma ficha del plato del menú, con pedido por WhatsApp.
// Platos, precios y "Más pedidos" salen de src/lib/menu.ts y del panel /admin.
// ─────────────────────────────────────────────────────────────────────────────
import { useMemo, useState } from "react";
import { FichaPlato, FotoPlato } from "@/components/MenuDigital";
import { BarraPedido } from "@/components/PedidoMenu";
import { useIdioma } from "@/lib/idioma";
import {
  CATEGORIAS,
  ENLACE_MENU,
  MENU_PAGINA_ACTIVA,
  aplicarAjustes,
  pesos,
  precioPinta,
  type AjustesMenu,
} from "@/lib/menu";

const MAXIMO = 6;

const TX = {
  es: {
    tag: "Cocina",
    titulo1: "Sabores del Caribe",
    titulo2: "para tu cerveza.",
    intro:
      "Los más pedidos de la casa. Toca uno para ver detalles y agregarlo a tu pedido.",
    completo: (n: number) =>
      MENU_PAGINA_ACTIVA
        ? `Ver el menú completo · ${n} platos`
        : "Ver la carta completa",
    categorias: "Categorías del menú",
    vaCon: "Va con",
    precios: "Precios en pesos colombianos, sujetos a cambios.",
  },
  en: {
    tag: "Kitchen",
    titulo1: "Caribbean flavors",
    titulo2: "for your beer.",
    intro:
      "The house favorites. Tap one for details and to add it to your order.",
    completo: (n: number) =>
      MENU_PAGINA_ACTIVA
        ? `See the full menu · ${n} dishes`
        : "See the full menu",
    categorias: "Menu categories",
    vaCon: "Pairs with",
    precios: "Prices in Colombian pesos, subject to change.",
  },
};

export function AdelantoMenu({ ajustes }: { ajustes: AjustesMenu }) {
  const lang = useIdioma();
  const tx = TX[lang];
  const platos = useMemo(() => aplicarAjustes(ajustes), [ajustes]);
  const pinta = precioPinta(ajustes);
  // La carta de Pirpos se abre en otra pestaña
  const externo = MENU_PAGINA_ACTIVA
    ? {}
    : { target: "_blank", rel: "noopener noreferrer" };
  const [selId, setSelId] = useState<string | null>(null);
  const destacados = platos
    .filter((p) => p.destacado && p.foto && !p.agotado)
    .slice(0, MAXIMO);
  const categorias = CATEGORIAS.map((c) => ({
    ...c,
    n: platos.filter((p) => p.cat === c.id).length,
  })).filter((c) => c.n);
  const sel = platos.find((p) => p.id === selId) ?? null;

  return (
    <section id="cocina" className="py-24 md:py-32">
      <div className="mx-auto max-w-7xl md:px-6">
        <div className="flex flex-col gap-6 px-5 md:flex-row md:items-end md:justify-between md:px-0">
          <div className="max-w-2xl">
            <p className="mb-4 text-xs uppercase tracking-[0.3em] text-primary">
              {tx.tag}
            </p>
            <h2 className="font-display text-4xl font-bold leading-[1.05] md:text-6xl">
              {tx.titulo1}
              <br />
              <span className="italic font-normal">{tx.titulo2}</span>
            </h2>
            <p className="mt-5 text-lg text-muted-foreground">{tx.intro}</p>
          </div>
          <a
            href={ENLACE_MENU}
            {...externo}
            className="hidden shrink-0 items-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:shadow-glow md:inline-flex"
          >
            {tx.completo(platos.length)}
          </a>
        </div>

        {MENU_PAGINA_ACTIVA && (
          <nav
            aria-label={tx.categorias}
            className="mt-8 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {categorias.map((c) => (
              <a
                key={c.id}
                href={`/menu#menu-${c.id}`}
                className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-border/70 px-4 text-sm text-foreground/90 transition hover:border-primary"
              >
                {c[lang]}
                <span className="text-xs text-muted-foreground">{c.n}</span>
              </a>
            ))}
          </nav>
        )}

        <div className="mt-6 flex snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {destacados.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelId(p.id)}
              className="flex w-[260px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-border/60 bg-card text-left transition hover:border-primary/50 md:w-auto"
            >
              <FotoPlato
                plato={p}
                lang={lang}
                sizes="(min-width: 768px) 33vw, 260px"
                className="aspect-[4/3] w-full"
              />
              <span className="flex flex-col gap-1.5 px-4 pb-4 pt-3.5">
                <span className="flex items-baseline justify-between gap-2.5">
                  <span className="font-semibold leading-snug">
                    {p[lang].nombre}
                  </span>
                  <span className="shrink-0 font-semibold text-primary">
                    {pesos(p.precio)}
                  </span>
                </span>
                <span className="line-clamp-2 text-[13px] leading-snug text-muted-foreground">
                  {p[lang].desc.split(". ")[0].replace(/\.$/, "")}.
                </span>
                <span className="text-xs text-[#d9c08a]">
                  {tx.vaCon} {p.cerveza}
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="mt-8 px-5 md:hidden">
          <a
            href={ENLACE_MENU}
            {...externo}
            className="flex min-h-[52px] items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground"
          >
            {tx.completo(platos.length)}
          </a>
        </div>
        <p className="mt-4 px-5 text-center text-xs text-muted-foreground md:px-0 md:text-left">
          {tx.precios}
        </p>
      </div>

      {sel && (
        <FichaPlato
          plato={sel}
          lang={lang}
          precioPinta={pinta}
          onCerrar={() => setSelId(null)}
        />
      )}
      <BarraPedido platos={platos} lang={lang} precioPinta={pinta} />
    </section>
  );
}
