// Textos de la web - derivados de context/04-copy-seo.md (Regla: Sin Lorem Ipsum).
// CUALQUIER texto visible de la web debe salir de este archivo. No hardcodear texto en components.

export const TEXTOS = {
  // Home
  homeH1: "Indumentaria única, calidad inigualable",
  homeHeroH2: "Descubre tu estilo único",
  homeAboutH2: "Nuestra historia",
  homeValues: ["Calidad que se nota", "Diseño que impacta", "Único por naturaleza"],
  footerNewsletterTitle: "Suscríbite",
  footerPolitica: "Política de privacidad",
  footerTerminos: "Términos y condiciones",

  // Producto
  productoCaracteristicasH2: "Características",
  productoDisponibleH3: "Disponible en",
  productoColoresH3: "Colores",
  productoAddToCart: "Agregar al carrito",
  productoVerDetalles: "Ver detalles",
  productoAgotado: "Agotado",
  productoBestSeller: "Best seller",

  // Catálogo
  categorias: {
    essential: "Essential",
    oversize: "Oversize",
    chomba: "Chomba",
    stoic: "Stoic",
  } as Record<string, string>,
  catalogSinProductos: "No hay productos con esos filtros",
  catalogOrdenarPor: "Ordenar por",
  catalogPrecioAsc: "Precio de menor a mayor",
  catalogPrecioDesc: "Precio de mayor a menor",

  // Carrito / Checkout
  carritoTitle: "Carrito",
  carritoEliminar: "Eliminar",
  carritoContinuar: "Continuar a checkout",
  checkoutNombre: "Nombre completo",
  checkoutEmail: "Correo electrónico",
  checkoutTelefono: "Teléfono",
  checkoutDireccion: "Dirección de entrega",
  checkoutGuardarDespues: "Guardar para después",
  phNombre: "Tu nombre completo",
  phEmail: "ejemplo@dominio.com",
  phTelefono: "Número de teléfono",
  phDireccion: "Calle y número",
  errNombreRequerido: "El nombre es requerido",
  errEmailInvalido: "Ingresa un correo válido",
  errTelefonoRequerido: "El teléfono es requerido",
  errDireccionRequerida: "La dirección es requerida",
  totalLabel: "Total",
  finalizarCompra: "Finalizar compra",
  procesandoPago: "Procesando pago...",
  ordenExito: "¡Gracias por tu compra!",
  ordenExitoSub: "Tu pedido ha sido creado exitosamente",
  carritoVacio: "Tu carrito está vacío",
  carritoVacioDesc: "Agrega productos para verlos aquí",
  talleRequerido: "Seleccioná un talle para agregar al carrito",
  pagoFallo: "No se pudo procesar el pago. Probá de nuevo.",

  // Navbar
  logoAlt: "Logo Temple XV Indumentaria",
  menuInicio: "Inicio",
  menuProductos: "Productos",
  menuCarrito: "Carrito",
  menuContacto: "Contacto",

  // SEO meta
  seo: {
    titleHome: "Temple XV | Indumentaria única, calidad inigualable",
    descriptionHome: "Indumentaria única con calidad inigualable. Descubre nuestra colección de prendas diseñadas para destacar.",
    titleProducto: (n: string) => `${n} | Temple XV`,
    descriptionProducto: (n: string) => `Compra ${n} en Temple XV. Calidad premium, diseños únicos y envío seguro.`,
    titleCategoria: (c: string) => `${c} | Temple XV`,
    descriptionCategoria: (c: string) => `Explora la colección ${c} de Temple XV. Estilo único y calidad inigualable.`,
    titleCarrito: "Carrito | Temple XV",
    titleCheckout: "Checkout | Temple XV",
    titleContacto: "Contacto | Temple XV",
    title404: "Página no encontrada | Temple XV",
  },

  // Categorías copy
  copyCategorias: {
    essential: {
      breve: "Esencial para tu día a día. Calidad premium en cada detalle.",
      historia: "Las piezas esenciales son el fundamento de un guardarropa que perdura. Diseñadas para acompañarte en cualquier ocasión con estilo sin esfuerzo.",
    },
    oversize: {
      breve: "Comodidad extrema con estilo oversize. El equilibrio perfecto entre relajado y fashion.",
      historia: "La moda oversize nace de la libertad de movimiento. Piezas sueltas que hablan por sí solas sin intentar demasiado.",
    },
    chomba: {
      breve: "La prenda versátil nunca falla. Tu aliada para cualquier estación del año.",
      historia: "La chomba clásica reimaginada. Confort, durabilidad y ese toque de elegancia relajada que nunca pasa de moda.",
    },
    stoic: {
      breve: "Diseño minimalista, actitud estoica. Menos es más, siempre.",
      historia: "Inspirado en la filosofía estoica. Piezas discretas que transmiten fuerza y seguridad sin necesidad de llamar la atención.",
    },
  } as Record<string, { breve: string; historia: string }>,

  // Diversos
  placeholderBusqueda: "Buscar productos, categorías o diseños...",
  altProducto: (c: string) => `Producto de ${c} - Temple XV`,
  altCarousel: (n: number) => `Carrusel ${n} - Temple XV`,
  newsletterBienvenida: "Gracias por suscribirte. Recibirás ofertas exclusivas y novedades primero.",
} as const;