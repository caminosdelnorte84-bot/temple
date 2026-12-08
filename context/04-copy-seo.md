# context/04-copy-seo.md — Copywriting y SEO (Temple XV)

> **Fuente única de verdad para TODO el texto visible de la web** (Regla 2 CLAUDE.md: "Sin Lorem Ipsum").
> Cualquier label, placeholder, error, copy de producto, H1-H3 o meta tag que aparezca en la web
> debe estar escrito aquí antes. Frontend lo consume vía `src/frontend/textos.ts` (o el módulo equivalente),
> QA lo audita y Social lo referencia desde `context/05-social-media.md`.

## Verbatim usuario (Fase 0)
"1 ofrecer vender indumentaria con estilo unico calidad inigualable / 2 publico joven cualquier sea el sexo y edad / 3 desarrolo de la web para publicarlo / 4 si ya hay logo esta en esta xcarpeta / 5 cloudfare git hub y supabase si hay algo mas lo vemos"

## Voz y tono de marca
- **Idioma:** español rioplatense ("vos").
- **Tono:** joven pero premium. Cercano, confiado, sin ser cursi. Habla de prenda, no de "vestimenta formal".
- **Promesa:** estilo único + calidad inigualable. Producción local en taller propio (sublimación + impresión 3D).
- **Audiencia:** público joven, cualquier sea el sexo y la edad.
- **Marca:** "Temple XV" siempre con espacio ("Temple XV", nunca "TempleXV" salvo en hashas).

---

## 1. Hero (Home)

- `H1`: "Indumentaria única, calidad inigualable"
- `H2 sub` (debajo del H1): "Diseños propios, producción local y el estilo que te representa. Elegí el tuyo y destacá en cualquier lugar."
- `CTA primario`: "Ver la colección" → link a `/productos` (catálogo)
- `CTA secundario`: "Nuestra historia" → ancla a la sección de manifiesto / marca

---

## 2. Manifiesto / Marca personal

### Sección "Nuestra historia"
- `H2`: "Nuestra historia"

**Manifiesto corto (3-4 líneas):**
> En Temple XV creemos que la ropa no es genérica: te representa.
> Diseñamos cada prenda para que tenga algo que nadie más tenga.
> Estilo único, calidad inigualable y producción local, hecha a mano en nuestro taller.
> Menos vueltas, más identidad.

### Bloque de marca personal (quién está detrás)
- `H3`: "Hecho en nuestro taller"
- Cuerpo:
> Detrás de Temple XV hay un taller de impresión 3D y sublimación.
> No compramos catálogo ajeno: producimos en casa, pieza por pieza.
> Cada diseño pasa por nuestras manos antes de llegar a la tuya —
> y eso es lo que lo hace realmente único.
- **Regla:** NO inventar nombres de persona ni claims verificables (premios, certificaciones, "n°1", "100% garantía").
  Solo afirmar lo que el taller realmente hace (producción propia, sublimación, impresión 3D).
- `microcopy confianza` (opcional, bajo el bloque): "Producción local · Piezas únicas · Hecho en Argentina"

---

## 3. Fichas de prendas (por categoría)

> Estas copys cargan en `products.descripcion` y `products.historia` (ver `context/03-api-contratos.md`).
> `descripcion` = texto corto de la **tarjeta** (≤140 chars). `historia` = 2-3 frases de la **ficha**.
> Material/gramaje son **genéricos marcados como "por confirmar"** — no se inventan números de gramaje exacto.

### 3.1 Categoría: Essential
- `descripcion` (tarjeta): "Tu base perfecta: colores limpios, corte clásico y una caída que acompaña tu día a día. Esencial, sin vueltas."
- `historia` (ficha): "Las esenciales son el corazón de cualquier guardarropa. Pensadas para usarlas todos los días y combinarlas con todo lo que tenés. Comodidad de verdad, sin perder estilo."
- `material` (por confirmar): "Algodón peinado" *(placeholder genérico — confirmar composición real antes de publicar)*
- `gramaje` (por confirmar): "Medio" *(a confirmar con el proveedor del tejido)*
- **Colorways reales (según `public/images/`):** Blanca, Negra, Azul, Gris, Verde.

### 3.2 Categoría: Oversize
- `descripcion` (tarjeta): "El corte suelto que te deja moverte sin apuro. Comodidad extrema con actitud relajada pero fashion."
- `historia` (ficha): "Oversize es libertad: prendas con holgura pensada para que estés cómodo sin sacrificar presencia. La pieza que te da personalidad sin que tengas que esforzarte."
- `material` (por confirmar): "Algodón peinado" *(placeholder genérico — confirmar)*
- `gramaje` (por confirmar): "Alto / caído" *(a confirmar)*
- **Colorways reales (según `public/images/`):** Blanca, Negra *(completar tinte restante a confirmar)*.

### 3.3 Categoría: Chomba
- `descripcion` (tarjeta): "La chomba que nunca falla. Colores vivos, caña cómoda y una versatilidad que va de estación en estación."
- `historia` (ficha): "Nuestra chomba es el clásico reinventado: cómoda, durable y con ese toque de elegancia relajada que no pasa de moda. Se adapta a cualquier look, del laburo al finde."
- `material` (por confirmar): "Algodón peinado" *(placeholder genérico — confirmar)*
- `gramaje` (por confirmar): "Medio-alto" *(a confirmar)*
- **Colorways reales (según `public/images/`):** Azul, Blanca, Gris, Negra, Roja, Verde.

### 3.4 Categoría: Stoic
- `descripcion` (tarjeta): "Minimalismo con actitud. Diseños estoicos que dicen lo que necesitás sin alzar la voz. Menos, pero mejor."
- `historia` (ficha): "Inspiradas en la filosofía estoica, estas piezas transmiten fuerza y serenidad sin buscar atención. Cada diseño lleva un mensaje que te acompaña el día entero."
- `material` (por confirmar): "Algodón peinado" *(placeholder genérico — confirmar)*
- `gramaje` (por confirmar): "Medio-alto" *(a confirmar)*
- **Diseños reales (según `public/images/`):**
  - **Balance** — front y tras (*stoic-balance-front/tras.jpg*)
  - **Memento Mori** — Blanco, Gris, Negro, Rojo, Verde
  - **Carpe Diem** — Negro, Rojo, Verde
  - **Temple** — Blanca, Celeste, Negra, Roja, Verde

### 3.5 Piezas individuales (marcar "por confirmar" su categoría)
- **Aegis Negra** (*aegis-negra.jpg*) — pieza individual.
  - `descripcion`: "La Aegis Negra: una pieza que protege tu estilo. Corte impecable y presencia sin alardes."
  - `historia`: "Pensada como una pieza que trasciende la temporada. Una sola, hecha para durar y para que nadie más la tenga igual."
  - material/gramaje: **por confirmar**.
- **Gorra Temple XV** (*gorra1.jpg*) — accesorio.
  - `descripcion`: "La gorra Temple XV: el complemento ideal para cerrar cualquier look. Ajuste perfecto, detalle propio."
  - `historia`: "Un accesorio que suma identidad a tu outfit. Producción local y detalle en cada costura."
  - material/gramaje: **por confirmar**.

---

## 4. FAQs (frecuentes)

> 5-8 preguntas. Ubicadas en Home y/o en la página de Contacto.
> Las respuestas usan placeholders `[X]` donde el dato exacto aún no está confirmado.

1. **Q: ¿Qué talles tienen?**
   **A:** Trabajamos de S a 3XL. La guía de talles de cada prenda está en su ficha, pero ante la duda escribinos por mensaje y te orientamos.

2. **Q: ¿Hacen envíos a todo Argentina?**
   **A:** Sí, enviamos a todo el país. El tiempo de entrega depende de tu zona y lo verás estimado al confirmar tu pedido.

3. **Q: ¿Puedo cambiar o devolver una prenda?**
   **A:** Sí. Tenés `[X] días` desde la recepción para cambios o devoluciones, siempre que la prenda esté sin usar y en su estado original. Escribinos y coordinamos.

4. **Q: ¿Qué formas de pago aceptan?**
   **A:** Aceptamos Mercado Pago: tarjetas de crédito/débito, transferencias y pago en efectivo. El pago es 100% seguro.

5. **Q: ¿Cómo debo cuidar mi prenda?**
   **A:** Lávala del revés, en frío o templado, con lavado suave. No uses cloro ni la planches directo sobre el estampado. Secala al aire. Así tu diseño dura mucho más.

6. **Q: ¿Dónde se produce?**
   **A:** En nuestro propio taller local, con sublimación e impresión 3D. Cada pieza es única y se hace acá, en Argentina.

7. **Q: ¿Los colores en la web son los mismos en la prenda?**
   **A:** Buscamos que sí, pero puede haber pequeñas variaciones por la calibración de tu pantalla. Ante cualquier duda sobre un color, mandanos un mensaje.

8. **Q: ¿Cómo sé si me va a quedar bien la talla?**
   **A:** Cada ficha trae su guía de talles. Si estás entre dos, contanos tu altura y tu medida de pecho y te ayudamos a elegir la que mejor te va.

---

## 5. Botones CTA (labels por página)

> Consolidado de la versión anterior + lo que faltaba. Todo botón visible usa este label.

| Contexto | Label | Acción / destino |
|---|---|---|
| Hero Home (primario) | `Ver la colección` | `/productos` |
| Hero Home (secundario) | `Nuestra historia` | ancla manifiesto |
| Ficha producto | `Agregar al carrito` | addToCart() |
| Ficha producto (alternativo) | `Ver detalles` | abre/expande ficha |
| Catálogo / categoría | `Ver todos` | muestra toda la categoría |
| Catálogo / categoría | `Ver colección` | `/productos` |
| Carrito | `Continuar a checkout` | `/checkout` |
| Carrito | `Seguir comprando` | vuelve al catálogo |
| Checkout | `Finalizar compra` | POST /checkout (Mercado Pago) |
| Newsletter (footer) | `Suscribirme` | suscripción |
| Contacto | `Enviar mensaje` | envía formulario |
| 404 | `Volver al inicio` | `/` |
| Vacío carrito | `Ver productos` | `/productos` |

---

## 6. Títulos H1-H3 por página

### 6.1 Home
- `H1`: "Indumentaria única, calidad inigualable"
- `H2` (hero sub): "Descubre tu estilo único"
- `H2` (about): "Nuestra historia"
- `H3` valores: "Calidad que se nota" · "Diseño que impacta" · "Único por naturaleza"
- `H2` FAQ: "Preguntas frecuentes"
- `H3` newsletter: "Suscribite"

### 6.2 Ficha de producto
- `H1`: `[nombre del producto]`
- `H2`: "Características"
- `H3`: "Disponible en" (talles) · "Colores"
- mensajes: `stock out` = "Agotado" · `badge best seller` = "Best seller"

### 6.3 Categoría / Catálogo
- `H1`: nombre de la categoría → "Essential" | "Oversize" | "Chomba" | "Stoic"
- `H2`: "Ordenar por" (controles: "Precio de menor a mayor" · "Precio de mayor a menor")
- `H2` (empty state): "No hay productos con esos filtros"
- labels categoría: "Essential" · "Oversize" · "Chomba" · "Stoic"

### 6.4 Carrito / Checkout
- `H1`: "Carrito" (pág. carrito) · "Checkout" (pág. checkout)
- `H2`: "Total"
- `H3` formulario: "Nombre completo" · "Correo electrónico" · "Teléfono" · "Dirección de entrega"
- `button`: "Finalizar compra"
- `loading`: "Procesando pago..."
- `success`: "¡Gracias por tu compra!" / sub "Tu pedido ha sido creado exitosamente"

### 6.5 Contacto
- `H1`: "Contacto"
- `H2`: "Escribinos" (formulario)
- `H3` FAQ (si aplica): "Preguntas frecuentes"

### 6.6 404
- `H1`: "Página no encontrada"
- `H2`: "Lo que buscás no está acá. Volvé a la página principal y seguimos de donde estabas."
- `button`: "Volver al inicio"

---

## 7. Meta tags SEO (por página)

> **Consistencia Social↔Web (CLAUDE.md Regla 3 / context/05-social-media.md):**
> los `title` y `description` de abajo son idénticos a los og:title/og:description de `05-social-media.md`
> para no romper la consistencia. No los cambies sin actualizar ambos.

### 7.1 Titles (≤155 chars) + Descriptions (≤150 chars)
| Page | `<title>` | `<meta name="description">` |
|---|---|---|
| Home | `Temple XV \| Indumentaria única, calidad inigualable` | `Indumentaria única con calidad inigualable. Descubre nuestra colección de prendas diseñadas para destacar.` |
| Producto | `[nombre del producto] \| Temple XV` | `Compra [nombre del producto] en Temple XV. Calidad premium, diseños únicos y envío seguro a todo Argentina.` |
| Categoría | `[categoría] \| Temple XV` | `Explora la colección [categoría] de Temple XV. Estilo único y calidad inigualable. Envío a todo Argentina.` |
| Carrito | `Carrito \| Temple XV` | `Tus productos seleccionados esperan por ti en Temple XV. Finalizá tu pedido con pago seguro.` |
| Checkout | `Checkout \| Temple XV` | `Finalizá tu pedido en Temple XV. Pago seguro con Mercado Pago y envío a todo Argentina.` |
| Contacto | `Contacto \| Temple XV` | `Escribinos. Respondemos tus dudas sobre talles, envíos y producción de Temple XV.` |
| 404 | `Página no encontrada \| Temple XV` | `La página que buscas no existe en Temple XV. Volvé al inicio y descubrí nuestra colección.` |

### 7.2 Open Graph base (todas las páginas)
- `og:title`: igual al `<title>` de la página
- `og:description`: igual al `<meta description>` de la página
- `og:image`: `/images/og-default.jpg` **(asset a crear — no existe en `public/images/` aún)**
  - en ficha de producto: la imagen del producto (ej. `/images/essential-white.jpg`)
- `og:type`: `website` (home, categorías, contacto, 404) · `product` (ficha) · `commerce.product` (carrito/checkout)
- `og:url`: URL canónica de la página actual
- `og:locale`: `es_AR`

### 7.3 Keywords meta (solo home — opcional, bajo valor SEO pero presente)
- `indumentaria, joven, único, calidad, temple xv, moda, ropa, argentina`

---

## 8. Placeholders, labels y estados adicionales

- `placeholder búsqueda`: "Buscar productos, categorías o diseños..."
- `alt producto`: "Producto de [categoría] - Temple XV"
- `alt logo`: "Logo templo xv indumentaria"
- `alt carrusel`: "Carrusel [número] - Temple XV"
- `empty carrito`: "Tu carrito está vacío"
- `empty carrito description`: "Agregá productos para verlos acá"
- `envío gratis`: "Envío gratis a partir de $[XX]" *(monto a confirmar)*
- `politica cambio`: "Cambios y devoluciones en [X] días" *(días a confirmar)*
- `newsletter bienvenida`: "Gracias por suscribirte. Recibirás ofertas exclusivas y novedades primero."
- `newsletter confirmación`: "Confirmación de suscripción exitosa"

### Formulario (checkout / contacto)
| Campo | Label | Placeholder | Error |
|---|---|---|---|
| nombre | "Nombre completo" | "Tu nombre completo" | "El nombre es requerido" |
| email | "Correo electrónico" | "ejemplo@dominio.com" | "Ingresa un correo válido" |
| teléfono | "Teléfono" | "Número de teléfono" | "El teléfono es requerido" |
| dirección | "Dirección de entrega" | "Calle y número" | "La dirección es requerida" |

`button guardar después`: "Guardar para después" · `button eliminar` (ítem carrito): "Eliminar"

### Navbar
- `menu home`: "Inicio" · `menu productos`: "Productos" · `menu carrito`: "Carrito" · `menu contacto`: "Contacto"
- `footer newsletter title`: "Suscríbite" · `footer politica`: "Política de privacidad" · `footer terminos`: "Términos y condiciones"

---

## 9. Convenios de datos (deben cargar en el esquema de 03-api-contratos.md)

- **Precio:** siempre entero en CENTAVOS (ej. `28000` = $280.00, nunca `280.00`). La web formatea a $XX,XXX para mostrar.
- **Talles:** strings exactos: `"S","M","L","XL","XXL","3XL"` (o el subconjunto real del producto).
- **Colores:** `{ nombre: "string", imagen: "/images/..." }` — los nombres de color usan los colorways reales de `public/images/`.
- **`descripcion` / `historia`:** los textos de la sección 3 cargan directo a `products.descripcion` y `products.historia`.
- **`especificaciones.material` / `.gramaje`:** strings. Usar los valores marcados "por confirmar" hasta que el taller los valide; no bloquear carga con datos inventados.

## 10. Integración con otras fases
- **context/05-social-media.md:** los titles/descriptions de la sección 7 alimentan og:title/og:description y los guiones de video. Cualquier cambio de title/description se hace en ambos docs a la vez.
- **src/frontend/textos.ts:** exporta todo este copy como un objeto ESM para que Frontend lo consuma sin hardcodear nada.
- **marketing/:** los ad copy de redes derivan de las copys de sección 3 y 4.

## Restricciones (CLAUDE.md)
- **Prohibido:** cualquier texto visible que no esté en este doc (o en 05-social-media.md).
- **Prohibido:** Lorem Ipsum o texto de relleno en el código.
- **Prohibido:** inventar nombres de persona, premios o claims verificables en el bloque de marca.
- **Obligatorio:** revisar `03-api-contratos.md` antes de implementar campos de form/API y `05-social-media.md` antes de definir og:tags.
- **Obligatorio:** marcar "por confirmar" todo dato no verificado (material, gramaje, días de cambio, monto envío gratis) y no bloquear el build con placeholders inventados.
