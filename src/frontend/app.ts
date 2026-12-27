// app.ts — Lógica de Temple XV: catálogo, carrusel, carrito y checkout.
// Extraída del script inline de index.html (Paso 2 de Fase 4).
// Regla 2: todo texto visible sale de textos.ts (TEXTOS).
// Regla 3: OG + UTM vía tracking.ts (context/05-social-media.md).
// Regla 1: lee solo los campos reales de public/data/products.json (no hay "stock").

import { TEXTOS } from "./textos";
import type { Categoria, Color, OpcionesProducto } from "./types";
import { aplicarOgTags, leerUtmDeUrl, ogPorPagina, track } from "./tracking";

// Shape real de products.json: array plano, SIN campo "stock" (Regla 1 - cero suposiciones).
interface ProductoStatic {
  id: string;
  categoria: Categoria;
  nombre: string;
  precio: number; // enteros, centavos ARS (28000 = $280.00)
  descripcion: string;
  historia: string;
  especificaciones: { material: string; gramaje: string };
  opciones: OpcionesProducto;
  imagen: string;
}

interface CarritoItem {
  id: string;
  nombre: string;
  precio: number;
  talle?: string;
  color?: string;
  imagen?: string;
  quantity: number;
}

const PLACEHOLDER_IMG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='400'><rect width='300' height='400' fill='%231a1a1a'/><text x='150' y='200' fill='%23a3a3a3' font-size='13' text-anchor='middle'>Sin imagen</text></svg>";

const $ = (id: string): HTMLElement | null => document.getElementById(id);

export function iniciar(): void {
  // Regla 3: inyectar OG de la página home + conservar UTM (para back_urls de Mercado Pago)
  aplicarOgTags(ogPorPagina("home"));
  const utm = leerUtmDeUrl();
  if (utm) localStorage.setItem("utm", JSON.stringify(utm));

  // Regla 2: reemplazar textos estáticos del HTML con TEXTOS
  const overlayTitulo = document.querySelector<HTMLElement>("#cart-overlay h2");
  if (overlayTitulo) overlayTitulo.textContent = TEXTOS.carritoTitle;
  const catalogTitle = $("catalog-title");
  if (catalogTitle) catalogTitle.textContent = TEXTOS.homeH1;
  const btnCheckout = document.querySelector<HTMLButtonElement>("#cart-overlay .checkout-btn");
  if (btnCheckout) btnCheckout.textContent = TEXTOS.finalizarCompra;
  const footerTagline = $("footer-tagline");
  if (footerTagline) footerTagline.textContent = TEXTOS.homeHeroH2;
  document.querySelectorAll<HTMLImageElement>("[data-logo]").forEach((img) => {
    img.setAttribute("alt", TEXTOS.logoAlt);
  });
  const footerNewsTitle = $("footer-newsletter-title");
  if (footerNewsTitle) footerNewsTitle.textContent = TEXTOS.footerNewsletterTitle;
  const footerPolitica = $("footer-politica");
  if (footerPolitica) footerPolitica.textContent = TEXTOS.footerPolitica;
  const footerTerminos = $("footer-terminos");
  if (footerTerminos) footerTerminos.textContent = TEXTOS.footerTerminos;
  const newsletterEmail = $("newsletter-email") as HTMLInputElement | null;
  if (newsletterEmail) newsletterEmail.placeholder = TEXTOS.phEmail;

  const newsletterForm = $("newsletter-form") as HTMLFormElement | null;
  const newsletterMsg = $("newsletter-msg");
  newsletterForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.checkValidity()) return;
    if (newsletterMsg) {
      newsletterMsg.textContent = TEXTOS.newsletterBienvenida;
      newsletterMsg.hidden = false;
    }
    newsletterForm.reset();
  });

  // Toast global (reemplaza alert())
  const toastEl = $("app-toast");
  let toastTimer: number | null = null;
  function showToast(message: string): void {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    if (toastTimer !== null) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("show");
      toastTimer = null;
    }, 3000);
  }

  // Navegación (Navbar desktop + drawer móvil)
  type FiltroCategoria = "all" | Categoria;
  const CATEGORIAS_NAV: Categoria[] = ["essential", "oversize", "chomba", "stoic"];
  const desktopNav = $("desktop-nav-links");
  const mobileNav = $("mobile-nav");
  const navToggle = $("nav-toggle");

  function setMobileNav(open: boolean): void {
    if (!mobileNav || !navToggle) return;
    mobileNav.hidden = !open;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  }
  navToggle?.addEventListener("click", () => {
    setMobileNav(Boolean(mobileNav?.hidden));
  });

  const navItems: { label: string; filter?: FiltroCategoria; href?: string }[] = [
    { label: TEXTOS.menuInicio, href: "#top" },
    { label: TEXTOS.menuProductos, filter: "all" },
    ...CATEGORIAS_NAV.map((cat) => ({ label: TEXTOS.categorias[cat] ?? cat, filter: cat })),
  ];

  function populateNav(container: HTMLElement | null, wrapInLi: boolean): void {
    if (!container) return;
    navItems.forEach((item) => {
      const el = item.href ? document.createElement("a") : document.createElement("button");
      el.className = "nav-link";
      el.textContent = item.label;
      if (item.href && el instanceof HTMLAnchorElement) {
        el.href = item.href;
        el.addEventListener("click", () => setMobileNav(false));
      } else if (el instanceof HTMLButtonElement && item.filter) {
        el.type = "button";
        el.dataset.navFilter = item.filter;
        el.addEventListener("click", () => {
          setMobileNav(false);
          void filterCatalog(item.filter!);
        });
      }
      if (wrapInLi) {
        const li = document.createElement("li");
        li.appendChild(el);
        container.appendChild(li);
      } else {
        container.appendChild(el);
      }
    });
  }
  populateNav(desktopNav, true);
  populateNav(mobileNav, false);

  // Barra de filtros sticky (Todas + categorías cerradas de 01-arquitectura.md)
  const filterContainer = $("catalog-filters");
  const filterDefs: { id: FiltroCategoria; label: string }[] = [
    { id: "all", label: "Todas" },
    ...CATEGORIAS_NAV.map((cat) => ({ id: cat, label: TEXTOS.categorias[cat] ?? cat })),
  ];
  let activeFilter: FiltroCategoria = "all";

  if (filterContainer) {
    filterDefs.forEach(({ id, label }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-btn ${id === activeFilter ? "active" : ""}`;
      btn.dataset.filterBtn = id;
      btn.textContent = label;
      btn.setAttribute("aria-pressed", String(id === activeFilter));
      btn.addEventListener("click", () => void filterCatalog(id, false));
      filterContainer.appendChild(btn);
    });
  }

  function syncActiveFilterUI(filtro: FiltroCategoria): void {
    activeFilter = filtro;
    document.querySelectorAll<HTMLButtonElement>("[data-filter-btn]").forEach((btn) => {
      const isActive = btn.dataset.filterBtn === filtro;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });
    document.querySelectorAll<HTMLButtonElement>("[data-nav-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.navFilter === filtro);
    });
  }

  let productsCache: ProductoStatic[] | null = null;
  async function loadProducts(): Promise<ProductoStatic[]> {
    if (productsCache) return productsCache;
    const res = await fetch("/data/products.json");
    productsCache = (await res.json()) as ProductoStatic[];
    return productsCache;
  }

  function buildRadioGroup(
    group: "talles" | "colores",
    ariaLabel: string,
    items: { label: string; img?: string }[],
    selectedIndex: number,
    onSelect: (index: number, item: { label: string; img?: string }) => void,
  ): HTMLElement {
    const wrap = document.createElement("div");
    wrap.className = "selector-group";
    wrap.setAttribute("role", "radiogroup");
    wrap.setAttribute("aria-label", ariaLabel);
    wrap.dataset.group = group;

    const buttons: HTMLButtonElement[] = [];
    const activate = (idx: number, focusBtn = false): void => {
      buttons.forEach((b, i) => {
        const active = i === idx;
        b.classList.toggle("active", active);
        b.setAttribute("aria-checked", String(active));
        b.tabIndex = active ? 0 : -1;
      });
      if (focusBtn) buttons[idx]?.focus();
      onSelect(idx, items[idx]);
    };

    items.forEach((entry, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `selector-btn ${i === selectedIndex ? "active" : ""}`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(i === selectedIndex));
      btn.tabIndex = i === selectedIndex ? 0 : -1;
      if (entry.img) {
        btn.dataset.img = entry.img;
        const swatch = document.createElement("img");
        swatch.className = "color-swatch";
        swatch.src = entry.img;
        swatch.alt = "";
        swatch.setAttribute("aria-hidden", "true");
        swatch.loading = "lazy";
        btn.appendChild(swatch);
      }
      const span = document.createElement("span");
      span.textContent = entry.label;
      btn.appendChild(span);
      btn.addEventListener("click", () => activate(i));
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          activate((i + 1) % items.length, true);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          activate((i - 1 + items.length) % items.length, true);
        }
      });
      buttons.push(btn);
      wrap.appendChild(btn);
    });
    return wrap;
  }

  function flashAdded(btn: HTMLButtonElement): void {
    const prev = btn.textContent ?? TEXTOS.productoAddToCart;
    btn.classList.add("added");
    btn.textContent = "Agregado ✓";
    window.setTimeout(() => {
      btn.classList.remove("added");
      btn.textContent = prev;
    }, 1500);
  }

  // Modal de detalle de producto
  const productModal = $("product-modal");
  const productModalImg = $("product-modal-img") as HTMLImageElement | null;
  const productModalInfo = $("product-modal-info");
  const productModalClose = document.querySelector<HTMLButtonElement>(".product-modal-close");
  let lastModalTrigger: HTMLElement | null = null;

  function closeProductModal(): void {
    if (!productModal || !productModal.classList.contains("open")) return;
    productModal.classList.remove("open");
    productModal.setAttribute("inert", "");
    document.body.style.overflow = "";
    lastModalTrigger?.focus();
    lastModalTrigger = null;
  }

  function openProductModal(product: ProductoStatic, triggerEl: HTMLElement | null): void {
    if (!productModal || !productModalImg || !productModalInfo) return;
    lastModalTrigger = triggerEl;
    const cardState = getSelectedOptions(product.id);
    const talleList = product.opciones.talles ?? [];
    const colorList = (product.opciones.colores ?? []) as Color[];
    let selTalle = cardState.talle || talleList[0] || "";
    let selColor = cardState.color || colorList[0]?.nombre || "";
    const activeColorObj = colorList.find((c) => c.nombre === selColor) ?? colorList[0];

    productModalImg.src = activeColorObj?.imagen ?? product.imagen;
    productModalImg.alt = product.nombre;
    productModalImg.onerror = () => {
      productModalImg.onerror = null;
      productModalImg.src = PLACEHOLDER_IMG;
    };

    productModalInfo.innerHTML = "";
    const cat = document.createElement("span");
    cat.className = "product-modal-cat";
    cat.textContent = TEXTOS.categorias[product.categoria] ?? product.categoria;

    const title = document.createElement("h2");
    title.id = "product-modal-title";
    title.textContent = product.nombre;

    const price = document.createElement("p");
    price.className = "product-modal-price";
    price.textContent = `$${product.precio.toLocaleString("es-AR")}`;

    productModalInfo.append(cat, title, price);

    if (product.descripcion) {
      const desc = document.createElement("p");
      desc.className = "product-modal-desc";
      desc.textContent = product.descripcion;
      productModalInfo.appendChild(desc);
    }
    if (product.historia) {
      const story = document.createElement("p");
      story.className = "product-modal-story";
      story.textContent = product.historia;
      productModalInfo.appendChild(story);
    }

    const specItems: [string, string][] = [];
    if (product.especificaciones?.material && product.especificaciones.material.toLowerCase() !== "por confirmar") {
      specItems.push(["Material", product.especificaciones.material]);
    }
    if (product.especificaciones?.gramaje && product.especificaciones.gramaje.toLowerCase() !== "por confirmar") {
      specItems.push(["Gramaje", product.especificaciones.gramaje]);
    }
    if (specItems.length > 0) {
      const specs = document.createElement("div");
      specs.className = "product-modal-specs";
      specItems.forEach(([k, v]) => {
        const span = document.createElement("span");
        const strong = document.createElement("strong");
        strong.textContent = `${k}: `;
        span.append(strong, v);
        specs.appendChild(span);
      });
      productModalInfo.appendChild(specs);
    }

    if (talleList.length > 0) {
      const lbl = document.createElement("p");
      lbl.className = "product-modal-label";
      lbl.textContent = TEXTOS.productoDisponibleH3;
      const idx = Math.max(0, talleList.indexOf(selTalle));
      const rg = buildRadioGroup(
        "talles",
        `Talle de ${product.nombre}`,
        talleList.map((t) => ({ label: t })),
        idx,
        (_, entry) => {
          selTalle = entry.label;
          track("select_talle", { id: product.id, talle: selTalle });
        },
      );
      productModalInfo.append(lbl, rg);
    }

    if (colorList.length > 0) {
      const lbl = document.createElement("p");
      lbl.className = "product-modal-label";
      lbl.textContent = TEXTOS.productoColoresH3;
      const idx = Math.max(0, colorList.findIndex((c) => c.nombre === selColor));
      const rg = buildRadioGroup(
        "colores",
        `Color de ${product.nombre}`,
        colorList.map((c) => ({ label: c.nombre, img: c.imagen })),
        idx,
        (_, entry) => {
          selColor = entry.label;
          if (entry.img) productModalImg.src = entry.img;
          track("select_color", { id: product.id, color: selColor });
        },
      );
      productModalInfo.append(lbl, rg);
    }

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "add-to-cart";
    addBtn.textContent = TEXTOS.productoAddToCart;
    addBtn.addEventListener("click", () => {
      if (!selTalle) {
        showToast(TEXTOS.talleRequerido);
        return;
      }
      pushToCart({
        id: product.id,
        nombre: product.nombre,
        precio: product.precio,
        talle: selTalle,
        color: selColor,
        imagen: productModalImg.src,
      });
      flashAdded(addBtn);
    });
    productModalInfo.appendChild(addBtn);

    track("view_product", { id: product.id });
    productModal.removeAttribute("inert");
    productModal.classList.add("open");
    document.body.style.overflow = "hidden";
    productModalClose?.focus();
  }

  productModalClose?.addEventListener("click", closeProductModal);
  productModal?.addEventListener("click", (e) => {
    if (e.target === productModal) closeProductModal();
  });

  function productCard(product: ProductoStatic): HTMLElement {
    const item = document.createElement("article");
    item.className = "product-item";
    item.dataset.id = product.id;

    const imgBtn = document.createElement("button");
    imgBtn.type = "button";
    imgBtn.className = "product-image-container";
    imgBtn.setAttribute("aria-label", `${TEXTOS.productoVerDetalles}: ${product.nombre}`);
    const img = document.createElement("img");
    img.id = `img-${product.id}`;
    img.src = product.imagen;
    img.alt = product.nombre;
    img.loading = "lazy";
    img.addEventListener("error", () => {
      img.onerror = null;
      img.src = PLACEHOLDER_IMG;
    });
    imgBtn.appendChild(img);
    imgBtn.addEventListener("click", () => openProductModal(product, imgBtn));

    const title = document.createElement("h3");
    title.textContent = product.nombre;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = `$${product.precio.toLocaleString("es-AR")}`;

    const desc = document.createElement("p");
    desc.className = "product-desc";
    desc.textContent = product.descripcion;

    const tallesRg = buildRadioGroup(
      "talles",
      `Talle de ${product.nombre}`,
      (product.opciones.talles ?? []).map((t) => ({ label: t })),
      0,
      (_, entry) => track("select_talle", { id: product.id, talle: entry.label }),
    );
    const coloresRg = buildRadioGroup(
      "colores",
      `Color de ${product.nombre}`,
      ((product.opciones.colores ?? []) as Color[]).map((c) => ({ label: c.nombre, img: c.imagen })),
      0,
      (_, entry) => {
        changeImage(`img-${product.id}`, entry.img ?? "");
        track("select_color", { id: product.id, color: entry.label });
      },
    );

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "add-to-cart";
    addBtn.textContent = TEXTOS.productoAddToCart;
    addBtn.addEventListener("click", () => {
      void addToCart(product.id, addBtn);
    });

    const detailsBtn = document.createElement("button");
    detailsBtn.type = "button";
    detailsBtn.className = "details-link";
    detailsBtn.textContent = TEXTOS.productoVerDetalles;
    detailsBtn.addEventListener("click", () => openProductModal(product, detailsBtn));

    item.append(imgBtn, title, price, desc, tallesRg, coloresRg, addBtn, detailsBtn);
    return item;
  }

  function renderProducts(list: ProductoStatic[]): void {
    const catalog = $("catalog");
    if (!catalog) return;
    catalog.innerHTML = "";
    if (list.length === 0) {
      const empty = document.createElement("p");
      empty.className = "catalog-empty";
      empty.textContent = TEXTOS.catalogSinProductos;
      catalog.appendChild(empty);
      return;
    }
    list.forEach((p) => catalog.appendChild(productCard(p)));
  }

  async function filterCatalog(categoria: FiltroCategoria, shouldScroll = true): Promise<void> {
    const products = await loadProducts();
    syncActiveFilterUI(categoria);
    const list = categoria === "all" ? products : products.filter((p) => p.categoria === categoria);
    renderProducts(list);
    if (shouldScroll) {
      $("catalog-section")?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }
  }

  document.querySelectorAll<HTMLButtonElement>(".slide-cta[data-filter]").forEach((btn) => {
    const filtro = btn.dataset.filter as FiltroCategoria | undefined;
    if (!filtro) return;
    btn.addEventListener("click", () => void filterCatalog(filtro));
  });

  syncActiveFilterUI("all");
  loadProducts().then(renderProducts);

  // CARRUSEL
  const carouselEl = document.querySelector<HTMLElement>(".editorial-carousel");
  const slides = document.querySelectorAll(".editorial-slide");
  const sliderInner = $("slider") as HTMLElement | null;
  const indicatorsContainer = $("indicators");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let currentSlide = 0;
  let autoPlayId: number | null = null;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = `indicator ${i === 0 ? "active" : ""}`;
    dot.setAttribute("aria-label", `Ir a la diapositiva ${i + 1}`);
    dot.setAttribute("aria-current", i === 0 ? "true" : "false");
    dot.addEventListener("click", () => {
      goToSlide(i);
      restartAutoPlay();
    });
    indicatorsContainer?.appendChild(dot);
  });
  document.querySelector(".carousel-btn.prev")?.addEventListener("click", () => {
    moveSlide(-1);
    restartAutoPlay();
  });
  document.querySelector(".carousel-btn.next")?.addEventListener("click", () => {
    moveSlide(1);
    restartAutoPlay();
  });

  function updateSlider(): void {
    if (sliderInner) sliderInner.style.transform = `translateX(-${currentSlide * 100}%)`;
    slides.forEach((slide, i) => {
      (slide as HTMLElement).toggleAttribute("inert", i !== currentSlide);
    });
    document.querySelectorAll(".indicator").forEach((dot, i) => {
      const isActive = i === currentSlide;
      (dot as HTMLElement).classList.toggle("active", isActive);
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
  }
  function moveSlide(direction: number): void {
    currentSlide = (currentSlide + direction + slides.length) % slides.length;
    updateSlider();
  }
  function goToSlide(index: number): void {
    currentSlide = index;
    updateSlider();
  }
  function startAutoPlay(): void {
    if (prefersReducedMotion || slides.length < 2 || autoPlayId !== null) return;
    autoPlayId = window.setInterval(() => moveSlide(1), 4000);
  }
  function stopAutoPlay(): void {
    if (autoPlayId !== null) {
      window.clearInterval(autoPlayId);
      autoPlayId = null;
    }
  }
  function restartAutoPlay(): void {
    stopAutoPlay();
    startAutoPlay();
  }
  // Swipe táctil para móvil (< 600px donde se ocultan flechas)
  let touchStartX = 0;
  let touchStartY = 0;
  carouselEl?.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0]?.clientX ?? 0;
      touchStartY = e.changedTouches[0]?.clientY ?? 0;
    },
    { passive: true },
  );
  carouselEl?.addEventListener(
    "touchend",
    (e) => {
      const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX;
      const dy = (e.changedTouches[0]?.clientY ?? 0) - touchStartY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        moveSlide(dx < 0 ? 1 : -1);
        restartAutoPlay();
      }
    },
    { passive: true },
  );
  carouselEl?.addEventListener("mouseenter", stopAutoPlay);
  carouselEl?.addEventListener("mouseleave", startAutoPlay);
  carouselEl?.addEventListener("focusin", stopAutoPlay);
  carouselEl?.addEventListener("focusout", startAutoPlay);
  updateSlider();
  startAutoPlay();

  // CARRITO (con deduplicación por id+talle+color, quantity, miniatura y foco atrapado)
  const rawCart: Partial<CarritoItem>[] = JSON.parse(localStorage.getItem("cart") || "[]");
  let cart: CarritoItem[] = rawCart
    .filter((i): i is Partial<CarritoItem> & { id: string; nombre: string; precio: number } =>
      Boolean(i && i.id && i.nombre && typeof i.precio === "number"),
    )
    .map((i) => ({
      id: i.id,
      nombre: i.nombre,
      precio: i.precio,
      talle: i.talle,
      color: i.color,
      imagen: i.imagen,
      quantity: typeof i.quantity === "number" && i.quantity >= 1 ? Math.floor(i.quantity) : 1,
    }));

  const cartOverlay = $("cart-overlay");
  const cartScrim = $("cart-scrim");
  const cartErrorEl = $("cart-error");
  let cartErrorTimer: number | null = null;

  function showCartError(message: string): void {
    if (!cartErrorEl) return;
    cartErrorEl.textContent = message;
    cartErrorEl.hidden = false;
    if (cartErrorTimer !== null) window.clearTimeout(cartErrorTimer);
    cartErrorTimer = window.setTimeout(() => {
      cartErrorEl.hidden = true;
      cartErrorTimer = null;
    }, 4500);
  }

  function changeImage(imgId: string, newSrc: string): void {
    const img = document.getElementById(imgId) as HTMLImageElement | null;
    if (img && newSrc) img.src = newSrc;
  }

  function getSelectedOptions(itemId: string): { talle: string; color: string; imagen: string } {
    const item = document.querySelector(`.product-item[data-id="${itemId}"]`);
    if (!item) return { talle: "", color: "", imagen: "" };
    const talle =
      item.querySelector('[data-group="talles"] .selector-btn.active span')?.textContent ?? "";
    const colorBtn = item.querySelector<HTMLElement>('[data-group="colores"] .selector-btn.active');
    const color = colorBtn?.querySelector("span")?.textContent ?? "";
    const imagen = colorBtn?.dataset.img ?? "";
    return { talle, color, imagen };
  }

  function updateCartUI(): void {
    const cartItems = $("cart-items");
    const totalEl = $("cart-total");
    const count = $("cart-count");
    if (!cartItems) return;
    cartItems.innerHTML = "";
    let total = 0;
    let totalUnits = 0;

    if (cart.length === 0) {
      const empty = document.createElement("div");
      empty.className = "cart-empty";
      const strong = document.createElement("strong");
      strong.textContent = TEXTOS.carritoVacio;
      const desc = document.createElement("p");
      desc.textContent = TEXTOS.carritoVacioDesc;
      const contBtn = document.createElement("button");
      contBtn.type = "button";
      contBtn.className = "cart-continue-btn";
      contBtn.textContent = "Seguir comprando";
      contBtn.addEventListener("click", () => {
        setCartOpen(false);
        $("catalog-section")?.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      });
      empty.append(strong, desc, contBtn);
      cartItems.appendChild(empty);
    } else {
      cart.forEach((item, i) => {
        const lineTotal = item.precio * item.quantity;
        total += lineTotal;
        totalUnits += item.quantity;
        const detalle = [item.talle, item.color].filter(Boolean).join(" · ");

        const row = document.createElement("div");
        row.className = "cart-item-row";

        const thumb = document.createElement("img");
        thumb.className = "cart-item-thumb";
        thumb.src = item.imagen || PLACEHOLDER_IMG;
        thumb.alt = item.nombre;
        thumb.loading = "lazy";
        thumb.onerror = () => {
          thumb.onerror = null;
          thumb.src = PLACEHOLDER_IMG;
        };

        const meta = document.createElement("div");
        meta.className = "cart-item-meta";
        const nameEl = document.createElement("span");
        nameEl.className = "cart-item-name";
        nameEl.textContent = item.nombre;
        meta.appendChild(nameEl);
        if (detalle) {
          const specEl = document.createElement("span");
          specEl.className = "cart-item-spec";
          specEl.textContent = detalle;
          meta.appendChild(specEl);
        }
        const priceEl = document.createElement("span");
        priceEl.className = "cart-item-price";
        priceEl.textContent = `$${lineTotal.toLocaleString("es-AR")}`;
        meta.appendChild(priceEl);

        const controls = document.createElement("div");
        controls.className = "cart-item-controls";
        const decBtn = document.createElement("button");
        decBtn.type = "button";
        decBtn.className = "qty-btn";
        decBtn.setAttribute("aria-label", `Quitar una unidad de ${item.nombre}`);
        decBtn.textContent = "−";
        decBtn.addEventListener("click", () => updateItemQty(i, -1));
        const qtyVal = document.createElement("span");
        qtyVal.className = "qty-value";
        qtyVal.textContent = String(item.quantity);
        const incBtn = document.createElement("button");
        incBtn.type = "button";
        incBtn.className = "qty-btn";
        incBtn.setAttribute("aria-label", `Sumar una unidad de ${item.nombre}`);
        incBtn.textContent = "+";
        incBtn.addEventListener("click", () => updateItemQty(i, 1));
        controls.append(decBtn, qtyVal, incBtn);
        meta.appendChild(controls);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "remove-item";
        removeBtn.setAttribute("aria-label", `${TEXTOS.carritoEliminar} ${item.nombre}`);
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", () => removeFromCart(i));

        row.append(thumb, meta, removeBtn);
        cartItems.appendChild(row);
      });
    }

    if (count) count.innerText = String(totalUnits);
    if (totalEl) totalEl.innerText = `${TEXTOS.totalLabel}: $${total.toLocaleString("es-AR")}`;
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  function pushToCart(newItem: Omit<CarritoItem, "quantity">): void {
    const existing = cart.find(
      (c) => c.id === newItem.id && (c.talle ?? "") === (newItem.talle ?? "") && (c.color ?? "") === (newItem.color ?? ""),
    );
    if (existing) {
      existing.quantity += 1;
      if (!existing.imagen && newItem.imagen) existing.imagen = newItem.imagen;
    } else {
      cart.push({ ...newItem, quantity: 1 });
    }
    track("add_to_cart", { id: newItem.id, talle: newItem.talle, color: newItem.color });
    updateCartUI();
  }

  async function addToCart(id: string, btn?: HTMLButtonElement): Promise<void> {
    const products = await loadProducts();
    const product = products.find((p) => p.id === id);
    if (!product) return;
    const { talle, color, imagen } = getSelectedOptions(id);
    if (!talle) {
      showToast(TEXTOS.talleRequerido);
      return;
    }
    pushToCart({
      id,
      nombre: product.nombre,
      precio: product.precio,
      talle,
      color,
      imagen: imagen || product.imagen,
    });
    if (btn) flashAdded(btn);
  }

  function updateItemQty(i: number, delta: number): void {
    const item = cart[i];
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) cart.splice(i, 1);
    updateCartUI();
  }

  function removeFromCart(i: number): void {
    cart.splice(i, 1);
    updateCartUI();
  }

  function setCartOpen(open: boolean): void {
    if (!cartOverlay) return;
    cartOverlay.classList.toggle("open", open);
    cartScrim?.classList.toggle("open", open);
    cartOverlay.toggleAttribute("inert", !open);
    $("cart-icon")?.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open || productModal?.classList.contains("open") ? "hidden" : "";
    if (open) {
      cartOverlay.querySelector<HTMLElement>(".cerrar")?.focus();
    } else {
      if (cartErrorEl) cartErrorEl.hidden = true;
      $("cart-icon")?.focus();
    }
  }
  function toggleCart(): void {
    setCartOpen(!cartOverlay?.classList.contains("open"));
  }
  $("cart-icon")?.addEventListener("click", toggleCart);
  document.querySelector("#cart-overlay .cerrar")?.addEventListener("click", () => setCartOpen(false));
  cartScrim?.addEventListener("click", () => setCartOpen(false));

  // Focus trap dentro de #cart-overlay cuando está abierto
  cartOverlay?.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !cartOverlay.classList.contains("open")) return;
    const focusables = Array.from(
      cartOverlay.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (productModal?.classList.contains("open")) {
        closeProductModal();
      } else if (cartOverlay?.classList.contains("open")) {
        setCartOpen(false);
      } else if (mobileNav && !mobileNav.hidden) {
        setMobileNav(false);
      }
    }
  });

  async function checkout(): Promise<void> {
    if (cart.length === 0) {
      showCartError(TEXTOS.carritoVacio);
      return;
    }
    track("begin_checkout", { items: cart.reduce((acc, i) => acc + i.quantity, 0) });
    if (btnCheckout) {
      btnCheckout.disabled = true;
      btnCheckout.textContent = TEXTOS.procesandoPago;
    }
    try {
      const res = await fetch("/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Contrato 03 §3: el body es { cart: [...] }, no el array directo
        body: JSON.stringify({ cart }),
      });
      const data: { url?: string; error?: string } = await res.json().catch(() => ({}));
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      showCartError(TEXTOS.pagoFallo);
    } catch {
      showCartError(TEXTOS.pagoFallo);
    } finally {
      if (btnCheckout) {
        btnCheckout.disabled = false;
        btnCheckout.textContent = TEXTOS.finalizarCompra;
      }
    }
  }
  btnCheckout?.addEventListener("click", () => void checkout());

  // Rellenar miniaturas faltantes en carritos viejos guardados en localStorage
  loadProducts().then((products) => {
    let changed = false;
    cart.forEach((c) => {
      if (!c.imagen) {
        const p = products.find((x) => x.id === c.id);
        const col = p?.opciones.colores.find((x) => x.nombre === c.color);
        if (col?.imagen || p?.imagen) {
          c.imagen = col?.imagen ?? p?.imagen;
          changed = true;
        }
      }
    });
    if (changed) updateCartUI();
  });

  updateCartUI();
}
