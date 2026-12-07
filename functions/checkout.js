export async function onRequestPost(context) {
    const { request, env } = context;
    const cart = await request.json();

    // Transformar carrito para Mercado Pago
    const items = cart.map(item => {
        const specs = [item.talle, item.color].filter(Boolean).join(' / ');
        return {
            title: specs ? `${item.nombre} (${specs})` : item.nombre,
            quantity: 1,
            unit_price: Number(item.precio),
            currency_id: 'ARS'
        };
    });

    // Llamada a API de Mercado Pago
    const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${env.MP_ACCESS_TOKEN}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            items,
            back_urls: {
                success: "https://templexv.com/success",
                failure: "https://templexv.com/failure"
            },
            auto_return: "approved"
        })
    });

    const data = await response.json();
    return new Response(JSON.stringify({ url: data.init_point }), {
        headers: { 'Content-Type': 'application/json' }
    });
}
