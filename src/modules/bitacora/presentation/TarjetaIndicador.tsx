"use client";

import { animate, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { HiArrowUpRight } from "react-icons/hi2";
import { PALETA_GRAFICO, porcentaje, totalSeries, TRANSICION_GRAFICO, type SerieGrafico } from "@/modules/shared/presentation/graficos/paleta";

/** Tonos alineados a `KpiCard` de ZEUS Control (borde izquierdo + tile suave). */
const ACENTOS = {
  azul: {
    borde: "border-l-[#002D5A]",
    valor: "text-[#002D5A] dark:text-[#93c5fd]",
    icono: "bg-[#E9F1FF] text-[#002D5A] dark:bg-[rgb(30_58_95_/_0.55)] dark:text-[#93c5fd]",
  },
  verde: {
    borde: "border-l-emerald-600",
    valor: "text-emerald-700 dark:text-emerald-300",
    icono: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  dorado: {
    borde: "border-l-amber-500",
    valor: "text-amber-700 dark:text-amber-300",
    icono: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300",
  },
  violeta: {
    borde: "border-l-violet-600",
    valor: "text-violet-700 dark:text-violet-300",
    icono: "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-300",
  },
} as const;

export type PieIndicador =
  | { readonly tipo: "distribucion"; readonly series: readonly SerieGrafico[] }
  | { readonly tipo: "dato"; readonly etiqueta: string; readonly valor: string; readonly detalle: string };

function ContadorAnimado({ valor }: { valor: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const nodo = ref.current;
    if (nodo === null) return;
    const control = animate(0, valor, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (actual) => {
        nodo.textContent = String(Math.round(actual));
      },
    });
    return () => control.stop();
  }, [valor]);

  return (
    <span ref={ref} aria-label={String(valor)}>
      0
    </span>
  );
}

function PieDistribucion({ series }: { series: readonly SerieGrafico[] }) {
  const total = totalSeries(series);
  return (
    <div className="flex h-full flex-col">
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-[#334155]">
        <div className="flex h-full w-full gap-px">
          {series.map((serie, indice) =>
            serie.valor === 0 ? null : (
              <motion.span
                key={serie.etiqueta}
                className={`h-full ${PALETA_GRAFICO[serie.color].punto}`}
                initial={{ width: 0 }}
                animate={{ width: `${porcentaje(serie.valor, total)}%` }}
                transition={{ ...TRANSICION_GRAFICO, delay: 0.25 + indice * 0.08 }}
              />
            ),
          )}
        </div>
      </div>
      {/* 2 columnas: el número queda junto a la etiqueta, sin hueco ancho. */}
      <ul className="mt-2 grid flex-1 grid-cols-2 content-start gap-x-3 gap-y-1.5">
        {series.map((serie) => (
          <li key={serie.etiqueta} className="flex min-w-0 items-center gap-1.5 text-[11px]">
            <span className={`h-2 w-2 shrink-0 rounded-full ${PALETA_GRAFICO[serie.color].punto}`} />
            <span className="min-w-0 flex-1 truncate capitalize text-slate-500 dark:text-[#94a3b8]">
              {serie.etiqueta.toLowerCase()}
            </span>
            <span className="shrink-0 font-bold tabular-nums text-slate-700 dark:text-[#e2e8f0]">{serie.valor}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PieDato({ etiqueta, valor, detalle }: { etiqueta: string; valor: string; detalle: string }) {
  return (
    <div className="flex h-full min-h-[4.75rem] flex-col justify-center rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 dark:border-[#334155] dark:bg-[#0f172a]/55">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-lg font-extrabold leading-none tabular-nums text-[#002D5A] dark:text-[#93c5fd]">{valor}</span>
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 dark:text-[#94a3b8]">{etiqueta}</span>
      </div>
      <p className="mt-1.5 truncate text-[11px] font-medium text-slate-600 dark:text-[#cbd5e1]">{detalle}</p>
    </div>
  );
}

interface PropsTarjetaIndicador {
  icono: ReactNode;
  etiqueta: string;
  descripcion: string;
  valor: number;
  unidad: string;
  acento: keyof typeof ACENTOS;
  ruta: string;
  pie: PieIndicador;
}

export function TarjetaIndicador({ icono, etiqueta, descripcion, valor, unidad, acento, ruta, pie }: PropsTarjetaIndicador) {
  const estilo = ACENTOS[acento];
  return (
    <article
      className={`group flex h-full flex-col rounded-xl border border-slate-200/80 border-l-4 bg-white px-4 py-3 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-[#475569]/80 dark:bg-[#1e293b]/60 ${estilo.borde}`}
      style={{ fontFamily: "var(--font-poppins)" }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2.5">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl [&>svg]:h-5 [&>svg]:w-5 ${estilo.icono}`}
            >
              {icono}
            </span>
            <div className="min-w-0 pt-0.5">
              <h2 className="truncate text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:text-[#94a3b8]">
                {etiqueta}
              </h2>
              <p className={`mt-0.5 text-2xl font-extrabold leading-tight tabular-nums ${estilo.valor}`}>
                <ContadorAnimado valor={valor} />
                <span className="ml-1.5 text-xs font-medium text-slate-500 dark:text-[#94a3b8]">{unidad}</span>
              </p>
              <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 dark:text-[#94a3b8]">{descripcion}</p>
            </div>
          </div>
        </div>
        <Link
          href={ruta}
          aria-label={`Ir a ${etiqueta}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition-colors hover:border-[#002D5A] hover:bg-[#002D5A] hover:text-white dark:border-[#475569] dark:text-[#94a3b8] dark:hover:border-[#3b82f6] dark:hover:bg-[#1e3a5f] dark:hover:text-white"
        >
          <HiArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-3 flex min-h-[5.25rem] flex-1 flex-col border-t border-slate-100 pt-2.5 dark:border-[#334155]">
        {pie.tipo === "distribucion" ? <PieDistribucion series={pie.series} /> : <PieDato {...pie} />}
      </div>
    </article>
  );
}
