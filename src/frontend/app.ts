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
}

const PLACEHOLDER_IMG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='400'><rect width='300' height='400' fill='%231a1a1a'/><text x='150' y='200' fill='%23666' font-size='13' text-anchor='middle'>Sin imagen</text></svg>";

const $ = (id: string): HTMLElement | null => document.getElementById(id);

export function iniciar(): void {
  // Regla 3: inyectar OG de la página home + conservar UTM (para back_urls de Mercado Pago)
  aplicarOgTags(ogPorPagina("home"));
  const utm = leerUtmDeUrl();
  if (utm) localStorage.setItem("utm", JSON.stringify(utm));

  // Regla 2: reemplazar textos estáticos del HTML con TEXTOS
  const overlayTitulo = document.querySelector<HTMLElement>("#cart-overlay h2");
  if (overlayTitulo) overlayTitulo.textContent = TEXTOS.carritoTitle;
  const btnCheckout = document.querySelector<HTMLButtonElement>("#cart-overlay .checkout-btn");
  if (btnCheckout) btnCheckout.textContent = TEXTOS.finalizarCompra;
  document.querySelectorAll<HTMLImageElement>("[data-logo]").forEach((img) => {
    img.setAttribute("alt", TEXTOS.logoAlt);
  });

  let productsCache: ProductoStatic[] | null = null;
  async function loadProducts(): Promise<ProductoStatic[]> {
    if (productsCache) return productsCache;
    const res = await fetch("/data/products.json");
    productsCache = (await res.json()) as ProductoStatic[];
    return productsCache;
  }

  function productCard(product: ProductoStatic): HTMLElement {
    const item = document.createElement("div");
    item.className = "product-item";
    item.dataset.id = product.id;
    const talles = (product.opciones.talles ?? [])
      .map(
        (talle, i) =>
          `<button class="selector-btn ${i === 0 ? "active" : ""}" data-group="talles">${talle}</button>`,
      )
      .join("");
    const colores = (product.opciones.colores ?? [] as Color[])
      .map(
        (color, i) =>
          `<button class="selector-btn ${i === 0 ? "active" : ""}" data-group="colores" data-img="${color.imagen}">${color.nombre}</button>`,
      )
      .join("");
    item.innerHTML = `
      <div class="product-image-container">
        <img id="img-${product.id}" src="${product.imagen}" alt="${TEXTOS.altProducto(product.categoria)}" loading="lazy">
      </div>
      <h3>${product.nombre}</h3>
      <p class="product-price">$${product.precio.toLocaleString()}</p>
      <div class="selector-group" data-group="talles">${talles}</div>
      <div class="selector-group" data-group="colores" style="margin-bottom: 1rem;">${colores}</div>
      <button class="add-to-cart" data-add="${product.id}">${TEXTOS.productoAddToCart}</button>`;

    const img = item.querySelector("img");
    img?.addEventListener("error", () => {
      if (!img) return;
      img.onerror = null;
      img.src = PLACEHOLDER_IMG;
    });

    item.addEventListener("click", (e) => {
      const target = e.target as HTMLElement;
      if (target.matches(".selector-btn[data-group='talles']")) {
        selectOption(target);
        track("select_talle", { id: product.id, talle: target.textContent });
      } else if (target.matches(".selector-btn[data-group='colores']")) {
        selectOption(target);
        changeImage("img-" + product.id, target.dataset.img ?? "");
        track("select_color", { id: product.id, color: target.textContent });
      } else if (target.matches(".add-to-cart")) {
        void addToCart(target.dataset.add ?? product.id);
      }
    });
    return item;
  }

  function renderProducts(list: ProductoStatic[]): void {
    const catalog = $("catalog");
    if (!catalog) return;
    catalog.innerHTML = "";
    list.forEach((p) => catalog.appendChild(productCard(p)));
  }

  async function filterCatalog(categoria: Categoria): Promise<void> {
    const products = await loadProducts();
    renderProducts(products.filter((p) => p.categoria === categoria));
    $("catalog")?.scrollIntoView({ behavior: "smooth" });
  }

  document.querySelectorAll<HTMLButtonElement>(".slide-cta[data-filter]").forEach((btn) => {
    const filtro = btn.dataset.filter as Categoria | undefined;
    if (!filtro) return;
    btn.addEventListener("click", () => void filterCatalog(filtro));
  });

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
  carouselEl?.addEventListener("mouseenter", stopAutoPlay);
  carouselEl?.addEventListener("mouseleave", startAutoPlay);
  carouselEl?.addEventListener("focusin", stopAutoPlay);
  carouselEl?.addEventListener("focusout", startAutoPlay);
  startAutoPlay();

  // CARRITO
  let cart: CarritoItem[] = JSON.parse(localStorage.getItem("cart") || "[]");

  function selectOption(btn: HTMLElement): void {
    const group = btn.parentElement;
    group?.querySelectorAll<HTMLElement>(".selector-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  }

  function changeImage(imgId: string, newSrc: string): void {
    const img = document.getElementById(imgId);
    if (img && newSrc) img.src = newSrc;
  }

  function getSelectedOptions(itemId: string): { talle: string; color: string } {
    const item = document.querySelector(`.product-item[data-id="${itemId}"]`);
    if (!item) return { talle: "", color: "" };
    const talle =
      item.querySelector('[data-group="talles"] .selector-btn.active')?.textContent ?? "";
    const color =
      item.querySelector('[data-group="colores"] .selector-btn.active')?.textContent ?? "";
    return { talle, color };
  }

  function updateCartUI(): void {
    const cartItems = $("cart-items");
    if (!cartItems) return;
    cartItems.innerHTML = "";
    let total = 0;
    cart.forEach((item, i) => {
      total += item.precio;
      const detalle = [item.talle, item.color].filter(Boolean).join(" · ");
      const row = document.createElement("div");
      row.className = "cart-item-row";
      const label = document.createElement("span");
      label.append(`${item.nombre}${detalle ? " " : ""}`);
      if (detalle) {
        const small = document.createElement("small");
        small.textContent = `(${detalle})`;
        label.appendChild(small);
      }
      label.append(` - $${item.precio.toLocaleString()}`);
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "remove-item";
      removeBtn.setAttribute("aria-label", `${TEXTOS.carritoEliminar} ${item.nombre}`);
      removeBtn.textContent = "x";
      removeBtn.addEventListener("click", () => removeFromCart(i));
      row.append(label, removeBtn);
      cartItems.appendChild(row);
    });
    const count = $("cart-count");
    if (count) count.innerText = String(cart.length);
    const totalEl = $("cart-total");
    if (totalEl) totalEl.innerText = `${TEXTOS.totalLabel}: $${total.toLocaleString()}`;
    localStorage.setItem("cart", JSON.stringify(cart));
  }

  async function addToCart(id: string): Promise<void> {
    const products = await loadProducts();
    const product = products.find((p) => p.id === id);
    if (!product) return;
    const { talle, color } = getSelectedOptions(id);
    if (!talle) {
      alert(TEXTOS.talleRequerido);
      return;
    }
    cart.push({ id, nombre: product.nombre, precio: product.precio, talle, color });
    track("add_to_cart", { id, talle, color });
    updateCartUI();
  }

  function removeFromCart(i: number): void {
    cart.splice(i, 1);
    updateCartUI();
  }

  function toggleCart(): void {
    const overlay = $("cart-overlay");
    if (!overlay) return;
    const isOpen = overlay.classList.toggle("open");
    $("cart-icon")?.setAttribute("aria-expanded", String(isOpen));
  }
  $("cart-icon")?.addEventListener("click", toggleCart);
  document.querySelector("#cart-overlay .cerrar")?.addEventListener("click", toggleCart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("cart-overlay")?.classList.contains("open")) {
      toggleCart();
    }
  });

  async function checkout(): Promise<void> {
    if (cart.length === 0) {
      alert(TEXTOS.carritoVacio);
      return;
    }
    track("begin_checkout", { items: cart.length });
    try {
      const res = await fetch("/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Contrato 03 §3: el body es { cart: [...] }, no el array directo
        body: JSON.stringify({ cart }),
      });
      const data: { url?: string; error?: string } = await res.json().catch(() => ({}));
      if (res.ok && data.url) window.location.href = data.url;
      else alert(TEXTOS.pagoFallo);
    } catch {
      alert(TEXTOS.pagoFallo);
    }
  }
  btnCheckout?.addEventListener("click", () => void checkout());

  updateCartUI();
}
