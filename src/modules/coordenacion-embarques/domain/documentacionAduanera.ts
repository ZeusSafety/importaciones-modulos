import { normalizarBusqueda } from "@/modules/shared/domain/texto";

/** Los 11 documentos de una importación, en el orden en que se muestran. */
export const DOCUMENTOS_ADUANEROS = [
  { id: "proformaInvoice", etiqueta: "Proforma Invoice" },
  { id: "facturaComercial", etiqueta: "Factura Comercial" },
  { id: "packingList", etiqueta: "Packing List" },
  { id: "certificadoOrigen", etiqueta: "Certificado de Origen" },
  { id: "polizaSeguro", etiqueta: "Póliza de Seguro" },
  { id: "mbl", etiqueta: "MBL" },
  { id: "hbl", etiqueta: "HBL" },
  { id: "avisoLlegada", etiqueta: "Aviso de Llegada" },
  { id: "avisoLogistico", etiqueta: "Aviso Logístico" },
  { id: "mandatoElectronico", etiqueta: "Mandato Electrónico" },
  { id: "formatosDam", etiqueta: "Formatos DAM" },
] as const;

export type DocumentoAduanero = (typeof DOCUMENTOS_ADUANEROS)[number]["id"];

export const TOTAL_DOCUMENTOS = DOCUMENTOS_ADUANEROS.length;

export interface ArchivoDocumento {
  readonly id: string;
  readonly nombre: string;
  readonly tipoMime: string;
  readonly tamanoBytes: number;
  readonly subidoEn: string;
}

export interface RegistroDocumentacion {
  /** Clave estable derivada del N.º de despacho. */
  readonly id: string;
  readonly numeroDespacho: string;
  readonly archivos: Readonly<Partial<Record<DocumentoAduanero, readonly ArchivoDocumento[]>>>;
}

export function claveDespacho(numeroDespacho: string): string {
  return `despacho:${normalizarBusqueda(numeroDespacho)}`;
}

export function archivosDe(registro: RegistroDocumentacion | undefined, documento: DocumentoAduanero): readonly ArchivoDocumento[] {
  return registro?.archivos[documento] ?? [];
}

/** Cuántos de los 11 documentos tienen al menos un archivo. */
export function documentosCompletos(registro: RegistroDocumentacion | undefined): number {
  return DOCUMENTOS_ADUANEROS.filter(({ id }) => archivosDe(registro, id).length > 0).length;
}
