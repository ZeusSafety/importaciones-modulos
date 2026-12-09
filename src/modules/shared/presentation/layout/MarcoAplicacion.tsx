"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { HiXMark } from "react-icons/hi2";
import { BarraLateral } from "./BarraLateral";
import { BotonPantallaCompleta, BotonTema, RelojCabecera } from "./ControlesCabecera";
import { ESTILO_BOTON_CABECERA, ESTILO_ICONO_CABECERA } from "../ui/botonIconoCabecera";

/** Curva alineada a ZEUS_SAFETY (sidebar enter). */
const EASE_ZEUS = [0.16, 1, 0.3, 1] as const;
const TRANSICION = { duration: 0.4, ease: EASE_ZEUS } as const;

interface PropsMarco {
  children: ReactNode;
  /** Controles de otros módulos que se muestran antes de los botones fijos de la cabecera. */
  accionesCabecera?: ReactNode;
}

export function MarcoAplicacion({ children, accionesCabecera }: PropsMarco) {
  const [colapsada, setColapsada] = useState(false);
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const alternarMenu = () => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      setColapsada((valor) => !valor);
    } else {
      setMenuMovilAbierto((valor) => !valor);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-zeus-fondo">
      <motion.aside
        className="relative z-30 hidden shrink-0 shadow-[2px_0_12px_rgba(15,23,42,0.06)] lg:block"
        animate={{ width: colapsada ? 84 : 264 }}
        transition={TRANSICION}
      >
        <BarraLateral colapsada={colapsada} variante="escritorio" />
      </motion.aside>

      <AnimatePresence>
        {menuMovilAbierto && (
          <>
            <motion.div
              key="fondo-menu"
              className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: EASE_ZEUS }}
              onClick={() => setMenuMovilAbierto(false)}
            />
            <motion.aside
              key="menu-movil"
              className="fixed inset-y-0 left-0 z-50 w-72 shadow-2xl lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0, transition: { duration: 0.48, ease: EASE_ZEUS } }}
              exit={{ x: "-100%", transition: { duration: 0.28, ease: EASE_ZEUS } }}
            >
              <BarraLateral colapsada={false} alNavegar={() => setMenuMovilAbierto(false)} variante="movil" />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={`zeus-app-header relative flex items-center justify-between border-b border-gray-200/80 bg-white py-3 transition-colors duration-300 dark:border-slate-700/80 dark:bg-[#0f172a] ${
            menuMovilAbierto ? "max-lg:z-0" : "z-50"
          }`}
          style={{
            boxShadow: "0 2px 8px 0 rgba(0, 0, 0, 0.08), 0 1px 2px 0 rgba(0, 0, 0, 0.04)",
          }}
        >
          <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between pl-1 pr-2 sm:pl-1.5 sm:pr-3 md:pl-2 md:pr-4 lg:pl-2.5 lg:pr-5 xl:max-w-[1680px] xl:pl-3 xl:pr-6 2xl:max-w-[1920px] 2xl:pl-3.5 2xl:pr-7">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={alternarMenu}
                className={ESTILO_BOTON_CABECERA}
                aria-label={menuMovilAbierto ? "Cerrar menú" : "Abrir menú"}
                title="Menú"
              >
                {menuMovilAbierto ? (
                  <HiXMark className={ESTILO_ICONO_CABECERA} strokeWidth={1.75} aria-hidden />
                ) : (
                  <svg
                    className={ESTILO_ICONO_CABECERA}
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden
                  >
                    <path d="M4 7h16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                    <path d="M4 12h10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                    <path d="M4 17h16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                  </svg>
                )}
              </button>
              <h1
                className="zeus-app-header-title whitespace-nowrap text-sm font-medium tracking-tight text-slate-700 sm:text-[15px]"
                style={{ fontFamily: "var(--font-poppins)" }}
              >
                Sistema de Importaciones
              </h1>
            </div>
            <div className="flex items-center space-x-1.5 sm:space-x-2 lg:space-x-4">
              {accionesCabecera}
              <BotonPantallaCompleta />
              <BotonTema />
              <RelojCabecera />
            </div>
          </div>
        </header>

        <main className="scroll-zeus flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
