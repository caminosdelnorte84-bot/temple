const FALLBACK_ORIGIN = 'https://templexv.com';
const MP_API = 'https://api.mercadopago.com/checkout/preferences';

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  // 1) Método: onRequestPost solo recibe POST; check defensivo por si el
  //    runtime lo enrutara en otro método.
  if (request.method !== 'POST') {
    return json({ error: 'Método no permitido' }, 405);
  }

  // 2) Origin (para cargar catálogo estático y construir back_urls).
  let origin;
  try {
    origin = new URL(request.url).origin;
  } catch {
    origin = '';
  }
  if (!origin || origin === 'null' || !/^https?:\/\//.test(origin)) {
    origin = FALLBACK_ORIGIN;
  }

  // 3) Body según contrato 03 §3: { cart: [...] } no vacío.
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'El body no es JSON válido' }, 400);
  }

  const cart = body && typeof body === 'object' && !Array.isArray(body) ? body.cart : null;
  if (!Array.isArray(cart) || cart.length === 0) {
    return json({ error: 'El body debe incluir `cart` como array no vacío' }, 400);
  }

  // 4) Cargar catálogo autoritativo del servidor (nunca confiar en el precio del cliente).
  let catalog;
  try {
    const catalogUrl = new URL('/data/products.json', origin);
    const catalogRes =
      env && env.ASSETS && typeof env.ASSETS.fetch === 'function'
        ? await env.ASSETS.fetch(catalogUrl)
        : await fetch(catalogUrl);
    if (!catalogRes.ok) {
      return json({ error: 'No se pudo cargar el catálogo de productos' }, 500);
    }
    catalog = await catalogRes.json();
  } catch {
    return json({ error: 'No se pudo cargar el catálogo de productos' }, 500);
  }

  if (!Array.isArray(catalog)) {
    return json({ error: 'Catálogo de productos inválido' }, 500);
  }
  const productsById = new Map(catalog.map((p) => [p.id, p]));

  const items = [];
  for (const raw of cart) {
    const idOk = raw && typeof raw.id === 'string' && raw.id.trim() !== '';
    if (!idOk) {
      return json({ error: 'Cada ítem debe tener un `id` válido' }, 400);
    }

    const product = productsById.get(raw.id);
    if (!product || typeof product.precio !== 'number' || !Number.isFinite(product.precio) || product.precio <= 0) {
      return json({ error: `Producto inválido o inexistente: ${raw.id}` }, 400);
    }

    let quantity = 1;
    if (raw.quantity !== undefined) {
      if (typeof raw.quantity !== 'number' || !Number.isInteger(raw.quantity) || raw.quantity < 1) {
        return json({ error: '`quantity` debe ser un entero positivo (o omitirse)' }, 400);
      }
      quantity = raw.quantity;
    }

    let talle = '';
    if (raw.talle !== undefined && raw.talle !== '') {
      const allowedTalles = Array.isArray(product.opciones?.talles) ? product.opciones.talles : [];
      if (typeof raw.talle !== 'string' || (allowedTalles.length > 0 && !allowedTalles.includes(raw.talle))) {
        return json({ error: `Talle inválido para ${product.id}` }, 400);
      }
      talle = raw.talle;
    }

    let color = '';
    if (raw.color !== undefined && raw.color !== '') {
      const allowedColors = Array.isArray(product.opciones?.colores)
        ? product.opciones.colores.map((c) => c.nombre)
        : [];
      if (typeof raw.color !== 'string' || (allowedColors.length > 0 && !allowedColors.includes(raw.color))) {
        return json({ error: `Color inválido para ${product.id}` }, 400);
      }
      color = raw.color;
    }

    const specs = [talle, color].filter(Boolean).join(' / ');
    items.push({
      id: product.id,
      title: specs ? `${product.nombre} (${specs})` : product.nombre,
      quantity,
      unit_price: product.precio,
      currency_id: 'ARS',
    });
  }

  // 5) Token de Mercado Pago (no exponer el secreto en la respuesta).
  const mpToken = env.MP_ACCESS_TOKEN;
  if (!mpToken) {
    return json({ error: 'Servicio de pago no configurado. Falta MP_ACCESS_TOKEN.' }, 500);
  }

  // 6) Llamada a Mercado Pago con manejo de error controlado.
  let response;
  try {
    response = await fetch(MP_API, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${mpToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        items,
        back_urls: {
          success: `${origin}/success`,
          failure: `${origin}/failure`,
        },
        auto_return: 'approved',
      }),
    });
  } catch {
    return json({ error: 'No se pudo contactar a Mercado Pago' }, 502);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    return json(
      {
        error: 'Mercado Pago rechazó la preferencia de pago',
        status: response.status,
        detail: (data && (data.message || data.error)) || `HTTP ${response.status}`,
      },
      502,
    );
  }

  if (!data || !data.init_point) {
    return json({ error: 'Mercado Pago no devolvió un init_point válido' }, 502);
  }

  return json({ url: data.init_point });
}
