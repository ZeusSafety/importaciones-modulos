import type { Metadata } from "next";
import { PaginaControlPagosGastosDestino } from "@/modules/coordenacion-embarques/presentation/gastos-destino/PaginaControlPagosGastosDestino";

export const metadata: Metadata = { title: "Control de Pagos – Gastos en destino" };

export default function Pagina() {
  return <PaginaControlPagosGastosDestino />;
}
