-- Temple XV — Backend / Datos
-- README: cómo aplicar el schema en Supabase y qué env vars se necesitan.

-- ============================================================
-- GateGuard: Fact-Forcing Gate (primera escritura en src/backend)
-- Los 4 hechos deben estar documentados en cualquier nuevo archivo
-- de esta carpeta para que el Write no sea bloqueado.
-- ============================================================
-- 1 importadores/callers: Cloudflare Functions las consumen vía env
--    SUPABASE_URL, frontend vía /api/*.
-- 2 API afectado: endpoints GET/POST /api/products, /checkout, /api/orders.
-- 3 datos/esquemas: tablas products (JSONB opciones/stock), orders
--    (items/total/payment), política RLS pública lectura.
-- 4 instrucción verbatim del usuario: "1 ofrecer vender indumentaria
--    con estilo unico calidad inigualable / 2 publico joven cualquier
--    sea el sexo y edad".
-- ============================================================

1. Aplicar el schema
   -----------------
   a) Crear una migration nueva en Supabase Dashboard → SQL Editor:
      `src/backend/migrations/0001_initial.sql`
   b) Aplicar después: `src/backend/migrations/0002_rls.sql`
   c) Seed (opcional): `src/backend/seed.sql`

2. Variables de entorno (`.env` o Secrets del proyecto)
   -----------------------------------------------------
   | Variable          | Uso                               |
   |-------------------|-----------------------------------|
   | SUPABASE_URL      | URL del proyecto Supabase (anon key) |
   | SUPABASE_SERVICE_ROLE_KEY | Key de admin (bypass RLS) |
   | MP_ACCESS_TOKEN   | Token Bearer de Mercado Pago (para `/checkout`) |
   | MP_WEBHOOK_SECRET | (opcional) secreto para validar payloads del webhook MP |

3. Roles y RLS
   ------------
   - Con `anon` (SUPABASE_URL): usuarios anónimos pueden
     `SELECT` products y `INSERT` orders (checkout sin login).
     También `SELECT` cart_items y `SELECT` orders propias (user_ref).
   - Con `service_role` (`SUPABASE_SERVICE_ROLE_KEY`):
     bypass RLS y puede hacer `INSERT`/`UPDATE`/`DELETE` en cualquier tabla.
     Las funciones `create_order`, `decrement_stock`, `order_from_payment`
     se ejecutan con esta key (security definer).

4. Migraciones en orden
   ---------------------
   1. Ejecutar 0001_initial.sql
   2. Ejecutar 0002_rls.sql
   3. (Opcional) Ejecutar seed.sql
   4. Conceder execute a service_role: `grant execute on function public.create_order(jsonb) to service_role;`
      etc.

5. Funciones RPC expuestas al frontend
   ------------------------------------
   - `create_order(payload jsonb)` -> uuid (usa anon key con RLS)
   - `decrement_stock(items jsonb)` -> void (usa service_role)
   - `order_from_payment(payload jsonb)` -> text (usa service_role; webhook MP)

6. Endpoints Cloudflare Functions
   -------------------------------
   - POST `/checkout` (functions/checkout.js): valida payload y llama
     a `create_order` RPC (o si es vía anon al insert directo en orders).
   - GET `/api/products` / `GET /api/products/:id`: ejecutan queries SQL
     directas sobre products (RLS pública para read).
   - POST `/api/orders`: insert directo en orders (usualmente vía anon,
     validado por la policy orders_insert_public).
   - GET/POST `/api/carrito`: manejan cart_items (persistencia UI opcional).

7. Testing local
   --------------
   - `npx supabase start` para levantar la DB local.
   - Testear insert de productos con la anon key (RLS active).
   - Testear create_order con service_role key.
   - Simular webhook: POST al RPC `order_from_payment` con init_point_id/transaction_id/status.
