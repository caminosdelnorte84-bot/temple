-- Temple XV — Backend / Datos
-- Seed con datos REALES del repo (dist/data/products.json + public/images/).
-- Precios en centavos ARS. Stock: valores iniciales de ejemplo por talle
-- (el admin los ajusta en Supabase — Regla 1: no se asume disponibilidad).
-- Aplicar DESPUÉS de 0001_initial.sql y 0002_rls.sql (RLS: insert como
-- service role o vía psql con rol owner).

insert into public.products
  (id, slug, categoria, nombre, precio, descripcion, historia,
   especificaciones, opciones, imagen, stock, created_at)
values
  -- 1) Remera Essential — 28000 centavos
  (
    gen_random_uuid(), 'remera-essential-01', 'essential', 'Remera Essential', 28000,
    'Diseño atemporal con corte anatómico.',
    'Confeccionada con algodón orgánico de fibra larga, seleccionada por su suavidad superior y durabilidad excepcional.',
    '{"material":"100% Algodón Orgánico GOTS","gramaje":"180 GSM"}'::jsonb,
    '{"talles":["S","M","L","XL","XXL","3XL"],
      "colores":[
        {"nombre":"Blanca","imagen":"/images/essential-white.webp"},
        {"nombre":"Gris","imagen":"/images/essential-gray.webp"},
        {"nombre":"Azul","imagen":"/images/essential-blue.webp"},
        {"nombre":"Negra","imagen":"/images/essential-black.webp"}
      ]}'::jsonb,
    '/images/essential-white.webp',
    '{"disponible":true,"talles":{"S":10,"M":10,"L":10,"XL":5,"XXL":5,"3XL":3}}'::jsonb,
    now()
  ),
  -- 2) Remera Oversize — 30000 centavos
  (
    gen_random_uuid(), 'remera-oversize-01', 'oversize', 'Remera Oversize', 30000,
    'Corte holgado y estilo urbano.',
    'Diseñada con un gramaje superior para ofrecer una estructura contundente y un fit urbano impecable que mantiene su forma con el paso del tiempo.',
    '{"material":"100% Algodón Premium","gramaje":"240 GSM"}'::jsonb,
    '{"talles":["M","L","XL","XXL"],
      "colores":[
        {"nombre":"Blanca","imagen":"/images/over1.jpg"},
        {"nombre":"Gris","imagen":"/images/over2.jpg"},
        {"nombre":"Azul","imagen":"/images/over1.jpg"},
        {"nombre":"Roja","imagen":"/images/over2.jpg"}
      ]}'::jsonb,
    '/images/over1.jpg',
    '{"disponible":true,"talles":{"M":8,"L":8,"XL":5,"XXL":4}}'::jsonb,
    now()
  ),
  -- 3) Chomba Piqué — 35000 centavos
  (
    gen_random_uuid(), 'chomba-pique-01', 'chomba', 'Chomba Piqué', 35000,
    'Clásica y elegante para toda ocasión.',
    'Un clásico rediseñado con tejido de alta densidad, garantizando transpirabilidad y una presencia sofisticada en cualquier entorno.',
    '{"material":"100% Algodón Piqué","gramaje":"220 GSM"}'::jsonb,
    '{"talles":["S","M","L","XL","XXL","3XL"],
      "colores":[
        {"nombre":"Blanca","imagen":"/images/chomba-blanca.png"},
        {"nombre":"Gris","imagen":"/images/chomba-gris.png"},
        {"nombre":"Azul","imagen":"/images/chomba-azul.png"},
        {"nombre":"Roja","imagen":"/images/chomba-roja.png"},
        {"nombre":"Negra","imagen":"/images/chomba-negra.png"}
      ]}'::jsonb,
    '/images/chomba-blanca.png',
    '{"disponible":true,"talles":{"S":6,"M":6,"L":6,"XL":3,"XXL":3,"3XL":2}}'::jsonb,
    now()
  ),
  -- 4) Remera Stoic Balance — 32000 centavos
  (
    gen_random_uuid(), 'remera-stoic-01', 'stoic', 'Remera Stoic Balance', 32000,
    'Diseño exclusivo de la colección Estoica.',
    'Inspirada en el equilibrio mental y físico, una pieza con diseño audaz para quienes buscan la calma en el caos.',
    '{"material":"100% Algodón Premium","gramaje":"240 GSM"}'::jsonb,
    '{"talles":["M","L","XL","XXL"],
      "colores":[
        {"nombre":"Frente","imagen":"/images/stoic-balance-front.webp"},
        {"nombre":"Atrás","imagen":"/images/stoic-balance-tras.webp"}
      ]}'::jsonb,
    '/images/stoic-balance-front.webp',
    '{"disponible":true,"talles":{"M":5,"L":5,"XL":3,"XXL":3}}'::jsonb,
    now()
  ),
  -- 5) Remera Aegis 1773 — 32000 centavos
  (
    gen_random_uuid(), 'remera-aegis-1773', 'essential', 'Remera Aegis 1773', 32000,
    'Diseño técnico de la serie Aegis 1773.',
    'Inspirada en la estética técnica, fusionando funcionalidad y estilo minimalista.',
    '{"material":"100% Algodón Premium","gramaje":"240 GSM"}'::jsonb,
    '{"talles":["S","M","L","XL","XXL","3XL"],
      "colores":[
        {"nombre":"Negro","imagen":"/images/aegis-negra.webp"},
        {"nombre":"Blanco","imagen":"/images/aegis-negra.webp"},
        {"nombre":"Verde","imagen":"/images/aegis-negra.webp"}
      ]}'::jsonb,
    '/images/aegis-negra.webp',
    '{"disponible":true,"talles":{"S":4,"M":6,"L":6,"XL":4,"XXL":2,"3XL":2}}'::jsonb,
    now()
  ),
  -- 6) Sudadera / Musculosa Oversize Lavada — 35000 ARS
  (
    gen_random_uuid(), 'musculosa-oversize-lavada-01', 'oversize', 'Sudadera / Musculosa Oversize Lavada', 35000,
    'Prenda sin mangas de corte oversize en algodón lavado negro con estampado vertical minimalista en tinta blanca.',
    'Algodón lavado de calce holgado con estampado vertical minimalista en tinta blanca, pensado para sumar presencia limpia sin recargar el look.',
    '{"material":"Algodón lavado","gramaje":"Por confirmar"}'::jsonb,
    '{"talles":["S","M","L","XL"],
      "colores":[
        {"nombre":"Negro lavado","imagen":"/images/musculosa-lavada-negra.webp"}
      ]}'::jsonb,
    '/images/musculosa-lavada-negra.webp',
    '{"disponible":true,"talles":{"S":0,"M":0,"L":0,"XL":0}}'::jsonb,
    now()
  );
