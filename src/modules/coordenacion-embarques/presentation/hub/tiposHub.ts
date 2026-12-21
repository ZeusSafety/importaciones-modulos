import type { IconType } from "react-icons";

export interface TarjetaHub {
  readonly id: string;
  readonly titulo: string;
  readonly descripcion: string;
  readonly textoBoton: string;
  readonly icono: IconType;
  readonly iconoBoton: IconType;
  /** Ruta futura; si no hay, el botón queda deshabilitado (módulo en construcción). */
  readonly ruta?: string;
}

export interface SeccionHub {
  readonly id: string;
  readonly titulo: string;
  readonly icono: IconType;
  readonly tarjetas: readonly TarjetaHub[];
}
