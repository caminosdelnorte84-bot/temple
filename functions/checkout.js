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

  // 2) Body: debe ser un array no vacío de ítems válidos.
  let cart;
  try {
    cart = await request.json();
  } catch {
    return json({ error: 'El body no es JSON válido' }, 400);
  }

  if (!Array.isArray(cart) || cart.length === 0) {
    return json({ error: 'El carrito debe ser un array no vacío' }, 400);
  }

  const items = [];
  for (const raw of cart) {
    const nombreOk = raw && typeof raw.nombre === 'string' && raw.nombre.trim() !== '';
    const precioOk =
      raw &&
      typeof raw.precio === 'number' &&
      Number.isFinite(raw.precio) &&
      raw.precio > 0;

    if (!nombreOk || !precioOk) {
      return json(
        {
          error:
            'Cada ítem debe tener `nombre` (string no vacío) y `precio` (número positivo finito)',
        },
        400,
      );
    }

    let quantity = 1;
    if (raw.quantity !== undefined) {
      if (typeof raw.quantity !== 'number' || !Number.isInteger(raw.quantity) || raw.quantity < 1) {
        return json({ error: '`quantity` debe ser un entero positivo (o omitirse)' }, 400);
      }
      quantity = raw.quantity;
    }

    const specs = [raw.talle, raw.color].filter(Boolean).join(' / ');
    items.push({
      title: specs ? `${raw.nombre} (${specs})` : raw.nombre,
      quantity,
      unit_price: raw.precio,
      currency_id: 'ARS',
    });
  }

  // 3) Token de Mercado Pago (no exponer el secreto en la respuesta).
  const mpToken = env.MP_ACCESS_TOKEN;
  if (!mpToken) {
    return json({ error: 'Servicio de pago no configurado. Falta MP_ACCESS_TOKEN.' }, 500);
  }

  // 4) back_urls desde el origen de la request, con fallback.
  let origin;
  try {
    origin = new URL(request.url).origin;
  } catch {
    origin = '';
  }
  if (!origin || origin === 'null' || !/^https?:\/\//.test(origin)) {
    origin = FALLBACK_ORIGIN;
  }

  // 5) Llamada a Mercado Pago con manejo de error controlado.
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
