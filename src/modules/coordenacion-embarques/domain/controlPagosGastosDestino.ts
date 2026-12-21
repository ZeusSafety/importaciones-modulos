import type { Producto } from "@/modules/catalogo-productos/domain/Producto";
import type { Despacho, PersonaPagos } from "./controlPagosProveedores";

/** Conceptos de gasto en destino, en el orden en que se muestran en el formulario. */
export const CONCEPTOS_GASTO = [
  { id: "avisoLlegada", etiqueta: "Aviso de llegada" },
  { id: "impuestos", etiqueta: "Impuestos" },
  { id: "percepcion", etiqueta: "Percepción" },
  { id: "dudaRazonable", etiqueta: "Duda razonable" },
  { id: "percepcionDudaRazonable", etiqueta: "Percepción de la duda razonable" },
  { id: "vistoBueno", etiqueta: "Visto bueno" },
  { id: "almacen", etiqueta: "Almacén" },
  { id: "gateIn", etiqueta: "Gate in" },
  { id: "avisoLogistico", etiqueta: "Aviso logístico" },
  { id: "transporteLocal", etiqueta: "Transporte local" },
] as const;

export type ConceptoGasto = (typeof CONCEPTOS_GASTO)[number]["id"];
export type MontosGasto = Readonly<Record<ConceptoGasto, number>>;
export type TextosMontosGasto = Readonly<Record<ConceptoGasto, string>>;

export const TEXTOS_MONTOS_VACIOS: TextosMontosGasto = {
  avisoLlegada: "",
  impuestos: "",
  percepcion: "",
  dudaRazonable: "",
  percepcionDudaRazonable: "",
  vistoBueno: "",
  almacen: "",
  gateIn: "",
  avisoLogistico: "",
  transporteLocal: "",
};

export interface RegistroGastoDestino {
  readonly id: string;
  readonly producto: Producto;
  readonly despacho: Despacho;
  readonly responsable: PersonaPagos;
  readonly revisadoPor: PersonaPagos | "";
  readonly observaciones: string;
  readonly firmaResponsable: string | null;
  readonly firmaRevisor: string | null;
  readonly montos: MontosGasto;
  readonly total: number;
}

function redondear(valor: number): number {
  return Math.round(valor * 100) / 100;
}

export function aNumeroMonto(texto: string): number {
  const valor = Number.parseFloat(texto);
  return Number.isFinite(valor) && valor > 0 ? valor : 0;
}

export function montosDesdeTextos(textos: TextosMontosGasto): MontosGasto {
  return Object.fromEntries(CONCEPTOS_GASTO.map(({ id }) => [id, aNumeroMonto(textos[id])])) as MontosGasto;
}

export function textosDesdeMontos(montos: MontosGasto): TextosMontosGasto {
  return Object.fromEntries(
    CONCEPTOS_GASTO.map(({ id }) => [id, montos[id] > 0 ? String(montos[id]) : ""]),
  ) as TextosMontosGasto;
}

export function totalDeMontos(montos: MontosGasto): number {
  return redondear(CONCEPTOS_GASTO.reduce((suma, { id }) => suma + montos[id], 0));
}

export function totalGeneral(registros: readonly RegistroGastoDestino[]): number {
  return redondear(registros.reduce((suma, registro) => suma + registro.total, 0));
}

export function totalPorConcepto(registros: readonly RegistroGastoDestino[], concepto: ConceptoGasto): number {
  return redondear(registros.reduce((suma, registro) => suma + registro.montos[concepto], 0));
}
