"use client";

import { HiOutlineArrowDownTray, HiOutlineDocumentText, HiOutlineEye, HiOutlinePhoto } from "react-icons/hi2";
import { formatearFechaHora } from "@/modules/shared/domain/fechas";
import { Boton } from "@/modules/shared/presentation/ui/Boton";
import { Modal } from "@/modules/shared/presentation/ui/Modal";
import type { ArchivoDocumento } from "../../domain/documentacionAduanera";

export function formatearTamano(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface PropsModalArchivosDocumento {
  abierto: boolean;
  titulo: string;
  subtitulo: string;
  archivos: readonly ArchivoDocumento[];
  alCerrar: () => void;
  alAbrir: (archivo: ArchivoDocumento, descargar: boolean) => void;
}

export function ModalArchivosDocumento({ abierto, titulo, subtitulo, archivos, alCerrar, alAbrir }: PropsModalArchivosDocumento) {
  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={titulo}
      subtitulo={subtitulo}
      tamano="mediano"
      pie={
        <Boton variante="secundario" onClick={alCerrar}>
          Cerrar
        </Boton>
      }
    >
      <p className="mb-3 text-xs font-semibold text-slate-500">
        {archivos.length} {archivos.length === 1 ? "archivo" : "archivos"}
      </p>
      <ul className="space-y-2">
        {archivos.map((archivo) => {
          const esImagen = archivo.tipoMime.startsWith("image/");
          return (
            <li key={archivo.id} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-superficie px-3 py-2 shadow-sm">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  esImagen ? "bg-[#fffbeb] text-[#d97706]" : "bg-[#fef2f2] text-[#dc2626]"
                }`}
              >
                {esImagen ? <HiOutlinePhoto className="h-5 w-5" /> : <HiOutlineDocumentText className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-800" title={archivo.nombre}>
                  {archivo.nombre}
                </p>
                <p className="text-[11px] text-slate-500">
                  {formatearTamano(archivo.tamanoBytes)} · {formatearFechaHora(archivo.subidoEn)}
                </p>
              </div>
              <button
                type="button"
                title="Ver"
                aria-label={`Ver ${archivo.nombre}`}
                onClick={() => alAbrir(archivo, false)}
                className="rounded-md p-1.5 text-slate-400 transition hover:bg-[#E9F1FF] hover:text-[#002D5A] dark:hover:bg-[#1e3a5f]/50 dark:hover:text-[#93c5fd]"
              >
                <HiOutlineEye className="h-4 w-4" />
              </button>
              <button
                type="button"
                title="Descargar"
                aria-label={`Descargar ${archivo.nombre}`}
                onClick={() => alAbrir(archivo, true)}
                className="rounded-md p-1.5 text-slate-400 transition hover:bg-[#E9F1FF] hover:text-[#002D5A] dark:hover:bg-[#1e3a5f]/50 dark:hover:text-[#93c5fd]"
              >
                <HiOutlineArrowDownTray className="h-4 w-4" />
              </button>
            </li>
          );
        })}
      </ul>
    </Modal>
  );
}
