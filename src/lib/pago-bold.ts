// ─────────────────────────────────────────────────────────────────────────────
// PAGO CON BOLD (pasarela colombiana)
//
// Esta función corre SOLO en el servidor. Recalcula la caja y el precio, crea un
// número de pedido y firma el cobro con la llave secreta de Bold. La llave secreta
// nunca llega al navegador.
//
// Variables de entorno necesarias (llaves en bold.co → Integraciones →
// Llaves de integración → Botón de pagos):
//   BOLD_API_KEY      llave de identidad (pública)
//   BOLD_SECRET_KEY   llave secreta (privada)
// Usa primero las llaves de PRUEBA; cuando todo funcione, cambia a las de producción.
// Si faltan, la página ofrece enviar el pedido por WhatsApp en lugar de pagar.
//
// Si la base de datos está configurada (SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY),
// cada pedido se guarda como "pendiente" antes de pagar, y el aviso de Bold
// (src/routes/api/bold/webhook.ts) lo pasa a "pagado".
// ─────────────────────────────────────────────────────────────────────────────
import { createServerFn } from "@tanstack/react-start";
import {
  CAJAS,
  ENTREGAS,
  resumenCaja,
  totalPedido,
  validarCaja,
  type Cantidades,
  type Entrega,
  type TipoCaja,
  PAGO_BOLD_ACTIVO,
} from "@/lib/tienda";
import { beers } from "@/lib/cervezas";
import { db } from "@/server/db";
import { sha256Hex } from "@/server/cripto";
import { consultarBoldPorReferencia } from "@/server/bold";
import { aplicarAvisoBold } from "@/server/pedidos";

export type PedidoInput = {
  tipo: TipoCaja;
  cantidades: Cantidades;
  entrega: Entrega;
  cliente: {
    nombre: string;
    celular: string;
    correo: string;
    direccion: string;
    notas: string;
  };
  mayorDeEdad: boolean;
  aceptaDatos: boolean;
};

export type PagoPreparado =
  | { configurado: false; motivo: string }
  | {
      configurado: true;
      orderId: string;
      amount: string;
      currency: "COP";
      apiKey: string;
      integritySignature: string;
      description: string;
      extraData1: string;
      extraData2: string;
      customerData: string;
      billingAddress: string;
    };

const limpiar = (s: unknown, max: number) =>
  String(s ?? "")
    .replace(/[<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

function validarEntrada(d: unknown): PedidoInput {
  const x = (d ?? {}) as Partial<PedidoInput>;
  if (x.tipo !== "six" && x.tipo !== "x24")
    throw new Error("Tipo de caja no válido.");
  if (!x.entrega || !(x.entrega in ENTREGAS))
    throw new Error("Forma de entrega no válida.");
  const cantidades: Cantidades = {};
  for (const b of beers) {
    const n = Number((x.cantidades ?? {})[b.id] ?? 0);
    if (n) cantidades[b.id] = n;
  }
  const c = (x.cliente ?? {}) as PedidoInput["cliente"];
  return {
    tipo: x.tipo,
    entrega: x.entrega,
    cantidades,
    mayorDeEdad: x.mayorDeEdad === true,
    aceptaDatos: x.aceptaDatos === true,
    cliente: {
      nombre: limpiar(c.nombre, 80),
      celular: limpiar(c.celular, 20).replace(/[^\d]/g, ""),
      correo: limpiar(c.correo, 120),
      direccion: limpiar(c.direccion, 150),
      notas: limpiar(c.notas, 200),
    },
  };
}

export const prepararPagoBold = createServerFn({ method: "POST" })
  .validator(validarEntrada)
  .handler(async ({ data }): Promise<PagoPreparado> => {
    // Reglas del pedido, revisadas otra vez en el servidor
    const errores = validarCaja(data.tipo, data.cantidades);
    if (errores.length) throw new Error(errores.join(" "));
    if (!data.mayorDeEdad)
      throw new Error("La venta de alcohol es solo para mayores de 18 años.");
    if (!data.aceptaDatos)
      throw new Error("Falta la autorización de tratamiento de datos.");
    const c = data.cliente;
    if (c.nombre.length < 3) throw new Error("Escribe tu nombre completo.");
    if (c.celular.length < 10) throw new Error("Escribe un celular válido.");
    if (!/^\S+@\S+\.\S+$/.test(c.correo))
      throw new Error("Escribe un correo válido.");
    if (data.entrega === "domicilio" && c.direccion.length < 6)
      throw new Error("Escribe la dirección de entrega.");

    const apiKey = process.env.BOLD_API_KEY;
    const secret = process.env.BOLD_SECRET_KEY;
    if (!PAGO_BOLD_ACTIVO || !apiKey || !secret) {
      return {
        configurado: false,
        motivo: "El pago en línea todavía no está activado.",
      };
    }

    const total = totalPedido(data.tipo, data.entrega);
    if (total === null)
      throw new Error(
        "Esta caja todavía no tiene precio. Pídela por WhatsApp y te confirmamos el valor.",
      );
    const amount = String(total);
    const orderId = `SO-${Date.now()}-${crypto.randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()}`;
    const caja = CAJAS[data.tipo];
    const description = limpiar(
      `${caja.nombre} Siete Olas: ${resumenCaja(data.cantidades)}`,
      100,
    );
    // Sabores en forma corta (máx. 60 caracteres) para verlos en el panel de Bold
    const extraData1 = limpiar(
      beers
        .filter((b) => data.cantidades[b.id])
        .map((b) => `${b.id.slice(0, 3).toUpperCase()}${data.cantidades[b.id]}`)
        .join(" "),
      60,
    );
    const extraData2 = limpiar(`${ENTREGAS[data.entrega].nombre}`, 60);

    // Guarda el pedido antes de cobrar, para que ningún pago quede sin registro
    const base = db();
    if (base) {
      const envio = ENTREGAS[data.entrega].costo ?? 0;
      const { error } = await base.from("pedidos").insert({
        order_id: orderId,
        tipo_caja: data.tipo,
        cantidades: data.cantidades,
        resumen: resumenCaja(data.cantidades),
        entrega: data.entrega,
        direccion: data.entrega === "domicilio" ? c.direccion : null,
        nombre: c.nombre,
        celular: c.celular,
        correo: c.correo,
        notas: c.notas || null,
        subtotal: Number(amount) - envio,
        envio,
        total: Number(amount),
      });
      if (error) {
        console.error("No se pudo guardar el pedido", error);
        throw new Error(
          "No pudimos registrar tu pedido. Intenta de nuevo en un momento.",
        );
      }
    }

    return {
      configurado: true,
      orderId,
      amount,
      currency: "COP",
      apiKey,
      // Fórmula de Bold: SHA-256 de {orderId}{amount}{currency}{llave secreta}
      integritySignature: await sha256Hex(`${orderId}${amount}COP${secret}`),
      description,
      extraData1,
      extraData2,
      customerData: JSON.stringify({
        email: c.correo,
        fullName: c.nombre,
        phone: c.celular,
        dialCode: "+57",
      }),
      billingAddress: JSON.stringify({
        address:
          data.entrega === "domicilio"
            ? c.direccion
            : ENTREGAS[data.entrega].detalle,
        city: "Santa Marta",
        state: "Magdalena",
        country: "CO",
      }),
    };
  });

export type EstadoPedido = {
  estado:
    | "pendiente"
    | "pagado"
    | "rechazado"
    | "anulado"
    | "despachado"
    | "cancelado";
  resumen: string;
  total: number;
  entrega: string;
} | null;

/**
 * Estado real de un pedido según la base de datos. Si sigue "pendiente", pregunta
 * a Bold por si el aviso todavía no llegó. Solo devuelve datos no sensibles.
 */
export const consultarPedido = createServerFn({ method: "GET" })
  .validator((d: unknown) => {
    const id = String((d as { orderId?: unknown })?.orderId ?? "");
    if (!/^SO-\d{10,16}-[A-Z0-9]{3,8}$/.test(id))
      throw new Error("Pedido no válido.");
    return { orderId: id };
  })
  .handler(async ({ data }): Promise<EstadoPedido> => {
    const base = db();
    if (!base) return null;
    const leer = () =>
      base
        .from("pedidos")
        .select("estado,resumen,total,entrega")
        .eq("order_id", data.orderId)
        .maybeSingle();
    let { data: p } = await leer();
    if (p?.estado === "pendiente") {
      try {
        for (const aviso of await consultarBoldPorReferencia(data.orderId)) {
          await aplicarAvisoBold(aviso);
        }
        ({ data: p } = await leer());
      } catch (e) {
        console.error("Consulta a Bold falló", e);
      }
    }
    if (!p) return null;
    return {
      estado: p.estado,
      resumen: p.resumen,
      total: p.total,
      entrega: ENTREGAS[p.entrega as Entrega]?.nombre ?? p.entrega,
    };
  });
