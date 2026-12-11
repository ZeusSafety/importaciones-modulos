"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

/** Variantes alineadas a botones de modal/footer ZEUS (colores hex fijos). */
const VARIANTES = {
  primario:
    "bg-gradient-to-br from-[#002D5A] to-[#003B75] text-white shadow-md hover:from-[#001F3D] hover:to-[#002D5A] hover:shadow-lg",
  secundario:
    "border border-gray-300 bg-white text-gray-700 shadow-sm hover:border-gray-400 hover:bg-gray-50 dark:border-[#475569] dark:bg-[#1e293b] dark:text-[#e2e8f0] dark:hover:bg-[#334155]",
  exito:
    "bg-gradient-to-br from-emerald-600 to-emerald-700 text-white shadow-md hover:from-emerald-700 hover:to-emerald-800 hover:shadow-lg",
  advertencia:
    "bg-gradient-to-br from-amber-500 to-[#E5A017] text-white shadow-md hover:from-amber-600 hover:to-amber-500 hover:shadow-lg",
  peligro:
    "border border-red-200 bg-red-50 text-red-700 hover:border-red-300 hover:bg-red-100 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300",
  exitoSuave:
    "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300",
  fantasma: "text-[#002D5A] hover:bg-[#E9F1FF] dark:text-[#93c5fd] dark:hover:bg-blue-950/40",
} as const;

const TAMANOS = {
  chico: "px-2.5 py-1.5 text-[11px] sm:px-3 sm:py-2 sm:text-xs",
  normal: "px-2.5 py-1.5 text-[11px] sm:px-3 sm:py-2 sm:text-sm",
} as const;

interface PropsBoton extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variante: keyof typeof VARIANTES;
  tamano?: keyof typeof TAMANOS;
  icono?: ReactNode;
  cargando?: boolean;
  anchoCompleto?: boolean;
}

export function Boton({
  variante,
  tamano = "normal",
  icono,
  cargando = false,
  anchoCompleto = false,
  disabled,
  children,
  type = "button",
  ...resto
}: PropsBoton) {
  return (
    <button
      type={type}
      disabled={disabled || cargando}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 sm:hover:scale-105 disabled:sm:hover:scale-100 ${VARIANTES[variante]} ${TAMANOS[tamano]} ${anchoCompleto ? "w-full" : ""}`}
      style={{ fontFamily: "var(--font-poppins)" }}
      {...resto}
    >
      {cargando ? (
        <span className="inline-flex h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        icono
      )}
      <span>{children}</span>
    </button>
  );
}
