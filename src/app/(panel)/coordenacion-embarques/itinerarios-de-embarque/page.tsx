import type { Metadata } from "next";
import { PaginaRegistroImportacion } from "@/modules/coordenacion-embarques/presentation/itinerarios/PaginaRegistroImportacion";

export const metadata: Metadata = { title: "Registro de Importaciones" };

export default function Pagina() {
  return <PaginaRegistroImportacion />;
}
