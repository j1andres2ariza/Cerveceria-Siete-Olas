// ─────────────────────────────────────────────────────────────────────────────
// Conexión a la base de datos (Supabase). SOLO SERVIDOR.
//
// Variables de entorno (Supabase → Project Settings → API):
//   SUPABASE_URL               https://xxxx.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY  llave "service_role" (secreta: salta la seguridad por filas)
//
// Si faltan, db() devuelve null y la web sigue funcionando sin guardar datos.
// ─────────────────────────────────────────────────────────────────────────────
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;
let claveCliente = "";

export function db(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const llave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !llave) return null;
  const clave = `${url}|${llave}`;
  if (!cliente || clave !== claveCliente) {
    cliente = createClient(url, llave, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    claveCliente = clave;
  }
  return cliente;
}

export function dbConfigurada() {
  return Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}
