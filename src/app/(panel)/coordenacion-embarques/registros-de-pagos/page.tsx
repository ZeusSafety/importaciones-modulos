import type { Metadata } from "next";
import { PaginaRegistrosPagos } from "@/modules/coordenacion-embarques/presentation/PaginaRegistrosPagos";

export const metadata: Metadata = { title: "Registros de pagos" };

export default function Pagina() {
  return <PaginaRegistrosPagos />;
}
