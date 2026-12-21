"use client";

import { useEffect, useState } from "react";
import { apiPreNegociaciones } from "@/modules/pre-negociaciones/presentation/apiPreNegociaciones";

/** Nombres de proveedores ya cotizados en Pre-negociación (únicos y ordenados). */
export function useProveedoresSugeridos(): { proveedores: readonly string[]; cargando: boolean } {
  const [proveedores, setProveedores] = useState<readonly string[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let vigente = true;
    apiPreNegociaciones
      .listar()
      .then((lista) => {
        if (!vigente) return;
        const nombres = new Set<string>();
        for (const preNegociacion of lista) {
          if ((preNegociacion.vista ?? "proveedores") !== "proveedores") continue;
          for (const cotizacion of preNegociacion.cotizaciones) {
            const nombre = cotizacion.proveedor.trim();
            if (nombre !== "") nombres.add(nombre);
          }
        }
        setProveedores([...nombres].sort((a, b) => a.localeCompare(b, "es")));
      })
      .catch(() => {
        if (vigente) setProveedores([]);
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  return { proveedores, cargando };
}
