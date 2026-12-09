import type { IconType } from "react-icons";
import { HiOutlineArrowPath, HiOutlineCheckBadge, HiOutlineNoSymbol, HiOutlinePauseCircle } from "react-icons/hi2";
import type { EstadoPreNegociacion } from "../../domain/valores";

/** Estilo de columna al patrón SeguimientosBoard (visitas comerciales ZEUS). */
export interface ColumnaTablero {
  readonly titulo: string;
  readonly descripcion: string;
  readonly icono: IconType;
  readonly dot: string;
  readonly head: string;
  readonly panel: string;
  readonly card: string;
  readonly title: string;
  readonly chip: string;
  readonly pill: string;
  readonly zona: string;
  readonly avatar: string;
}

export const COLUMNAS_TABLERO: Record<EstadoPreNegociacion, ColumnaTablero> = {
  "EN PROCESO": {
    titulo: "En proceso",
    descripcion: "Negociando con proveedores",
    icono: HiOutlineArrowPath,
    dot: "bg-amber-500",
    head: "text-amber-700 dark:text-amber-300",
    panel: "border-amber-200/70 bg-amber-50/40 dark:border-amber-400/20 dark:bg-amber-500/[0.04]",
    card: "border-amber-200 bg-amber-50 hover:border-amber-300 dark:border-amber-400/25 dark:bg-amber-500/10 dark:hover:border-amber-400/50",
    title: "text-amber-950 dark:text-amber-100",
    chip: "bg-white/80 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:ring-amber-400/30",
    pill: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200",
    zona: "border-amber-300 text-amber-700 hover:bg-amber-100/70 dark:border-amber-400/40 dark:text-amber-200 dark:hover:bg-amber-500/10",
    avatar: "bg-amber-200 text-amber-900 dark:bg-amber-400/30 dark:text-amber-100",
  },
  "EN PAUSA": {
    titulo: "En pausa",
    descripcion: "Detenidas temporalmente",
    icono: HiOutlinePauseCircle,
    dot: "bg-violet-500",
    head: "text-violet-700 dark:text-violet-300",
    panel: "border-violet-200/70 bg-violet-50/40 dark:border-violet-400/20 dark:bg-violet-500/[0.04]",
    card: "border-violet-200 bg-violet-50 hover:border-violet-300 dark:border-violet-400/25 dark:bg-violet-500/10 dark:hover:border-violet-400/50",
    title: "text-violet-950 dark:text-violet-100",
    chip: "bg-white/80 text-violet-800 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-200 dark:ring-violet-400/30",
    pill: "bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200",
    zona: "border-violet-300 text-violet-700 hover:bg-violet-100/70 dark:border-violet-400/40 dark:text-violet-200 dark:hover:bg-violet-500/10",
    avatar: "bg-violet-200 text-violet-900 dark:bg-violet-400/30 dark:text-violet-100",
  },
  COMPLETADO: {
    titulo: "Completado",
    descripcion: "Cerradas con éxito",
    icono: HiOutlineCheckBadge,
    dot: "bg-emerald-500",
    head: "text-emerald-700 dark:text-emerald-300",
    panel: "border-emerald-200/70 bg-emerald-50/40 dark:border-emerald-400/20 dark:bg-emerald-500/[0.04]",
    card: "border-emerald-200 bg-emerald-50 hover:border-emerald-300 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:hover:border-emerald-400/50",
    title: "text-emerald-950 dark:text-emerald-100",
    chip: "bg-white/80 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:ring-emerald-400/30",
    pill: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200",
    zona: "border-emerald-300 text-emerald-700 hover:bg-emerald-100/70 dark:border-emerald-400/40 dark:text-emerald-200 dark:hover:bg-emerald-500/10",
    avatar: "bg-emerald-200 text-emerald-900 dark:bg-emerald-400/30 dark:text-emerald-100",
  },
  ANULADO: {
    titulo: "Anulado",
    descripcion: "Descartadas",
    icono: HiOutlineNoSymbol,
    dot: "bg-red-500",
    head: "text-red-600 dark:text-red-300",
    panel: "border-red-200/70 bg-red-50/40 dark:border-red-400/20 dark:bg-red-500/[0.04]",
    card: "border-red-200 bg-red-50 hover:border-red-300 dark:border-red-400/25 dark:bg-red-500/10 dark:hover:border-red-400/50",
    title: "text-red-950 dark:text-red-100",
    chip: "bg-white/80 text-red-800 ring-red-200 dark:bg-red-500/15 dark:text-red-200 dark:ring-red-400/30",
    pill: "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-200",
    zona: "border-red-300 text-red-700 hover:bg-red-100/70 dark:border-red-400/40 dark:text-red-200 dark:hover:bg-red-500/10",
    avatar: "bg-red-200 text-red-900 dark:bg-red-400/30 dark:text-red-100",
  },
};
