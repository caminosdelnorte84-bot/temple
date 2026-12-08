Temple XV — API Contracts (contexto 03-api-contratos.md consolidado)

## Propósito
Documentar todos los schemas, endpoints y contratos API que Frontend y Backend deben respetar.
Regla: Cero suposiciones — Frontend lee ESTE documento primero antes de construir cualquier llamada.

---

### 1) GET /api/products
Listar productos con filtros opcionales.

**Query Parameters:**
- `categoria` (string, opcional): filtrar por categoría exacta (`essential`, `oversize`, `chomba`, `stoic`)
- `search` (string, opcional): búsqueda por nombre o descripción (ilike)
- `orderBy` (string, opcional): campo para ordenar (`nombre`, `precio`, `createdAt`). Si no se envía, ordenamiento por defecto `createdAt desc`.
- `orderDir` (string, opcional): `"asc"` o `"desc"`. Default `"desc"`.
- `limit` (integer, opcional): límite de resultados (default: 20, max: 100)
- `offset` (integer, opcional): paginación offset. Default 0.

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid o string (slug producto)",
      "categoria": "essential | oversize | chomba | stoic",
      "nombre": "string no vacío",
      "precio": "number (entero, centavos - ej: 28000 no 280.00)",
      "descripcion": "string",
      "historia": "string",
      "especificaciones": {
        "material": "string",
        "gramaje": "string (GSM)"
      },
      "opciones": {
        "talles": ["string", ...], // ej: ["S", "M", "L", "XL", "XXL", "3XL"]
        "colores": [
          {
            "nombre": "string (ej: "Blanca")",
            "imagen": "string (URL path, ej: /images/essential-white.jpg)"
          }
        ]
      },
      "imagen": "string (URL default para tarjeta de producto)",
      "stock": {
        "disponible": true | false,
        "talles": {
          "S": number (cantidad en stock por talle),
          "M": number,
          "L": number,
          "XL": number,
          "XXL": number,
          "3XL": number
        }
      }
    }
  ],
  "total": number,
  "limit": number,
  "offset": number,
  "hasMore": boolean
}
```

**Errores:**
- 400: query parameters inválidos (categoría fuera del enum, offset/limit negativos, etc.)
- 500: error interno del servidor

**Mapping JSONB → shape de respuesta (tabla `products`):**
- `id` → campo `id` uuid → string hex
- `categoria` → `check (categoria in ('essential','oversize','chomba','stoic'))` → string exacto
- `nombre` → `text not null` → string
- `precio` → `integer not null check (precio > 0)` → número entero (centavos)
- `descripcion` → `text not null default ''` → string (poblado)
- `historia` → `text not null default ''` → string (poblado)
- `especificaciones` → `jsonb not null default '{}'::jsonb` → `{material, gramaje}`
- `opciones` → `jsonb not null default '{}'::jsonb` → `{talles:[...], colores:[{nombre,imagen}]}`
- `imagen` → `text not null default ''` → string URL
- `stock` → `jsonb not null default '{"disponible":true,"talles":{}}'::jsonb` → `{disponible, talles:{S:num,...}}`

---

### 2) GET /api/products/:id
Producto individual con todas sus opciones.

**Params:**
- `id` (string, obligatorio): id único del producto (uuid hex o slug legible).

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "string",
    "categoria": "string",
    "nombre": "string no vacío",
    "precio": "number (entero, centavos)",
    "descripcion": "string",
    "historia": "string",
    "especificaciones": {
      "material": "string",
      "gramaje": "string"
    },
    "opciones": {
      "talles": ["string", ...],
      "colores": [
        {
          "nombre": "string",
          "imagen": "string (URL)"
        }
      ]
    },
    "imagen": "string (URL para página producto principal)",
    "stock": {
      "disponible": boolean,
      "talles": {
        "S": number,
        "M": number,
        "L": number,
        "XL": number,
        "XXL": number,
        "3XL": number
      }
    }
  }
}
```

**Errores:**
- 404: producto no encontrado
- 400: id inválido formato

**Mapping JSONB → shape de respuesta:** idéntico al de GET /api/products, solo que por un único registro.

---

### 3) POST /checkout
Endpoint ya implementado en `functions/checkout.js`. Contrato estricto.

**Request Body (JSON):**
```json
{
  "cart": [
    {
      "id": "string (id del producto - slug)",
      "nombre": "string no vacío",
      "precio": "number positivo entero (en centavos)",
      "talle": "string (opcional, ej: 'M', 'L', 'XL')",
      "color": "string (opcional, ej: 'Blanca', 'Negra')",
      "quantity": "integer positivo (opcional, default: 1)"
    }
  ]
}
```

**Validaciones (ya implementadas en functions/checkout.js):**
1. `request.method === 'POST'` → si no, **405** `"Método no permitido"`
2. Body debe ser array no vacío → si no, **400** `"El carrito debe ser un array no vacío"`
3. Cada ítem debe tener:
   - `nombre` (string no vacío) → si no, **400**
   - `precio` (number positivo entero) → si no, **400**
   - `quantity` (integer positivo, opcional, default 1) → si inválido, **400**
4. `env.MP_ACCESS_TOKEN` debe existir → si no, **500** `"Servicio de pago no configurado. Falta MP_ACCESS_TOKEN."`
5. `back_urls` construidos desde `new URL(request.url).origin` con fallback `https://templexv.com`
6. `response.ok` en llamada a Mercado Pago → si no, **502** con error controlado
7. `data.init_point` debe existir → si no, **502**

**Response 200:**
```json
{
  "url": "string (init_point de Mercado Pago para redirect)"
}
```

**Status Codes:**
- 405: método no POST
- 400: payload inválido (body no array, ítems sin campos requeridos, quantity inválida)
- 500: MP_ACCESS_TOKEN missing
- 502: error en llamada a Mercado Pago (response no ok, o sin init_point)

**Flujo post-checkout (backend):**
1. El frontend llama a POST `/checkout` con el carrito.
2. La Function `checkout.js` valida payload y llama a la función RPC Supabase `public.create_order(payload jsonb)` que:
   - Valida items, total consistente
   - Inserta order en `public.orders` con estado `pendiente`
   - Devuelve order_id
3. El frontend redirige al `url` (init_point) de Mercado Pago.
4. El usuario paga en Mercado Pago.
5. Mercado Pago llama al webhook/callback del proyecto (configurado en el dashboard de MP).
6. La función `public.order_from_payment(payload jsonb)` actualiza el order a estado `pagado` y llama a `public.decrement_stock(items jsonb)` para descuentar stock.
7. El frontend vuelve al sitio y muestra la pantalla de éxito.

---

### 4) GET /api/carrito
Obtener carrito actual. El carrito primario es localStorage del frontend; esta
endpoint soporta sync opcional con Supabase (usando cart_items).

**Response 200:**
```json
{
  "success": true,
  "cart": [
    {
      "id": "string",
      "nombre": "string",
      "precio": number,
      "talle": "string",
      "color": "string",
      "quantity": integer
    }
  ],
  "total": number,
  "itemCount": integer
}
```

**Errores:**
- 401: no autenticado (si requiere auth). Esta endpoint está diseñada para
  funcionar con anon key (RLS permite lectura pública).

---

### 5) POST /api/cart
Agregar o actualizar ítem en carrito. Persistencia opcional en Supabase.

**Request Body:**
```json
{
  "action": "add | remove | clear",
  "productId": "string (id del producto - slug o uuid)",
  "quantity": "integer (opcional, para acción 'add' o 'set')",
  "talle": "string (opcional)",
  "color": "string (opcional)"
}
```

**Response 200:** estructura idéntica a GET /api/carrito

**Función DB usada:** `public.create_order` no aplica aquí; el endpoint
maneja inserción/borrado directo en `public.cart_items` y devuelve el carrito
actualizado. El carrito en localStorage se actualiza en paralelo en el frontend.

---

### 6) GET /api/orders
Historial de pedidos (requiere autenticación Supabase).

**GET:** Lista todos los pedidos del usuario autenticado.

**Query Parameters:** opcionales: `estado` (para filtrar por estado).

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "user_ref": "uuid o null",
      "items": [
        {
          "id": "string",
          "nombre": "string",
          "precio": number,
          "talle": "string (opcional)",
          "color": "string (opcional)",
          "quantity": integer
        }
      ],
      "total": number,
      "shipping": {
        "nombre": "string",
        "email": "string (email válido)",
        "telefono": "string (opcional)",
        "direccion": "string"
      },
      "payment": {
        "mercado_pago_init_point_id": "string",
        "transaction_id": "string (opcional)"
      },
      "estado": "pendiente | pagado | enviado | completado | anulado",
      "created_at": "timestamp",
      "updated_at": "timestamp"
    }
  ],
  "total": number,
  "limit": number,
  "offset": number
}
```

**Errores:**
- 404: sin pedidos para ese usuario/filtro
- 500: error interno

**Función DB usada:** Query directa sobre `public.orders` con filtros por `user_ref` y/o `estado`.

---

### 7) POST /api/orders
Crear nuevo pedido después de checkout aprobado.

**Body POST:**
```json
{
  "items": [
    {
      "id": "string",
      "nombre": "string",
      "precio": number,
      "talle": "string",
      "color": "string",
      "quantity": integer
    }
  ],
  "total": number,
  "shipping": {
    "nombre": "string",
    "email": "string (email válido)",
    "telefono": "string (opcional)",
    "direccion": "string"
  },
  "payment": {
    "mercado_pago_init_point_id": "string",
    "transaction_id": "string (opcional)"
  }
}
```

**Response 200/201:**
```json
{
  "success": true,
  "order_id": "uuid"
}
```

**Función DB usada:** `public.create_order(payload jsonb)` — la Function
checkout.js puede llamar a esto RPC después de obtener el init_point, o el
frontend puede llamar a este endpoint directamente.

---

## 8) Convenios Críticos (CLAUDE.md Rule 1 - Cero Suposiciones)
1. **Precios siempre son integer en centavos ARS.** Nunca punto decimal. `28000` significa $280.00.
2. **Talles son strings exactos.** `S`, `M`, `L`, `XL`, `XXL`, `3XL`. No hay conversión de talles entre categorías.
3. **Categorías son enum cerrado:** `essential`, `oversize`, `chomba`, `stoic`. No se admiten otras.
4. **Colores:** cada objeto `{nombre, imagen}`. `nombre` es string descriptivo (ej: `"Blanca"`). `imagen` es URL path relativo o absoluto.
5. **JSONB shapes deben mantenerse exactas.** Si Frontend necesita un campo que no esté documentado en 03-api-contratos.md, debe preguntar al Backend o leer el documento nuevamente. No se inventan campos.
6. **Error handling:** Frontend debe manejar status 400, 404, 405, 500, 502 con mensajes al usuario consistentes con los definidos aquí.

## Integración con Otros Fases
- **Fase 3 (Copy/SEO - context/04-copy-seo.md):** Todos los textos `label`, `placeholder`, `error messages` en forms deben salir de ahí, no hardcodeados en frontend.
- **Fase 3 (Social Media - context/05-social-media.md):** URLs de endpoints y parámetros UTM para tracking deben ser consistentes.
- **Fase 4 (Frontend - src/frontend/):** Construye componentes leyendo ESTE documento primero, luego context/04 y context/05.

## Restricciones Adicionales
- TypeScript estricto en todos los tipos
- ESM module type en package.json
- Todos los endpoints deben tener manejo de errores consistente
- CORS headers deben configurarse en Cloudflare Functions
