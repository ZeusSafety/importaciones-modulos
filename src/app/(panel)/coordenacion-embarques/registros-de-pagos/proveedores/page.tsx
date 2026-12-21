import type { Metadata } from "next";
import { PaginaControlPagosProveedores } from "@/modules/coordenacion-embarques/presentation/pagos-proveedores/PaginaControlPagosProveedores";

export const metadata: Metadata = { title: "Control de Pagos – Proveedores" };

export default function Pagina() {
  return <PaginaControlPagosProveedores />;
}
