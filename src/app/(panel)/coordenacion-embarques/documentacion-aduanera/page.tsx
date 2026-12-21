import type { Metadata } from "next";
import { PaginaDocumentacionAduanera } from "@/modules/coordenacion-embarques/presentation/documentacion/PaginaDocumentacionAduanera";

export const metadata: Metadata = { title: "Documentación aduanera" };

export default function Pagina() {
  return <PaginaDocumentacionAduanera />;
}
