"use client";

import type { IconType } from "react-icons";
import { HiChevronDown } from "react-icons/hi2";

interface PropsCabeceraAcordeonModulo {
  titulo: string;
  icono: IconType;
  expandido: boolean;
  alClick: () => void;
}

/** Cabecera azul de acordeón de módulos (patrón ZEUS ModuleAccordionHeader). */
export function CabeceraAcordeonModulo({ titulo, icono: Icono, expandido, alClick }: PropsCabeceraAcordeonModulo) {
  return (
    <button
      type="button"
      onClick={alClick}
      aria-expanded={expandido}
      className="group flex w-full items-center justify-between gap-3 bg-gradient-to-br from-[#002D5A] to-[#003B75] px-3.5 py-2.5 text-white shadow-sm transition-all duration-200 hover:from-[#001F3D] hover:to-[#002D5A] hover:shadow-md sm:px-4 sm:py-3"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-white/20 bg-white/15 text-white shadow-inner backdrop-blur-[2px] transition group-hover:bg-white/20">
          <Icono className="h-[18px] w-[18px]" aria-hidden />
        </span>
        <h2 className="truncate text-[13px] font-semibold tracking-wide text-white sm:text-sm" style={{ fontFamily: "var(--font-poppins)" }}>
          {titulo}
        </h2>
      </div>
      <HiChevronDown
        className={`h-4 w-4 shrink-0 text-white/85 transition-transform duration-200 ${expandido ? "rotate-180" : ""}`}
        aria-hidden
      />
    </button>
  );
}
