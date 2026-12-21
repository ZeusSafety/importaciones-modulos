"use client";

import { useRef } from "react";
import { HiOutlineCloudArrowUp, HiOutlinePaperClip, HiOutlineXMark } from "react-icons/hi2";
import { ACEPTAR_TIPOS_PERMITIDOS, TAMANO_MAXIMO_BYTES, TIPOS_PERMITIDOS, resolverTipoMime } from "@/modules/archivos/domain/ArchivoAdjunto";
import { Campo } from "@/modules/shared/presentation/ui/Formulario";
import { useNotificaciones } from "@/modules/shared/presentation/ui/Notificaciones";
import { Selector } from "@/modules/shared/presentation/ui/Selector";
import {
  OPCIONES_ADELANTO,
  etiquetaAdelanto,
  type AdelantoPago,
  type NumeroAdelanto,
  type OpcionAdelanto,
} from "../../domain/controlPagosProveedores";

interface PropsCampoAdelanto {
  numero: NumeroAdelanto;
  adelanto: AdelantoPago;
  className?: string;
  alCambiarOpcion: (opcion: OpcionAdelanto) => void;
  alAgregarArchivos: (archivos: File[]) => void;
  alQuitarArchivos: () => void;
}

/** Select del adelanto + botón "Subir archivos" con contador de adjuntos. */
export function CampoAdelanto({ numero, adelanto, className, alCambiarOpcion, alAgregarArchivos, alQuitarArchivos }: PropsCampoAdelanto) {
  const notificar = useNotificaciones();
  const entrada = useRef<HTMLInputElement>(null);
  const cantidad = adelanto.archivos.length;
  const sinOpcion = adelanto.opcion === "";

  const recibir = (lista: FileList) => {
    const validos: File[] = [];
    for (const archivo of Array.from(lista)) {
      const tipo = resolverTipoMime(archivo.name, archivo.type);
      if (!(tipo in TIPOS_PERMITIDOS)) {
        notificar({ tipo: "error", titulo: `Tipo no permitido: ${archivo.name}`, mensaje: "Use imágenes, PDF, Word o Excel." });
      } else if (archivo.size > TAMANO_MAXIMO_BYTES) {
        notificar({ tipo: "error", titulo: `Archivo muy grande: ${archivo.name}`, mensaje: "El máximo es 15 MB por archivo." });
      } else {
        validos.push(archivo);
      }
    }
    if (validos.length > 0) alAgregarArchivos(validos);
  };

  return (
    <Campo etiqueta={etiquetaAdelanto(numero)} className={className}>
      {(id) => (
        <div className="space-y-1.5">
          <Selector id={id} valor={adelanto.opcion} opciones={OPCIONES_ADELANTO} marcador="Seleccione" alCambiar={alCambiarOpcion} />
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={sinOpcion}
              title={sinOpcion ? "Seleccione primero el adelanto" : "Subir archivos de este adelanto"}
              onClick={() => entrada.current?.click()}
              className="group flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#002D5A]/30 bg-white px-2 text-[11px] font-semibold text-[#002D5A] transition hover:border-[#002D5A]/60 hover:bg-[#E9F1FF] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-white dark:border-[#3b82f6]/40 dark:bg-[#0f172a] dark:text-[#93c5fd] dark:hover:bg-[#1e3a5f]/50 dark:disabled:hover:bg-[#0f172a]"
            >
              <HiOutlineCloudArrowUp className="h-4 w-4 shrink-0" />
              <span className="truncate">Subir archivos</span>
              {cantidad > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#002D5A] px-1 text-[10px] font-bold text-white dark:bg-[#3b82f6]">
                  +{cantidad}
                </span>
              )}
            </button>
            {cantidad > 0 && (
              <button
                type="button"
                aria-label={`Quitar los ${cantidad} archivo(s) del ${etiquetaAdelanto(numero)}`}
                title="Quitar archivos"
                onClick={alQuitarArchivos}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-[#dc2626]/10 hover:text-[#dc2626]"
              >
                <HiOutlineXMark className="h-4 w-4" />
              </button>
            )}
          </div>
          {cantidad > 0 && (
            <p className="flex items-center gap-1 text-[11px] text-slate-500">
              <HiOutlinePaperClip className="h-3 w-3" /> {cantidad} archivo(s) listo(s)
            </p>
          )}
          <input
            ref={entrada}
            type="file"
            multiple
            hidden
            accept={ACEPTAR_TIPOS_PERMITIDOS}
            onChange={(evento) => {
              if (evento.target.files && evento.target.files.length > 0) recibir(evento.target.files);
              evento.target.value = "";
            }}
          />
        </div>
      )}
    </Campo>
  );
}
