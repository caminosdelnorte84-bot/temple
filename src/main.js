// Entry point de Temple XV.
// La aplicación completa (carousel, catálogo, carrito, checkout) vive en
// index.html con su script inline. Este archivo mantiene el pipeline de Vite
// (HMR/build) sin el renderizado de la plantilla por defecto.
//
// Si más adelante se extrae la lógica a módulos, volver a cargar este
// archivo desde index.html con <script type="module">.

export default function templeXvEntry() {
  return 'Temple XV — app vive en index.html';
}
