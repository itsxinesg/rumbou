-- =====================================================================
-- Pagos de suscripción (Yape / Plin) con verificación del administrador
-- Ejecutar en Supabase > SQL Editor.
-- NOTA: se asume que public.usuarios tiene user_id (uuid de auth) y rol_id
-- (FK a public.roles). Si tu columna del rol se llama distinto, cámbiala
-- en la función es_admin().
-- =====================================================================

-- 1) Fecha hasta la cual el usuario es Premium
alter table public.usuarios
  add column if not exists premium_hasta timestamptz;

-- 2) Tabla de pagos
create table if not exists public.pagos (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  plan_id        text not null check (plan_id in ('mensual','anual')),
  plan_nombre    text not null,
  monto          numeric(10,2) not null check (monto > 0),
  metodo         text not null check (metodo in ('Yape','Plin')),
  operacion      text not null check (operacion ~ '^[0-9]{6,12}$'),
  correo         text not null,
  estado         text not null default 'pendiente'
                 check (estado in ('pendiente','aprobado','rechazado')),
  motivo_rechazo text,
  creado_en      timestamptz not null default now(),
  revisado_por   uuid references auth.users(id),
  revisado_en    timestamptz,
  -- un mismo número de operación no se puede usar dos veces
  unique (metodo, operacion)
);

alter table public.pagos enable row level security;

-- 3) ¿El usuario actual es administrador?
create or replace function public.es_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.usuarios u
    join public.roles r on r.id = u.rol_id
    where u.user_id = auth.uid()
      and lower(trim(r.nombre)) in ('administrador','superadministrador')
  );
$$;

-- 4) Políticas de seguridad (RLS)
drop policy if exists "pagos_insert_propio" on public.pagos;
create policy "pagos_insert_propio" on public.pagos
  for insert to authenticated
  with check (user_id = auth.uid() and estado = 'pendiente');

drop policy if exists "pagos_select_propio_o_admin" on public.pagos;
create policy "pagos_select_propio_o_admin" on public.pagos
  for select to authenticated
  using (user_id = auth.uid() or public.es_admin());

-- (No hay políticas de update/delete: el estado solo cambia con las funciones de abajo.)

-- 5) Aprobar pago: marca "aprobado" y activa Premium
create or replace function public.aprobar_pago(p_id uuid)
returns void
language plpgsql security definer
set search_path = public
as $$
declare
  v_pago public.pagos%rowtype;
begin
  if not public.es_admin() then
    raise exception 'No autorizado';
  end if;

  select * into v_pago from public.pagos where id = p_id for update;
  if not found then raise exception 'Pago no encontrado'; end if;
  if v_pago.estado <> 'pendiente' then
    raise exception 'Este pago ya fue revisado';
  end if;

  update public.pagos
     set estado = 'aprobado', revisado_por = auth.uid(), revisado_en = now()
   where id = p_id;

  -- Si ya es Premium vigente, se suma el tiempo al vencimiento actual
  update public.usuarios
     set premium_hasta =
       greatest(coalesce(premium_hasta, now()), now())
       + case v_pago.plan_id when 'anual' then interval '1 year' else interval '1 month' end
   where user_id = v_pago.user_id;
end;
$$;

-- 6) Rechazar pago
create or replace function public.rechazar_pago(p_id uuid, p_motivo text default null)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if not public.es_admin() then
    raise exception 'No autorizado';
  end if;

  update public.pagos
     set estado = 'rechazado',
         motivo_rechazo = nullif(trim(p_motivo), ''),
         revisado_por = auth.uid(),
         revisado_en = now()
   where id = p_id and estado = 'pendiente';

  if not found then raise exception 'Pago no encontrado o ya revisado'; end if;
end;
$$;

grant execute on function public.aprobar_pago(uuid)        to authenticated;
grant execute on function public.rechazar_pago(uuid, text) to authenticated;
