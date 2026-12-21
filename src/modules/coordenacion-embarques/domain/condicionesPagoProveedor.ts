import { normalizarBusqueda } from "@/modules/shared/domain/texto";
import {
  NUMEROS_ADELANTO,
  SIN_ADELANTO,
  type NumeroAdelanto,
  type OpcionAdelanto,
  type RegistroPagoProveedor,
} from "./controlPagosProveedores";

export type CondicionesPagoProveedor = Readonly<Record<NumeroAdelanto, OpcionAdelanto | "">>;

export interface CondicionesSugeridas {
  readonly condiciones: CondicionesPagoProveedor;
  /** De dónde salen: hoy solo del último pago registrado; luego, proforma o factura. */
  readonly origen: "ultimo-pago" | "proforma" | "factura";
}

function tieneAdelanto(opcion: OpcionAdelanto | ""): boolean {
  return opcion !== "" && opcion !== SIN_ADELANTO;
}

/**
 * Punto único para resolver las condiciones de pago de un proveedor.
 * Hoy usa el último pago registrado del mismo proveedor; cuando exista el origen
 * de proformas o facturas se consulta aquí primero. Si no hay datos devuelve `null`
 * y el usuario completa los adelantos a mano (también puede editarlos después).
 */
export function condicionesPagoDeProveedor(
  proveedor: string,
  registros: readonly RegistroPagoProveedor[],
): CondicionesSugeridas | null {
  const clave = normalizarBusqueda(proveedor);
  if (clave === "") return null;
  for (let i = registros.length - 1; i >= 0; i--) {
    const registro = registros[i];
    if (!registro || normalizarBusqueda(registro.proveedor) !== clave) continue;
    const condiciones = Object.fromEntries(
      NUMEROS_ADELANTO.map((numero) => [numero, registro.adelantos[numero].opcion]),
    ) as CondicionesPagoProveedor;
    if (NUMEROS_ADELANTO.some((numero) => tieneAdelanto(condiciones[numero]))) {
      return { condiciones, origen: "ultimo-pago" };
    }
  }
  return null;
}
