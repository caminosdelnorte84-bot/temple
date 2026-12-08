Fase 3 - Social Media y UTM (según flujo CLAUDE.md Fase 3):

## Propósito
Definir parámetros UTM, etiquetas Open Graph y estrategias de redes sociales para el seguimiento y compartir del contenido. Todo enlace de campaña debe llevar parámetros UTM definidos aquí, y Frontend debe incluir etiquetas og:title, og:description, og:image en todas las páginas.

## Verbatim usuario (Fase 0)
"1 ofrecer vender indumentaria con estilo unico calidad inigualable / 2 publico joven cualquier sea el sexo y edad"

## Parámetros UTM Definidos (para todas campañas)

### UTM Base (siempre presente)
- `utm_source`: "instagram" | "facebook" | "twitter" | "tiktok" | "whatsapp"
- `utm_medium`: "social" | "paid_social" | "organic"
- `utm_campaign`: "lanzamiento-indumentaria" | "coleccion-essential" | "coleccion-oversize" | "carrito-abandonado" | "promocion-especial"
- `utm_content`: variado por variante de anuncio (ej: "header-image", "product-card", "cta-button")
- `utm_term`: opcional, para paid search (ej: "indumentaria joven")

### Campañas Específicas

#### Campaña Lanzamiento
- `utm_campaign`: "lanzamiento-indumentaria"
- `utm_source`: "instagram" | "facebook"
- `utm_content`: "header-hero", "product-grid", "cta-primary"
- **URL ejemplo**: `https://templexv.com?utm_source=instagram&utm_medium=social&utm_campaign=lanzamiento-indumentaria&utm_content=header-hero&utm_term=indumentaria+joven`

#### Campaña Colección Essential
- `utm_campaign`: "coleccion-essential"
- `utm_source`: "instagram" | "facebook" | "whatsapp"
- `utm_content`: "essential-grid", "essential-card", "essential-cta"
- **URL ejemplo**: `https://templexv.com/collections/essential?utm_source=instagram&utm_medium=social&utm_campaign=coleccion-essential&utm_content=essential-grid`

#### Campaña Carrito Abandonado
- `utm_campaign`: "carrito-abandonado"
- `utm_medium`: "social" | "email"
- `utm_content`: "recovery-email", "recovery-popup", "recovery-banner"
- **URL ejemplo**: `https://templexv.com/cart?utm_source=email&utm_medium=social&utm_campaign=carrito-abandonado&utm_content=recovery-email`

#### Campaña Promoción Especial
- `utm_campaign`: "promocion-especial"
- `utm_source`: "instagram" | "facebook" | "twitter"
- `utm_content`: "descuento-banner", "promo-popup", "promo-header"
- **URL ejemplo**: `https://templexv.com?promo=WELCOME10&utm_source=instagram&utm_medium=social&utm_campaign=promocion-especial&utm_content=descuento-banner`

## Open Graph Tags (por página - base para og:title/og:description/og:image)

### Home
- `og:title`: "Temple XV | Indumentaria única, calidad inigualable"
- `og:description`: "Indumentaria única con calidad inigualable. Descubre nuestra colección de prendas diseñadas para destacar."
- `og:image`: "/images/og-default.jpg"
- `og:url`: "https://templexv.com"
- `og:type`: "website"
- `og:locale": "es_AR"

### Producto Individual
- `og:title`: "[nombre del producto] | Temple XV"
- `og:description`: "Compra [nombre del producto] en Temple XV. Calidad premium, diseños únicos y envío seguro."
- `og:image`: "[imagen del producto, ej: /images/essential-hero.jpg]"
- `og:url`: URL canonical del producto
- `og:type`: "product"
- `og:locale`: "es_AR"

### Catálogo / Filtrado
- `og:title`: "[categoría] | Temple XV" (ej: "Essential | Temple XV")
- `og:description`: "Explora la colección [categoría] de Temple XV. Estilo único y calidad inigualable."
- `og:image`: "/images/og-default.jpg"
- `og:url`: URL de la categoría actual
- `og:type`: "website"
- `og:locale`: "es_AR"

### Carrito / Checkout
- `og:title`: "Carrito | Temple XV"
- `og:description`: "Tus productos seleccionados esperan por ti en Temple XV."
- `og:image`: "/images/og-default.jpg"
- `og:url`: URL del carrito actual
- `og:type`: "commerce.product"
- `og:locale`: "es_AR"

### Error 404
- `og:title`: "Página no encontrada | Temple XV"
- `og:description`: "La página que buscas no existe en Temple XV."
- `og:image`: "/images/og-default.jpg"
- `og:url`: URL actual (la que falló)
- `og:type`: "website"
- `og:locale`: "es_AR"

## Estrategias por Red

### Instagram / Facebook
- **Formato carrousel**: 6 slides mostrando categorías principales (essential, oversize, chomba, stoic + 2 lifestyle)
- **Formatos single**: Producto destacado con precio y llamado a la acción
- **Stories**: Contenido detrás de cámaras, proceso de diseño, nuevos llegados
- **Parámetros UTM por defecto**: `utm_source=instagram&utm_medium=social&utm_campaign=lanzamiento-indumentaria`
- **HTags recomendados**: #TempleXV #IndumentariaÚnica #CalidadInigualable #ModaJoven

### WhatsApp
- **Mensaje template**: "Hola! Vi tus indumentaria en Temple XV. ¿Tenés alguna duda sobre talles o colores?"
- **CTA**: "Ver colección" → redirect a landing page con UTM params
- **Parámetros UTM**: `utm_source=whatsapp&utm_medium=social`

### Email Marketing
- **Asunto**: "Descubrí tu estilo único en Temple XV" | "Tu carrito espera, [nombre]"
- **Cuerpo**: Copy textográfico 1:1 desde context/04-copy-seo.md
- **Botón CTA**: "Ver colección" o "Finalizar compra" con UTM params
- **Parámetros UTM**: `utm_source=email&utm_medium=social&utm_campaign=nombre-campaing`

## Parámetros de Mercado Pago para Tracking

### Redirección después de pago
- `auto_return: "approved"` - usuario regresa automáticamente tras aprobar pago
- `back_urls` deben incluir parámetros UTM para tracking:
  - `https://templexv.com/compra-aprobada?utm_source=...&utm_medium=...&utm_campaign=...`
- `init_point` recibe redirection y tracking se mantiene en la URL

## Códigos y Métricas a Tracking

### UTM Parameters Report (Google Analytics / Plausible)
- Campañas por fuente/medio: qué red trae más tráfico
- Contenido por variante: qué imagen/texto genera más conversiones
- Término de búsqueda: palabras clave asociadas (campañas pagadas)

### Eventos Sugeridos (para Supabase / analytics)
- `view_product`: usuario ve ficha de producto
- `select_talle`: usuario selecciona talle
- `select_color`: usuario selecciona color
- `add_to_cart`: producto agregado al carrito
- `begin_checkout`: usuario inicia checkout
- `add_payment_info`: usuario agrega información de pago
- `purchase`: compra completada
- `refund`: reembolso solicitado

## Integración con Fases

### Conexión Fase 3 anterior (context/04-copy-seo.md)
- Todos los `og:title`, `og:description` aquí definidos son derivados directos de los titles y descriptions copy
- Los textos de los labels y placeholders son fuente para los ad copy de redes sociales
- Los títulos de producto y categorías deben ser consistentes entre copy y UTM params

### Conexión Fase 3 próxima (Ninguna - Fase 3 es el final social)
- context/05-social-media.md es el último documento de Fase 3
- Los datos de UTM y eventos de tracking alimentan los reports en Fase 5 (DevOps/analítica)
- Los guiones de video en marketing/guiones-video.md deben reference los UTM params y objetivos de tracking

## Restricciones Adicionales
- **Obligatorio**: Todo enlace de campaña debe tener UTM params completos definidos en este documento
- **Obligatorio**: Frontend debe leer context/05-social-media.md antes de agregar cualquier og:tag o parámetro de tracking
- **Prohibido**: Parámetros UTM duplicados o inconsistentes entre redes
- **Prohibido**: Og:tags que no sean consistentes con context/04-copy-seo.md

## Próximos pasos (Fase 4)
- src/frontend/: Construye componentes integrando og:tags desde context/05 y UTM params dinámicos
- marketing/calendario-lanzamiento.md: Programar publicaciones usando UTM params y fechas clave
- marketing/posts-instagram-fb.md: Crear contenido para redes sociales alineado con parámetros definidos
- marketing/guiones-video.md: Generar guiones usando copy de context/04 y objetivos de tracking de context/05