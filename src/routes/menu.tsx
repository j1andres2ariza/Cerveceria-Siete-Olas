// Página del menú digital: https://cerveceriasieteolas.com/menu
// Con ?mesa=7 (QR de las mesas) el pedido por WhatsApp incluye la mesa.
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect } from "react";
import { MenuDigital } from "@/components/MenuDigital";
import { obtenerAjustesMenu } from "@/lib/menu-ajustes";
import { CARTA_PIRPOS, FOTOS, MENU_PAGINA_ACTIVA } from "@/lib/menu";

type Busqueda = { mesa?: string };

export const Route = createFileRoute("/menu")({
  validateSearch: (s: Record<string, unknown>): Busqueda => {
    const mesa = String(s.mesa ?? "")
      .replace(/[^0-9A-Za-z-]/g, "")
      .slice(0, 6);
    return mesa ? { mesa } : {};
  },
  // Página apagada (MENU_PAGINA_ACTIVA en src/lib/menu.ts): va a la carta de Pirpos
  beforeLoad: () => {
    if (!MENU_PAGINA_ACTIVA) throw redirect({ href: CARTA_PIRPOS });
  },
  loader: () => obtenerAjustesMenu(),
  staleTime: 60_000,
  head: () => ({
    meta: [
      { title: "Menú · Siete Olas Cervecería Artesanal · Santa Marta" },
      {
        name: "description",
        content:
          "Menú de Siete Olas en Santa Marta: ceviches, langostinos, parrilla, arroces y burgers para acompañar nuestras cervezas artesanales. Precios y pedidos por WhatsApp.",
      },
      {
        property: "og:title",
        content: "Menú · Siete Olas Cervecería Artesanal",
      },
      {
        property: "og:description",
        content: "Sabores del Caribe para acompañar tu cerveza.",
      },
      {
        property: "og:image",
        content: `https://cerveceriasieteolas.com${FOTOS.ceviche.grande}`,
      },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "https://cerveceriasieteolas.com/menu" }],
  }),
  component: PaginaMenu,
});

function PaginaMenu() {
  const ajustes = Route.useLoaderData();
  const { mesa } = Route.useSearch();

  // Guarda el menú en el teléfono para verlo sin señal (public/sw.js)
  useEffect(() => {
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return <MenuDigital ajustes={ajustes} mesa={mesa} />;
}
