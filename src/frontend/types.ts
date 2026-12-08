// Tipos frontend - derivados de context/03-api-contratos.md (Regla: Cero suposiciones).
// CATEGORIAS y COLORES/TALES son los valores exactos de los contratos; no inventar otros.

export type Categoria = "essential" | "oversize" | "chomba" | "stoic";

export interface Color {
  nombre: string;
  imagen: string; // URL path, ej: /images/essential-white.jpg
}

export type TalleInfo = Record<string, number>; // stock por talle

export interface OpcionesProducto {
  talles: string[];
  colores: Color[];
}

export interface Producto {
  id: string;
  categoria: Categoria;
  nombre: string;
  precio: number; // enteros, centavos - nunca punto decimal
  descripcion: string;
  historia: string;
  especificaciones: {
    material: string;
    gramaje: string;
  };
  opciones: OpcionesProducto;
  imagen: string;
  stock: {
    disponible: boolean;
    talles: TalleInfo;
  };
}

export interface CarritoItem {
  id: string;
  nombre: string;
  precio: number;
  talle?: string;
  color?: string;
  quantity?: number; // default 1
}

export interface CarritoState {
  cart: CarritoItem[];
  total: number;
  itemCount: number;
}

export interface ProductoFilters {
  categoria?: Categoria;
  search?: string;
  orderBy?: "nombre" | "precio" | "createdAt";
  orderDir?: "asc" | "desc";
  limit?: number;
  offset?: number;
}

export interface ProductosResponse {
  success: boolean;
  data: Producto[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}