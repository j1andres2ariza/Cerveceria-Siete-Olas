// Aplica un aviso de Bold a un pedido de la base de datos. SOLO SERVIDOR.
import { db } from "./db";
import type { AvisoBold } from "./bold";

const NUEVO_ESTADO: Record<string, string> = {
  SALE_APPROVED: "pagado",
  SALE_REJECTED: "rechazado",
  VOID_APPROVED: "anulado",
};

/**
 * Guarda el aviso (una sola vez por id) y actualiza el pedido si corresponde.
 * Revisa que el monto y la moneda coincidan con el pedido antes de marcarlo pagado.
 * Devuelve un texto corto con lo que pasó.
 */
export async function aplicarAvisoBold(aviso: AvisoBold): Promise<string> {
  const base = db();
  if (!base) return "sin base de datos";
  const referencia = aviso.data?.metadata?.reference ?? null;
  const total = aviso.data?.amount?.total ?? null;
  const moneda = aviso.data?.amount?.currency ?? null;

  const { error: errAviso } = await base.from("eventos_bold").insert({
    id: aviso.id,
    tipo: aviso.type,
    payment_id: aviso.data?.payment_id ?? aviso.subject ?? null,
    referencia,
    monto: total,
    moneda,
    payload: aviso,
  });
  if (errAviso) {
    if (errAviso.code === "23505") return "aviso repetido"; // ya lo teníamos
    throw new Error(`No se pudo guardar el aviso: ${errAviso.message}`);
  }

  const marcar = (detalle: string, procesado = false) =>
    base
      .from("eventos_bold")
      .update({ detalle, procesado })
      .eq("id", aviso.id)
      .then(() => detalle);

  const estado = NUEVO_ESTADO[aviso.type];
  if (!estado) return marcar(`tipo ${aviso.type} sin acción`);
  if (!referencia) return marcar("aviso sin referencia");

  const { data: pedido, error } = await base
    .from("pedidos")
    .select("order_id,total,estado")
    .eq("order_id", referencia)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!pedido) return marcar("pedido no encontrado");

  if (estado === "pagado") {
    if (moneda !== "COP" || Number(total) !== Number(pedido.total))
      return marcar(
        `monto no coincide: recibido ${total} ${moneda}, esperado ${pedido.total} COP`,
      );
    if (pedido.estado === "despachado")
      return marcar("pedido ya despachado", true);
  }
  // Un rechazo no borra un pago ya aprobado (Bold puede enviar avisos fuera de orden)
  if (estado === "rechazado" && pedido.estado !== "pendiente")
    return marcar(`rechazo ignorado: el pedido ya está ${pedido.estado}`, true);

  const cambios: Record<string, unknown> = {
    estado,
    bold_payment_id: aviso.data?.payment_id ?? aviso.subject ?? null,
    metodo_pago: aviso.data?.payment_method ?? null,
  };
  if (estado === "pagado") cambios.pagado_en = new Date().toISOString();
  const { error: errUpd } = await base
    .from("pedidos")
    .update(cambios)
    .eq("order_id", referencia);
  if (errUpd) throw new Error(errUpd.message);
  return marcar(`pedido ${referencia} → ${estado}`, true);
}
