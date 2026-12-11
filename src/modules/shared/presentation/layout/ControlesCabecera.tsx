"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { HiClock } from "react-icons/hi2";
import { ZONA_HORARIA } from "@/modules/shared/domain/fechas";
import { useMinutoActual } from "../hooks/useMinutoActual";
import { AvisoCambioTema, type Aviso } from "../tema/AvisoCambioTema";
import { aplicarTema, useTema } from "../tema/tema";
import {
  ESTILO_BOTON_CABECERA,
  ESTILO_BOTON_ICONO_CABECERA,
  ESTILO_BOTON_TEMA_OSCURO,
  ESTILO_ICONO_CABECERA,
} from "../ui/botonIconoCabecera";

export { ESTILO_BOTON_CABECERA, ESTILO_BOTON_ICONO_CABECERA };

export function BotonTema() {
  const tema = useTema();
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);
  if (tema === null) {
    return <span className={`${ESTILO_BOTON_CABECERA} pointer-events-none opacity-0`} aria-hidden />;
  }

  const oscuro = tema === "oscuro";
  const alternar = () => {
    const nuevo = oscuro ? "claro" : "oscuro";
    aplicarTema(nuevo);
    setAviso({ tema: nuevo, clave: Date.now() });
  };

  return (
    <>
      <AvisoCambioTema aviso={aviso} alCerrar={cerrarAviso} />
      <button
        type="button"
        onClick={alternar}
        className={oscuro ? ESTILO_BOTON_TEMA_OSCURO : ESTILO_BOTON_CABECERA}
        aria-label={oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
        aria-pressed={oscuro}
        title={oscuro ? "Modo claro" : "Modo oscuro"}
      >
        {oscuro ? (
          <svg
            className={ESTILO_ICONO_CABECERA}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 3v1.5M12 19.5V21M4.22 4.22l1.06 1.06M18.72 18.72l1.06 1.06M3 12h1.5M19.5 12H21M4.22 19.78l1.06-1.06M18.72 5.28l1.06-1.06M16.5 12a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z"
            />
          </svg>
        ) : (
          <svg
            className={ESTILO_ICONO_CABECERA}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.75}
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
            />
          </svg>
        )}
      </button>
    </>
  );
}

function elementoPantallaCompleta() {
  return document.fullscreenElement ?? (document as Document & { webkitFullscreenElement?: Element | null }).webkitFullscreenElement ?? null;
}

function suscribirPantallaCompleta(notificar: () => void) {
  document.addEventListener("fullscreenchange", notificar);
  document.addEventListener("webkitfullscreenchange", notificar);
  return () => {
    document.removeEventListener("fullscreenchange", notificar);
    document.removeEventListener("webkitfullscreenchange", notificar);
  };
}

async function entrarPantallaCompleta() {
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
  if (el.requestFullscreen) await el.requestFullscreen();
  else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
}

async function salirPantallaCompleta() {
  const doc = document as Document & { webkitExitFullscreen?: () => Promise<void> | void };
  if (doc.exitFullscreen) await doc.exitFullscreen();
  else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
}

export function BotonPantallaCompleta() {
  const activa = useSyncExternalStore(
    suscribirPantallaCompleta,
    () => elementoPantallaCompleta() !== null,
    () => false,
  );

  const alternar = async () => {
    try {
      if (elementoPantallaCompleta()) await salirPantallaCompleta();
      else await entrarPantallaCompleta();
    } catch {
      // Algunos navegadores rechazan el request sin gesto de usuario.
    }
  };

  return (
    <button
      type="button"
      onClick={alternar}
      className={`${ESTILO_BOTON_CABECERA} hidden sm:flex`}
      aria-label={activa ? "Salir de pantalla completa" : "Pantalla completa"}
      aria-pressed={activa}
      title={activa ? "Salir de pantalla completa" : "Pantalla completa"}
    >
      {activa ? (
        <svg
          className={ESTILO_ICONO_CABECERA}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.75}
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 9V4.5H4.5M15 9h4.5V4.5M9 15v4.5H4.5M15 15h4.5v4.5"
          />
        </svg>
      ) : (
        <svg
          className={ESTILO_ICONO_CABECERA}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.75}
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4"
          />
        </svg>
      )}
    </button>
  );
}

const FORMATO_HORA = new Intl.DateTimeFormat("es-PE", {
  timeZone: ZONA_HORARIA,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function RelojCabecera() {
  const minuto = useMinutoActual();
  return (
    <div
      className="hidden items-center gap-1.5 rounded-full border border-gray-200/70 bg-gray-50/90 px-2.5 py-1.5 shadow-sm lg:flex dark:border-[#475569] dark:bg-[#1e293b]"
      title="Hora actual (Lima)"
    >
      <HiClock className="h-4 w-4 shrink-0 text-[#002D5A] dark:text-[#cbd5e1]" aria-hidden />
      {minuto === null ? (
        <span className="h-3 w-9 animate-pulse rounded bg-slate-200 dark:bg-[#475569]" />
      ) : (
        <span className="pr-0.5 text-xs font-semibold tabular-nums text-gray-800 dark:text-[#e2e8f0]">
          {FORMATO_HORA.format(minuto)}
        </span>
      )}
    </div>
  );
}
