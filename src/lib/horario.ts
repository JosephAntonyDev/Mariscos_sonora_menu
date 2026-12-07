import { DIAS, hora12, type Turno } from '../data/negocio';

const aMinutos = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Día, fecha ("AAAA-MM-DD") y minuto actuales en la zona horaria del negocio (no en la del visitante). */
export function ahoraEn(zona: string, fecha = new Date()) {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: zona,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(fecha);
  const get = (t: string) => partes.find((p) => p.type === t)?.value ?? '0';
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const anio = Number(get('year')), mes = Number(get('month')), diaMes = Number(get('day'));
  return {
    dia,
    minuto: Number(get('hour')) * 60 + Number(get('minute')),
    anio,
    mes,
    diaMes,
    hoy: `${anio}-${String(mes).padStart(2, '0')}-${String(diaMes).padStart(2, '0')}`,
  };
}

/** Fecha y día de la semana a `n` días de hoy (calendario de la zona del negocio). */
function masDias(base: { anio: number; mes: number; diaMes: number }, n: number) {
  const d = new Date(Date.UTC(base.anio, base.mes - 1, base.diaMes + n));
  return { fecha: d.toISOString().slice(0, 10), dia: d.getUTCDay(), diaMes: d.getUTCDate() };
}

export type Estado =
  | { abierto: true; texto: string }
  | { abierto: false; texto: string };

export function estadoActual(
  horario: readonly Turno[],
  zona: string,
  cierreAgotar: string,
  cerrados: readonly string[] = [],
  fecha = new Date(),
): Estado {
  const ahora = ahoraEn(zona, fecha);
  const descansoHoy = cerrados.includes(ahora.hoy);
  const hoy = descansoHoy ? undefined : horario.find((t) => t.dia === ahora.dia);
  if (hoy) {
    const abre = aMinutos(hoy.abre);
    const cierra = aMinutos(hoy.cierra ?? cierreAgotar);
    if (ahora.minuto >= abre && ahora.minuto < cierra) {
      return {
        abierto: true,
        texto: hoy.cierra ? `Abierto · cierra a las ${hora12(hoy.cierra)}` : 'Abierto · hasta agotar producto',
      };
    }
    if (ahora.minuto < abre) return { abierto: false, texto: `Cerrado · abrimos hoy a las ${hora12(hoy.abre)}` };
  }
  // Siguiente día con servicio, saltando los días de descanso.
  const prefijo = descansoHoy ? 'Cerrado · hoy descansamos · ' : 'Cerrado · ';
  for (let i = 1; i <= 60; i++) {
    const d = masDias(ahora, i);
    const t = horario.find((x) => x.dia === d.dia);
    if (t && !cerrados.includes(d.fecha)) {
      const cuando = i === 1 ? 'mañana' : `el ${DIAS[d.dia].toLowerCase()} ${d.diaMes}`;
      return { abierto: false, texto: `${prefijo}abrimos ${cuando} a las ${hora12(t.abre)}` };
    }
  }
  return { abierto: false, texto: 'Cerrado' };
}

/** ¿La fecha de hoy (zona del negocio) está entre `desde` y `hasta`, incluidos? */
export function vigente(desde: string, hasta: string, zona: string, fecha = new Date()) {
  const { hoy } = ahoraEn(zona, fecha);
  return hoy >= desde && hoy <= hasta;
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** "2026-12-17" → "Jueves 17 de diciembre" */
export function fechaLarga(iso: string) {
  const [a, m, d] = iso.split('-').map(Number);
  const dia = new Date(Date.UTC(a, m - 1, d)).getUTCDay();
  return `${DIAS[dia]} ${d} de ${MESES[m - 1]}`;
}

/** Agrupa días consecutivos con el mismo horario: "Jueves y viernes · 11 am – 7 pm". */
export function horarioAgrupado(horario: readonly Turno[]) {
  const grupos: { dias: number[]; abre: string; cierra: string | null }[] = [];
  for (const t of [...horario].sort((a, b) => a.dia - b.dia)) {
    const ultimo = grupos.at(-1);
    if (ultimo && ultimo.abre === t.abre && ultimo.cierra === t.cierra && ultimo.dias.at(-1) === t.dia - 1) {
      ultimo.dias.push(t.dia);
    } else grupos.push({ dias: [t.dia], abre: t.abre, cierra: t.cierra });
  }
  return grupos.map((g) => {
    const nombres = g.dias.map((d) => DIAS[d]);
    const dias =
      nombres.length === 1 ? nombres[0] : nombres.length === 2 ? `${nombres[0]} y ${nombres[1].toLowerCase()}` : `${nombres[0]} a ${nombres.at(-1)!.toLowerCase()}`;
    const horas = g.cierra ? `${hora12(g.abre)} – ${hora12(g.cierra)}` : `Desde las ${hora12(g.abre)}, hasta agotar producto`;
    return { dias, horas, diasNum: g.dias };
  });
}
