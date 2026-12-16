// ─────────────────────────────────────────────────────────────────────────────
// Sesión del panel de administración (/admin). SOLO SERVIDOR.
//
// Variable de entorno:
//   ADMIN_PASSWORD   contraseña del panel (mínimo 12 caracteres)
// Cambiar la contraseña cierra todas las sesiones abiertas.
// ─────────────────────────────────────────────────────────────────────────────
import {
  deleteCookie,
  getCookie,
  getRequestUrl,
  setCookie,
} from "@tanstack/react-start/server";
import { hmacHex, igualesSeguro, sha256Hex } from "./cripto";

const COOKIE = "so_admin";
const DURACION_S = 12 * 60 * 60; // 12 horas

function contrasena() {
  const c = process.env.ADMIN_PASSWORD ?? "";
  return c.length >= 12 ? c : null;
}

async function llaveSesion(c: string) {
  return sha256Hex(`siete-olas-sesion:${c}`);
}

export function panelConfigurado() {
  return contrasena() !== null;
}

export async function iniciarSesion(intento: string) {
  const c = contrasena();
  if (!c) return false;
  // Compara huellas de igual largo para no revelar nada por el tiempo
  const ok = igualesSeguro(await sha256Hex(intento), await sha256Hex(c));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800)); // frena intentos repetidos
    return false;
  }
  const vence = Math.floor(Date.now() / 1000) + DURACION_S;
  const firma = await hmacHex(await llaveSesion(c), String(vence));
  setCookie(COOKIE, `${vence}.${firma}`, {
    httpOnly: true,
    // Solo por https (en el computador local se permite http)
    secure: getRequestUrl().protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: DURACION_S,
  });
  return true;
}

export function cerrarSesion() {
  deleteCookie(COOKIE, { path: "/" });
}

export async function sesionValida() {
  const c = contrasena();
  const valor = getCookie(COOKIE);
  if (!c || !valor) return false;
  const [vence, firma] = valor.split(".");
  if (!vence || !firma || Number(vence) < Date.now() / 1000) return false;
  return igualesSeguro(await hmacHex(await llaveSesion(c), vence), firma);
}

export async function exigirSesion() {
  if (!(await sesionValida()))
    throw new Error("Sesión vencida. Vuelve a entrar.");
}
