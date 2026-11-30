import { CalendarCheck, ChevronLeft, ChevronRight, ExternalLink, FileText, MessageCircle, Phone, PhoneMissed, PhoneOff, Repeat, Star, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { usePerfil } from '@/auth/AuthProvider';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/Feedback';
import { Field, Input, Select, Textarea } from '@/components/ui/Field';
import { Modal } from '@/components/ui/Modal';
import { useGuardarAppoLead, type CambiosAppoLead } from '@/hooks/appo';
import { APPO_AZUL, APPO_TURQUESA, colaLlamar, ESTADOS_APPO, whatsappAuditoria, type AppoLead, type EstadoAppo } from '@/lib/appo';
import { fechaHora, nombreCompleto, telefono } from '@/lib/format';
import { enlaceWhatsapp } from '@/lib/leads';
import { mensajeError } from '@/lib/utils';

/** Valor para <input type="datetime-local"> dentro de N horas (redondeado a la media hora). */
function dentroDe(horas: number): string {
  const d = new Date(Date.now() + horas * 3600_000);
  d.setMinutes(d.getMinutes() < 30 ? 30 : 60, 0, 0);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function Estrellas({ n }: { n: number | null }) {
  if (!n) return null;
  return (
    <span className="inline-flex items-center gap-0.5" title={`Puntuación ${n}/5`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="h-4 w-4" style={{ color: i <= n ? '#f5b301' : '#cbd5e1', fill: i <= n ? '#f5b301' : 'none' }} />)}
    </span>
  );
}

function Dato({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <div className="truncate text-sm text-slate-800">{children}</div>
    </div>
  );
}

type Accion = 'reunion' | 'volver_a_llamar' | null;

interface Props {
  leads: AppoLead[];
  /** abre la ficha completa */
  onFicha: (l: AppoLead) => void;
}

/** Pantalla «Llamar» de Appo: un lead cada vez, con sus datos principales y botones de resultado. */
export function LlamarAppo({ leads, onFicha }: Props) {
  const perfil = usePerfil();
  const guardar = useGuardarAppoLead();
  const [provincia, setProvincia] = useState('');
  const [sector, setSector] = useState('');
  const [minPunt, setMinPunt] = useState(0);
  const [idx, setIdx] = useState(0);
  const [nota, setNota] = useState('');
  const [accion, setAccion] = useState<Accion>(null);
  const [cuando, setCuando] = useState('');
  const [modo, setModo] = useState<'online' | 'presencial'>('online');
  // los gestionados en esta sesión siguen visibles hasta pasar al siguiente
  const [fijo, setFijo] = useState<string | null>(null);

  const provincias = useMemo(() => [...new Set(leads.map((l) => l.provincia).filter(Boolean))].sort(), [leads]);
  const sectores = useMemo(() => [...new Set(leads.map((l) => l.sector.split(' · ')[0]).filter(Boolean))].sort(), [leads]);
  const cola = useMemo(
    () => colaLlamar(leads.filter((l) => (!provincia || l.provincia === provincia) && (!sector || l.sector.startsWith(sector)) && (!minPunt || (l.puntuacion ?? 0) >= minPunt))),
    [leads, provincia, sector, minPunt],
  );
  const fijado = fijo ? leads.find((l) => l.id === fijo) : undefined;
  const i = Math.min(idx, Math.max(0, cola.length - 1));
  const lead = fijado ?? cola[i];

  useEffect(() => {
    setNota(lead?.nota ?? '');
    setAccion(null);
  }, [lead?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function registrar(estado: EstadoAppo, extra: CambiosAppoLead = {}, siguiente = true) {
    if (!lead) return;
    const cambios: CambiosAppoLead = {
      estado,
      nota,
      llamadas: (lead.llamadas ?? 0) + (estado === 'whatsapp' ? 0 : 1),
      ultimo_contacto_at: new Date().toISOString(),
      ...extra,
    };
    try {
      await guardar.mutateAsync({ id: lead.id, datos: cambios });
      toast.success(`${lead.empresa}: ${ESTADOS_APPO[estado].etiqueta}`);
      if (siguiente) {
        // la cola se recalcula: el lead sale (o baja al final), así que el índice actual ya apunta al siguiente
        setFijo(null);
      } else {
        setFijo(lead.id);
      }
    } catch (e) {
      toast.error(mensajeError(e));
    }
  }

  const tel = lead?.telefono ?? '';
  const wa = lead && tel ? enlaceWhatsapp(tel, whatsappAuditoria(lead, nombreCompleto(perfil))) : '';
  const tel2 = lead?.nota.match(/Tel\. 2: (\d{9})/)?.[1];

  return (
    <div className="space-y-4">
      <Card className="flex flex-wrap items-center gap-3 p-3">
        <Select className="w-auto" value={provincia} onChange={(e) => { setProvincia(e.target.value); setIdx(0); setFijo(null); }} aria-label="Provincia">
          <option value="">Todas las provincias</option>
          {provincias.map((p) => <option key={p} value={p}>{p}</option>)}
        </Select>
        <Select className="w-auto" value={sector} onChange={(e) => { setSector(e.target.value); setIdx(0); setFijo(null); }} aria-label="Sector">
          <option value="">Todos los sectores</option>
          {sectores.map((s) => <option key={s} value={s}>{s}</option>)}
        </Select>
        <Select className="w-auto" value={minPunt} onChange={(e) => { setMinPunt(Number(e.target.value)); setIdx(0); setFijo(null); }} aria-label="Puntuación">
          <option value={0}>Cualquier puntuación</option>
          {[5, 4, 3, 2].map((n) => <option key={n} value={n}>{n}★ o más</option>)}
        </Select>
        <span className="ml-auto text-sm font-semibold" style={{ color: APPO_AZUL }}>{cola.length} por llamar</span>
      </Card>

      {!lead ? (
        <Card><EmptyState icon={<Phone className="h-6 w-6" />} titulo="No queda nadie por llamar" texto="Cambia los filtros o importa más leads. Los «volver a llamar» aparecen aquí cuando llega su hora." /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-5" style={{ background: `linear-gradient(90deg, ${APPO_AZUL}0d, ${APPO_TURQUESA}12)` }}>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className={ESTADOS_APPO[lead.estado].clase}>{ESTADOS_APPO[lead.estado].etiqueta}</Badge>
                <Estrellas n={lead.puntuacion} />
                {lead.llamadas > 0 && <span className="text-xs text-slate-500">{lead.llamadas} {lead.llamadas === 1 ? 'llamada' : 'llamadas'}{lead.ultimo_contacto_at ? ` · última ${fechaHora(lead.ultimo_contacto_at)}` : ''}</span>}
              </div>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-navy-900">{lead.empresa}</h2>
              <p className="text-sm text-slate-600">{[lead.sector, lead.ciudad].filter(Boolean).join(' · ')}</p>
              {lead.estado === 'volver_a_llamar' && lead.proxima_llamada && <p className="mt-1 text-sm font-semibold text-orange-700">Volver a llamar: {fechaHora(lead.proxima_llamada)}</p>}
            </div>
            <div className="flex items-center gap-1 text-sm text-slate-500">
              <Button size="sm" variant="ghost" aria-label="Anterior" icon={<ChevronLeft className="h-4 w-4" />} disabled={i === 0 || Boolean(fijado)} onClick={() => setIdx(i - 1)} />
              <span className="tabular-nums">{fijado ? '—' : `${i + 1} / ${cola.length}`}</span>
              <Button size="sm" variant="ghost" aria-label="Siguiente" icon={<ChevronRight className="h-4 w-4" />} disabled={!fijado && i >= cola.length - 1} onClick={() => { setFijo(null); if (!fijado) setIdx(i + 1); }} />
            </div>
          </div>

          <div className="grid gap-5 p-5 lg:grid-cols-[1fr_1.2fr]">
            <div className="space-y-4">
              {tel ? (
                <a href={`tel:${tel}`} className="flex items-center justify-center gap-3 rounded-2xl px-5 py-4 text-2xl font-bold tabular-nums text-white shadow-md transition active:scale-[0.99]" style={{ background: APPO_AZUL }}>
                  <Phone className="h-6 w-6" /> {telefono(tel)}
                </a>
              ) : (
                <p className="rounded-2xl bg-slate-50 p-4 text-center text-sm text-slate-500">Sin teléfono · escribe al email</p>
              )}
              <div className="grid grid-cols-2 gap-3">
                {tel2 && <Dato label="Teléfono 2"><a className="font-semibold text-navy-900" href={`tel:${tel2}`}>{telefono(tel2)}</a></Dato>}
                <Dato label="Email">{lead.email ? <a className="text-[#0E4D9D] hover:underline" href={`mailto:${lead.email}`}>{lead.email}</a> : '—'}</Dato>
                <Dato label="Web">{lead.web ? <a className="inline-flex items-center gap-1 text-[#0E4D9D] hover:underline" href={lead.web.startsWith('http') ? lead.web : `https://${lead.web}`} target="_blank" rel="noreferrer">{lead.web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')} <ExternalLink className="h-3 w-3" /></a> : '—'}</Dato>
                <Dato label="Redes">{lead.redes || '—'}</Dato>
                <Dato label="Provincia">{lead.provincia || '—'}</Dato>
                {lead.empleados && <Dato label="Empleados">{lead.empleados}</Dato>}
                {lead.contacto && <Dato label="Contacto">{lead.contacto}</Dato>}
              </div>
              {lead.oportunidad && (
                <div className="rounded-2xl border-l-4 bg-slate-50 p-4" style={{ borderColor: APPO_TURQUESA }}>
                  <p className="mb-1 text-[11px] font-bold uppercase tracking-wide" style={{ color: APPO_TURQUESA }}>Por qué encaja Appo · úsalo en el speech</p>
                  <p className="text-sm leading-relaxed text-slate-800">{lead.oportunidad}</p>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Field label="Notas de la llamada"><Textarea className="min-h-[96px]" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Con quién has hablado, qué le duele, cuándo le va mejor…" /></Field>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <Button variant="secondary" icon={<PhoneMissed className="h-4 w-4" />} loading={guardar.isPending} onClick={() => registrar('no_contesta')}>No contesta</Button>
                <Button variant="secondary" icon={<Phone className="h-4 w-4" />} loading={guardar.isPending} onClick={() => registrar('contesta', {}, false)}>Contesta</Button>
                <Button
                  variant="secondary"
                  icon={<MessageCircle className="h-4 w-4" />}
                  disabled={!tel}
                  onClick={() => { if (wa) window.open(wa, '_blank', 'noopener'); void registrar('whatsapp'); }}
                >
                  WhatsApp enviado
                </Button>
                <Button variant="secondary" icon={<Repeat className="h-4 w-4" />} onClick={() => { setAccion('volver_a_llamar'); setCuando(dentroDe(24)); }}>Volver a llamar</Button>
                <Button icon={<CalendarCheck className="h-4 w-4" />} onClick={() => { setAccion('reunion'); setCuando(dentroDe(48)); }}>Reunión citada</Button>
                <Button variant="secondary" icon={<ThumbsUp className="h-4 w-4" />} onClick={() => registrar('interesado')}>Interesado</Button>
                <Button variant="secondary" icon={<ThumbsDown className="h-4 w-4" />} onClick={() => registrar('descartado')}>No interesa</Button>
                <Button variant="ghost" icon={<PhoneOff className="h-4 w-4" />} onClick={() => registrar('descartado', { nota: [nota, 'Número erróneo / no existe'].filter(Boolean).join(' · ') })}>No existe</Button>
                <Button variant="ghost" icon={<FileText className="h-4 w-4" />} onClick={() => onFicha(lead)}>Ficha</Button>
              </div>
              {fijado && (
                <p className="rounded-xl bg-sky-50 p-3 text-sm text-sky-800">Ha contestado: apunta la nota y marca cómo acaba (reunión, volver a llamar, WhatsApp…) o pulsa <b>›</b> para pasar al siguiente.</p>
              )}
            </div>
          </div>
        </Card>
      )}

      <Modal
        open={accion !== null}
        onClose={() => setAccion(null)}
        size="sm"
        title={accion === 'reunion' ? 'Reunión citada' : 'Volver a llamar'}
        description={lead?.empresa}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAccion(null)}>Cancelar</Button>
            <Button
              loading={guardar.isPending}
              onClick={async () => {
                if (!cuando) return toast.error('Pon el día y la hora.');
                const iso = new Date(cuando).toISOString();
                await registrar(accion!, accion === 'reunion' ? { auditoria_at: iso, auditoria_modo: modo, proxima_llamada: null } : { proxima_llamada: iso });
                setAccion(null);
              }}
            >
              Guardar
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Día y hora"><Input type="datetime-local" value={cuando} onChange={(e) => setCuando(e.target.value)} /></Field>
          {accion === 'reunion' && (
            <Field label="Modalidad">
              <Select value={modo} onChange={(e) => setModo(e.target.value as 'online' | 'presencial')}>
                <option value="online">Online (videollamada)</option>
                <option value="presencial">Presencial</option>
              </Select>
            </Field>
          )}
        </div>
      </Modal>
    </div>
  );
}
