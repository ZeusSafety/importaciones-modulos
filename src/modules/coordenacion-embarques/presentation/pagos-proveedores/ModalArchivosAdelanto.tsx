"use client";

import { HiOutlineArrowDownTray, HiOutlineDocumentText, HiOutlineEye, HiOutlinePhoto } from "react-icons/hi2";
import { descargarBlob } from "@/modules/shared/presentation/descargarArchivo";
import { Boton } from "@/modules/shared/presentation/ui/Boton";
import { Modal } from "@/modules/shared/presentation/ui/Modal";

function formatearTamano(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function abrir(archivo: File) {
  const url = URL.createObjectURL(archivo);
  window.open(url, "_blank", "noopener");
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

interface PropsModalArchivosAdelanto {
  abierto: boolean;
  titulo: string;
  subtitulo: string;
  archivos: readonly File[];
  alCerrar: () => void;
}

export function ModalArchivosAdelanto({ abierto, titulo, subtitulo, archivos, alCerrar }: PropsModalArchivosAdelanto) {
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
        {archivos.length} {archivos.length === 1 ? "archivo subido" : "archivos subidos"}
      </p>
      <ul className="space-y-2">
        {archivos.map((archivo, indice) => {
          const esImagen = archivo.type.startsWith("image/");
          return (
            <li
              key={`${archivo.name}-${archivo.lastModified}-${indice}`}
              className="flex items-center gap-3 rounded-lg border border-slate-200 bg-superficie px-3 py-2 shadow-sm"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  esImagen ? "bg-[#fffbeb] text-[#d97706]" : "bg-[#fef2f2] text-[#dc2626]"
                }`}
              >
                {esImagen ? <HiOutlinePhoto className="h-5 w-5" /> : <HiOutlineDocumentText className="h-5 w-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-800" title={archivo.name}>
                  {archivo.name}
                </p>
                <p className="text-[11px] text-slate-500">{formatearTamano(archivo.size)}</p>
              </div>
              <button
                type="button"
                aria-label={`Ver ${archivo.name}`}
                title="Ver"
                onClick={() => abrir(archivo)}
                className="rounded-md p-1.5 text-slate-400 transition hover:bg-[#E9F1FF] hover:text-[#002D5A] dark:hover:bg-[#1e3a5f]/50 dark:hover:text-[#93c5fd]"
              >
                <HiOutlineEye className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={`Descargar ${archivo.name}`}
                title="Descargar"
                onClick={() => descargarBlob(archivo, archivo.name)}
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
