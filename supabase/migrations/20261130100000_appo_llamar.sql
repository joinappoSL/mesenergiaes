-- =============================================================================
-- APPO · Pantalla «Llamar» de Appo y datos de la base de leads cualificada
--
-- Estados nuevos de la llamada (contesta, WhatsApp enviado, reunión citada) y
-- columnas con lo que trae la base de leads: redes, provincia, empleados,
-- señales de oportunidad y puntuación 1–5 para priorizar a quién llamar.
-- =============================================================================

alter table public.appo_leads drop constraint if exists appo_leads_estado_check;
alter table public.appo_leads add constraint appo_leads_estado_check
  check (estado in ('pendiente', 'no_contesta', 'contesta', 'whatsapp', 'volver_a_llamar', 'interesado', 'reunion', 'auditoria', 'informe', 'cerrado', 'descartado'));

alter table public.appo_leads
  add column if not exists redes text not null default '',
  add column if not exists provincia text not null default '',
  add column if not exists empleados text not null default '',
  add column if not exists oportunidad text not null default '',
  add column if not exists puntuacion smallint check (puntuacion between 1 and 5),
  add column if not exists fuente text not null default '',
  add column if not exists llamadas integer not null default 0,
  add column if not exists ultimo_contacto_at timestamptz;

create index if not exists appo_leads_cola_idx on public.appo_leads (propietario_id, estado, puntuacion desc nulls last);

-- El jefe de equipo puede crear y actualizar leads de Appo de su equipo
-- (para repartir una base entre sus comerciales al importarla).
drop policy if exists appo_leads_insert on public.appo_leads;
create policy appo_leads_insert on public.appo_leads
  for insert to authenticated
  with check ((select public.es_gestor()) or propietario_id = (select auth.uid()) or public.es_de_mi_equipo(propietario_id));

drop policy if exists appo_leads_update on public.appo_leads;
create policy appo_leads_update on public.appo_leads
  for update to authenticated
  using ((select public.es_gestor()) or propietario_id = (select auth.uid()) or public.es_de_mi_equipo(propietario_id))
  with check ((select public.es_gestor()) or propietario_id = (select auth.uid()) or public.es_de_mi_equipo(propietario_id));
