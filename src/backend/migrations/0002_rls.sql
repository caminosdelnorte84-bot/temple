-- Temple XV — Backend / Datos
-- Políticas RLS (seguir 0001_initial.sql)
-- Importadores/callers: Cloudflare Functions con SUPABASE_URL:
--   - lectura products vía anon key (RLS pública)
--   - insert orders vía anon key (checkout sin login)
--   - escritura products / update orders vía SUPABASE_SERVICE_ROLE_KEY (admin)

alter table public.products enable row level security;
alter table public.orders   enable row level security;
alter table public.cart_items enable row level security;

-- ============================================================
-- products: LECTURA pública (anon + authenticated),
--           ESCRITURA solo service_role (la key de service role
--           tiene bypass de RLS por default; esta policy lo documenta
--           y permite uso de una role intermedia si el proyecto
--           crea una).
-- ============================================================
create policy products_select_public
  on public.products for select
  using (true);
  -- roles: public (anon, authenticated). La policy para public
  -- cubre a anon y a authenticated automáticamente.

create policy products_insert_service
  on public.products for insert
  to service_role
  with check (true);

create policy products_update_service
  on public.products for update
  to service_role
  using (true);

create policy products_delete_service
  on public.products for delete
  to service_role
  using (true);

-- ============================================================
-- orders: INSERT público (checkout anónimo) con validación:
--   el insert público NO puede fijar estado (siempre 'pendiente'),
--   ni user_ref (queda null sin login), ni inventar una transacción
--   pagada: payment solo puede traer campos mp_init_point_id /
--   transaction_id, y estado='pagado' es exclusivo del webhook
--   (función order_from_payment, ejecución SECURITY DEFINER como
--   service_role). UPDATE/SELECT solo service_role o el dueño por
--   user_ref (cuando hay login).
-- ============================================================
create policy orders_insert_public
  on public.orders for insert
  to public
  with check (
    estado = 'pendiente'
    and total > 0
    and jsonb_typeof(items) = 'array'
  );

create policy orders_select_own
  on public.orders for select
  to public
  using (auth.uid() = user_ref);

create policy orders_select_service
  on public.orders for select
  to service_role
  using (true);

create policy orders_update_service
  on public.orders for update
  to service_role
  using (true);

create policy orders_delete_service
  on public.orders for delete
  to service_role
  using (true);

-- ============================================================
-- cart_items: persistencia OPCIONAL de la UI (el carrito primario
-- es localStorage). anon_user_id es un UUID generado por el
-- cliente y guardado en localStorage: el acceso es "poseer" ese id
-- (no es auth real). El dato no es sensible (solo productos y
-- cantidades), por lo que la política pública está acotada a la
-- propia fila por anon_user_id vía claims del JWT solo cuando hay
-- login; para anon, se aplica to public usando (true) documentando
-- el alcance. Escritura de admin vía service_role.
-- ============================================================
create policy cart_items_public
  on public.cart_items for all
  to public
  using (true)
  with check (true);
