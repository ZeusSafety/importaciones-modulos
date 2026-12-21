import { HiOutlineBanknotes, HiOutlineBuildingStorefront, HiOutlineEye } from "react-icons/hi2";
import { RUTAS } from "@/modules/shared/presentation/layout/navegacion";
import type { SeccionHub } from "./tiposHub";

export const SECCIONES_REGISTROS_PAGOS: readonly SeccionHub[] = [
  {
    id: "registros-pagos",
    titulo: "Registros de pagos",
    icono: HiOutlineBanknotes,
    tarjetas: [
      {
        id: "proveedores",
        titulo: "Proveedores",
        descripcion: "Registre y consulte los pagos vinculados a proveedores del embarque.",
        textoBoton: "Abrir",
        icono: HiOutlineBuildingStorefront,
        iconoBoton: HiOutlineEye,
        ruta: RUTAS.pagosProveedores,
      },
      {
        id: "gastos-destino",
        titulo: "Gastos en destino",
        descripcion: "Controle los gastos en destino asociados a la coordinación del embarque.",
        textoBoton: "Abrir",
        icono: HiOutlineBanknotes,
        iconoBoton: HiOutlineEye,
        ruta: RUTAS.pagosGastosDestino,
      },
    ],
  },
];
