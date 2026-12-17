import axios from "axios";
import { conSesion, mensajeError } from "./http";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export type TipoPromocion = "NXM" | "PORCENTAJE" | "MONTO";

export interface Promocion {
  idpromocion: number;
  nombre: string;
  idproducto: number;
  tipo: TipoPromocion;
  lleva: number | null;
  paga: number | null;
  valor: number | null;
  cantidad_minima: number;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  estado: number; // 0 activa, 1 pausada
  vigente: boolean;
  producto_nombre: string;
  precio_venta: number;
  imagen: string | null;
}

export interface PromocionRequest {
  nombre: string;
  idproducto: number;
  tipo: TipoPromocion;
  lleva?: number | null;
  paga?: number | null;
  valor?: number | null;
  cantidad_minima?: number;
  fecha_inicio?: string | null;
  fecha_fin?: string | null;
  estado?: number;
}

const api = conSesion(axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
}));

const mapear = (p: Promocion): Promocion => ({
  ...p,
  valor: p.valor === null ? null : Number(p.valor),
  precio_venta: Number(p.precio_venta),
});

const pedir = async <T>(fn: () => Promise<T>, porDefecto: string): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    throw new Error(mensajeError(error, porDefecto));
  }
};

export const getPromociones = () =>
  pedir(async () => (await api.get<Promocion[]>("/promociones")).data.map(mapear),
    "No se pudieron cargar las promociones");

export const getPromocionesVigentes = () =>
  pedir(async () => (await api.get<Promocion[]>("/promociones/vigentes")).data.map(mapear),
    "No se pudieron cargar las promociones vigentes");

export const createPromocion = (data: PromocionRequest) =>
  pedir(async () => mapear((await api.post<Promocion>("/promociones", data)).data),
    "No se pudo crear la promoción");

export const updatePromocion = (id: number, data: PromocionRequest) =>
  pedir(async () => mapear((await api.put<Promocion>(`/promociones/${id}`, data)).data),
    "No se pudo actualizar la promoción");

export const setEstadoPromocion = (id: number, activa: boolean) =>
  pedir(async () => mapear((await api.patch<Promocion>(`/promociones/${id}/estado`, { activa })).data),
    "No se pudo cambiar el estado de la promoción");

export const deletePromocion = (id: number) =>
  pedir(async () => { await api.delete(`/promociones/${id}`); },
    "No se pudo eliminar la promoción");

// ---- Cálculo (misma fórmula que el backend: src/utils/promociones.js) ----

const redondear = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

type DatosCalculo = Pick<Promocion, "tipo" | "lleva" | "paga" | "valor" | "cantidad_minima">;

export const calcularDescuentoPromocion = (
  promo: DatosCalculo | null | undefined,
  precioUnitario: number,
  cantidad: number,
): number => {
  const precio = Number(precioUnitario) || 0;
  const cant = Number(cantidad) || 0;
  if (!promo || precio <= 0 || cant <= 0) return 0;

  let descuento = 0;
  if (promo.tipo === "NXM") {
    const lleva = Number(promo.lleva);
    const paga = Number(promo.paga);
    if (!(lleva > paga && paga >= 1)) return 0;
    descuento = Math.floor(cant / lleva) * (lleva - paga) * precio;
  } else if (cant >= Number(promo.cantidad_minima || 1)) {
    const valor = Number(promo.valor) || 0;
    if (promo.tipo === "PORCENTAJE") descuento = (precio * cant * Math.min(valor, 100)) / 100;
    if (promo.tipo === "MONTO") descuento = Math.min(valor, precio) * cant;
  }
  return redondear(Math.min(Math.max(descuento, 0), precio * cant));
};

// Unidades mínimas para que la promo aplique (para "agregar con promo").
export const cantidadParaPromo = (promo: DatosCalculo): number =>
  promo.tipo === "NXM" ? Number(promo.lleva) : Math.max(1, Number(promo.cantidad_minima || 1));

export const describirPromocion = (promo: DatosCalculo): string => {
  if (promo.tipo === "NXM") return `Lleva ${promo.lleva}, paga ${promo.paga} (${promo.lleva}x${promo.paga})`;
  const desde = promo.cantidad_minima > 1 ? ` desde ${promo.cantidad_minima} unid.` : "";
  if (promo.tipo === "PORCENTAJE") return `${promo.valor}% de descuento${desde}`;
  return `Bs ${Number(promo.valor).toFixed(2)} menos por unidad${desde}`;
};

export const etiquetaCorta = (promo: DatosCalculo): string =>
  promo.tipo === "NXM" ? `${promo.lleva}x${promo.paga}` : promo.tipo === "PORCENTAJE" ? `-${promo.valor}%` : `-Bs ${Number(promo.valor).toFixed(2)}`;
