// Utilidades criptográficas con Web Crypto (funcionan en Cloudflare y en Node).
const enc = new TextEncoder();

export function hex(buf: ArrayBuffer) {
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function sha256Hex(texto: string) {
  return hex(await crypto.subtle.digest("SHA-256", enc.encode(texto)));
}

export async function hmacHex(llave: string, mensaje: string) {
  // HMAC no acepta llaves de 0 bytes en Web Crypto; HMAC con llave vacía
  // equivale a una llave de un byte 0x00 (la llave se rellena con ceros).
  const bytes = llave.length ? enc.encode(llave) : new Uint8Array([0]);
  const k = await crypto.subtle.importKey(
    "raw",
    bytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(mensaje)));
}

/** Compara dos textos sin revelar por el tiempo cuánto se parecen. */
export function igualesSeguro(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export function base64Utf8(texto: string) {
  const bytes = enc.encode(texto);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}
