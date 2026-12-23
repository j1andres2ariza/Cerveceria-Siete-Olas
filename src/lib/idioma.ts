// ─────────────────────────────────────────────────────────────────────────────
// Idioma de la web (español / inglés), compartido por la portada y /menu.
// Se recuerda en el navegador. Si el visitante nunca eligió, se usa el idioma
// de su teléfono o computador (español si empieza por "es"; si no, inglés).
// El servidor siempre dibuja la página en español y el navegador la cambia.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useSyncExternalStore } from "react";

export type Idioma = "es" | "en";

const CLAVE = "siete-olas:idioma";
let actual: Idioma | null = null;
const oyentes = new Set<() => void>();

function leer(): Idioma {
  if (actual) return actual;
  try {
    const g = localStorage.getItem(CLAVE);
    if (g === "es" || g === "en") return (actual = g);
  } catch {
    /* sin almacenamiento */
  }
  actual = navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
  return actual;
}

export function cambiarIdioma(l: Idioma) {
  actual = l;
  try {
    localStorage.setItem(CLAVE, l);
  } catch {
    /* sin almacenamiento: dura mientras la página esté abierta */
  }
  oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
  oyentes.add(f);
  return () => {
    oyentes.delete(f);
  };
}

/** Idioma actual. Además mantiene <html lang> al día. */
export function useIdioma(): Idioma {
  const lang = useSyncExternalStore(suscribir, leer, () => "es" as const);
  useEffect(() => {
    document.documentElement.lang = lang === "es" ? "es-CO" : "en";
  }, [lang]);
  return lang;
}

/** Botón ES | EN */
export const IDIOMAS: Idioma[] = ["es", "en"];
