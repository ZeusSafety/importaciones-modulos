"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { HiOutlineBuildingStorefront } from "react-icons/hi2";
import { aMayusculas, normalizarBusqueda } from "@/modules/shared/domain/texto";

const MAXIMO_SUGERENCIAS = 8;

interface PropsBuscadorProveedor {
  id: string;
  valor: string;
  proveedores: readonly string[];
  cargando: boolean;
  /** Cada tecla: el texto escrito (el proveedor puede ser nuevo). */
  alCambiar: (texto: string) => void;
  /** Al elegir una sugerencia de la lista. */
  alSeleccionar: (proveedor: string) => void;
}

export function BuscadorProveedor({ id, valor, proveedores, cargando, alCambiar, alSeleccionar }: PropsBuscadorProveedor) {
  const [abierto, setAbierto] = useState(false);

  const termino = normalizarBusqueda(valor);
  const coincidencias =
    termino === "" ? [] : proveedores.filter((nombre) => normalizarBusqueda(nombre).includes(termino)).slice(0, MAXIMO_SUGERENCIAS);
  const mostrarPanel = abierto && termino !== "";

  return (
    <div className="relative">
      <HiOutlineBuildingStorefront className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zeus-tinta/70" />
      <input
        id={id}
        value={valor}
        autoComplete="off"
        placeholder="ESCRIBA EL NOMBRE DEL PROVEEDOR"
        onFocus={() => setAbierto(true)}
        onBlur={() => window.setTimeout(() => setAbierto(false), 150)}
        onChange={(evento) => {
          alCambiar(aMayusculas(evento.target.value));
          setAbierto(true);
        }}
        className="h-10 w-full rounded-lg border border-slate-300 bg-superficie pl-9 pr-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-zeus-azul focus:ring-4 focus:ring-zeus-azul/10"
      />

      <AnimatePresence>
        {mostrarPanel && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.18 } }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
            className="scroll-zeus absolute left-0 right-0 top-full z-20 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-slate-200 bg-superficie p-1.5 shadow-xl"
          >
            {cargando && <li className="px-3 py-2.5 text-xs text-slate-500">Buscando proveedores…</li>}
            {!cargando && coincidencias.length === 0 && (
              <li className="px-3 py-2.5 text-xs text-slate-500">Sin coincidencias: se registrará como proveedor nuevo.</li>
            )}
            {coincidencias.map((nombre) => (
              <li key={nombre}>
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  onMouseDown={(evento) => evento.preventDefault()}
                  onClick={() => {
                    alSeleccionar(nombre);
                    setAbierto(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-zeus-celeste"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zeus-celeste text-zeus-tinta">
                    <HiOutlineBuildingStorefront />
                  </span>
                  <span className="truncate text-xs font-semibold text-slate-800">{nombre}</span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
