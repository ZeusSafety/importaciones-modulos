import { TAMANO_MAXIMO_BYTES, TIPOS_PERMITIDOS, resolverTipoMime } from "@/modules/archivos/domain/ArchivoAdjunto";
import { descargarBlob } from "@/modules/shared/presentation/descargarArchivo";
import { guardarBlobLocal, guardarEnColeccion, leerBlobLocal, leerColeccion } from "@/modules/shared/presentation/respaldoNavegador";
import {
  claveDespacho,
  type ArchivoDocumento,
  type DocumentoAduanero,
  type RegistroDocumentacion,
} from "../../domain/documentacionAduanera";
import type { RegistroImportacion } from "../../domain/registroImportacion";

const COLECCION_IMPORTACIONES = "itinerarios-embarque";
const COLECCION_DOCUMENTACION = "documentacion-aduanera";

export function leerImportacionesRegistradas(): RegistroImportacion[] {
  return leerColeccion<RegistroImportacion>(COLECCION_IMPORTACIONES);
}

export function leerDocumentacion(): RegistroDocumentacion[] {
  return leerColeccion<RegistroDocumentacion>(COLECCION_DOCUMENTACION);
}

export interface ResultadoValidacion {
  readonly validos: File[];
  readonly rechazados: { readonly nombre: string; readonly motivo: string }[];
}

export function validarArchivos(lista: FileList | File[]): ResultadoValidacion {
  const validos: File[] = [];
  const rechazados: { nombre: string; motivo: string }[] = [];
  for (const archivo of Array.from(lista)) {
    if (!(resolverTipoMime(archivo.name, archivo.type) in TIPOS_PERMITIDOS)) {
      rechazados.push({ nombre: archivo.name, motivo: "Use imágenes, PDF, Word o Excel." });
    } else if (archivo.size > TAMANO_MAXIMO_BYTES) {
      rechazados.push({ nombre: archivo.name, motivo: "El máximo es 15 MB por archivo." });
    } else {
      validos.push(archivo);
    }
  }
  return { validos, rechazados };
}

/** Guarda los archivos (contenido en IndexedDB, datos en localStorage) y devuelve el registro actualizado. */
export async function adjuntarArchivos(
  numeroDespacho: string,
  documento: DocumentoAduanero,
  archivos: readonly File[],
): Promise<RegistroDocumentacion> {
  const id = claveDespacho(numeroDespacho);
  const actual = leerDocumentacion().find((registro) => registro.id === id);
  const nuevos: ArchivoDocumento[] = [];
  for (const archivo of archivos) {
    const metadatos: ArchivoDocumento = {
      id: crypto.randomUUID(),
      nombre: archivo.name,
      tipoMime: resolverTipoMime(archivo.name, archivo.type),
      tamanoBytes: archivo.size,
      subidoEn: new Date().toISOString(),
    };
    await guardarBlobLocal(metadatos.id, archivo);
    nuevos.push(metadatos);
  }
  const actualizado: RegistroDocumentacion = {
    id,
    numeroDespacho,
    archivos: { ...actual?.archivos, [documento]: [...(actual?.archivos[documento] ?? []), ...nuevos] },
  };
  guardarEnColeccion(COLECCION_DOCUMENTACION, actualizado);
  return actualizado;
}

export function quitarArchivo(numeroDespacho: string, documento: DocumentoAduanero, archivoId: string): void {
  const id = claveDespacho(numeroDespacho);
  const actual = leerDocumentacion().find((registro) => registro.id === id);
  if (!actual) return;
  guardarEnColeccion<RegistroDocumentacion>(COLECCION_DOCUMENTACION, {
    ...actual,
    archivos: { ...actual.archivos, [documento]: (actual.archivos[documento] ?? []).filter((archivo) => archivo.id !== archivoId) },
  });
}

export async function abrirArchivoDocumento(archivo: ArchivoDocumento, descargar: boolean): Promise<boolean> {
  const contenido = await leerBlobLocal(archivo.id);
  if (!contenido) return false;
  if (descargar) {
    descargarBlob(contenido, archivo.nombre);
  } else {
    const url = URL.createObjectURL(contenido);
    window.open(url, "_blank", "noopener");
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
  return true;
}
