import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cervezaEnIdioma, type Beer } from "@/lib/cervezas";
import { useIdioma, type Idioma } from "@/lib/idioma";

/*
  Desfile de botellas: al bajar por la página, las cervezas se deslizan de una en una.
  La que queda al centro se ve grande y nítida; las de los lados, pequeñas, giradas y desenfocadas.

  Está hecho para que cambiar las fotos no rompa nada:
  - cada foto se muestra completa (object-contain) dentro de un marco de tamaño fijo,
    así que da igual su tamaño o proporción;
  - los bordes de la foto se funden con el fondo, sirve con fondo oscuro o transparente;
  - el color de la luz sale de beer.color o, si no hay, se calcula de la foto;
  - funciona con cualquier número de cervezas.
  No usa librerías extra: solo React y CSS.
*/

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
// Parte del recorrido que queda quieta al principio y al final (para entrar y salir con calma)
const LEAD = 0.08;
const FALLBACK = "#efa831";

const TXT = {
  es: {
    alcohol: "de alcohol",
    alc: "alc.",
    anterior: "Cerveza anterior",
    siguiente: "Cerveza siguiente",
    ver: "Ver",
    botella: "Botella de cerveza artesanal",
  },
  en: {
    alcohol: "ABV",
    alc: "ABV",
    anterior: "Previous beer",
    siguiente: "Next beer",
    ver: "Show",
    botella: "Bottle of craft beer",
  },
} satisfies Record<Idioma, Record<string, string>>;

/** Aclara y aviva un color medio para que sirva como luz; si es casi gris, usa el ámbar de la marca. */
function vivid(r: number, g: number, b: number) {
  const R = r / 255,
    G = g / 255,
    B = b / 255;
  const max = Math.max(R, G, B),
    min = Math.min(R, G, B),
    d = max - min;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (s < 0.2) return FALLBACK;
  let h = 0;
  if (d)
    h =
      max === R
        ? ((G - B) / d) % 6
        : max === G
          ? (B - R) / d + 2
          : (R - G) / d + 4;
  return `hsl(${Math.round((h * 60 + 360) % 360)} ${Math.round(Math.max(s, 0.65) * 100)}% 55%)`;
}

/**
 * Lee cada foto una vez para saber:
 * - si tiene fondo transparente (botella recortada): entonces no se le funden los bordes;
 * - el color de la luz, si la cerveza no trae beer.color.
 */
function useBeerLooks(beers: Beer[]) {
  const [colors, setColors] = useState(() =>
    beers.map((b) => b.color ?? FALLBACK),
  );
  const [cutout, setCutout] = useState(() => beers.map(() => false));
  useEffect(() => {
    let alive = true;
    setColors(beers.map((b) => b.color ?? FALLBACK));
    setCutout(beers.map(() => false));
    beers.forEach((b, i) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = 40;
          c.height = 60;
          const ctx = c.getContext("2d", { willReadFrequently: true });
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, 40, 60);
          // esquinas transparentes = foto recortada
          const corners = [
            ctx.getImageData(0, 0, 1, 1),
            ctx.getImageData(39, 0, 1, 1),
            ctx.getImageData(0, 59, 1, 1),
            ctx.getImageData(39, 59, 1, 1),
          ];
          if (alive && corners.filter((c) => c.data[3] < 20).length >= 3)
            setCutout((prev) => prev.map((p, j) => (j === i ? true : p)));
          if (b.color) return;
          // zona central-baja, donde suele estar la etiqueta; pesan más los tonos vivos y claros
          const { data } = ctx.getImageData(16, 27, 8, 20);
          let r = 0,
            g = 0,
            bl = 0,
            w = 0;
          for (let k = 0; k < data.length; k += 4) {
            const R = data[k],
              G = data[k + 1],
              B = data[k + 2];
            const max = Math.max(R, G, B),
              min = Math.min(R, G, B);
            if (max < 50) continue; // ignora el fondo oscuro
            const s = (max - min) / max,
              v = max / 255,
              q = s * s * v ** 4;
            r += R * q;
            g += G * q;
            bl += B * q;
            w += q;
          }
          if (!w || !alive) return;
          const hex = vivid(r / w, g / w, bl / w);
          setColors((prev) => prev.map((p, j) => (j === i ? hex : p)));
        } catch {
          /* si la foto no se puede leer, se queda el color por defecto */
        }
      };
      img.src = b.image;
    });
    return () => {
      alive = false;
    };
  }, [beers]);
  return { colors, cutout };
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return reduced;
}

const fadeEdges: React.CSSProperties = {
  maskImage:
    "linear-gradient(to right, transparent 12%, #000 34%, #000 66%, transparent 88%), linear-gradient(to bottom, transparent 1%, #000 9%, #000 80%, transparent 98%)",
  WebkitMaskImage:
    "linear-gradient(to right, transparent 12%, #000 34%, #000 66%, transparent 88%), linear-gradient(to bottom, transparent 1%, #000 9%, #000 80%, transparent 98%)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
};

export function BeerParade({ beers: originales }: { beers: Beer[] }) {
  const lang = useIdioma();
  const tx = TXT[lang];
  const beers = useMemo(
    () => originales.map((b) => cervezaEnIdioma(b, lang)),
    [originales, lang],
  );
  const N = beers.length;
  const reduced = useReducedMotion();
  const { colors, cutout } = useBeerLooks(originales);
  const wrap = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const f = useRef(0);
  const focusRef = useRef(0);
  const [focus, setFocus] = useState(0);
  const [dims, setDims] = useState({ W: 340, H: 520, gap: 240 });

  // Tamaños según la pantalla
  useEffect(() => {
    const measure = () => {
      const vw = window.innerWidth,
        vh = window.innerHeight,
        wide = vw >= 768;
      const H = Math.round(
        wide ? Math.min(vh * 0.52, 520) : Math.min(vh * 0.46, 400),
      );
      const W = Math.round(H * 0.66);
      const gap = Math.round(wide ? Math.min(vw * 0.17, W * 0.95) : vw * 0.42);
      setDims({ W, H, gap });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Pinta cada botella según la posición del desfile (f va de 0 a N-1)
  const paint = useCallback(
    (v: number) => {
      items.current.forEach((el, i) => {
        if (!el) return;
        const d = i - v;
        const ad = Math.min(Math.abs(d), 2.6);
        el.style.transform = `translate3d(${(d * dims.gap).toFixed(1)}px,0,${(-ad * 160).toFixed(0)}px) rotateY(${clamp(-d * 14, -35, 35).toFixed(1)}deg) scale(${(1.06 - ad * 0.2).toFixed(3)})`;
        el.style.opacity = clamp(1 - (ad - 2.2), 0, 1).toFixed(2);
        el.style.filter =
          ad < 0.25
            ? "none"
            : `blur(${(ad * 1.6).toFixed(1)}px) brightness(${(1 - ad * 0.22).toFixed(2)})`;
        el.style.zIndex = String(20 - Math.round(ad * 4));
      });
    },
    [dims.gap],
  );

  const scrollRange = () => {
    const el = wrap.current;
    if (!el) return null;
    const top = el.getBoundingClientRect().top + window.scrollY;
    return { top, total: Math.max(1, el.offsetHeight - window.innerHeight) };
  };

  // Lee el scroll en cada cuadro, solo mientras la sección está en pantalla
  useEffect(() => {
    if (reduced || !wrap.current) return;
    let raf = 0;
    let visible = false;
    const tick = () => {
      const r = scrollRange();
      if (r) {
        const p = clamp((window.scrollY - r.top) / r.total, 0, 1);
        const target =
          clamp((p - LEAD) / (1 - 2 * LEAD), 0, 1) * Math.max(N - 1, 0);
        f.current += (target - f.current) * 0.14;
        if (Math.abs(target - f.current) < 0.0005) f.current = target;
        paint(f.current);
        const idx = clamp(Math.round(f.current), 0, N - 1);
        if (idx !== focusRef.current) {
          focusRef.current = idx;
          setFocus(idx);
        }
      }
      if (visible) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(tick);
    });
    io.observe(wrap.current);
    paint(f.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [N, paint, reduced]);

  const goTo = (i: number) => {
    const r = scrollRange();
    if (!r) return;
    const t = N > 1 ? i / (N - 1) : 0;
    window.scrollTo({
      top: r.top + (LEAD + t * (1 - 2 * LEAD)) * r.total + 2,
      behavior: "smooth",
    });
  };

  // Deslizar con el dedo hacia los lados también cambia de cerveza
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) =>
    (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY });
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const dx = e.changedTouches[0].clientX - s.x,
      dy = e.changedTouches[0].clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4)
      goTo(clamp(focus + (dx < 0 ? 1 : -1), 0, N - 1));
  };

  if (!N) return null;
  if (reduced) return <BeerGrid beers={beers} />;

  const beer = beers[focus];
  const color = colors[focus];

  return (
    <div
      ref={wrap}
      className="relative"
      style={{
        height: `${100 + Math.max(N - 1, 1) * 55}vh`,
        // fondo casi negro, como el de las fotos, para que sus bordes no se noten
        background:
          "linear-gradient(to bottom, transparent, #03080b 10%, #03080b 90%, transparent)",
      }}
    >
      {/* Para Google y lectores de pantalla: todas las cervezas en texto */}
      <ul className="sr-only">
        {beers.map((b) => (
          <li key={b.name}>
            {b.name}, {b.style}, {b.abv} {tx.alcohol}
            {b.ibu ? `, ${b.ibu} IBU` : ""}. {b.notes}
          </li>
        ))}
      </ul>

      <div
        className="sticky top-0 h-[100svh] overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* luz del color de la cerveza en foco */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[110px] transition-colors duration-700"
          style={{ backgroundColor: color }}
        />

        {/* nombre gigante detrás de la botella */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[9%] flex justify-center overflow-hidden"
          aria-hidden
        >
          <span
            key={beer.name}
            className="animate-[parade-name_0.6s_ease-out] whitespace-nowrap font-display font-black italic leading-none text-transparent"
            style={{
              fontSize: "clamp(80px, 18vw, 300px)",
              WebkitTextStroke: `1.5px color-mix(in oklab, ${color} 60%, transparent)`,
            }}
          >
            {beer.name}
          </span>
        </div>

        {/* botellas */}
        <div className="absolute inset-0 [perspective:1400px]" aria-hidden>
          <div className="absolute inset-0 [transform-style:preserve-3d]">
            {beers.map((b, i) => (
              <div
                key={b.name + i}
                ref={(el) => {
                  items.current[i] = el;
                }}
                onClick={() => i !== focus && goTo(i)}
                className={`absolute left-1/2 top-1/2 will-change-transform ${i !== focus ? "cursor-pointer" : ""}`}
                style={{
                  width: dims.W,
                  height: dims.H,
                  marginLeft: -dims.W / 2,
                  // botellas completas (con base): se suben un poco para no tapar la ficha
                  marginTop: -dims.H * 0.64,
                }}
              >
                <img
                  src={b.image}
                  alt=""
                  draggable={false}
                  loading={i < 3 ? "eager" : "lazy"}
                  decoding="async"
                  className="h-full w-full select-none object-contain"
                  style={
                    cutout[i]
                      ? { filter: "drop-shadow(0 30px 40px rgba(0,0,0,.55))" }
                      : fadeEdges
                  }
                />
              </div>
            ))}
          </div>
        </div>

        {/* ficha de la cerveza en foco */}
        <div className="absolute inset-x-0 bottom-[4vh] z-30 flex flex-col items-center px-6 text-center">
          <div
            key={beer.name}
            className="animate-[parade-card_0.45s_ease-out]"
            aria-live="polite"
          >
            <p className="text-xs uppercase tracking-[0.3em]" style={{ color }}>
              {String(focus + 1).padStart(2, "0")} /{" "}
              {String(N).padStart(2, "0")} · {beer.style}
            </p>
            <h3 className="mt-2 font-display text-4xl md:text-5xl font-bold italic leading-none">
              {beer.name}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {beer.abv} {tx.alc}
              {beer.ibu ? ` · ${beer.ibu} IBU` : ""}
            </p>
            <p className="mx-auto mt-3 max-w-md text-foreground/80 leading-relaxed">
              {beer.notes}
            </p>
          </div>

          {/* controles */}
          <div className="mt-5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => goTo(Math.max(0, focus - 1))}
              disabled={focus === 0}
              aria-label={tx.anterior}
              className="grid h-11 w-11 place-items-center rounded-full border border-foreground/25 transition hover:bg-foreground/10 disabled:opacity-30"
            >
              ←
            </button>
            <div className="flex items-center gap-1.5">
              {beers.map((b, i) => (
                <button
                  key={b.name + i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`${tx.ver} ${b.name}`}
                  aria-current={i === focus}
                  className="grid h-8 place-items-center px-0.5"
                >
                  <span
                    className="block h-1.5 rounded-full transition-all duration-300"
                    style={{
                      width: i === focus ? 26 : 8,
                      backgroundColor:
                        i === focus
                          ? color
                          : "color-mix(in oklab, currentColor 30%, transparent)",
                    }}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(Math.min(N - 1, focus + 1))}
              disabled={focus === N - 1}
              aria-label={tx.siguiente}
              className="grid h-11 w-11 place-items-center rounded-full border border-foreground/25 transition hover:bg-foreground/10 disabled:opacity-30"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Versión sin movimiento, para quien desactivó las animaciones en su dispositivo. */
function BeerGrid({ beers }: { beers: Beer[] }) {
  const tx = TXT[useIdioma()];
  return (
    <div className="mx-auto max-w-7xl px-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
      {beers.map((b, i) => (
        <article
          key={b.name + i}
          className="flex flex-col items-center text-center"
        >
          <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden border border-border/40 bg-background/40">
            <img
              src={b.image}
              alt={`${tx.botella} ${b.name}`}
              loading="lazy"
              className="h-full w-full object-contain p-6"
            />
            <span className="absolute top-4 left-4 font-display text-xs tracking-widest text-primary/80">
              {String(i + 1).padStart(2, "0")}
            </span>
          </div>
          <h3 className="mt-6 font-display text-2xl font-semibold">{b.name}</h3>
          <p className="mt-1 text-sm text-primary/90 uppercase tracking-widest">
            {b.style}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {b.abv}
            {b.ibu ? ` · ${b.ibu} IBU` : ""}
          </p>
          <p className="mt-4 text-muted-foreground leading-relaxed max-w-xs">
            {b.notes}
          </p>
        </article>
      ))}
    </div>
  );
}
