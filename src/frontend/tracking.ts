// Tracking y Open Graph - derivados de context/05-social-media.md (Regla: Social <-> Web).
// Todo enlace de campaña lleva UTM params de este archivo. Frontend incluye og:tags en todas las paginas.

export interface UtmParams {
  utm_source: string; // instagram | facebook | twitter | tiktok | whatsapp
  utm_medium: string; // social | paid_social | organic
  utm_campaign: string; // lanzamiento-indumentaria | coleccion-essential | ...
  utm_content: string; // header-hero | product-grid | ...
  utm_term?: string;
}

// Campañas permitidas (de context/05 - no inventar otras)
export const CAMANAS: Record<string, string[]> = {
  "lanzamiento-indumentaria": ["instagram", "facebook"],
  "coleccion-essential": ["instagram", "facebook", "whatsapp"],
  "coleccion-oversize": ["instagram", "facebook"],
  "carrito-abandonado": ["email", "whatsapp"],
  "promocion-especial": ["instagram", "facebook", "twitter"],
};

// Construye URL de campaña con UTM params
export function urlCampaña(base: string, params: UtmParams): string {
  const url = new URL(base);
  for (const [k, v] of Object.entries(params)) {
    if (v) url.searchParams.set(k, v);
  }
  return url.toString();
}

// Lee UTM params de la URL actual (para mantener tracking en back_urls de Mercado Pago)
export function leerUtmDeUrl(): UtmParams | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm: UtmParams = {
      utm_source: params.get("utm_source") ?? "",
      utm_medium: params.get("utm_medium") ?? "",
      utm_campaign: params.get("utm_campaign") ?? "",
      utm_content: params.get("utm_content") ?? "",
      utm_term: params.get("utm_term") ?? undefined,
    };
    if (!utm.utm_source && !utm.utm_campaign) return null;
    return utm;
  } catch {
    return null;
  }
}

export interface OgTags {
  title: string;
  description: string;
  image: string;
  type: string;
  locale: string;
}

// Etiqueta OG por página (context/05 - Open Graph Tags)
export function ogPorPagina(tipo: "home" | "producto" | "categoria" | "carrito" | "404", data?: { nombreProducto?: string; categoria?: string; imagenProducto?: string }): OgTags {
  const base = { locale: "es_AR", image: "/images/og-default.jpg" };
  switch (tipo) {
    case "home":
      return { ...base, title: "Temple XV | Indumentaria única, calidad inigualable", description: "Indumentaria única con calidad inigualable. Descubre nuestra colección de prendas diseñadas para destacar.", type: "website" };
    case "producto":
      return { ...base, title: `${data?.nombreProducto} | Temple XV`, description: `Compra ${data?.nombreProducto} en Temple XV. Calidad premium, diseños únicos y envío seguro.`, image: data?.imagenProducto ?? base.image, type: "product" };
    case "categoria":
      return { ...base, title: `${data?.categoria} | Temple XV`, description: `Explora la colección ${data?.categoria} de Temple XV. Estilo único y calidad inigualable.`, type: "website" };
    case "carrito":
      return { ...base, title: "Carrito | Temple XV", description: "Tus productos seleccionados esperan por ti en Temple XV.", type: "commerce.product" };
    case "404":
      return { ...base, title: "Página no encontrada | Temple XV", description: "La página que buscas no existe en Temple XV.", type: "website" };
  }
}

// Inyecta og:tags dinamicamente en document.head (para SPA/HTML sin build server)
export function aplicarOgTags(og: OgTags): void {
  const setMeta = (name: string, content: string) => {
    let meta = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", name);
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", content);
  };
  setMeta("og:title", og.title);
  setMeta("og:description", og.description);
  setMeta("og:image", og.image);
  setMeta("og:type", og.type);
  setMeta("og:locale", og.locale);
}

// Eventos de tracking (context/05 - Códigos y Métricas)
export type EventoTracking = "view_product" | "select_talle" | "select_color" | "add_to_cart" | "begin_checkout" | "add_payment_info" | "purchase" | "refund";

export function track(evento: EventoTracking, props?: Record<string, unknown>): void {
  // Integración: Supabase / Plausible. Placeholder documentado para DevOps (Fase 5).
  console.debug("[tracking]", evento, props ?? {});
}