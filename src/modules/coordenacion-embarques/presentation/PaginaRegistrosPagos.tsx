"use client";

import { HiOutlineBanknotes } from "react-icons/hi2";
import { PaginaHubCoordinacion } from "./hub/PaginaHubCoordinacion";
import { SECCIONES_REGISTROS_PAGOS } from "./hub/seccionesHub";

export function PaginaRegistrosPagos() {
  return (
    <PaginaHubCoordinacion
      icono={<HiOutlineBanknotes />}
      titulo="Registros de pagos"
      descripcion="Gestione los pagos a proveedores y los gastos en destino del embarque."
      secciones={SECCIONES_REGISTROS_PAGOS}
    />
  );
}
