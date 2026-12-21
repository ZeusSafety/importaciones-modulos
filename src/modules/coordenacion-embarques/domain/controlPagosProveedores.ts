import type { Producto } from "@/modules/catalogo-productos/domain/Producto";

export const PERSONAS_PAGOS = ["YEIMI", "HERVIN", "RODRIGO"] as const;
export type PersonaPagos = (typeof PERSONAS_PAGOS)[number];

/** Opción neutra para dejar un adelanto sin registrar. */
export const SIN_ADELANTO = "SIN ADELANTO";

export const OPCIONES_ADELANTO = [
  SIN_ADELANTO,
  "10%",
  "20%",
  "30%",
  "40%",
  "50%",
  "60%",
  "70%",
  "80%",
  "90%",
  "100%",
] as const;
export type OpcionAdelanto = (typeof OPCIONES_ADELANTO)[number];

/** Pendiente de definir con negocio: por ahora lista de referencia de despachos. */
export const DESPACHOS = ["DESP-2026-001", "DESP-2026-002", "DESP-2026-003", "DESP-2026-004", "DESP-2026-005"] as const;
export type Despacho = (typeof DESPACHOS)[number];

export const NUMEROS_ADELANTO = [1, 2, 3] as const;
export type NumeroAdelanto = (typeof NUMEROS_ADELANTO)[number];

export interface AdelantoPago {
  /** Porcentaje elegido; cadena vacía = sin registrar. */
  readonly opcion: OpcionAdelanto | "";
  readonly archivos: readonly File[];
}

export const ADELANTO_VACIO: AdelantoPago = { opcion: "", archivos: [] };

export interface RegistroPagoProveedor {
  readonly id: string;
  readonly producto: Producto;
  readonly despacho: Despacho;
  readonly responsable: PersonaPagos;
  readonly revisadoPor: PersonaPagos | "";
  readonly observaciones: string;
  readonly firmaResponsable: string | null;
  readonly firmaRevisor: string | null;
  readonly proveedor: string;
  readonly cantidad: number;
  /** Costo unitario del producto en USD. */
  readonly costoUnitario: number;
  /** Valor FOB = costo unitario × cantidad. */
  readonly valorFob: number;
  readonly adelantos: Readonly<Record<NumeroAdelanto, AdelantoPago>>;
}

/** Valor FOB = costo unitario × cantidad, redondeado a centavos. */
export function calcularValorFob(cantidad: number, costoUnitario: number): number {
  if (!Number.isFinite(cantidad) || !Number.isFinite(costoUnitario)) return 0;
  return Math.round(cantidad * costoUnitario * 100) / 100;
}

export function sanearEntero(texto: string): string {
  return texto.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
}

export function etiquetaAdelanto(numero: NumeroAdelanto): string {
  return `${numero}.º adelanto`;
}

/** Deja solo dígitos y un punto decimal (máx. 2 decimales). */
export function sanearImporte(texto: string): string {
  const limpio = texto.replace(/[^\d.]/g, "");
  const [entero = "", ...resto] = limpio.split(".");
  if (resto.length === 0) return entero;
  return `${entero}.${resto.join("").slice(0, 2)}`;
}

export function formatearImporteUsd(valor: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(valor);
}
