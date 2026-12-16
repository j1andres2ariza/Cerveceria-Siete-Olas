// ─────────────────────────────────────────────────────────────────────────────
// Aviso de pagos de Bold (webhook): POST https://cerveceriasieteolas.com/api/bold/webhook
//
// Configúralo en el panel de Bold → Integraciones → Webhooks con esta dirección.
// Bold espera un 200 en menos de 2 segundos; si no, reintenta hasta 5 veces.
// ─────────────────────────────────────────────────────────────────────────────
import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { firmaBoldValida, type AvisoBold } from "@/server/bold";
import { aplicarAvisoBold } from "@/server/pedidos";

export const Route = createFileRoute("/api/bold/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const cuerpo = await request.text();
        if (
          !(await firmaBoldValida(
            cuerpo,
            request.headers.get("x-bold-signature"),
          ))
        ) {
          return new Response("firma no válida", { status: 401 });
        }
        let aviso: AvisoBold;
        try {
          aviso = JSON.parse(cuerpo) as AvisoBold;
          if (!aviso?.id || !aviso?.type) throw new Error();
        } catch {
          return new Response("aviso no válido", { status: 400 });
        }
        try {
          const resultado = await aplicarAvisoBold(aviso);
          return Response.json({ ok: true, resultado });
        } catch (e) {
          // 500 hace que Bold reintente más tarde
          console.error("Webhook Bold", e);
          return new Response("error temporal", { status: 500 });
        }
      },
    },
  },
});
