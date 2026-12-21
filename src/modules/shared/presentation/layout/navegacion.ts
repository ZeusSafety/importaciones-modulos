import type { IconType } from "react-icons";
import {
  HiOutlineBanknotes,
  HiOutlineBuildingStorefront,
  HiOutlineClipboardDocumentCheck,
  HiOutlineDocumentCurrencyDollar,
  HiOutlineDocumentText,
  HiOutlineMap,
  HiOutlinePresentationChartLine,
  HiOutlineScale,
  HiOutlineTruck,
  HiOutlineViewColumns,
} from "react-icons/hi2";
import { VISTAS_COTIZACION } from "@/modules/pre-negociaciones/domain/vistasCotizacion";
import { IconoBarco } from "./iconosNavegacion";

export interface EnlaceNavegacion {
  readonly ruta: string;
  readonly etiqueta: string;
  readonly icono: IconType;
  readonly hijos?: readonly EnlaceNavegacion[];
}

export interface SeccionNavegacion {
  readonly titulo: string;
  readonly enlaces: readonly EnlaceNavegacion[];
}

export const RUTAS = {
  principal: "/",
  requerimientosLogistica: "/pre-negociacion/requerimientos-logistica",
  cotizaciones: "/pre-negociacion/cotizaciones",
  tablero: "/pre-negociacion/tablero",
  coordenacionEmbarques: "/coordenacion-embarques",
  registrosPagos: "/coordenacion-embarques/registros-de-pagos",
  pagosProveedores: "/coordenacion-embarques/registros-de-pagos/proveedores",
  pagosGastosDestino: "/coordenacion-embarques/registros-de-pagos/gastos-en-destino",
  itinerariosEmbarque: "/coordenacion-embarques/itinerarios-de-embarque",
  documentacionAduanera: "/coordenacion-embarques/documentacion-aduanera",
} as const;

const ICONOS_VISTA = {
  proveedores: HiOutlineBuildingStorefront,
  "agencias-carga": HiOutlineTruck,
  "agencia-aduanas": HiOutlineScale,
} as const;

export const SECCIONES_NAVEGACION: readonly SeccionNavegacion[] = [
  {
    titulo: "Principal",
    enlaces: [{ ruta: RUTAS.principal, etiqueta: "Bitácora y Reportes", icono: HiOutlinePresentationChartLine }],
  },
  {
    titulo: "Pre-negociación",
    enlaces: [
      {
        ruta: RUTAS.requerimientosLogistica,
        etiqueta: "Requerimientos Importaciones",
        icono: HiOutlineClipboardDocumentCheck,
      },
      {
        ruta: RUTAS.cotizaciones,
        etiqueta: "Cotizaciones",
        icono: HiOutlineDocumentCurrencyDollar,
        hijos: VISTAS_COTIZACION.map((vista) => ({
          ruta: vista.ruta,
          etiqueta: vista.menu,
          icono: ICONOS_VISTA[vista.id],
        })),
      },
      { ruta: RUTAS.tablero, etiqueta: "Tablero Kanban", icono: HiOutlineViewColumns },
    ],
  },
  {
    titulo: "Embarques",
    enlaces: [
      {
        ruta: RUTAS.coordenacionEmbarques,
        etiqueta: "Coordinación de embarques",
        icono: IconoBarco,
        hijos: [
          { ruta: RUTAS.registrosPagos, etiqueta: "Registros de pagos", icono: HiOutlineBanknotes },
          { ruta: RUTAS.itinerariosEmbarque, etiqueta: "Itinerarios de embarque", icono: HiOutlineMap },
          { ruta: RUTAS.documentacionAduanera, etiqueta: "Documentación aduanera", icono: HiOutlineDocumentText },
        ],
      },
    ],
  },
];

export function esRutaActiva(rutaActual: string, ruta: string): boolean {
  if (ruta === RUTAS.principal) return rutaActual === ruta;
  if (ruta === RUTAS.cotizaciones) return rutaActual === ruta || rutaActual.startsWith(`${ruta}/`);
  if (ruta === RUTAS.coordenacionEmbarques) return rutaActual === ruta || rutaActual.startsWith(`${ruta}/`);
  return rutaActual === ruta || rutaActual.startsWith(`${ruta}/`);
}
