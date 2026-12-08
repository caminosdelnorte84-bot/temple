-- Temple XV — Backend / Datos
-- Esquema inicial Supabase PostgreSQL (migration 0001)
-- Convenciones: precios SIEMPRE integer en centavos ARS. Talles y colores van
-- anidados como JSONB en products (decisión 01-arquitectura.md: sin tablas
-- sizes/colors separadas). Categorías: essential | oversize | chomba | stoic.
--
-- Importadores/callers: Cloudflare Functions (checkout.js, /api/*) leen products
-- vía env SUPABASE_URL + SUPABASE_ANON_KEY (RLS: lectura pública); el frontend
-- consume /api/products y persiste el carrito en localStorage (carrito primario).

-- ============================================================
-- 1) products
-- ============================================================
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,                 -- id legible para /api/products/:id (ej: remera-essential-01)
  categoria text not null
    check (categoria in ('essential', 'oversize', 'chomba', 'stoic')),
  nombre text not null check (length(nombre) > 0),
  precio integer not null check (precio > 0), -- centavos ARS
  descripcion text not null default '',
  historia text not null default '',
  especificaciones jsonb not null default '{}'::jsonb,   -- {"material":"...","gramaje":"..."}
  opciones jsonb not null default '{}'::jsonb,
  -- opciones: {"talles":["S","M","L","XL","XXL","3XL"],
  --             "colores":[{"nombre":"Blanca","imagen":"/images/essential-white.jpg"}]}
  imagen text not null default '',
  -- stock: {"disponible":true,"talles":{"S":10,"M":5}}  (cantidad por talle)
  stock jsonb not null default '{"disponible":true,"talles":{}}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_categoria_idx on public.products (categoria);
create index if not exists products_nombre_gin_idx on public.products using gin (nombre);
create index if not exists products_precio_idx on public.products (precio);
-- búsqueda ilike robusta (el GIN sobre text cubre contención; pg_trgm opcional para prefijos suaves):
create extension if not exists pg_trgm;
create index if not exists products_nombre_trgm_idx on public.products using gin (nombre gin_trgm_ops);

-- updated_at automático:
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ============================================================
-- 2) orders  (checkout sin login: user_ref nullable)
-- ============================================================
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_ref uuid,                               -- auth.users cuando haya login; null en checkout anónimo
  anon_user_id text,                           -- id del carrito local (localStorage) si el pedido proviene de un carrito persistente
  items jsonb not null,                        -- [{"id","nombre","precio","talle"?,"color"?,"quantity"}]
  total integer not null check (total > 0),    -- centavos ARS
  shipping jsonb not null,                     -- {"nombre","email","telefono"?,"direccion"}
  payment jsonb not null default '{}'::jsonb,   -- {"mp_init_point_id":"...","transaction_id":"..."}
  estado text not null default 'pendiente'
    check (estado in ('pendiente', 'pagado', 'enviado', 'completado', 'anulado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Idempotencia de create_order: un init_point/transaction no crea dos pedidos.
create unique index if not exists orders_mp_payment_uid_idx
  on public.orders ((payment ->> 'mp_init_point_id'))
  where payment ->> 'mp_init_point_id' is not null;
create index if not exists orders_user_ref_idx on public.orders (user_ref);
create index if not exists orders_estado_idx on public.orders (estado);

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- ============================================================
-- 3) cart_items — persistencia OPCIONAL del carrito.
--    El carrito PRIMARIO es el localStorage del frontend (clave 'cart').
--    Esta tabla permite sync cross-device: el anon_user_id vive en
--    localStorage y viaja en cada POST /api/cart.
-- ============================================================
create table if not exists public.cart_items (
  anon_user_id text not null,
  product_id text not null,                    -- slug o uuid del producto
  nombre text not null default '',
  precio integer not null check (precio > 0),
  talle text,
  color text,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (anon_user_id, product_id, talle, color)
);

create index if not exists cart_items_anon_idx on public.cart_items (anon_user_id);
create trigger cart_items_set_updated_at
  before update on public.cart_items
  for each row execute function public.set_updated_at();
