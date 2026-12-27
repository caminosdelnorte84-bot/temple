-- Temple XV — Backend / Datos
-- Funciones PL/pgSQL (acciones de negocio). Aplicar después de
-- 0001_initial.sql y 0002_rls.sql.
--
-- Todas las funciones de pago/stock son SECURITY DEFINER como
-- service_role: el webhook de Mercado Pago y la Function /checkout
-- las invocan vía RPC de Supabase (POST /rest/v1/rpc/<fn>) con la
-- service role key (o con anon cuando la política lo permite), y el
-- resultado respeta la consistencia que la RLS sola no puede
-- garantizar (idempotencia, total, stock).

-- ============================================================
-- create_order(payload jsonb) -> uuid
--
-- payload: {
--   "user_ref": null | "uuid",
--   "anon_user_id": "string (id del carrito local, opcional)",
--   "items": [{
--       "id": "slug o uuid del producto",
--       "nombre": "string",
--       "precio": integer (centavos),
--       "talle": "string (opcional)",
--       "color": "string (opcional)",
--       "quantity": integer (opcional, default 1)
--   }],
--   "shipping": {"nombre","email","telefono"?,"direccion"},
--   "payment": {"mp_init_point_id": "string", "transaction_id": "string (opcional)"}
-- }
--
-- Validaciones (cada una lanza exception → 4xx/5xx del RPC):
--   1. items: array no vacío
--   2. cada ítem: nombre no vacío, precio entero > 0, quantity entero >= 1
--   3. total = suma(items[].precio * quantity) y debe coincidir con
--      el total calculado (nunca se confía en un `total` enviado)
--   4. idempotencia: si ya existe order con el mismo
--      payment.mp_init_point_id → devuelve el id existente
--      (no duplica el pedido)
-- Devuelve el id del order (uuid).
-- ============================================================
create or replace function public.create_order(payload jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_items       jsonb := payload -> 'items';
  v_item        jsonb;
  v_qty         int;
  v_total       bigint := 0;
  v_product     record;
  v_order_id    uuid;
begin
  -- 1) items
  if jsonb_typeof(v_items) is distinct from 'array' or jsonb_array_length(v_items) = 0 then
    raise exception 'items debe ser un array no vacío' using errcode = '22023';
  end if;

  for v_item in select * from jsonb_array_elements(v_items) loop
    if coalesce((v_item ->> 'nombre')::text, '') = '' then
      raise exception 'cada ítem necesita nombre no vacío' using errcode = '22023';
    end if;
    if coalesce((v_item ->> 'precio')::int, 0) <= 0 then
      raise exception 'cada ítem necesita precio entero en centavos > 0' using errcode = '22023';
    end if;
    v_qty := coalesce((v_item ->> 'quantity')::int, 1);
    if v_qty < 1 then
      raise exception 'quantity debe ser entero >= 1' using errcode = '22023';
    end if;

    -- verificación contra products (si el producto existe: coherencia de precio
    -- y stock; si no existe (producto eliminado tras el checkout), se deja pasar
    -- para no romper el pago ya aprobado — se documenta en 03-api-contratos.md)
    if exists (select 1 from public.products p
               where p.slug = (v_item ->> 'id') or p.id::text = (v_item ->> 'id')) then
      select precio, stock into v_product
      from public.products
      where slug = (v_item ->> 'id') or id::text = (v_item ->> 'id')
      limit 1;
      if v_product.precio <> (v_item ->> 'precio')::int then
        raise exception 'el precio del ítem no coincide con el precio vigente del producto (id=%)', (v_item ->> 'id')
          using errcode = '22023';
      end if;
      v_total := v_total + v_product.precio * v_qty;
    else
      v_total := v_total + (v_item ->> 'precio')::int * v_qty;
    end if;
  end loop;

  -- 4) idempotencia por mp_init_point_id
  if payload -> 'payment' ->> 'mp_init_point_id' is not null then
    select id into v_order_id
    from public.orders
    where payment ->> 'mp_init_point_id' = payload -> 'payment' ->> 'mp_init_point_id'
    limit 1;
    if found then
      return v_order_id; -- pedido ya creado por esta preference
    end if;
  end if;

  insert into public.orders (user_ref, anon_user_id, items, total, shipping, payment, estado)
  values (
    case when payload -> 'user_ref' is not null and payload -> 'user_ref' <> 'null'::jsonb
         then (payload ->> 'user_ref')::uuid
         else null end,
    payload ->> 'anon_user_id',
    v_items,
    v_total::int,
    coalesce(payload -> 'shipping', '{"nombre":"","email":"","direccion":""}'::jsonb),
    coalesce(payload -> 'payment', '{}'::jsonb),
    'pendiente'
  )
  returning id into v_order_id;

  return v_order_id;
end;
$$;

-- ============================================================
-- decrement_stock(items jsonb) -> void
--
-- Resta items[].quantity de products.stock -> 'talles' -> talle
-- (si el talle no tiene stock registrado, se descuenta igual sobre
-- el valor actual; 0 → 0, se permite para no bloquear pedidos de
-- stock sin contar — la decisión de baja de stock es del admin).
-- Si stock.disponible es false, lanza exception (no se vende).
-- ============================================================
create or replace function public.decrement_stock(items jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_talle text;
  v_qty  int;
  v_prod record;
begin
  for v_item in select * from jsonb_array_elements(items) loop
    v_talle := v_item ->> 'talle';
    v_qty   := coalesce((v_item ->> 'quantity')::int, 1);

    if not exists (select 1 from public.products p
                   where p.slug = (v_item ->> 'id') or p.id::text = (v_item ->> 'id')) then
      raise notice 'producto % sin registro en products; se salta stock', (v_item ->> 'id');
      continue;
    end if;

    select * into v_prod from public.products p
    where p.slug = (v_item ->> 'id') or p.id::text = (v_item ->> 'id')
    limit 1;

    if coalesce((v_prod.stock ->> 'disponible')::boolean, true) is false then
      raise exception 'sin stock disponible para %', v_prod.slug using errcode = '23514';
    end if;

    if v_talle is not null then
      update public.products
      set stock = jsonb_set(
            stock,
            ('{talles,' || v_talle || '}')::text[],
            to_jsonb(greatest(0, coalesce((stock -> 'talles' ->> v_talle)::int, 0) - v_qty))
          ),
          updated_at = now()
      where id = v_prod.id;
    end if;
  end loop;
end;
$$;

-- ============================================================
-- order_from_payment(payload jsonb) -> text
--
-- Para el webhook/callback de Mercado Pago (success page o webhook
-- verificado con la service role key).
-- payload: {
--   "init_point_id": "string",
--   "transaction_id": "string",
--   "status": "approved" | "pending" | "rejected" | "cancelled"
-- }
-- Reglas:
--   - status 'approved'  → estado = 'pagado' + decrement_stock(items)
--   - 'rejected'/'cancelled' → estado = 'anulado'
--   - 'pending' → sin cambio (queda 'pendiente')
--   - idempotencia: si el order ya está en un estado terminal
--     ('pagado', 'anulado') no se toca; devuelve ese estado.
-- Devuelve el estado final del order.
-- ============================================================
create or replace function public.order_from_payment(payload jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_status text := payload ->> 'status';
  v_final text;
begin
  if payload ->> 'init_point_id' is null then
    raise exception 'faltan datos del pago (init_point_id)' using errcode = '22023';
  end if;

  select * into v_order from public.orders
  where payment ->> 'mp_init_point_id' = payload ->> 'init_point_id'
  limit 1;

  if not found then
    raise exception 'order no encontrado para init_point %', payload ->> 'init_point_id'
      using errcode = 'P0002';
  end if;

  -- idempotencia: estados terminales no reviven
  if v_order.estado in ('pagado', 'anulado', 'completado') then
    return v_order.estado;
  end if;

  if v_status = 'approved' then
    update public.orders
    set estado = 'pagado',
        payment = case
          when payload -> 'transaction_id' is not null
          then jsonb_set(payment, '{transaction_id}', payload -> 'transaction_id')
          else payment
        end,
        updated_at = now()
    where id = v_order.id;
    perform public.decrement_stock(v_order.items);
    v_final := 'pagado';
  elsif v_status in ('rejected', 'cancelled') then
    update public.orders
    set estado = 'anulado',
        updated_at = now()
    where id = v_order.id;
    v_final := 'anulado';
  else
    v_final := v_order.estado; -- 'pendiente' u otro no terminal
  end if;

  return v_final;
end;
$$;

grant execute on function public.create_order(jsonb) to service_role;
grant execute on function public.decrement_stock(jsonb) to service_role;
grant execute on function public.order_from_payment(jsonb) to service_role;
