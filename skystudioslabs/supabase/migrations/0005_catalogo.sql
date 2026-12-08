-- =============================================================================
-- Catálogo de productos (panel del cliente en el portal).
--
-- Cada producto pertenece a UN prospecto (el cliente). Seguridad:
--   * admins → todo.
--   * cliente del portal → leer/crear/editar/borrar SOLO los productos de su prospecto.
--   * anon → nada. Las páginas públicas reciben el catálogo desde el servidor (service role),
--     que solo envía los productos marcados como disponibles.
-- Fotos: bucket PÚBLICO "catalogo" (son fotos de producto para la página pública), máx. 300 KB,
--   ruta catalogo/<prospecto_id>/<archivo>. Solo el dueño (o un admin) puede subir o borrar.
-- Idempotente.
-- =============================================================================

create table if not exists public.productos (
  id            uuid primary key default gen_random_uuid(),
  prospecto_id  text not null references public.prospectos(id) on delete cascade,
  nombre        text not null check (char_length(nombre) between 1 and 120),
  marca         text not null default '' check (char_length(marca) <= 60),
  linea         text not null default 'sport' check (linea in ('sport','lifestyle')),
  descripcion   text not null default '' check (char_length(descripcion) <= 600),
  precio        numeric check (precio is null or (precio >= 0 and precio <= 1000000)),
  tallas        text[] not null default '{}' check (cardinality(tallas) <= 20),
  foto          text,             -- ruta dentro del bucket "catalogo": <prospecto_id>/<archivo>
  disponible    boolean not null default true,
  orden         integer not null default 0,
  creado        timestamptz not null default now(),
  actualizado   timestamptz not null default now()
);
create index if not exists productos_prospecto_idx on public.productos (prospecto_id, orden, creado);

drop trigger if exists productos_actualizado on public.productos;
create trigger productos_actualizado before update on public.productos
  for each row execute function public.tocar_actualizado();

alter table public.productos enable row level security;
revoke all on table public.productos from anon;

drop policy if exists "productos: admin todo" on public.productos;
create policy "productos: admin todo" on public.productos
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "productos: cliente los suyos" on public.productos;
create policy "productos: cliente los suyos" on public.productos
  for all to authenticated
  using (prospecto_id = (select public.mi_prospecto_id()))
  with check (prospecto_id = (select public.mi_prospecto_id()));

-- -----------------------------------------------------------------------------
-- Storage
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalogo', 'catalogo', true, 307200, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "catalogo: cliente sube a su carpeta" on storage.objects;
create policy "catalogo: cliente sube a su carpeta" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'catalogo'
    and ((storage.foldername(name))[1] = (select public.mi_prospecto_id()) or (select public.is_admin()))
  );

drop policy if exists "catalogo: cliente borra de su carpeta" on storage.objects;
create policy "catalogo: cliente borra de su carpeta" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'catalogo'
    and ((storage.foldername(name))[1] = (select public.mi_prospecto_id()) or (select public.is_admin()))
  );

-- Borrar desde la API de Storage requiere poder "ver" el objeto.
drop policy if exists "catalogo: cliente ve su carpeta" on storage.objects;
create policy "catalogo: cliente ve su carpeta" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'catalogo'
    and ((storage.foldername(name))[1] = (select public.mi_prospecto_id()) or (select public.is_admin()))
  );
