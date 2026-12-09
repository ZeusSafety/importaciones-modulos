"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { HiOutlineChatBubbleLeftRight, HiOutlineClock, HiOutlineLockClosed } from "react-icons/hi2";
import { formatearFechaHora } from "@/modules/shared/domain/fechas";
import { useTema } from "@/modules/shared/presentation/tema/tema";
import { AreaTextoMayusculas, Campo } from "@/modules/shared/presentation/ui/Formulario";
import { SelectorFechaHora } from "@/modules/shared/presentation/ui/SelectorFechaHora";
import { etiquetaContacto } from "../../domain/reglasContacto";
import { CargadorArchivos } from "../archivos/CargadorArchivos";
import { ListaArchivos } from "../archivos/ListaArchivos";
import type { ContactoFormulario } from "./modeloFormulario";
import type { DespacharFormulario } from "./useFormularioPreNegociacion";

/**
 * Tonos azules sólidos (sin degradado) para diferenciar cada contacto.
 * Se ciclan si hay más contactos que tonos. En oscuro: fondos mezclados con superficie.
 */
const TONOS_CONTACTO = [
  { badge: "#002D5A", borde: "#002D5A", fondo: "#E9F1FF", fondoOscuro: "#13294a", texto: "#002D5A", textoOscuro: "#93c5fd" },
  { badge: "#003B75", borde: "#003B75", fondo: "#D9E7F7", fondoOscuro: "#15304f", texto: "#003B75", textoOscuro: "#93c5fd" },
  { badge: "#0B4A8F", borde: "#0B4A8F", fondo: "#C8DBF0", fondoOscuro: "#173556", texto: "#0B4A8F", textoOscuro: "#7dd3fc" },
  { badge: "#1260B0", borde: "#1260B0", fondo: "#B7D0EB", fondoOscuro: "#1a3a5c", texto: "#1260B0", textoOscuro: "#7dd3fc" },
  { badge: "#1A6FC4", borde: "#1A6FC4", fondo: "#A6C5E6", fondoOscuro: "#1c4063", texto: "#1A6FC4", textoOscuro: "#7dd3fc" },
  { badge: "#247ACF", borde: "#247ACF", fondo: "#95BAE1", fondoOscuro: "#1e4569", texto: "#247ACF", textoOscuro: "#bae6fd" },
  { badge: "#2F86D6", borde: "#2F86D6", fondo: "#84AFDC", fondoOscuro: "#204b70", texto: "#2F86D6", textoOscuro: "#bae6fd" },
  { badge: "#3B92DD", borde: "#3B92DD", fondo: "#73A4D7", fondoOscuro: "#225076", texto: "#1E4F8C", textoOscuro: "#bae6fd" },
] as const;

function tonoContacto(orden: number) {
  return TONOS_CONTACTO[(orden - 1) % TONOS_CONTACTO.length];
}

interface PropsTarjetaContacto {
  cotizacionId: string;
  contacto: ContactoFormulario;
  orden: number;
  registradoPor: string;
  despachar: DespacharFormulario;
}

function FechaContacto({ contacto, alCambiar }: { contacto: ContactoFormulario; alCambiar: (valorLocal: string) => void }) {
  const id = useId();
  if (contacto.fecha.tipo === "editable") {
    return <SelectorFechaHora id={id} valor={contacto.fecha.valorLocal} alCambiar={alCambiar} />;
  }
  return (
    <span className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
      <HiOutlineLockClosed className="h-4 w-4 text-slate-400" />
      {contacto.fecha.registrada === null ? "Se registra automáticamente al guardar" : formatearFechaHora(contacto.fecha.registrada)}
    </span>
  );
}

export function TarjetaContacto({ cotizacionId, contacto, orden, registradoPor, despachar }: PropsTarjetaContacto) {
  const referencia = { cotizacionId, contactoId: contacto.id };
  const tono = tonoContacto(orden);
  const tema = useTema();
  const oscuro = tema === "oscuro";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="overflow-hidden"
    >
      <div
        className="rounded-xl border-l-4 p-4 shadow-sm"
        style={{
          borderLeftColor: tono.borde,
          borderColor: oscuro ? `${tono.borde}55` : `${tono.borde}33`,
          backgroundColor: oscuro ? tono.fondoOscuro : tono.fondo,
          borderWidth: "1px 1px 1px 4px",
          borderStyle: "solid",
          color: oscuro ? tono.textoOscuro : undefined,
        }}
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white"
              style={{ backgroundColor: tono.badge }}
            >
              {orden}
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500" style={{ fontFamily: "var(--font-poppins)" }}>
                Contacto
              </p>
              <p className="text-sm font-bold" style={{ fontFamily: "var(--font-poppins)", color: oscuro ? tono.textoOscuro : tono.texto }}>
                {etiquetaContacto(orden)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <HiOutlineClock className="h-4 w-4 text-slate-400" />
            <FechaContacto
              contacto={contacto}
              alCambiar={(valorLocal) => despachar({ tipo: "fechaEditable", ...referencia, valorLocal })}
            />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-600" style={{ fontFamily: "var(--font-poppins)" }}>
              Archivos del contacto
            </p>
            <CargadorArchivos
              subidoPor={registradoPor}
              alSubir={(archivo) => despachar({ tipo: "agregarArchivo", ...referencia, archivo })}
            />
            <ListaArchivos
              archivos={contacto.archivos}
              alQuitar={(archivoId) => despachar({ tipo: "quitarArchivo", ...referencia, archivoId })}
            />
          </div>
          <Campo etiqueta="Observaciones">
            {(id) => (
              <AreaTextoMayusculas
                id={id}
                filas={5}
                redimensionable={false}
                valor={contacto.observaciones}
                alCambiar={(valor) => despachar({ tipo: "observaciones", ...referencia, valor })}
                placeholder="DETALLE DE LA COMUNICACIÓN CON EL PROVEEDOR"
              />
            )}
          </Campo>
        </div>
        <p className="mt-2 flex items-center gap-1 text-[10px] text-slate-500">
          <HiOutlineChatBubbleLeftRight className="h-3 w-3" />
          {contacto.fecha.tipo === "editable"
            ? "La fecha y hora de este contacto puede modificarse."
            : "La fecha y hora de este contacto la asigna el sistema."}
        </p>
      </div>
    </motion.div>
  );
}
