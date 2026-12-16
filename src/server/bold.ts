// ─────────────────────────────────────────────────────────────────────────────
// Bold: verificación de avisos (webhook) y consulta de transacciones. SOLO SERVIDOR.
// Documentación: https://developers.bold.co/webhook
// ─────────────────────────────────────────────────────────────────────────────
import { base64Utf8, hmacHex, igualesSeguro } from "./cripto";

export type AvisoBold = {
  id: string;
  type:
    | "SALE_APPROVED"
    | "SALE_REJECTED"
    | "VOID_APPROVED"
    | "VOID_REJECTED"
    | string;
  subject?: string;
  time?: number | string;
  data?: {
    payment_id?: string;
    amount?: { currency?: string; total?: number };
    metadata?: { reference?: string | null };
    payment_method?: string;
    created_at?: string;
  };
};

/**
 * Bold firma cada aviso así: HMAC-SHA256 (en hexadecimal) del cuerpo crudo
 * codificado en Base64, usando la llave secreta. En modo pruebas Bold firma con
 * una llave vacía; eso solo se acepta si BOLD_WEBHOOK_PRUEBAS=1.
 */
export async function firmaBoldValida(cuerpo: string, firma: string | null) {
  if (!firma) return false;
  const recibida = firma.trim().toLowerCase();
  const b64 = base64Utf8(cuerpo);
  const secreta = process.env.BOLD_SECRET_KEY;
  if (secreta && igualesSeguro(await hmacHex(secreta, b64), recibida))
    return true;
  if (
    process.env.BOLD_WEBHOOK_PRUEBAS === "1" &&
    igualesSeguro(await hmacHex("", b64), recibida)
  )
    return true;
  return false;
}

/**
 * Consulta a Bold los avisos de una referencia (order_id). Bold recomienda usarla
 * solo como respaldo cuando el webhook no llegó.
 */
export async function consultarBoldPorReferencia(
  referencia: string,
): Promise<AvisoBold[]> {
  const apiKey = process.env.BOLD_API_KEY;
  if (!apiKey) return [];
  const url = `https://integrations.api.bold.co/payments/webhook/notifications/${encodeURIComponent(
    referencia,
  )}?is_external_reference=true`;
  const r = await fetch(url, {
    headers: { Authorization: `x-api-key ${apiKey}` },
  });
  if (!r.ok) return [];
  const j = (await r.json().catch(() => null)) as {
    notifications?: AvisoBold[];
  } | null;
  return j?.notifications ?? [];
}
