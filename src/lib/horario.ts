// ─────────────────────────────────────────────────────────────────────────────
// HORARIO de Siete Olas. Lo usan la sección "Visítanos" (tabla de horario) y el
// formulario de reservas (solo deja elegir horas en que el local está abierto).
// El servidor también lo revisa antes de guardar una reserva.
//
// Para cambiarlo: edita abre / cierra (formato 24 h, "HH:MM") o pon null si ese
// día está cerrado. Los días van de domingo (0) a sábado (6).
// ─────────────────────────────────────────────────────────────────────────────

export type Dia =
  | { es: string; en: string; abre: string; cierra: string }
  | {
      es: string;
      en: string;
      abre: null;
      cierra: null;
    };

export const HORARIO: Dia[] = [
  { es: "Domingo", en: "Sunday", abre: "11:30", cierra: "22:00" },
  { es: "Lunes", en: "Monday", abre: "17:30", cierra: "22:30" },
  { es: "Martes", en: "Tuesday", abre: "11:30", cierra: "22:00" },
  { es: "Miércoles", en: "Wednesday", abre: "11:30", cierra: "22:00" },
  { es: "Jueves", en: "Thursday", abre: "10:30", cierra: "22:00" },
  { es: "Viernes", en: "Friday", abre: "11:30", cierra: "22:00" },
  { es: "Sábado", en: "Saturday", abre: "11:30", cierra: "22:00" },
];

/** La última reserva se puede hacer hasta esta cantidad de minutos antes de cerrar */
export const ULTIMA_RESERVA_ANTES_DE_CERRAR = 60;
/** Cada cuántos minutos se ofrecen horas en el formulario */
const INTERVALO = 30;

const aMin = (h: string) => {
  const [a, b] = h.split(":").map(Number);
  return a * 60 + b;
};
const aHora = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Día de la semana (0 = domingo) de una fecha "AAAA-MM-DD" */
export const diaSemana = (fecha: string) =>
  new Date(`${fecha}T12:00:00Z`).getUTCDay();

/** Horas que se pueden reservar ese día ([] si está cerrado) */
export function horasDisponibles(fecha: string): string[] {
  const d = HORARIO[diaSemana(fecha)];
  if (!d?.abre) return [];
  const desde = aMin(d.abre);
  const hasta = aMin(d.cierra) - ULTIMA_RESERVA_ANTES_DE_CERRAR;
  const out: string[] = [];
  for (let m = desde; m <= hasta; m += INTERVALO) out.push(aHora(m));
  return out;
}

/** Hora y fecha de ahora en Colombia (UTC-5) */
export function ahoraBogota() {
  const iso = new Date(Date.now() - 5 * 3600 * 1000).toISOString();
  return { fecha: iso.slice(0, 10), minutos: aMin(iso.slice(11, 16)) };
}

/** Horas reservables, quitando las que ya pasaron si la fecha es hoy */
export function horasParaReservar(fecha: string): string[] {
  const ahora = ahoraBogota();
  const horas = horasDisponibles(fecha);
  if (fecha !== ahora.fecha) return horas;
  return horas.filter((h) => aMin(h) > ahora.minutos + 30);
}
