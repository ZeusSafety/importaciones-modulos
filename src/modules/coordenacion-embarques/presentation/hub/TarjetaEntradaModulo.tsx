"use client";

import Link from "next/link";
import type { IconType } from "react-icons";

interface PropsTarjetaEntradaModulo {
  titulo: string;
  descripcion: string;
  textoBoton: string;
  icono: IconType;
  iconoBoton: IconType;
  ruta?: string;
}

/** Card de entrada a subvista dentro de un acordeón de módulo (patrón ZEUS). */
export function TarjetaEntradaModulo({
  titulo,
  descripcion,
  textoBoton,
  icono: Icono,
  iconoBoton: IconoBoton,
  ruta,
}: PropsTarjetaEntradaModulo) {
  const botonClase =
    "relative flex w-full items-center justify-center gap-1.5 overflow-hidden rounded-lg bg-gradient-to-r from-[#002D5A] to-[#003B75] px-2.5 py-1.5 text-xs font-medium text-white shadow-sm transition-all duration-300 hover:from-[#001F3D] hover:to-[#002D5A] hover:shadow-md active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div
      className="group relative overflow-hidden rounded-xl border border-gray-200/80 bg-white p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#002D5A]/50 hover:shadow-lg dark:border-[#334155] dark:bg-[#0f172a] dark:hover:border-[#3b82f6]/40"
      style={{ boxShadow: "0px 2px 8px rgba(0,0,0,0.04)", fontFamily: "var(--font-poppins)" }}
    >
      <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-[#E9F1FF]/0 to-transparent transition-all duration-300 group-hover:from-[#E9F1FF]/50 dark:group-hover:from-[#1e3a5f]/40" />
      <div className="relative z-10">
        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#002D5A] to-[#003B75] text-white shadow-sm transition-all duration-300 group-hover:scale-110 group-hover:from-[#001F3D] group-hover:to-[#002D5A] group-hover:shadow-md">
          <Icono className="h-5 w-5" aria-hidden />
        </div>
        <h3 className="mb-1.5 text-sm font-bold leading-tight text-slate-900 transition-colors duration-200 group-hover:text-[#002D5A] dark:text-[#f1f5f9] dark:group-hover:text-[#93c5fd]">
          {titulo}
        </h3>
        <p className="mb-2.5 line-clamp-2 text-[11px] leading-relaxed text-slate-600 dark:text-[#94a3b8]">{descripcion}</p>
        {ruta ? (
          <Link href={ruta} className={botonClase}>
            <IconoBoton className="h-3.5 w-3.5" aria-hidden />
            <span>{textoBoton}</span>
          </Link>
        ) : (
          <button type="button" disabled className={botonClase}>
            <IconoBoton className="h-3.5 w-3.5" aria-hidden />
            <span>{textoBoton}</span>
          </button>
        )}
      </div>
    </div>
  );
}
