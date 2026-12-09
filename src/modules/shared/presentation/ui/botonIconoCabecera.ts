/**
 * Botones circulares del header (menú, tema, pantalla completa).
 * Colores dark explícitos: en este proyecto `slate` está remapeado y
 * `dark:bg-slate-800` quedaría claro en vez del slate real de ZEUS.
 */
export const ESTILO_BOTON_ICONO_CABECERA =
  "group flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200 border-slate-200 bg-white text-slate-600 shadow-sm hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 hover:shadow-[0_8px_18px_rgba(15,23,42,0.08)] dark:border-[#475569] dark:bg-[#1e293b] dark:text-[#cbd5e1] dark:shadow-[0_2px_14px_rgba(0,0,0,0.25)] dark:hover:border-[#64748b] dark:hover:bg-[#334155] dark:hover:text-[#f1f5f9]";

/** Alias usado por controles de cabecera. */
export const ESTILO_BOTON_CABECERA = ESTILO_BOTON_ICONO_CABECERA;

export const ESTILO_ICONO_CABECERA =
  "h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-105";

/** Tema en oscuro: mismo círculo slate + sol ámbar. */
export const ESTILO_BOTON_TEMA_OSCURO =
  "group flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-200 border-[#475569] bg-[#1e293b] text-amber-300 shadow-[0_2px_14px_rgba(0,0,0,0.25)] hover:border-[#64748b] hover:bg-[#334155] hover:text-amber-200";
