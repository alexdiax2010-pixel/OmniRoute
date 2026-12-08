-- =============================================================================
-- Acceso al panel de la tienda con usuario y contraseña (sin correo).
--
--   * La contraseña se guarda SOLO como hash scrypt (sal aleatoria); nunca en claro.
--   * `version` sube cada vez que se cambia la contraseña: invalida las sesiones abiertas.
--   * Sin políticas: solo el servidor (service role) lee y escribe. anon/authenticated no ven nada.
-- Idempotente.
-- =============================================================================

create table if not exists public.accesos_tienda (
  prospecto_id  text primary key references public.prospectos(id) on delete cascade,
  usuario       text not null unique check (usuario ~ '^[a-z0-9][a-z0-9._-]{2,39}$'),
  hash          text not null check (char_length(hash) between 20 and 300),
  version       integer not null default 1,
  actualizado   timestamptz not null default now()
);

alter table public.accesos_tienda enable row level security;
revoke all on table public.accesos_tienda from anon, authenticated;
