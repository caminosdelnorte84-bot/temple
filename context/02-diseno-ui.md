Fase 2 - Diseño UI (versión 2 — especificación final, construida sobre la versión 1).
Según Fase 0 verbatim: "1 ofrecer vender indumentaria con estilo unico calidad inigualable / 2 publico joven cualquier sea el sexo y edad".

## Importers y Callers
- **Frontend (src/frontend/)**: usa este documento como contrato visual único. No inventa colores, tamaños ni espaciados que no estén aquí.
- **QA**: audita contra este documento (contraste, breakpoints, states de componentes).
- **Community Manager**: referencia para banners, paleta y branding en campañas y redes.
- **DevOps**: medidas de OG y rutas de assets para el deploy en Cloudflare Pages.

## Afectados (funciones/API y datos)
- Layouts: home, catálogo, producto, carrito/checkout.
- Componentes: ProductCard, FilterButtons, Carousel, CartOverlay, AddToCartButton, Navbar, Selectors.
- Tokens CSS que van en `src/styles/` (variables `--color-*`, `--space-*`, `--font-*`, `--bp-*`).
- Data: `public/data/products.json` (campos existentes: `nombre`, `precio`, `categoria`, `opciones.talles`, `opciones.colores`, `imagen`) — el diseño solo especifica CÓMO se renderizan, no inventa campos nuevos (Regla 1).
- Assets: logo `public/images/logo-sin-rugby.png` (única fuente de marca confirmada), banners OG nuevos en `public/images/`.

## Verbatim usuario (Fase 0)
"1 ofrecer vender indumentaria con estilo unico calidad inigualable
2 publico joven cualquier sea el sexo y edad"

---

## 1. Identidad Visual — Temple XV

### Posicionamiento
"Estilo único, calidad inigualable". La marca debe leerse como **indumentaria de autor urbana**, NO fast fashion. Criterios de decisión visual:

| Fast fashion (evitar) | Temple XV (hacer) |
|---|---|
| Colores saturados, banners de descuento | Fondo oscuro, acento dorado sobrio |
| Tipografía genérica (Arial, Inter por defecto) | Display con carácter (Anton) + body técnico (Space Grotesk) |
| Grid denso, mucho texto por card | Respiración: 3 columnas máx., copy corto |
| Animaciones llamativas | Transiciones lentas (300–800ms, easing `cubic-bezier(0.2,0,0.2,1)`), sin parallax agresivo |
| Logo estirado/cambiado | Logo siempre a escala fija, nunca recortado |

### Estética
- **Base oscura** (negro profundo) con **acento dorado** = temple/santuario urbano: serio, premium, atemporal. Encaja con público joven sin verse "niño", y funciona para todos los géneros (neutral de género por diseño).
- **Logotipo**: `public/images/logo-sin-rugby.png` (único asset de marca confirmado). Regla: se muestra siempre en blanco/dorado negativo sobre fondo oscuro; tamaño min 48px alto, max 160px alto.
- **Fotografía**: producto sobre fondo neutro (existente en `public/images/`: `essential-*.jpg`, `chomba-*.png`, `over*.jpg`, `stoic-balance-*.jpg`). Ratio 3:4 vertical en cards (ya definido en `index.html`: `aspect-ratio: 3/4`).
- **Anticva** (`public/fonts/Anticva-Regular.otf`) queda reservada **solo para el logotipo/marca**, no para body ni UI.

---

## 2. Paleta de Colores (hex exactos + contraste)

| Token | Hex | Uso | Contraste vs fondo |
|---|---|---|---|
| `--color-bg` | `#0D0D0D` | Fondo global (body, overlays) | — |
| `--color-surface` | `#1A1A1A` | Cards, inputs, nav sticky | — |
| `--color-surface-raised` | `#262626` | Hover de superficies, chips | — |
| `--color-text` | `#FFFFFF` | Texto primario | 19.4:1 sobre `#0D0D0D` (AAA) · 17.4:1 sobre `#1A1A1A` (AAA) |
| `--color-text-muted` | `#A3A3A3` | Texto secundario, captions | 7.7:1 sobre `#0D0D0D` (AAA) · 6.9:1 sobre `#1A1A1A` (AAA) |
| `--color-primary` | `#FFFFFF` | Botones sólidos (fondo), texto blanco sobre él `#0D0D0D` | 19.4:1 (AAA) |
| `--color-accent` | `#C9A961` | Acento dorado: hover de botones outline, activos, íconos, detalles | 8.6:1 sobre `#0D0D0D` (AAA) · 7.7:1 sobre `#1A1A1A` (AAA) · **nunca sobre `#FFFFFF` (2.3:1 — no pasa ni 3:1 de UI no-texto)** |
| `--color-danger` | `#E5484D` | Errores, badges de descuento | 5.0:1 sobre `#0D0D0D` (AA normal) |

**Reglas WCAG 2.1 AA (mínimo, obligatorio):**
- Texto normal (≥16px o 24px bold): ≥ **4.5:1**.
- Texto grande (≥24px o 18.7px bold): ≥ **3:1**.
- UI no-texto (borde de input, íconos, separadores activos): ≥ **3:1**.
- Texto sobre `--color-accent` (#C9A961) SIEMPRE `#0D0D0D` (8.6:1, AAA). Nunca texto muted ni blanco sobre acento; nunca acento sobre fondo blanco.
- Estado `disabled`: mínimo 2.4:1 contra el fondo, con cursor `not-allowed`.

### Tokens en CSS (para `src/styles/tokens.css`)
```css
:root {
  --color-bg: #0D0D0D;
  --color-surface: #1A1A1A;
  --color-surface-raised: #262626;
  --color-text: #FFFFFF;
  --color-text-muted: #A3A3A3;
  --color-primary: #FFFFFF;
  --color-accent: #C9A961;
  --color-danger: #E5484D;
}
```

---

## 3. Tipografías

### Familias (Google Fonts, exactas)
| Rol | Familia | Pesos | Notas |
|---|---|---|---|
| Display (H1–H3, hero, banners) | **Anton** | 400 | Condensada, carácter editorial urbano. `letter-spacing: 0.02em–0.05em` según tamaño |
| Body / UI / botones | **Space Grotesk** | 400, 500, 700 | Técnica y legible; para botones: 500–700 + `text-transform: uppercase` + `letter-spacing: 0.1em` |
| Marca | **Anticva** (asset local `public/fonts/Anticva-Regular.otf`) | Regular | SOLO logotipo/marca, nunca body ni UI |

### Escala tipográfica (px) — modular, ratio base 1.333

| Token | Móvil (<768px) | Tablet (768–1023px) | Desktop (≥1024px) | Uso |
|---|---|---|---|---|
| `--font-xs` | 12px | 12px | 12px | Label, caption, alt de íconos |
| `--font-sm` | 14px | 14px | 14px | Selector de talle/color, badge carrito |
| `--font-md` | 16px | 16px | 16px | Body base, botones, precios |
| `--font-lg` | 19px | 20px | 20px | H3, precio destacado |
| `--font-xl` | 24px | 27px | 27px | H3 grande |
| `--font-2xl` | 32px | 36px | 36px | H2 |
| `--font-3xl` | 40px | 48px | 48px | H1 |
| `--font-hero` | 56px | 72px | 96px | Hero (Anton, 400) |

- Line-height: `--font-hero` 1.0 · H1–H3 1.1 · body 1.5 · UI 1.4.
- `font-display: swap` para Anton/Space Grotesk; Anticva sin fallback crítico (es el logo).
- Google Fonts: `<link>` en `index.html` con `preconnect` a `fonts.googleapis.com` / `fonts.gstatic.com`, parámetro `family=Anton&family=Space+Grotesk:wght@400;500;700&display=swap`.

---

## 4. Breakpoints y espaciado (mobile-first)

### Breakpoints (únicos, declarados en tokens)
```css
:root {
  --bp-tablet: 768px;
  --bp-desktop: 1024px;
}
```
| Rango | Device | Columnas catálogo |
|---|---|---|
| 320–767px | Móvil | 1 columna (grid `minmax(280px, 1fr)`) |
| 768–1023px | Tablet | 2 columnas |
| ≥1024px | Desktop | 3 columnas (máx., `max-width: 1200px` centrado) |

### Espaciado (escala 4, px)
`--space-1: 4px · --space-2: 8px · --space-3: 12px · --space-4: 16px · --space-6: 24px · --space-8: 32px · --space-12: 48px · --space-16: 64px · --space-24: 96px`

| Superficie | Padding/gap por breakpoint |
|---|---|
| Página (contenedor) | 16px (móvil) · 24px (tablet) · 32px (desktop) |
| Sección vertical | 48px · 64px · 96px |
| Card interna | 16px · 24px · 32px |
| Gap entre cards del catálogo | 24px · 32px · 48px |
| Nav (alto) | 64px (móvil) · 72px (tablet) · 88px (desktop) |
| Target táctil mínimo (todo) | 44×44px — inamovible en móvil |

---

## 5. Componentes responsive mobile-first (specs finales)

### 5.1 ProductCard
| Propiedad | 320px | 768px | 1024px+ |
|---|---|---|---|
| Ancho | 100% (1 col) | 50% (2 col) | 33% (3 col) |
| Imagen | `aspect-ratio 3/4`, `object-fit: contain` sobre `--color-surface`, `loading="lazy"` | igual | igual |
| Nombre | `--font-lg`, Space Grotesk 500, 1 línea + ellipsis | `--font-lg` | `--font-xl` |
| Precio | `--font-md` muted + `--color-text` en el número | igual | igual |
| Selectors | talles y colores (componente 5.7) | igual | igual |
| CTA | AddToCartButton full-width 48px alto | 160px | 200px |
| Padding interno | 16px | 24px | 32px |

**States:**
- `default`: fondo `--color-surface`, sin borde.
- `hover` (solo pointer fine): imagen `scale(1.05)` en 800ms `cubic-bezier(0.2,0,0.2,1)`; card sube 2px (`translateY`), borde 1px `--color-accent` con opacidad 40%.
- `active` (touched): `scale(0.99)`, feedback 100ms.
- `out-of-stock` (producto sin talles habilitados en `opciones.talles`): badge `--color-danger` `--font-xs` arriba-derecha de la imagen + CTA disabled.
- `error` (fallback de imagen, ya resuelto en `index.html` con `PLACEHOLDER_IMG`): placeholder SVG 300×400 sobre `#1A1A1A` con "Sin imagen" `--font-xs` muted — se mantiene.

### 5.2 FilterButtons
| Propiedad | 320px | 768px | 1024px+ |
|---|---|---|---|
| Layout | fila horizontal **scrollable** (`overflow-x: auto`, sin scrollbar visible), botones no envuelven | `flex-wrap: wrap`, gap 8px, centrado | igual |
| Botón | min 44px alto, padding 12×16, `--font-sm` uppercase | igual | padding 12×20 |
| Ubicación | sticky bajo nav (64px), z-90 | igual | igual |

**Categorías permitidas (SOLO estas, de `01-arquitectura.md`)**: `Todas`, `essential`, `oversize`, `chomba`, `stoic`.
> Nota cero-suposición: `index.html` actual tiene 6 slides de carousel y un slide que filtra por `accesorios` (slide 5, "Technical Gear"). La categoría `accesorios` **no** existe en el catálogo confirmado. Corresponde a Frontend (Fase 4) ajustar el carousel a 5 slides y quitar ese filtro — este documento no lo resuelve a texto.

**States:**
- `default`: fondo `--color-surface`, texto `--color-text-muted`, sin borde.
- `active`: exactamente 1 a la vez. Fondo `--color-accent`, texto `#0D0D0D`, peso 700.
- `hover`: borde 1px `--color-text`, texto `--color-text`.
- `disabled`: opacidad 0.4, `cursor: not-allowed` (ej. categoría con 0 productos).

### 5.3 Carousel (editorial, hero)
| Propiedad | 320px | 768px | 1024px+ |
|---|---|---|---|
| Alto | 70vh (mín 480px) | 80vh | 100vh |
| Títulos slide | `--font-3xl` (40px) | `--font-hero` 72px | `--font-hero` 96px |
| CTA slide | ancho 100% del overlay, 48px | 48×160px | 56×200px |
| Logo en slide | 96px alto | 120px | 150px (como `index.html` actual) |
| Botones prev/next | 44×44px, `position: absolute` laterales, fondo `rgba(0,0,0,0.5)` | 56×56px | 64×64px |
| Indicadores | 8×8px, gap 8, bottom 16px, active = `--color-accent` (vs blanco actual) | 10×10 | 10×10 |
| Transición | 800ms `ease-in-out` (igual a actual), autoplay 4000ms **pausado** con hover/focus y al salir de viewport | igual | igual |
| Overlay del slide | `rgba(0,0,0,0.4)` actual; en móvil padding 16, ancho 90% | padding 24, 80% | igual |

**States:**
- `default`: slide activo nítido, indicadores inactivos 50% opacidad.
- `hover` (botones prev/next): fondo `rgba(201,169,97,0.8)` (acento), cursor pointer.
- `active` (indicador): 100% opacidad + acento dorado.
- `disabled`: n/a (carousel siempre navegable; si hay 1 slide, se ocultan prev/next/indicadores).
- `error` (slide sin imagen): fondo sólido `--color-bg` + slide sigue visible (el overlay lleva el contenido).

### 5.4 CartOverlay
| Propiedad | 320px | 768px | 1024px+ |
|---|---|---|---|
| Panel | **100% ancho** (slide-in por `left: -100%` → `left: 0`), alto 100dvh | panel derecho 380px | panel derecho **420px** (el 350px actual queda chico para 2 líneas de detalle) |
| Transición | 300ms `cubic-bezier(0.2,0,0.2,1)` | 300ms | 300ms |
| Item | miniatura 48×64 (3:4) · nombre `--font-md` · detalle talle·color `--font-sm` muted · precio `--font-md` · botón "x" 44×44 | igual | igual |
| Header | "Tu Carrito" `--font-2xl` + close 44×44 | `--font-2xl` | `--font-2xl` |
| Footer | total `--font-lg` + CTA "Finalizar Compra" full-width 56px (AddToCartButton solid) | igual | igual |
| Fondo | scrim `rgba(0,0,0,0.6)` (móvil) | scrim | scrim |

**States:**
- `closed` (default): `visibility: hidden`, panel off-screen; no captura de scroll del body (el body se bloquea solo cuando está abierto).
- `open`: panel visible, foco atrapado (Escape cierra y devuelve foco al botón que lo abrió).
- `empty`: mensaje (texto de `04-copy-seo.md`) `--font-md` muted centrado + CTA "Seguir comprando" outline.
- `loading` (checkout en curso): CTA muestra spinner (12px, borde `--color-accent`) + texto "Procesando…" — texto exacto de `04-copy-seo.md`; botones disabled.
- `error` (falla `/checkout`): toast inline arriba del CTA, 1px borde `--color-danger`, `--font-sm`, 4s auto-dismiss; el carrito NO se pierde.

### 5.5 AddToCartButton
| Propiedad | 320px | 768px | 1024px+ |
|---|---|---|---|
| Alto | 48px (táctil) | 48px | 56px |
| Ancho | 100% en card · auto (min 160px) | auto (min 200px) | auto (min 200px) |
| Tipografía | Space Grotesk 500, `--font-sm`/`--font-md`, uppercase, `letter-spacing: 0.1em` (patrón actual de `.add-to-cart`) | igual | igual |

**Variantes y states:**
- `outline` (default en card): `border: 1px solid --color-text` (17.4:1 sobre `#1A1A1A` ✓ AAA), texto blanco, fondo transparente.
- `solid` (carrito/checkout): fondo `--color-primary` (#FFFFFF), texto `#0D0D0D` (19.4:1, AAA).
- `hover`: outline → fondo `--color-accent`, texto `#0D0D0D`; solid → `translateY(-2px)` + sombra `0 4px 16px rgba(201,169,97,0.25)`.
- `active`: `scale(0.98)`.
- `disabled`: 40% opacidad, `cursor: not-allowed`, sin hover. **Regla de negocio actual**: falta talle (o color si el producto lo requiere) → el botón queda **disabled** (reemplaza el `alert()` actual de `index.html`); solo se habilita cuando hay selección válida.
- `success` (feedback post-add, 1500ms): el ítem entra al overlay, y el botón muestra "Agregado ✓" 1.5s antes de volver al default.

### 5.6 Navbar
| Propiedad | 320px | 768px | 1024px+ |
|---|---|---|---|
| Alto | 64px | 72px | 88px |
| Logo | 48px alto (izquierda) | 56px | 64px (max 160px) |
| Menú | **hamburguesa** 44×44 → drawer full-width (fondo `--color-bg`) | hamburguesa | links visibles: `Inicio · Catálogo · essential · oversize · chomba · stoic` (labels de `04-copy-seo.md`) |
| Ícono carrito | 44×44 + badge count (mín 20×20, fondo `--color-accent`, texto `#0D0D0D`, `--font-xs` 700) | igual | igual |
| Fondo | sticky top, `--color-bg` 80% opacidad + `backdrop-filter: blur(8px)` | igual | igual |

**States:**
- `default`: links muted, hover → `--color-text`.
- `active` (ruta actual): subrayado 2px `--color-accent`.
- `hover` (drawer abierto, hamburguesa): fondo del ítem `--color-surface-raised`.
- `disabled`: no aplica a nav.
- `error`: no aplica.
- z-index: nav 90 · scrim 1001 · cart overlay 1002 (arregla la pila actual, donde cart 1001 > nav).

### 5.7 Selectors (talle + color)
| Propiedad | 320px | 768px | 1024px+ |
|---|---|---|---|
| Layout | `flex-wrap: wrap`, gap 8px | gap 8px, 2 líneas máx | gap 8px |
| Botón talle | 44×44 min (S/M/L/XL/XXL/3XL caben por label), `--font-sm` | igual | padding 12×20, 44 alto |
| Chip color | 44 alto, swatch circular 20×20 (toma la imagen del color de `opciones.colores[].imagen`) + label `--font-xs` truncado 8ch | igual | igual |

**States:**
- `default`: 1px borde `#333` (patrón actual), texto muted.
- `hover`: borde `--color-text`.
- `active`: exactamente 1 por grupo — fondo `--color-accent`, texto `#0D0D0D`, 700 (reemplaza el blanco/negro invertido actual para coherencia con la paleta).
- `disabled` (talle agotado para ese producto): 30% opacidad, tachado, `cursor: not-allowed` — se deriva de la lista de `opciones.talles` (no inventamos stock; si `03-api-contratos.md` no define stock, el estado disabled queda documentado pero no se habilita — Regla 1).
- `error`: si el usuario toca CTA sin talle (no debería ser posible porque el CTA queda disabled), fallback: shake 200ms de la fila de talles + mensaje de `04-copy-seo.md` `--font-xs` `--color-danger`.
- **Accesibilidad**: cada grupo con `role="radiogroup"`, botones `role="radio"`, `aria-checked`, flechas izquierda/derecha navegan.

---

## 6. Banners Open Graph — medidas y producción

### Dimensiones exactas (obligatorio)
| Uso | Tamaño | Archivo (nuevo, en `public/images/`) |
|---|---|---|
| Social (Facebook, LinkedIn, Telegram, WhatsApp web) y web | **1200×630 px** | `public/images/og-hero-1200x630.png` |
| Fallback / WhatsApp, X | **640×640 px** | `public/images/og-fallback-640x640.png` |
| Instagram, TikTok (posteo de campaña) | **1080×1080 px** | `public/images/og-social-1080x1080.png` |

Formato: **PNG** (negro sólido + acento dorado: sin pérdida, y el negro no "se mueve" con JPEG). Peso objetivo < **300 KB** cada uno (OG ideal < 500 KB). `alt`/texto accesible no aplica (las redes lo leen de `og:title`).

### Composición del banner 1200×630 (especificación de producción)
- Fondo: `#0D0D0D` + gradiente radial centro (`#1A1A1A` → `#0D0D0D`, patrón del body actual de `index.html`).
- Logo: `logo-sin-rugby.png` versionado **negativo blanco**, alto **180px**, centrado (margen 120px de cada lado mínimo).
- Debajo del logo: tagline en **Anton 72px**, `#C9A961` (acento; 8.6:1 sobre `#0D0D0D`, AAA): texto exacto **"Estilo único. Calidad inigualable."** — pero **el copy final lo aprueba `04-copy-seo.md`** (Regla 2: el banner no lleva texto que no esté ahí).
- Línea inferior: "TEMPLE XV" en Space Grotesk 500, `--font-sm` escala ×2, letter-spacing 0.3em, `#A3A3A3`.
- Composición 640×640: logo 240px + tagline Anton 40px, mismo fondo.
- Composición 1080×1080: layout vertical — logo 280px arriba, tagline Anton 64px, pie de marca abajo (misma regla de copy).
- Zona segura: contenido dentro de 10% de borde (recorte de previews).
- Tooling: generar desde `logo-sin-rugby.png` + tokens de esta paleta (script o editor), exportar a `public/images/`, verificar peso y contraste del texto (Anton 72px sobre `#0D0D0D` = 19.4:1 AAA ✓; tagline en acento 72px = 8.6:1 AAA ✓).

### Assets a generar y guardar (checklist)
- [ ] `public/images/og-hero-1200x630.png` — banner principal (usado en `og:image` de TODAS las páginas — Regla 3).
- [ ] `public/images/og-fallback-640x640.png` — fallback para plataformas que ignoran 1200×630.
- [ ] `public/images/og-social-1080x1080.png` — solo para Community Manager (posts de campaña en `marketing/`); **no** se enlaza desde la web como `og:image`.

### Regla 3 (Social↔Web) aplicada
Toda página de la web incluye `og:title`, `og:description` y `og:image` (la web: `og-hero-1200x630.png`; producto: `og-fallback-640x640.png` como fallback cuando el producto aún no tiene banner propio). Los textos de `og:title`/`og:description` salen **exclusivamente** de `04-copy-seo.md`. Los enlaces de campaña de CM llevan los parámetros UTM de `05-social-media.md` (p. ej. `?utm_source=instagram&utm_medium=organic&utm_campaign=<campaña>&utm_content=<id_post>`).

### Handoff
- **Community Manager**: recibe los 3 banners y la paleta; no rediseña — si necesita variantes, pide en `05-social-media.md` y se genera desde estos tokens.
- **Frontend**: incluye las 3 meta OG en el `<head>` de cada página (patrón único de `index.html`).
- **DevOps**: los PNGs de `public/images/` viajan con el build de Cloudflare Pages; no requieren Supabase Storage (son estáticos).

---

## 7. Integración con Restricciones CLAUDE.md
- **Regla 1 (Cero suposiciones)**: este documento NO define campos de API ni copy. Todo campo visual se ancla a `products.json` actual (`nombre`, `precio`, `opciones.talles`, `opciones.colores`, `imagen`, `categoria`). Lo que falta (stock, envío, textos) se define en `03-api-contratos.md` y `04-copy-seo.md`.
- **Regla 2 (Sin Lorem Ipsum)**: ningún texto de este documento es copy final. El copy visible de la web sale 100% de `04-copy-seo.md`.
- **Regla 3 (Social↔Web)**: sección 6 — `og:title/og:description/og:image` en TODAS las páginas + UTM en campañas (definidos por CM en `05-social-media.md`).
- **Regla 4 (Handoff)**: cierre de este documento en el bloque de traspaso final.

## Next Steps (Fase 2, pendientes de otros deptos)
- **Copy/SEO**: `context/04-copy-seo.md` → textos de OG, labels de nav, CTA, empty states, errores de checkout.
- **Backend**: `context/03-api-contratos.md` → confirmar si `products` expone stock por talle (habilita/disabilita el state `disabled` de Selectors).
- **CM**: `context/05-social-media.md` → parámetros UTM + uso del banner 1080×1080.
- **Frontend (Fase 4)**: implementar tokens de esta sección 2–5 y las 3 meta OG; resolver el slide `accesorios` (nota cero-suposición, sección 5.2).
