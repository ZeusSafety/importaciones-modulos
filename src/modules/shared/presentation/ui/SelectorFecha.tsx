"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { createPortal } from "react-dom";
import { HiChevronDown, HiChevronLeft, HiChevronRight, HiOutlineCalendarDays } from "react-icons/hi2";
import { fechaLocalDe } from "@/modules/shared/domain/fechas";
import { useDesplegable } from "../hooks/useDesplegable";
import { useMontado } from "../hooks/useMontado";
import { celdasDelMes, DIAS_SEMANA, desplazarMes, fechaCorta, mesDe, MESES_CORTOS, type MesVisible } from "./calendario";

const PATRON_FECHA = /^\d{4}-\d{2}-\d{2}$/;

type VistaCalendario = "dias" | "meses" | "anios";

interface PropsSelectorFecha {
  id: string;
  /** `YYYY-MM-DD`; vacío si aún no hay fecha. */
  valor: string;
  alCambiar: (valor: string) => void;
  marcador?: string;
}

/** Selector de solo fecha (sin hora) con el mismo calendario no nativo del sistema. */
export function SelectorFecha({ id, valor, alCambiar, marcador = "dd/mm/aaaa" }: PropsSelectorFecha) {
  const montado = useMontado();
  const desplegable = useDesplegable<HTMLButtonElement>({ alturaMaxima: 380, alturaMinimaHaciaAbajo: 340, anchoMinimo: 300 });
  const { disparador, panel, posicion, abierto, cerrar } = desplegable;
  const [mes, setMes] = useState<MesVisible>({ anio: 2000, mes: 1 });
  const [vista, setVista] = useState<VistaCalendario>("dias");
  const [hoy, setHoy] = useState<string | null>(null);

  const fecha = PATRON_FECHA.test(valor) ? valor : "";

  const abrir = () => {
    const actual = fechaLocalDe(new Date().toISOString());
    setHoy(actual);
    setMes(mesDe(fecha || actual));
    setVista("dias");
    desplegable.abrir();
  };

  const elegir = (nueva: string) => {
    alCambiar(nueva);
    cerrar(true);
  };

  return (
    <>
      <button
        ref={disparador}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={abierto}
        onClick={() => (abierto ? cerrar(true) : abrir())}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-superficie px-3 text-left text-sm shadow-sm outline-none transition-colors duration-300 ${
          abierto
            ? "border-zeus-azul ring-4 ring-zeus-azul/10"
            : "border-slate-300 hover:border-zeus-azul/50 focus-visible:border-zeus-azul focus-visible:ring-4 focus-visible:ring-zeus-azul/10"
        }`}
      >
        <span className={`truncate ${fecha ? "font-medium text-slate-900" : "text-slate-400"}`}>{fecha ? fechaCorta(fecha) : marcador}</span>
        <HiOutlineCalendarDays className="h-4 w-4 shrink-0 text-zeus-tinta" />
      </button>

      {montado &&
        createPortal(
          <AnimatePresence>
            {posicion && hoy && (
              <motion.div
                ref={panel}
                role="dialog"
                aria-label="Seleccionar fecha"
                initial={{ opacity: 0, y: posicion.haciaArriba ? 6 : -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.18, ease: [0.22, 1, 0.36, 1] } }}
                exit={{ opacity: 0, y: posicion.haciaArriba ? 4 : -4, scale: 0.98, transition: { duration: 0.12 } }}
                style={{
                  left: posicion.left,
                  width: Math.min(300, posicion.width),
                  top: posicion.top,
                  bottom: posicion.bottom,
                  maxHeight: posicion.alturaMaxima,
                  transformOrigin: posicion.haciaArriba ? "bottom left" : "top left",
                }}
                className="fixed z-[90] flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-superficie font-display shadow-[0_16px_40px_rgba(0,45,90,0.18)]"
              >
                <div className="flex shrink-0 items-center justify-between px-3 pb-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setVista((actual) => (actual === "dias" ? "meses" : "dias"))}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/70 bg-slate-50 px-2.5 py-1.5 text-[12px] font-extrabold uppercase tracking-wide text-slate-800 transition hover:bg-slate-100"
                  >
                    {MESES_CORTOS[mes.mes - 1]} {mes.anio}
                    <HiChevronDown className={`h-3.5 w-3.5 transition-transform ${vista !== "dias" ? "rotate-180" : ""}`} />
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Mes anterior"
                      onClick={() => setMes((actual) => desplazarMes(actual, vista === "anios" ? -12 : -1))}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
                    >
                      <HiChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Mes siguiente"
                      onClick={() => setMes((actual) => desplazarMes(actual, vista === "anios" ? 12 : 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
                    >
                      <HiChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
                  {vista === "dias" && (
                    <motion.div
                      key={`${mes.anio}-${mes.mes}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.15 } }}
                      className="grid grid-cols-7 gap-y-1"
                    >
                      {DIAS_SEMANA.map((dia) => (
                        <span key={dia} className="py-1 text-center text-[11px] font-bold uppercase text-slate-400">
                          {dia}
                        </span>
                      ))}
                      {celdasDelMes(mes).map((celda, indice) => {
                        if (celda === null) return <span key={`hueco-${indice}`} />;
                        const elegida = celda === fecha;
                        return (
                          <div key={celda} className="flex h-9 items-center justify-center">
                            <button
                              type="button"
                              onClick={() => elegir(celda)}
                              aria-label={fechaCorta(celda)}
                              aria-pressed={elegida}
                              className={`relative h-8 w-8 rounded-full text-xs font-semibold transition-colors ${
                                elegida ? "bg-zeus-azul text-white shadow-sm" : "text-slate-800 hover:bg-slate-100"
                              }`}
                            >
                              {Number(celda.slice(8))}
                              {celda === hoy && (
                                <span className={`absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${elegida ? "bg-zeus-dorado" : "bg-zeus-azul"}`} />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </motion.div>
                  )}
                  {vista === "meses" && (
                    <div className="grid grid-cols-3 gap-2">
                      {MESES_CORTOS.map((nombre, indice) => (
                        <button
                          key={nombre}
                          type="button"
                          onClick={() => {
                            setMes({ anio: mes.anio, mes: indice + 1 });
                            setVista("dias");
                          }}
                          className={`h-9 rounded-2xl text-xs font-extrabold uppercase tracking-wide transition-colors ${
                            indice + 1 === mes.mes ? "bg-zeus-azul text-white" : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {nombre}
                        </button>
                      ))}
                    </div>
                  )}
                  {vista === "anios" && (
                    <div className="grid grid-cols-3 gap-2">
                      {Array.from({ length: 12 }, (_, i) => mes.anio - 5 + i).map((anio) => (
                        <button
                          key={anio}
                          type="button"
                          onClick={() => {
                            setMes({ anio, mes: mes.mes });
                            setVista("meses");
                          }}
                          className={`h-9 rounded-2xl text-xs font-extrabold tracking-wide transition-colors ${
                            anio === mes.anio ? "bg-zeus-azul text-white" : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {anio}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center justify-between gap-2 border-t border-slate-100 px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => elegir("")}
                    className="text-xs font-extrabold uppercase tracking-wide text-slate-500 transition hover:text-[#dc2626] hover:underline"
                  >
                    Borrar
                  </button>
                  <button
                    type="button"
                    onClick={() => elegir(hoy)}
                    className="text-xs font-extrabold uppercase tracking-wide text-zeus-tinta transition hover:underline"
                  >
                    Hoy
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
