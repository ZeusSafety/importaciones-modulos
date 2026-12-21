"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { IconType } from "react-icons";
import { HiOutlineArrowUturnLeft } from "react-icons/hi2";
import { URL_REGRESO_IMPORTACION } from "../configuracion";
import { esRutaActiva, SECCIONES_NAVEGACION, type EnlaceNavegacion } from "./navegacion";

interface PropsBarraLateral {
  colapsada: boolean;
  alNavegar?: () => void;
  /** Distingue la instancia móvil de la de escritorio. */
  variante: "escritorio" | "movil";
}

function submenusIniciales(rutaActual: string): Record<string, boolean> {
  const abiertos: Record<string, boolean> = {};
  for (const seccion of SECCIONES_NAVEGACION) {
    for (const enlace of seccion.enlaces) {
      if (enlace.hijos && enlace.hijos.length > 0 && esRutaActiva(rutaActual, enlace.ruta)) {
        abiertos[enlace.ruta] = true;
      }
    }
  }
  return abiertos;
}

export function BarraLateral({ colapsada, alNavegar }: PropsBarraLateral) {
  const rutaActual = usePathname();
  const [submenusAbiertos, setSubmenusAbiertos] = useState(() => submenusIniciales(rutaActual));
  const [rutaVista, setRutaVista] = useState(rutaActual);
  if (rutaActual !== rutaVista) {
    setRutaVista(rutaActual);
    setSubmenusAbiertos((previos) => {
      const siguientes = { ...previos };
      for (const seccion of SECCIONES_NAVEGACION) {
        for (const enlace of seccion.enlaces) {
          if (enlace.hijos && enlace.hijos.length > 0 && esRutaActiva(rutaActual, enlace.ruta)) {
            siguientes[enlace.ruta] = true;
          }
        }
      }
      return siguientes;
    });
  }

  const alternarSubmenu = (ruta: string) => {
    setSubmenusAbiertos((previos) => ({ ...previos, [ruta]: !previos[ruta] }));
  };

  return (
    <div className="zeus-sidebar flex h-full flex-col bg-white dark:bg-[#0f172a]">
      <Link
        href="/"
        onClick={alNavegar}
        className="zeus-sidebar-logo-btn flex w-full shrink-0 justify-center border-b border-gray-200 bg-white px-3 pb-1.5 pt-1.5 transition-colors duration-200 sm:px-4 sm:pb-2 sm:pt-2 dark:border-slate-700/80 dark:bg-inherit"
        aria-label="Ir al inicio"
      >
        <div
          className={`zeus-sidebar-logo-wrap relative transform transition-all duration-300 hover:scale-105 ${
            colapsada ? "h-10 w-10 sm:h-11 sm:w-11" : "h-20 w-20 sm:h-28 sm:w-28 lg:h-32 lg:w-32"
          }`}
        >
          <Image
            src="/images/logo-zeus-safety.png"
            alt="Zeus Safety"
            fill
            sizes="128px"
            priority
            className="zeus-sidebar-logo-light object-contain dark:hidden"
          />
          <Image
            src="/images/logo-zeus-safety-blanco.png"
            alt="Zeus Safety"
            fill
            sizes="128px"
            priority
            className="zeus-sidebar-logo-dark hidden object-contain dark:block"
          />
        </div>
      </Link>

      <nav className="scroll-zeus flex-1 overflow-y-auto">
        {SECCIONES_NAVEGACION.map((seccion) => (
          <div key={seccion.titulo}>
            <div className="zeus-sidebar-nav-header border-b border-gray-100 px-3 pb-1 pt-2 sm:px-4 sm:pt-3 dark:border-[#334155]">
              <h3
                className={`zeus-sidebar-section-title text-[10px] font-bold uppercase tracking-widest text-gray-700 sm:text-xs ${
                  colapsada ? "text-center" : ""
                }`}
                style={{ fontFamily: "var(--font-poppins)" }}
              >
                {colapsada ? "•" : seccion.titulo}
              </h3>
            </div>
            <ul className="space-y-1 px-2 pb-2 pt-1">
              {seccion.enlaces.map((enlace) => (
                <li key={enlace.ruta}>
                  <EnlaceMenu
                    enlace={enlace}
                    rutaActual={rutaActual}
                    colapsada={colapsada}
                    alNavegar={alNavegar}
                    submenuAbierto={Boolean(submenusAbiertos[enlace.ruta])}
                    alAlternarSubmenu={() => alternarSubmenu(enlace.ruta)}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="zeus-sidebar-footer flex-shrink-0 space-y-2 border-t border-gray-200/80 bg-white p-2.5 sm:p-3 dark:border-[#334155] dark:bg-[#0f172a]">
        <a
          href={URL_REGRESO_IMPORTACION}
          title="Regresar a Importación"
          className={`zeus-sidebar-logout-btn flex w-full items-center rounded-xl bg-[#002D5A] text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#003B75] hover:shadow-md active:scale-[0.99] ${
            colapsada ? "justify-center px-2 py-2.5" : "justify-center gap-2 px-3 py-2.5"
          }`}
          style={{ fontFamily: "var(--font-poppins)" }}
        >
          <HiOutlineArrowUturnLeft className="h-4 w-4 flex-shrink-0" aria-hidden />
          {!colapsada && <span>Regresar a Importación</span>}
        </a>
      </div>
    </div>
  );
}

function IconoModulo({
  Icono,
  activo,
  compacto = false,
}: {
  Icono: IconType;
  activo: boolean;
  compacto?: boolean;
}) {
  return (
    <span
      className={`zeus-sidebar-mod-icon relative flex shrink-0 items-center justify-center overflow-hidden rounded-[10px] border shadow-sm ${
        compacto ? "h-7 w-7" : "h-8 w-8 sm:h-9 sm:w-9"
      } ${
        activo
          ? "zeus-sidebar-mod-icon--active border-[#002D5A] bg-[#002D5A] text-white"
          : "border-[rgb(0_45_90_/_0.08)] bg-[#E9F1FF] text-[#002D5A]"
      }`}
    >
      <Icono className={`zeus-sidebar-mod-icon__glyph relative z-[1] ${compacto ? "h-3.5 w-3.5" : "h-[18px] w-[18px]"}`} />
    </span>
  );
}

function EnlaceMenu({
  enlace,
  rutaActual,
  colapsada,
  alNavegar,
  submenuAbierto,
  alAlternarSubmenu,
}: {
  enlace: EnlaceNavegacion;
  rutaActual: string;
  colapsada: boolean;
  alNavegar?: () => void;
  submenuAbierto: boolean;
  alAlternarSubmenu: () => void;
}) {
  const Icono = enlace.icono;
  const hijos = enlace.hijos ?? [];
  const tieneHijos = hijos.length > 0;
  const rutaActiva = esRutaActiva(rutaActual, enlace.ruta);
  /** Como ZEUS: el padre se marca activo también con el desplegable abierto. */
  const activo = rutaActiva || (tieneHijos && submenuAbierto);
  const destino = tieneHijos ? (hijos[0]?.ruta ?? enlace.ruta) : enlace.ruta;

  const clase = `zeus-sidebar-module-btn group flex w-full items-center justify-between rounded-lg border-l-4 px-2 py-1.5 text-left transition-all duration-200 hover:shadow-md active:scale-[0.98] sm:px-2.5 sm:py-2 ${
    colapsada ? "justify-center border-transparent" : ""
  } ${
    activo
      ? "zeus-sidebar-module-btn--active border-[#002D5A] bg-[#E9F1FF] text-[#001F3D] shadow-sm"
      : "border-transparent text-gray-700 hover:border-transparent hover:bg-[#E9F1FF] hover:text-[#001F3D]"
  }`;

  const contenido = (
    <div className={`flex min-w-0 flex-1 items-center ${colapsada ? "justify-center" : "space-x-2"}`}>
      <IconoModulo Icono={Icono} activo={activo} />
      {!colapsada && (
        <span
          className="zeus-sidebar-module-label break-words text-xs font-medium leading-snug"
          style={{ fontFamily: "var(--font-poppins)" }}
        >
          {enlace.etiqueta}
        </span>
      )}
      {tieneHijos && !colapsada && (
        <svg
          className={`zeus-sidebar-chevron ml-auto h-4 w-4 shrink-0 text-gray-400 transition-all duration-200 ${
            submenuAbierto ? "rotate-180 text-[#002D5A]" : "group-hover:text-[#002D5A]"
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      )}
    </div>
  );

  return (
    <>
      {tieneHijos && !colapsada ? (
        <button
          type="button"
          className={clase}
          aria-expanded={submenuAbierto}
          title={enlace.etiqueta}
          onClick={alAlternarSubmenu}
        >
          {contenido}
        </button>
      ) : (
        <Link href={destino} onClick={alNavegar} title={enlace.etiqueta} className={clase}>
          {contenido}
        </Link>
      )}

      {tieneHijos && submenuAbierto && !colapsada && (
        <ul className="zeus-sidebar-submenu-panel mt-1 ml-1.5 space-y-0.5 rounded-lg border border-gray-100 bg-gray-100 py-1 sm:ml-2 sm:py-1.5">
          {hijos.map((hijo) => {
            const activoHijo = rutaActual === hijo.ruta;
            const IconoHijo = hijo.icono;
            return (
              <li key={hijo.ruta}>
                <Link
                  href={hijo.ruta}
                  onClick={alNavegar}
                  className={`zeus-sidebar-subitem flex w-full items-center space-x-2 rounded-md border-l-4 py-2 pl-2 pr-3 text-xs font-medium transition-all duration-200 ${
                    activoHijo
                      ? "zeus-sidebar-subitem--active border-[#002D5A] bg-gray-300 text-gray-900"
                      : "border-transparent text-gray-700 hover:border-[#002D5A] hover:bg-[#E9F1FF] hover:text-[#001F3D]"
                  }`}
                  style={{ fontFamily: "var(--font-poppins)" }}
                >
                  <span className={`flex-shrink-0 ${activoHijo ? "text-gray-900" : "text-gray-500"}`}>
                    <IconoHijo className="h-4 w-4" />
                  </span>
                  <span className="text-left leading-snug">{hijo.etiqueta}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
