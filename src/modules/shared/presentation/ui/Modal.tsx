"use client";

import { AnimatePresence, motion, type Transition } from "framer-motion";
import { useEffect, useEffectEvent, useId, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useMontado } from "../hooks/useMontado";

const ANCHOS = {
  mediano: "max-w-xl",
  grande: "max-w-3xl",
  extraGrande: "max-w-5xl",
  completo: "max-w-6xl",
} as const;

export type TamanoModal = keyof typeof ANCHOS;

const ENTRADA: Transition = { duration: 0.32, ease: [0.16, 1, 0.3, 1] };
const SALIDA: Transition = { duration: 0.2, ease: [0.4, 0, 1, 1] };

/** Pila de modales abiertos: solo el superior responde a Escape y el scroll se libera al cerrar el último. */
const pilaModales: string[] = [];

function registrarModalAbierto(id: string): () => void {
  pilaModales.push(id);
  document.body.style.overflow = "hidden";
  return () => {
    pilaModales.splice(pilaModales.indexOf(id), 1);
    if (pilaModales.length === 0) document.body.style.overflow = "";
  };
}

function esModalSuperior(id: string): boolean {
  return pilaModales[pilaModales.length - 1] === id;
}

interface PropsModal {
  abierto: boolean;
  alCerrar: () => void;
  titulo: string;
  subtitulo?: string;
  /** Conservado por compatibilidad; ZEUS no muestra icono en la cabecera del modal. */
  icono?: ReactNode;
  tamano: TamanoModal;
  pie?: ReactNode;
  /** Modales apilados sobre otro modal usan un nivel mayor. */
  nivel?: 0 | 1;
  children: ReactNode;
}

export function Modal({
  abierto,
  alCerrar,
  titulo,
  subtitulo,
  tamano,
  pie,
  nivel = 0,
  children,
}: PropsModal) {
  const montado = useMontado();
  const idTitulo = useId();

  const alPresionarTecla = useEffectEvent((evento: KeyboardEvent) => {
    if (evento.key === "Escape" && esModalSuperior(idTitulo)) alCerrar();
  });

  useEffect(() => {
    if (!abierto) return;
    const liberar = registrarModalAbierto(idTitulo);
    const manejador = (evento: KeyboardEvent) => alPresionarTecla(evento);
    window.addEventListener("keydown", manejador);
    return () => {
      liberar();
      window.removeEventListener("keydown", manejador);
    };
  }, [abierto, idTitulo]);

  if (!montado) return null;

  return createPortal(
    <AnimatePresence>
      {abierto && (
        <motion.div
          key="modal"
          className="fixed inset-0 flex items-center justify-center p-2 sm:p-4"
          style={{ zIndex: 60 + nivel * 10 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.2 } }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
        >
          <div aria-hidden className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={alCerrar} />
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby={idTitulo}
            className={`zeus-modal relative flex max-h-[92vh] w-full ${ANCHOS[tamano]} flex-col overflow-hidden rounded-xl border border-gray-200/60 bg-white shadow-2xl sm:rounded-2xl dark:border-[#475569] dark:bg-[#0f172a]`}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: ENTRADA }}
            exit={{ opacity: 0, y: 10, scale: 0.985, transition: SALIDA }}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="zeus-modal-header flex shrink-0 items-start justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3.5 sm:items-center sm:px-6 sm:py-4 dark:border-[#475569] dark:bg-[#0f172a]">
              <div className="min-w-0 flex-1 pr-2">
                <h2
                  id={idTitulo}
                  className="text-sm font-bold leading-snug text-gray-900 sm:text-lg dark:text-[#f1f5f9]"
                  style={{ fontFamily: "var(--font-poppins)" }}
                >
                  {titulo}
                </h2>
                {subtitulo ? (
                  <p
                    className="mt-1 text-xs leading-relaxed text-gray-500 sm:text-[13px] dark:text-[#94a3b8]"
                    style={{ fontFamily: "var(--font-poppins)" }}
                  >
                    {subtitulo}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={alCerrar}
                aria-label="Cerrar"
                className="mt-0.5 shrink-0 rounded-lg p-2 text-gray-500 transition-all duration-200 hover:bg-gray-100 hover:text-gray-700 active:scale-95 sm:mt-0 dark:text-[#94a3b8] dark:hover:bg-[#1e293b] dark:hover:text-[#f1f5f9]"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </header>

            <div className="zeus-modal-body scroll-zeus flex-1 overflow-y-auto bg-white px-4 py-4 sm:px-6 sm:py-5 dark:bg-[#0f172a]">
              {children}
            </div>

            {pie ? (
              <footer className="zeus-modal-footer flex shrink-0 flex-col-reverse items-stretch justify-end gap-2 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-white px-4 py-3 sm:flex-row sm:items-center sm:gap-3 sm:px-6 sm:py-4 dark:border-[#475569] dark:from-[#1e293b] dark:to-[#0f172a]">
                {pie}
              </footer>
            ) : null}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
