-- ─────────────────────────────────────────────────────────────────────────────
-- Base de datos de Siete Olas (Supabase / Postgres)
--
-- Cómo usarla: en supabase.com → tu proyecto → SQL Editor → New query,
-- pega todo este archivo y pulsa Run. Se puede correr varias veces sin dañar
-- los datos (solo crea lo que falte).
--
-- Seguridad: todas las tablas tienen RLS (seguridad por filas) activado y SIN
-- políticas públicas. Así nadie puede leerlas ni escribirlas con la llave
-- pública; solo el servidor de la web, que usa la llave service_role.
-- ─────────────────────────────────────────────────────────────────────────────

-- ── Pedidos de la tienda ─────────────────────────────────────────────────────
create table if not exists public.pedidos (
  id              uuid primary key default gen_random_uuid(),
  order_id        text not null unique,          -- SO-... (referencia que va a Bold)
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now(),

  tipo_caja       text not null check (tipo_caja in ('six', 'x24')),
  cantidades      jsonb not null,                -- {"cinto": 6, "granate": 12, ...}
  resumen         text not null,                 -- "6 Cinto, 12 Granate, ..."

  entrega         text not null check (entrega in ('domicilio', 'recoge-principal', 'recoge-club')),
  direccion       text,

  nombre          text not null,
  celular         text not null,
  correo          text not null,
  notas           text,

  subtotal        integer not null check (subtotal >= 0),
  envio           integer not null check (envio >= 0),
  total           integer not null check (total >= 1000),

  -- pendiente → pagado / rechazado → despachado (o cancelado / anulado)
  estado          text not null default 'pendiente'
                  check (estado in ('pendiente', 'pagado', 'rechazado', 'anulado', 'despachado', 'cancelado')),
  bold_payment_id text,
  metodo_pago     text,
  pagado_en       timestamptz,
  despachado_en   timestamptz,
  nota_interna    text
);
create index if not exists pedidos_creado_idx on public.pedidos (creado_en desc);
create index if not exists pedidos_estado_idx on public.pedidos (estado);

-- ── Avisos que envía Bold (webhook) ──────────────────────────────────────────
-- Se guarda cada aviso tal cual llega, para auditoría y para no procesarlo dos veces.
create table if not exists public.eventos_bold (
  id           text primary key,                 -- id único del aviso
  recibido_en  timestamptz not null default now(),
  tipo         text not null,                    -- SALE_APPROVED, SALE_REJECTED, VOID_APPROVED...
  payment_id   text,
  referencia   text,                             -- order_id del pedido
  monto        numeric,
  moneda       text,
  procesado    boolean not null default false,
  detalle      text,
  payload      jsonb not null
);
create index if not exists eventos_bold_ref_idx on public.eventos_bold (referencia);

-- ── Reservas de mesa ─────────────────────────────────────────────────────────
create table if not exists public.reservas (
  id          uuid primary key default gen_random_uuid(),
  creado_en   timestamptz not null default now(),
  nombre      text not null,
  celular     text not null,
  fecha       date not null,
  hora        text not null,
  personas    text not null,
  sede        text not null default 'principal' check (sede in ('principal', 'club')),
  ocasion     text,
  notas       text,
  estado      text not null default 'nueva' check (estado in ('nueva', 'confirmada', 'cancelada', 'atendida'))
);
create index if not exists reservas_fecha_idx on public.reservas (fecha, hora);

-- ── Suscriptores del boletín ─────────────────────────────────────────────────
create table if not exists public.suscriptores (
  id            uuid primary key default gen_random_uuid(),
  creado_en     timestamptz not null default now(),
  correo        text not null unique,
  nombre        text,
  origen        text not null default 'web',     -- web, tienda...
  acepta_datos  boolean not null,                -- autorización Ley 1581 de 2012
  activo        boolean not null default true
);

-- ── Fecha de última modificación automática en pedidos ───────────────────────
create or replace function public.tocar_actualizado() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.actualizado_en = now();
  return new;
end $$;

drop trigger if exists pedidos_actualizado on public.pedidos;
create trigger pedidos_actualizado before update on public.pedidos
  for each row execute function public.tocar_actualizado();

-- ── Seguridad: RLS activado, sin acceso público ──────────────────────────────
alter table public.pedidos       enable row level security;
alter table public.eventos_bold  enable row level security;
alter table public.reservas      enable row level security;
alter table public.suscriptores  enable row level security;

revoke all on public.pedidos, public.eventos_bold, public.reservas, public.suscriptores from anon, authenticated;
grant all on public.pedidos, public.eventos_bold, public.reservas, public.suscriptores to service_role;

-- ── Ajustes del menú (precio, destacado, agotado hoy) ────────────────────────
-- Los platos viven en src/lib/menu.ts; aquí solo se guardan los cambios hechos
-- desde /admin → Menú. Un plato sin fila usa los datos del archivo.
create table if not exists public.menu_ajustes (
  plato_id        text primary key,               -- id del plato en src/lib/menu.ts
  precio          integer check (precio is null or precio >= 1000),
  destacado       boolean,                        -- null = lo que diga el archivo
  agotado_el      date,                           -- agotado solo ese día (hora Colombia)
  actualizado_en  timestamptz not null default now()
);
alter table public.menu_ajustes enable row level security;
revoke all on public.menu_ajustes from anon, authenticated;
grant all on public.menu_ajustes to service_role;
