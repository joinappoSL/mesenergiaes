// Appo (IA para pymes): leads, auditorías gratis, packs y calculadora de pérdidas.
// Lógica pura (sin React ni Supabase) para poder probarla.
import { limpiarTelefono, norm } from './leads';

export const APPO_AZUL = '#0E4D9D';
export const APPO_TURQUESA = '#26B9CC';

export type EstadoAppo = 'pendiente' | 'no_contesta' | 'contesta' | 'whatsapp' | 'volver_a_llamar' | 'interesado' | 'reunion' | 'auditoria' | 'informe' | 'cerrado' | 'descartado';

export const ESTADOS_APPO: Record<EstadoAppo, { etiqueta: string; clase: string; orden: number }> = {
  pendiente: { etiqueta: 'Pendiente', clase: 'bg-slate-100 text-slate-700 ring-slate-200', orden: 0 },
  no_contesta: { etiqueta: 'No contesta', clase: 'bg-amber-50 text-amber-700 ring-amber-200', orden: 1 },
  contesta: { etiqueta: 'Contesta', clase: 'bg-sky-50 text-sky-700 ring-sky-200', orden: 2 },
  whatsapp: { etiqueta: 'WhatsApp enviado', clase: 'bg-emerald-50 text-emerald-700 ring-emerald-200', orden: 3 },
  volver_a_llamar: { etiqueta: 'Volver a llamar', clase: 'bg-orange-50 text-orange-700 ring-orange-200', orden: 4 },
  interesado: { etiqueta: 'Interesado', clase: 'bg-cyan-50 text-cyan-700 ring-cyan-200', orden: 5 },
  reunion: { etiqueta: 'Reunión citada', clase: 'bg-violet-50 text-violet-700 ring-violet-200', orden: 6 },
  auditoria: { etiqueta: 'Auditoría agendada', clase: 'bg-blue-50 text-blue-700 ring-blue-200', orden: 7 },
  informe: { etiqueta: 'Informe y demo enviados', clase: 'bg-indigo-50 text-indigo-700 ring-indigo-200', orden: 8 },
  cerrado: { etiqueta: 'Cerrado', clase: 'bg-emerald-100 text-emerald-800 ring-emerald-300', orden: 9 },
  descartado: { etiqueta: 'Descartado', clase: 'bg-red-50 text-red-700 ring-red-200', orden: 10 },
};

export const LISTA_ESTADOS_APPO = (Object.keys(ESTADOS_APPO) as EstadoAppo[]).sort((a, b) => ESTADOS_APPO[a].orden - ESTADOS_APPO[b].orden);

export type TamanoAppo = '' | 'autonomo' | 'micro' | 'pequena' | 'mediana';

export const TAMANOS: Record<Exclude<TamanoAppo, ''>, { etiqueta: string; personas: string }> = {
  autonomo: { etiqueta: 'Autónomo', personas: '0–2 personas' },
  micro: { etiqueta: 'Micro', personas: '3–9 personas' },
  pequena: { etiqueta: 'Pequeña', personas: '10–49 personas' },
  mediana: { etiqueta: 'Mediana', personas: '50–249 personas' },
};

export type PackAppo = '' | 'arranque' | 'crecimiento' | 'empresa' | 'modulo';

/** Precios de la web (joinappo.com), sin IVA. Los de los packs son los de tamaño «Autónomo». */
export const PACKS: Record<Exclude<PackAppo, ''>, { nombre: string; mes: number | null; alta: number | null; incluye: string[]; para: string }> = {
  arranque: {
    nombre: 'Pack Arranque',
    mes: 209,
    alta: 890,
    para: 'Para no perder ni un cliente que escribe o pide cita.',
    incluye: ['Asistente de WhatsApp IA 24/7', 'Citas y recordatorios automáticos', 'Mensajes de WhatsApp incluidos', 'Implantación y mantenimiento'],
  },
  crecimiento: {
    nombre: 'Pack Crecimiento',
    mes: 419,
    alta: 2690,
    para: 'Atiende, agenda, factura y haz seguimiento de cada venta.',
    incluye: ['Todo lo del Pack Arranque', 'Facturación y cobros (Verifactu)', 'CRM a medida de tu negocio', 'Reclamación automática de impagos'],
  },
  empresa: {
    nombre: 'Empresa Automatizada',
    mes: 889,
    alta: 5690,
    para: 'Los 8 módulos, con un agente de IA hecho para ti.',
    incluye: ['Todo lo del Pack Crecimiento', 'Recepcionista de voz IA', 'RRHH, fichaje y panel de dirección', 'Agente de IA a medida'],
  },
  modulo: { nombre: 'Módulo suelto', mes: 59, alta: null, para: 'Desde 59 €/mes. Se recomienda en la auditoría.', incluye: [] },
};

export const MODULOS_APPO: { nombre: string; desde: number; tipo: 'Gana más' | 'Pierde menos' | 'Cumple'; texto: string }[] = [
  { nombre: 'Asistente de WhatsApp IA 24/7', desde: 99, tipo: 'Gana más', texto: 'Contesta al momento, a cualquier hora: dudas, precios y disponibilidad. Recoge los datos y da cita.' },
  { nombre: 'Recepcionista de voz IA', desde: 139, tipo: 'Gana más', texto: 'Coge el teléfono cuando nadie puede, da cita y manda un resumen de cada llamada por WhatsApp.' },
  { nombre: 'Citas y recordatorios', desde: 59, tipo: 'Pierde menos', texto: 'Reserva online, recordatorio 24 h y 2 h antes, y aviso a la lista de espera si alguien cancela.' },
  { nombre: 'Facturación y cobros', desde: 79, tipo: 'Cumple', texto: 'Factura adaptada a Verifactu, reclama impagos por WhatsApp y email y concilia cobros.' },
  { nombre: 'CRM a medida', desde: 99, tipo: 'Gana más', texto: 'Clientes, oportunidades, presupuestos y tareas en un solo sitio, con seguimientos automáticos.' },
  { nombre: 'RRHH y fichaje digital', desde: 59, tipo: 'Cumple', texto: 'Fichaje desde el móvil, vacaciones, documentos firmados y envío de datos a la gestoría.' },
  { nombre: 'Panel de dirección', desde: 59, tipo: 'Pierde menos', texto: 'Ventas, cobros pendientes, citas y ausencias en una pantalla, con informe semanal automático.' },
  { nombre: 'Agente de IA a medida', desde: 169, tipo: 'Gana más', texto: 'Automatiza un proceso concreto: leer pedidos y emails, preparar presupuestos, clasificar documentos…' },
];

export const SECTORES_APPO = [
  'Clínicas y fisioterapia',
  'Dentistas',
  'Peluquerías y estética',
  'Talleres',
  'Inmobiliarias',
  'Academias',
  'Gimnasios',
  'Reformas e instaladores',
  'Despachos y asesorías',
  'Energía y telecomunicaciones',
  'Otro',
];

export interface AppoLead {
  id: string;
  propietario_id: string;
  empresa: string;
  sector: string;
  contacto: string;
  telefono: string;
  email: string;
  web: string;
  ciudad: string;
  tamano: TamanoAppo;
  estado: EstadoAppo;
  modulo: string;
  auditoria_at: string | null;
  auditoria_modo: 'online' | 'presencial';
  proxima_llamada: string | null;
  perdidas_mes: number | null;
  pack: PackAppo;
  cuota_mes: number | null;
  alta: number | null;
  cerrado_at: string | null;
  nota: string;
  redes: string;
  provincia: string;
  empleados: string;
  /** señales de oportunidad (por qué encaja Appo) */
  oportunidad: string;
  /** 1–5: prioridad de llamada */
  puntuacion: number | null;
  fuente: string;
  llamadas: number;
  ultimo_contacto_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Semanas por mes (52 / 12), como la calculadora de la web. */
const SEMANAS_MES = 52 / 12;

/**
 * Calculadora «¿Cuánto estoy perdiendo?» de la web: contactos que no se atienden a
 * la semana × lo que deja un cliente × % que acabaría comprando.
 */
export function calcularPerdidas(contactosSemana: number, ticket: number, conversionPct: number): { mes: number; anio: number } {
  const c = Math.max(0, contactosSemana || 0);
  const t = Math.max(0, ticket || 0);
  const p = Math.min(100, Math.max(0, conversionPct || 0)) / 100;
  const mes = Math.round(c * t * p * SEMANAS_MES);
  return { mes, anio: mes * 12 };
}

/** Pack que se recomienda según lo que dice el cliente en la auditoría. */
export function packRecomendado(r: { whatsapp: boolean; llamadas: boolean; facturas: boolean; personal: boolean }): Exclude<PackAppo, '' | 'modulo'> {
  if (r.llamadas && (r.personal || r.facturas)) return 'empresa';
  if (r.facturas || r.personal) return 'crecimiento';
  return 'arranque';
}

export interface ResumenAppo {
  total: number;
  porLlamar: number;
  interesados: number;
  auditorias: number;
  auditoriasProximas: number;
  cerrados: number;
  /** cuotas mensuales de los cerrados */
  mrr: number;
  /** altas cobradas de los cerrados */
  altas: number;
}

export function resumirAppo(leads: AppoLead[], ahora = new Date()): ResumenAppo {
  const r: ResumenAppo = { total: leads.length, porLlamar: 0, interesados: 0, auditorias: 0, auditoriasProximas: 0, cerrados: 0, mrr: 0, altas: 0 };
  for (const l of leads) {
    if (l.estado === 'pendiente' || l.estado === 'no_contesta' || l.estado === 'volver_a_llamar') r.porLlamar++;
    if (l.estado === 'interesado' || l.estado === 'contesta' || l.estado === 'whatsapp') r.interesados++;
    if (l.estado === 'reunion' || l.estado === 'auditoria' || l.estado === 'informe') r.auditorias++;
    if ((l.estado === 'auditoria' || l.estado === 'reunion') && l.auditoria_at && new Date(l.auditoria_at) >= ahora) r.auditoriasProximas++;
    if (l.estado === 'cerrado') {
      r.cerrados++;
      r.mrr += Number(l.cuota_mes) || 0;
      r.altas += Number(l.alta) || 0;
    }
  }
  return r;
}

export type NuevoAppoLead = Pick<AppoLead, 'empresa' | 'sector' | 'contacto' | 'telefono' | 'email' | 'web' | 'ciudad' | 'modulo' | 'nota' | 'redes' | 'provincia' | 'empleados' | 'oportunidad' | 'puntuacion' | 'fuente'>;

const ALIAS: Record<keyof Omit<NuevoAppoLead, 'modulo'>, string[]> = {
  redes: ['redes', 'redes sociales', 'instagram', 'social'],
  provincia: ['provincia', 'comunidad', 'region'],
  empleados: ['empleados', 'empleados aprox', 'trabajadores', 'plantilla'],
  oportunidad: ['senales de oportunidad', 'oportunidad', 'senales', 'motivo'],
  puntuacion: ['puntuacion', 'puntuacion 1 5', 'score', 'prioridad', 'nota 1 5'],
  fuente: ['fuente', 'origen', 'source'],
  empresa: ['empresa', 'nombre', 'negocio', 'razon social', 'nombre comercial', 'name', 'titular', 'cliente'],
  sector: ['sector', 'actividad', 'categoria', 'tipo', 'category', 'cnae'],
  contacto: ['contacto', 'persona de contacto', 'responsable', 'gerente', 'contact'],
  telefono: ['telefono', 'tel', 'movil', 'phone', 'telefono 1', 'telefono1', 'whatsapp'],
  email: ['email', 'correo', 'e mail', 'mail', 'correo electronico', 'email general'],
  web: ['web', 'website', 'pagina web', 'url', 'sitio web'],
  ciudad: ['ciudad', 'localidad', 'municipio', 'poblacion', 'city', 'direccion', 'address', 'ubicacion'],
  nota: ['nota', 'notas', 'observaciones', 'comentarios'],
};

/** Qué columna del Excel corresponde a cada campo (por el nombre de la cabecera). */
export function detectarColumnasAppo(cabecera: unknown[]): Partial<Record<keyof typeof ALIAS, number>> {
  const res: Partial<Record<keyof typeof ALIAS, number>> = {};
  const cab = cabecera.map((c) => norm(c));
  for (const campo of Object.keys(ALIAS) as (keyof typeof ALIAS)[]) {
    const exacta = cab.findIndex((c) => ALIAS[campo].includes(c));
    const parcial = exacta >= 0 ? exacta : cab.findIndex((c) => c && ALIAS[campo].some((a) => a.length > 3 && c.startsWith(a)));
    if (parcial >= 0 && !Object.values(res).includes(parcial)) res[campo] = parcial;
  }
  return res;
}

/**
 * Filas del Excel a leads de Appo. Se descartan las que no tienen empresa o no
 * tienen ni teléfono ni email (no se pueden contactar) y los teléfonos repetidos.
 */
/** «no verificado», «-», «n/a»… → vacío */
const SIN_DATO = /^\s*(no verificado|n\/?a|-|—|sin datos?|desconocido)\s*$/i;
const limpio = (v: string) => (SIN_DATO.test(v) ? '' : v.trim());

/** Primer teléfono español válido (9 cifras) de un texto con uno o varios. */
export function telefonosDe(texto: string): string[] {
  const out: string[] = [];
  for (const parte of String(texto ?? '').split(/[;,/|]| o | y /)) {
    const t = limpiarTelefono(parte);
    if (/^[6789]\d{8}$/.test(t) && !out.includes(t)) out.push(t);
  }
  return out;
}

/**
 * Filas del Excel/CSV a leads de Appo. Se descartan las que no tienen empresa o no
 * tienen ni teléfono ni email (no se pueden contactar) y los teléfonos repetidos.
 * Sin módulo, cada lead va al módulo «Appo · <provincia>» si el archivo la trae.
 */
export function filasAAppoLeads(filas: unknown[][], modulo: string, existentes: Set<string> = new Set()): { leads: NuevoAppoLead[]; descartadas: number; repetidas: number } {
  if (!filas.length) return { leads: [], descartadas: 0, repetidas: 0 };
  const col = detectarColumnasAppo(filas[0]);
  const g = (f: unknown[], k: keyof typeof ALIAS) => (col[k] === undefined ? '' : limpio(String(f[col[k]!] ?? '')));
  const vistos = new Set(existentes);
  const leads: NuevoAppoLead[] = [];
  let descartadas = 0;
  let repetidas = 0;
  for (const f of filas.slice(1)) {
    if (!f || f.every((c) => c === null || c === undefined || String(c).trim() === '')) continue;
    const empresa = g(f, 'empresa').replace(/\s*[—–-]\s*raz[oó]n social no verificada\s*$/i, '').trim();
    const tels = telefonosDe(g(f, 'telefono'));
    const telefono = tels[0] ?? '';
    const emailCrudo = g(f, 'email').replace(/\s/g, '').toLowerCase();
    const email = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(emailCrudo) ? emailCrudo : '';
    if (!empresa || (!telefono && !email)) {
      descartadas++;
      continue;
    }
    const clave = telefono || email;
    if (vistos.has(clave)) {
      repetidas++;
      continue;
    }
    vistos.add(clave);
    const provincia = g(f, 'provincia');
    const p = Number.parseInt(g(f, 'puntuacion'), 10);
    const nota = [g(f, 'nota'), tels[1] ? `Tel. 2: ${tels[1]}` : ''].filter(Boolean).join(' · ');
    leads.push({
      empresa: empresa.slice(0, 200),
      sector: g(f, 'sector'),
      contacto: g(f, 'contacto'),
      telefono,
      email,
      web: g(f, 'web'),
      ciudad: g(f, 'ciudad'),
      modulo: modulo || (provincia ? `Appo · ${provincia}` : ''),
      nota,
      redes: g(f, 'redes'),
      provincia,
      empleados: g(f, 'empleados'),
      oportunidad: g(f, 'oportunidad'),
      puntuacion: p >= 1 && p <= 5 ? p : null,
      fuente: g(f, 'fuente'),
    });
  }
  return { leads, descartadas, repetidas };
}

/** Reparte los leads a partes iguales entre varias personas, alternando por puntuación (cada una recibe los mejores y los peores por igual). */
export function repartirAppo<T extends Pick<NuevoAppoLead, 'puntuacion' | 'provincia' | 'sector'>>(leads: T[], personas: string[]): (T & { propietario_id: string })[] {
  if (!personas.length) return leads.map((l) => ({ ...l, propietario_id: '' }));
  return [...leads]
    .sort((a, b) => (b.puntuacion ?? 0) - (a.puntuacion ?? 0) || a.provincia.localeCompare(b.provincia) || a.sector.localeCompare(b.sector))
    .map((l, i) => ({ ...l, propietario_id: personas[i % personas.length] }));
}

/** Estados que entran en la cola de «Llamar». */
export const ESTADOS_COLA: EstadoAppo[] = ['pendiente', 'no_contesta', 'volver_a_llamar', 'contesta'];

/**
 * Cola de llamadas: primero los «volver a llamar» ya vencidos, después los pendientes
 * por puntuación (5 → 1) y por último los «no contesta» que hace más tiempo que se llamaron.
 * Los «volver a llamar» con hora futura no salen hasta su hora.
 */
export function colaLlamar(leads: AppoLead[], ahora = new Date()): AppoLead[] {
  const t = ahora.getTime();
  const grupo = (l: AppoLead) => {
    if (l.estado === 'volver_a_llamar') return l.proxima_llamada && new Date(l.proxima_llamada).getTime() > t ? -1 : 0;
    if (l.estado === 'pendiente') return 1;
    if (l.estado === 'contesta') return 2;
    if (l.estado === 'no_contesta') return 3;
    return -1;
  };
  return leads
    .map((l) => ({ l, g: grupo(l) }))
    .filter((x) => x.g >= 0)
    .sort((a, b) => a.g - b.g
      || (a.g === 1 ? (b.l.puntuacion ?? 0) - (a.l.puntuacion ?? 0) : 0)
      || (a.g === 0 ? (a.l.proxima_llamada ?? '').localeCompare(b.l.proxima_llamada ?? '') : 0)
      || (a.l.ultimo_contacto_at ?? '').localeCompare(b.l.ultimo_contacto_at ?? '')
      || a.l.created_at.localeCompare(b.l.created_at))
    .map((x) => x.l);
}

/** Mensaje de WhatsApp para proponer la auditoría gratis. */
export function whatsappAuditoria(l: Pick<AppoLead, 'empresa' | 'contacto'>, comercial: string): string {
  const saludo = l.contacto ? `Hola ${l.contacto.split(' ')[0]}` : 'Hola';
  return (
    `${saludo}, soy ${comercial} de Appo 👋\n\n` +
    `Ayudamos a negocios como ${l.empresa} a no perder clientes por WhatsApp o llamadas sin contestar, con asistentes de IA que responden, dan cita y recuerdan las citas solos.\n\n` +
    `Te propongo una auditoría gratis de 30 minutos: en 24 h te mando cuánto estás perdiendo al mes y una demo funcionando en tu móvil. ¿Qué día te va bien?`
  );
}
