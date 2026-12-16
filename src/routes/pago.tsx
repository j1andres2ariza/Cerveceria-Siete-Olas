import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PEDIDO_KEY } from "@/components/ArmaTuCaja";
import { pesos } from "@/lib/tienda";
import { consultarPedido, type EstadoPedido } from "@/lib/pago-bold";

// Página a la que Bold devuelve al cliente después de pagar.
// Bold agrega ?bold-order-id=...&bold-tx-status=... a la dirección.
// Ese estado puede no ser el definitivo. Si la base de datos está activa, la página
// muestra el estado guardado (confirmado por el aviso de Bold) en lugar del de la URL.

type Busqueda = { "bold-order-id"?: string; "bold-tx-status"?: string };
type Pedido = {
  orderId: string;
  caja: string;
  detalle: string;
  entrega: string;
  total: number;
  nombre: string;
};

export const Route = createFileRoute("/pago")({
  validateSearch: (s: Record<string, unknown>): Busqueda => ({
    "bold-order-id":
      typeof s["bold-order-id"] === "string" ? s["bold-order-id"] : undefined,
    "bold-tx-status":
      typeof s["bold-tx-status"] === "string" ? s["bold-tx-status"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Estado de tu pago — Siete Olas" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Pago,
});

const ESTADOS: Record<string, { titulo: string; texto: string; ok?: boolean }> =
  {
    approved: {
      titulo: "¡Pago aprobado!",
      texto:
        "Gracias por tu compra. Te escribimos por WhatsApp para coordinar la entrega.",
      ok: true,
    },
    rejected: {
      titulo: "El pago no se aprobó",
      texto:
        "Puedes intentarlo de nuevo con otro medio de pago o pedir por WhatsApp.",
    },
    failed: {
      titulo: "El pago no se completó",
      texto:
        "Hubo un problema con el pago. Puedes intentarlo de nuevo o pedir por WhatsApp.",
    },
    pending: {
      titulo: "Tu pago está en proceso",
      texto:
        "Bold todavía está confirmando el pago. Te avisamos apenas quede listo.",
    },
    processing: {
      titulo: "Tu pago está en proceso",
      texto:
        "Bold todavía está confirmando el pago. Te avisamos apenas quede listo.",
    },
  };

// Estado guardado en la base de datos → mensaje de la URL equivalente
const DESDE_BASE: Record<string, string> = {
  pagado: "approved",
  despachado: "approved",
  rechazado: "rejected",
  anulado: "rejected",
  cancelado: "rejected",
  pendiente: "pending",
};

function Pago() {
  const s = Route.useSearch();
  const orderId = s["bold-order-id"];
  const [real, setReal] = useState<EstadoPedido>(null);
  useEffect(() => {
    if (!orderId) return;
    let vivo = true;
    let intentos = 0;
    const revisar = async () => {
      try {
        const r = await consultarPedido({ data: { orderId } });
        if (!vivo) return;
        setReal(r);
        // Mientras siga pendiente, vuelve a preguntar unas veces (Bold puede tardar)
        if (r?.estado === "pendiente" && ++intentos < 8)
          setTimeout(revisar, 5000);
      } catch {
        /* sin base de datos o pedido no encontrado: se usa el estado de la URL */
      }
    };
    void revisar();
    return () => {
      vivo = false;
    };
  }, [orderId]);
  const clave = real
    ? DESDE_BASE[real.estado]
    : (s["bold-tx-status"] ?? "").toLowerCase();
  const estado = ESTADOS[clave] ?? {
    titulo: "Revisando tu pago",
    texto:
      "Si ya pagaste, envíanos el número de pedido por WhatsApp y lo confirmamos.",
  };
  const [pedido, setPedido] = useState<Pedido | null>(null);
  useEffect(() => {
    try {
      const p = JSON.parse(
        localStorage.getItem(PEDIDO_KEY) ?? "null",
      ) as Pedido | null;
      if (p && (!orderId || p.orderId === orderId)) setPedido(p);
    } catch {
      /* sin pedido guardado */
    }
  }, [orderId]);

  const msg = `Hola Siete Olas, hice un pedido en la web.\nPedido: ${orderId ?? pedido?.orderId ?? "—"}\nEstado: ${real?.estado ?? s["bold-tx-status"] ?? "sin dato"}${
    pedido
      ? `\n${pedido.caja}: ${pedido.detalle}\nEntrega: ${pedido.entrega}\nTotal: ${pesos(pedido.total)}\nA nombre de: ${pedido.nombre}`
      : ""
  }`;

  return (
    <main className="min-h-screen bg-background text-foreground grid place-items-center px-6 py-24">
      <div className="w-full max-w-lg rounded-3xl border border-border/60 bg-card p-8 md:p-10 text-center">
        <div
          className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-3xl ${estado.ok ? "bg-primary text-primary-foreground" : "bg-foreground/10"}`}
        >
          {estado.ok ? "✓" : "…"}
        </div>
        <h1 className="mt-6 font-display text-3xl md:text-4xl font-bold">
          {estado.titulo}
        </h1>
        <p className="mt-3 text-muted-foreground">{estado.texto}</p>
        {(orderId || pedido) && (
          <div className="mt-6 rounded-2xl bg-background/60 p-4 text-left text-sm">
            <p>
              <span className="text-muted-foreground">Pedido:</span>{" "}
              {orderId ?? pedido?.orderId}
            </p>
            {pedido && (
              <>
                <p className="mt-1">
                  <span className="text-muted-foreground">{pedido.caja}:</span>{" "}
                  {pedido.detalle}
                </p>
                <p className="mt-1">
                  <span className="text-muted-foreground">Entrega:</span>{" "}
                  {pedido.entrega}
                </p>
                <p className="mt-1">
                  <span className="text-muted-foreground">Total:</span>{" "}
                  {pesos(pedido.total)}
                </p>
              </>
            )}
          </div>
        )}
        <div className="mt-8 flex flex-col gap-3">
          <a
            href={`https://wa.me/573235981754?text=${encodeURIComponent(msg)}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-primary px-6 py-3.5 font-semibold text-primary-foreground hover:shadow-glow transition"
          >
            Enviar mi pedido por WhatsApp
          </a>
          <Link
            to="/"
            hash="tienda"
            className="rounded-full border border-border/60 px-6 py-3.5 font-semibold hover:bg-foreground/5 transition"
          >
            Volver a la tienda
          </Link>
        </div>
      </div>
    </main>
  );
}
