"use client";

import { useState, type ReactNode } from "react";
import { Aparicion } from "@/modules/shared/presentation/ui/Aparicion";
import { EncabezadoPagina } from "@/modules/shared/presentation/ui/Superficies";
import { CabeceraAcordeonModulo } from "./CabeceraAcordeonModulo";
import { TarjetaEntradaModulo } from "./TarjetaEntradaModulo";
import type { SeccionHub } from "./tiposHub";

interface PropsPaginaHubCoordinacion {
  icono: ReactNode;
  titulo: string;
  descripcion: string;
  secciones: readonly SeccionHub[];
  /** Si true, la primera sección arranca abierta. */
  abrirPrimera?: boolean;
}

export function PaginaHubCoordinacion({
  icono,
  titulo,
  descripcion,
  secciones,
  abrirPrimera = true,
}: PropsPaginaHubCoordinacion) {
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>(() => {
    const inicial: Record<string, boolean> = {};
    if (abrirPrimera && secciones[0]) inicial[secciones[0].id] = true;
    return inicial;
  });

  const alternar = (id: string) => {
    setAbiertas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      <Aparicion orden={0}>
        <div
          className="rounded-xl border border-gray-200/60 bg-white p-4 shadow-xl sm:rounded-2xl sm:p-6 dark:border-[#334155]/80 dark:bg-[#0f172a]"
          style={{ boxShadow: "0px 4px 12px rgba(0,0,0,0.06)", fontFamily: "var(--font-poppins)" }}
        >
          <EncabezadoPagina variante="incrustado" icono={icono} titulo={titulo} descripcion={descripcion} />

          <div className="space-y-3">
            {secciones.map((seccion) => {
              const expandido = Boolean(abiertas[seccion.id]);
              return (
                <div
                  key={seccion.id}
                  className="overflow-hidden rounded-xl border border-gray-100/90 bg-white shadow-md dark:border-[#334155] dark:bg-[#0f172a]"
                >
                  <CabeceraAcordeonModulo
                    titulo={seccion.titulo}
                    icono={seccion.icono}
                    expandido={expandido}
                    alClick={() => alternar(seccion.id)}
                  />
                  {expandido ? (
                    <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-3 dark:from-[#16233a] dark:to-[#0f172a]">
                      <div
                        className={`grid gap-2.5 ${
                          seccion.tarjetas.length === 1
                            ? "grid-cols-1"
                            : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                        }`}
                      >
                        {seccion.tarjetas.map((tarjeta) => (
                          <TarjetaEntradaModulo
                            key={tarjeta.id}
                            titulo={tarjeta.titulo}
                            descripcion={tarjeta.descripcion}
                            textoBoton={tarjeta.textoBoton}
                            icono={tarjeta.icono}
                            iconoBoton={tarjeta.iconoBoton}
                            ruta={tarjeta.ruta}
                          />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </Aparicion>
    </div>
  );
}
