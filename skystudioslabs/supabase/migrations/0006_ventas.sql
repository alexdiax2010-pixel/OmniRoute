-- =============================================================================
-- Ventas registradas por la tienda en su panel (base de las analíticas semanales, mensuales y anuales).
--
-- Mismo modelo de seguridad que public.productos:
--   * admins → todo.
--   * cliente del portal → leer/crear/borrar SOLO las ventas de su prospecto.
--   * anon → nada (las ventas nunca salen a la página pública).
-- Idempotente.
-- =============================================================================

create table if not exists public.ventas (
  id               uuid primary key default gen_random_uuid(),
  prospecto_id     text not null references public.prospectos(id) on delete cascade,
  fecha            date not null,
  producto_id      uuid references public.productos(id) on delete set null,
  descripcion      text not null check (char_length(descripcion) between 1 and 160),
  marca            text not null default '' check (char_length(marca) <= 60),
  talla            text not null default '' check (char_length(talla) <= 12),
  cantidad         integer not null check (cantidad between 1 and 999),
  precio_unitario  numeric not null check (precio_unitario >= 0 and precio_unitario <= 1000000),
  canal            text not null default 'tienda' check (canal in ('tienda','whatsapp','instagram','otro')),
  creado           timestamptz not null default now()
);
create index if not exists ventas_prospecto_fecha_idx on public.ventas (prospecto_id, fecha desc);

alter table public.ventas enable row level security;
revoke all on table public.ventas from anon;

drop policy if exists "ventas: admin todo" on public.ventas;
create policy "ventas: admin todo" on public.ventas
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "ventas: cliente las suyas" on public.ventas;
create policy "ventas: cliente las suyas" on public.ventas
  for all to authenticated
  using (prospecto_id = (select public.mi_prospecto_id()))
  with check (prospecto_id = (select public.mi_prospecto_id()));
