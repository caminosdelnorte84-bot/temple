Fase 1 - Arquitectura del proyecto (hecha conforme a las 5 respuestas de Fase 0):

## Importers y Callers
- Todos los departamentos (Producto/Arquitectura, Diseño UI, Copy/SEO, Backend, Community Manager, Frontend, QA, DevOps) consultan este documento para alinear decisiones de arquitectura.
- Frontend lee para definir endpoints y integraciones API.
- Backend usa como referencia para contratos de API.

## Datos y Esquemas Afectados
- Base de datos Supabase: tablas products, categories, orders, cart — **talles y colores van anidados como JSONB en `products`** (decisión confirmada, sin tablas sizes/colors separadas)
- Categorías confirmadas por el usuario: `essential`, `oversize`, `chomba`, `stoic`
- Endpoints API: GET /api/products, GET /api/products/:id, POST /checkout (Function Temple)
- Flujo de datos: productos desde Supabase → frontend renderizado → carrito localStorage → checkout Function → Mercado Pago

## Verbatim del usuario (Fase 0)
"1 ofrecer vender indumentaria con estilo unico calidad inigualable
2 publico joven cualquier sea el sexo y edad
3 desarrolo de la web para publicarlo
4 si ya hay logo esta en esta xcarpeta
5 cloudfare git hub y supabase si hay algo mas lo vemos"

## Arquitectura Propuesta
- **Frontend**: Cloudflare Pages + Vite 8.4.0 + JS vanilla ESM (**sin React** — el repo actual es vanilla: index.html con script inline + main.js de entrada neutra), deploy desde GitHub
- **Definición estricta**: Vite 8.4.0 + JS vanilla ESM (type: "module"), cero bundle de React. index.html con script defer en main.js neutro sin importaciones de framework.
- **Backend/API**: Cloudflare Functions (Wrangler) — endpoint `/checkout` ya implementado en Temple repo
- **Base de datos**: Supabase PostgreSQL — productos, categorías, pedidos, carrito
- **Storage**: Supabase Storage — imágenes de productos, assets
- **CI/CD**: GitHub Actions → Cloudflare Pages/Functions

## Flujo de Datos Completo
1. Admin carga productos → Supabase (products, categories, sizes, colors)
2. Frontend fetch `/api/products` → renderiza catálogo con filtros
3. Usuario selecciona producto → configura talle/color → addToCart()
4. Carrito accumula items en localStorage + UI update
5. Usuario checkout() → fetch `/checkout` (POST) → valida payload → Mercado Pago preference
6. Usuario redirige a `init_point` en Mercado Pago → pago completado → order created en Supabase
7. **Validación webhook opcional**: Considerar verificación del pago vía webhook/endpoint Supabase `public.order_from_payment` en lugar de depender únicamente del regreso por `back_urls`. Esto asegura que la orden solo se marque como `pagado` después de confirmación real de Mercado Pago.

## Convenios entre Departamentos
- **Regla Cero Suposiciones** (CLAUDE.md): Frontend nunca inventa campos de API ni textos. Siempre lee context/03-api-contratos.md y context/04-copy-seo.md.
- **Sin Lorem Ipsum** (CLAUDE.md): Todo texto visible sale de context/04-copy-seo.md.
- **Social <-> Web** (CLAUDE.md): Enlaces de campaña con parámetros UTM desde context/05-social-media.md; Frontend incluye og:title, og:description, og:image.
- **Handoff Obligatorio** (CLAUDE.md): Cada departamento cierra con [DEPTO]: [ESTADO]: [ARTEFACTOS]: [SIGUIENTE PASO].

## Restricciones Tecnológicas (heredado de Temple repo)
- TypeScript en todo el código
- ESM (`"type": "module"`)
- Vite 8.4.0 para dev/build (`npm run build` ✅ verificado)
- Cloudflare Functions `onRequestPost` pattern (context.request/context.env)
- Mercado Pago checkout preferences (Bearer env.MP_ACCESS_TOKEN, init_point, back_urls, auto_return "approved", currency ARS)
- Responsivo-first: móvil es el primer breakpoint
- Build verificado: `npm run build` pasa (9 módulos transformados, dist/index.html 13.31 kB, gzip 3.85 kB, ~483ms)

## Next Steps (Fase 2)
- Diseño UI: context/02-diseno-ui.md — layouts, componentes, sistema de diseño
- API Contracts: context/03-api-contratos.md — schemas completos de todos los endpoints
- Copy/SEO: context/04-copy-seo.md — todos los textos visibles, sin Lorem Ipsum