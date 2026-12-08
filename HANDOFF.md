# HANDOFF — Temple XV E-commerce

**Fecha:** 2026-12-08  
**Fase actual:** 4 (Frontend) — *completada* → **Próxima: Fase 5 QA + Deploy**  
**Estado:** Sitio corriendo en `http://localhost:2027` (Vite)

---

## Resumen del proyecto

E-commerce de indumentaria (remeras, chombas, oversize, colección Stoic) con:
- **Frontend:** Vite 8 + vanilla TS/JS (ESM), sin React
- **Backend:** Cloudflare Functions `/checkout` + Mercado Pago
- **Deploy:** Cloudflare Pages + GitHub
- **Contrato API:** `context/03-api-contratos.md`

---

## Archivos clave

| Archivo | Qué hace |
|---------|----------|
| `index.html` | Entry point, carrusel, catálogo, carrito, estilos inline responsivos |
| `src/main.js` | Importa `iniciar()` de `src/frontend/app.ts` |
| `src/frontend/app.ts` | Lógica completa: render, carrito, checkout, tracking, OG tags |
| `src/frontend/types.ts` | Tipos: `Producto`, `Categoria`, `Color`, `TalleInfo`, `OpcionesProducto` |
| `src/frontend/textos.ts` | **Todos** los textos visibles (Regla 2: sin Lorem Ipsum) |
| `src/frontend/tracking.ts` | UTM params (5 campañas), OG tags, eventos `track()` |
| `public/data/products.json` | 10 productos (array plano) — fuente de verdad del catálogo |
| `public/images/` | Assets: productos, carrusel, OG default (1200×630) |
| `context/04-copy-seo.md` | Copy maestro (fuente de `textos.ts`) |
| `context/05-social-media.md` | Campañas UTM, hashtags, calendario |
| `CLAUDE.md` | Reglas de operación + handoff Fase 4 completada |

---

## Reglas inquebrantables (Regla 1-4)

1. **Cero suposiciones:** Frontend **nunca** inventa campos API ni textos. Lee `context/03-api-contratos.md`, `context/04-copy-seo.md`, `context/05-social-media.md`.
2. **Sin Lorem Ipsum:** Todo texto visible sale de `context/04-copy-seo.md` → `textos.ts`.
3. **Social ↔ Web:** Enlaces de campaña llevan UTM de `context/05-social-media.md`. Frontend incluye OG tags y tracking pixels.
4. **Handoff obligatoria:** Bloque `[DEPTO]: / [ESTADO]: / [ARTEFACTOS]: / [SIGUIENTE PASO]:` en `CLAUDE.md`.

---

## Catálogo actual (10 productos)

| ID | Categoría | Nombre | Precio | Colores |
|----|-----------|--------|--------|---------|
| `remera-essential-01` | essential | Remera Essential | $28.000 | Blanca, Gris, Azul, Negra |
| `remera-aegis-1773` | essential | Remera Aegis 1773 | $32.000 | Negro, Blanco, Verde |
| `remera-oversize-01` | oversize | Remera Oversize | $30.000 | Blanca, Gris, Azul, Roja |
| `chomba-pique-01` | chomba | Chomba Piqué | $35.000 | Blanca, Gris, Azul, Roja, Negra |
| `remera-stoic-01` | stoic | Remera Stoic Balance | $32.000 | Frente, Atrás |
| `temple-stoic-01` | stoic | Remera Temple Stoic | $35.000 | Roja, Negra, Verde, Azul, Blanca |
| `remera-memento-mori-01` | stoic | Remera Memento Mori | $35.000 | Blanco, Gris, Negro, Rojo, Verde |
| `remera-carpe-diem-01` | stoic | Remera Carpe Diem | $35.000 | Roja, Negra, Verde |
| `remera-patience-01` | stoic | Remera Patience | $35.000 | Azul, Blanca, Negra, Bordo |

**Categorías válidas (enum cerrado):** `essential` | `oversize` | `chomba` | `stoic`  
→ **Falta agregar:** `technical` (nueva colección pendiente)

---

## Pendientes inmediatos

### 1. Colección **Technical / Performance** (acordado hoy)
- Crear primer producto con `categoria: "technical"`
- Datos necesarios: nombre, precio, colores + archivos en `public/images/`, talles
- Actualizar slide 5 del carrusel: `data-filter="essential"` → `data-filter="technical"` en `index.html`
- Agregar `"technical"` al enum `Categoria` en `src/frontend/types.ts`

### 2. Copy/SEO — 2 claves faltantes (flaggeadas en handoff Fase 4)
- `COPY_TALLE_REQUERIDO` — alerta al clickear "Agregar al carrito" sin talle
- `COPY_PAGO_FALLO` — alerta si Mercado Pago devuelve error
- **Acción:** Editar `context/04-copy-seo.md` y `src/frontend/textos.ts` (actualmente `TODO` en `app.ts`)

### 3. Fase 5 — QA + Deploy
- Auditoría QA → reporte/tests en `tests/`
- DevOps: `context/06-deploy-ops.md`, `.env.example`, config Cloudflare Pages + Functions

---

## Cómo levantar el proyecto en otra PC

```bash
git clone <repo-url>
cd Temple
npm install
npm run dev   # → http://localhost:2027
```

**Verificar:**
- Carrusel navega (6 slides, indicadores, teclas ←/→)
- Catálogo filtra por categoría (botones del carrusel + chips si se agregaron)
- Selectores de talle/color funcionan
- Carrito abre/cierra, suma items, calcula total
- Click "Finalizar Compra" → POST `/checkout` (mock en dev)
- Responsive: breakpoints 1024 / 768 / 600 / 400px + landscape + reduced-motion

---

## Estructura de `products.json` (para agregar productos)

```json
{
  "id": "string-único-kebab-case",
  "categoria": "essential|oversize|chomba|stoic|technical",
  "nombre": "Nombre visible",
  "precio": 35000,
  "descripcion": "Una línea",
  "historia": "Storytelling 2-3 líneas",
  "especificaciones": { "material": "...", "gramaje": "..." },
  "opciones": {
    "talles": ["S","M","L","XL","XXL","3XL"],
    "colores": [
      { "nombre": "Color", "imagen": "/images/archivo.ext" }
    ]
  },
  "imagen": "/images/archivo-principal.ext"
}
```

**Imágenes:** deben existir en `public/images/` (referenciadas tal cual en `imagen` y `colores[].imagen`).

---

## Contacto / Contexto para la próxima IA

- **Usuario:** Jorge (Orquestador CTO+CMO) — perfil TDAH/baja energía: pasos microscópicos, una recomendación por defecto, validar antes de >3 pasos.
- **Modo actual:** "baja energía" = tareas mecánicas (no creatividad/planificación).
- **Preferencia:** instrucciones en pasos de 5-10 min, una sola opción default, alternativas al final como "opcional".

---

## Próximo comando sugerido al retomar

> "Queremos agregar el primer producto de la colección Technical/Performance. Dame los 4 datos que faltan (nombre, precio, colores+archivos, talles) y lo cargo en products.json + actualizo el carrusel + types.ts."

---

*Documento generado automáticamente para handoff entre sesiones/PCs/IAs.*