import type { Producto } from "@/modules/catalogo-productos/domain/Producto";

export const TIPOS_CARGA_IMPORTACION = ["CONSOLIDADO", "20 HQ", "40 NOR", "40 HQ"] as const;
export type TipoCargaImportacion = (typeof TIPOS_CARGA_IMPORTACION)[number];

export const ESTADOS_IMPORTACION = ["PRODUCCIÓN", "TRÁNSITO", "ETA", "RETIRADO"] as const;
export type EstadoImportacion = (typeof ESTADOS_IMPORTACION)[number];

export const PUERTOS_ORIGEN = ["QINGDAO", "NINGBO"] as const;
export type PuertoOrigen = (typeof PUERTOS_ORIGEN)[number];

export const DIAS_SOBREESTADIA = ["18 días", "21 días"] as const;
export type DiasSobreestadia = (typeof DIAS_SOBREESTADIA)[number];

/** Pendiente de confirmar con Importaciones: lista de referencia. */
export const UNIDADES_MEDIDA = ["UNIDAD", "PAR", "JUEGO", "DOCENA", "PAQUETE", "CAJA"] as const;
export type UnidadMedida = (typeof UNIDADES_MEDIDA)[number];

export const TEXTO_CONTENEDOR_CONSOLIDADO = "CONSOLIDADO";

export interface DetalleImportacion {
  readonly id: string;
  readonly producto: Producto;
  readonly unidadMedida: UnidadMedida;
  readonly cantidad: number;
  readonly cantidadEnCaja: number;
}

export interface RegistroImportacion {
  readonly id: string;
  readonly fechaRegistro: string;
  readonly numeroDespacho: string;
  readonly responsable: string;
  readonly fechaInicioProduccion: string;
  readonly fechaFinProduccion: string;
  readonly fechaLlenadoContenedor: string;
  readonly fechaSalida: string;
  readonly fechaLlegada: string;
  readonly tipoCarga: TipoCargaImportacion;
  readonly naviera: string;
  readonly numeroContenedor: string;
  readonly estado: EstadoImportacion;
  readonly puertoOrigen: PuertoOrigen | "";
  readonly sobreestadia: DiasSobreestadia | "";
  readonly descripcionGeneral: string;
  readonly detalles: readonly DetalleImportacion[];
  readonly registradoEn: string;
}
