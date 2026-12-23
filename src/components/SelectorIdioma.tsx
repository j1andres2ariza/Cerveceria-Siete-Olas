// Botón ES | EN (portada y /menu). El idioma se recuerda en el navegador.
import { IDIOMAS, cambiarIdioma, useIdioma } from "@/lib/idioma";

export function SelectorIdioma({ className = "" }: { className?: string }) {
  const lang = useIdioma();
  return (
    <div
      role="group"
      aria-label="Idioma / Language"
      className={`flex rounded-full border border-border/70 p-[3px] ${className}`}
    >
      {IDIOMAS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          aria-label={l === "es" ? "Español" : "English"}
          onClick={() => cambiarIdioma(l)}
          className={`min-h-9 min-w-11 rounded-full text-[13px] font-semibold transition ${
            lang === l
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
