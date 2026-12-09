"use client";

import { AnimatePresence } from "framer-motion";
import { useState, type ReactNode } from "react";
import type { EstadoPreNegociacion } from "../../domain/valores";
import { COLUMNAS_TABLERO } from "./columnasTablero";

interface PropsColumna {
  estado: EstadoPreNegociacion;
  cantidad: number;
  /** Hay una tarjeta en el aire. */
  arrastrando: boolean;
  alSoltar: (id: string) => void;
  children: ReactNode;
}

export function ColumnaKanban({ estado, cantidad, arrastrando, alSoltar, children }: PropsColumna) {
  const [encima, setEncima] = useState(false);
  const col = COLUMNAS_TABLERO[estado];
  const Icono = col.icono;

  return (
    <section
      aria-label={col.titulo}
      onDragOver={(evento) => {
        if (!arrastrando) return;
        evento.preventDefault();
        evento.dataTransfer.dropEffect = "move";
        if (!encima) setEncima(true);
      }}
      onDragLeave={(evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget as Node | null)) setEncima(false);
      }}
      onDrop={(evento) => {
        evento.preventDefault();
        setEncima(false);
        const id = evento.dataTransfer.getData("text/plain");
        if (id) alSoltar(id);
      }}
      className={`flex min-h-[260px] flex-col rounded-2xl border p-2.5 transition-all ${col.panel} ${
        encima ? "ring-2 ring-[#002D5A] ring-offset-2 ring-offset-white dark:ring-sky-400 dark:ring-offset-slate-900" : ""
      }`}
      style={{ fontFamily: "var(--font-poppins)" }}
    >
      <div className="px-1.5 pb-2.5 pt-1">
        <div className="flex items-center justify-between gap-2">
          <h2 className={`inline-flex items-center gap-2 text-[13px] font-bold ${col.head}`}>
            <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`} />
            {col.titulo}
          </h2>
          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold tabular-nums text-slate-600 shadow-sm ring-1 ring-black/5 dark:bg-[#1e293b] dark:text-[#e2e8f0] dark:ring-white/10">
            {cantidad}
          </span>
        </div>
        <p className="mt-0.5 text-[10px] text-slate-500 dark:text-[#94a3b8]">{col.descripcion}</p>
      </div>

      <div
        className={`scroll-zeus -mx-1 max-h-[620px] flex-1 space-y-3 overflow-y-auto p-2 transition-colors ${
          encima ? `rounded-xl border-2 border-dashed ${col.zona}` : ""
        }`}
      >
        <AnimatePresence initial={false} mode="popLayout">
          {children}
        </AnimatePresence>
        {cantidad === 0 && (
          <div className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300/80 py-10 text-center dark:border-slate-600">
            <Icono className={`h-6 w-6 ${col.head} opacity-60`} />
            <p className="text-[11px] font-medium text-slate-400">
              {arrastrando ? "Suelte aquí la tarjeta" : "Sin pre-negociaciones"}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
