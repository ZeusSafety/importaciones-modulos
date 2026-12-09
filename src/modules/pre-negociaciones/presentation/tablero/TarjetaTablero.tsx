"use client";

import { motion } from "framer-motion";
import { HiOutlineBuildingOffice2, HiOutlineCalendarDays, HiOutlineChatBubbleLeftRight, HiOutlineCube, HiOutlineEye } from "react-icons/hi2";
import { formatearFecha } from "@/modules/shared/domain/fechas";
import type { PreNegociacionDto } from "../../application/dto";
import { etiquetaPreNegociacion, type EstadoPreNegociacion } from "../../domain/valores";
import { BanderaPais } from "../BanderaPais";
import { COLUMNAS_TABLERO } from "./columnasTablero";
import { MenuTarjeta } from "./MenuTarjeta";

const PROVEEDORES_VISIBLES = 2;

interface PropsTarjeta {
  preNegociacion: PreNegociacionDto;
  moviendo: boolean;
  alAbrir: () => void;
  alMover: (estado: EstadoPreNegociacion) => void;
  alDuplicar: () => void;
  alIniciarArrastre: () => void;
  alTerminarArrastre: () => void;
}

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join("")
    .toUpperCase();
}

export function TarjetaTablero({ preNegociacion: p, moviendo, alAbrir, alMover, alDuplicar, alIniciarArrastre, alTerminarArrastre }: PropsTarjeta) {
  const etiqueta = etiquetaPreNegociacion(p.numero);
  const contactos = p.cotizaciones.reduce((total, c) => total + c.contactos.length, 0);
  const proveedores = p.cotizaciones.map((c) => c.proveedor);
  const restantes = proveedores.length - PROVEEDORES_VISIBLES;
  const col = COLUMNAS_TABLERO[p.estado];

  return (
    <motion.div
      layout
      layoutId={`tarjeta-${p.id}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: moviendo ? 0.4 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
    >
      <article
        draggable={!moviendo}
        onDragStart={(evento) => {
          evento.dataTransfer.setData("text/plain", p.id);
          evento.dataTransfer.effectAllowed = "move";
          alIniciarArrastre();
        }}
        onDragEnd={alTerminarArrastre}
        className={`group relative cursor-grab rounded-2xl border p-3.5 shadow-sm transition-all active:cursor-grabbing ${col.card} hover:-translate-y-0.5 hover:shadow-md`}
        style={{ fontFamily: "var(--font-poppins)" }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${col.chip}`}>#{etiqueta}</span>
            <span className={`inline-flex max-w-[140px] items-center gap-1 truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${col.chip}`}>
              <BanderaPais pais={p.pais} tamano="chico" />
              {p.pais}
            </span>
          </div>
          <MenuTarjeta etiqueta={etiqueta} estadoActual={p.estado} deshabilitado={moviendo} alVer={alAbrir} alMover={alMover} alDuplicar={alDuplicar} />
        </div>

        <button type="button" onClick={alAbrir} className="mt-2.5 w-full text-left" aria-label={`Ver ${etiqueta}`}>
          <p className={`line-clamp-2 text-[13px] font-bold leading-snug ${col.title}`}>{p.productos}</p>
        </button>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${col.pill}`}>
            <HiOutlineCube className="h-3.5 w-3.5" />
            {p.tipoCarga}
          </span>
          <span className="text-[11px] font-medium text-slate-500 dark:text-[#94a3b8]">{p.puerto}</span>
        </div>

        {proveedores.length > 0 && (
          <p className="mt-1.5 truncate text-xs leading-snug text-slate-600 dark:text-[#cbd5e1]">
            <span className="font-semibold text-slate-700 dark:text-[#e2e8f0]">Proveedor:</span>{" "}
            {proveedores.slice(0, PROVEEDORES_VISIBLES).join(", ")}
            {restantes > 0 ? ` +${restantes}` : ""}
          </p>
        )}

        <div className="mt-2.5 flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${col.pill}`}>
            <HiOutlineCalendarDays className="h-3.5 w-3.5" />
            {formatearFecha(p.actualizadoEn)}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-[#94a3b8]">
            <HiOutlineChatBubbleLeftRight className="h-3.5 w-3.5" />
            {contactos} contacto{contactos === 1 ? "" : "s"}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/5 pt-2.5 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-2">
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${col.avatar}`}>
              {iniciales(p.registradoPor)}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[11px] font-semibold text-slate-700 dark:text-[#e2e8f0]">{p.registradoPor}</p>
              <p className="truncate text-[10px] text-slate-500 dark:text-[#94a3b8]">
                <HiOutlineBuildingOffice2 className="mr-0.5 inline h-3 w-3 align-[-2px]" />
                {proveedores.length} proveedor{proveedores.length === 1 ? "" : "es"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              alAbrir();
            }}
            title="Ver detalle"
            aria-label="Ver detalle"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-white/80 text-slate-600 transition-colors hover:bg-white hover:text-[#002D5A] dark:border-white/15 dark:bg-[#1e293b]/80 dark:text-[#cbd5e1] dark:hover:text-sky-300"
          >
            <HiOutlineEye className="h-4 w-4" />
          </button>
        </div>

        {moviendo && (
          <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/50 dark:bg-[#0f172a]/55">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#002D5A] border-t-transparent" />
          </span>
        )}
      </article>
    </motion.div>
  );
}
