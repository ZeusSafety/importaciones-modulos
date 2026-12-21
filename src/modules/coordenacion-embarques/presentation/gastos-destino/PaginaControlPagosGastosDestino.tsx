"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import {
  HiOutlineBanknotes,
  HiOutlineCheck,
  HiOutlineClipboardDocumentList,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlineReceiptPercent,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";
import type { Producto } from "@/modules/catalogo-productos/domain/Producto";
import { BuscadorProducto } from "@/modules/requerimientos-logistica/presentation/BuscadorProducto";
import { Aparicion } from "@/modules/shared/presentation/ui/Aparicion";
import { Boton } from "@/modules/shared/presentation/ui/Boton";
import { BotonFirma } from "@/modules/shared/presentation/ui/BotonFirma";
import { AreaTextoMayusculas, Campo, EntradaTexto } from "@/modules/shared/presentation/ui/Formulario";
import { Modal } from "@/modules/shared/presentation/ui/Modal";
import { useNotificaciones } from "@/modules/shared/presentation/ui/Notificaciones";
import { Selector } from "@/modules/shared/presentation/ui/Selector";
import { EncabezadoPagina, EstadoVacio } from "@/modules/shared/presentation/ui/Superficies";
import {
  CONCEPTOS_GASTO,
  TEXTOS_MONTOS_VACIOS,
  montosDesdeTextos,
  textosDesdeMontos,
  totalDeMontos,
  totalGeneral,
  totalPorConcepto,
  type RegistroGastoDestino,
  type TextosMontosGasto,
} from "../../domain/controlPagosGastosDestino";
import {
  DESPACHOS,
  PERSONAS_PAGOS,
  formatearImporteUsd,
  sanearImporte,
  type Despacho,
  type PersonaPagos,
} from "../../domain/controlPagosProveedores";

const SIN_AGREGADOS: ReadonlySet<string> = new Set();

export function PaginaControlPagosGastosDestino() {
  const notificar = useNotificaciones();

  const [producto, setProducto] = useState<Producto | null>(null);
  const [versionBuscador, setVersionBuscador] = useState(0);
  const [despacho, setDespacho] = useState<Despacho | "">("");
  const [responsable, setResponsable] = useState<PersonaPagos | "">("");
  const [revisadoPor, setRevisadoPor] = useState<PersonaPagos | "">("");
  const [observaciones, setObservaciones] = useState("");
  const [firmaResponsable, setFirmaResponsable] = useState<string | null>(null);
  const [firmaRevisor, setFirmaRevisor] = useState<string | null>(null);
  const [textosMontos, setTextosMontos] = useState<TextosMontosGasto>(TEXTOS_MONTOS_VACIOS);

  const [registros, setRegistros] = useState<readonly RegistroGastoDestino[]>([]);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [aEliminar, setAEliminar] = useState<RegistroGastoDestino | null>(null);
  const formularioRef = useRef<HTMLDivElement>(null);

  const montos = montosDesdeTextos(textosMontos);
  const totalRegistro = totalDeMontos(montos);
  const granTotal = totalGeneral(registros);
  const puedeAgregar = producto !== null && despacho !== "" && responsable !== "" && totalRegistro > 0;

  // Solo se muestran las columnas de concepto que algún registro usa.
  const conceptosVisibles = CONCEPTOS_GASTO.filter(({ id }) => registros.some((registro) => registro.montos[id] > 0));

  const limpiarMontos = () => {
    setProducto(null);
    setVersionBuscador((v) => v + 1);
    setTextosMontos(TEXTOS_MONTOS_VACIOS);
  };

  const iniciarEdicion = (registro: RegistroGastoDestino) => {
    setEditandoId(registro.id);
    setProducto(registro.producto);
    setVersionBuscador((v) => v + 1);
    setDespacho(registro.despacho);
    setResponsable(registro.responsable);
    setRevisadoPor(registro.revisadoPor);
    setObservaciones(registro.observaciones);
    setFirmaResponsable(registro.firmaResponsable);
    setFirmaRevisor(registro.firmaRevisor);
    setTextosMontos(textosDesdeMontos(registro.montos));
    formularioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    limpiarMontos();
  };

  const agregar = () => {
    if (producto === null || despacho === "" || responsable === "" || !puedeAgregar) return;
    const registro: RegistroGastoDestino = {
      id: editandoId ?? crypto.randomUUID(),
      producto,
      despacho,
      responsable,
      revisadoPor,
      observaciones,
      firmaResponsable,
      firmaRevisor,
      montos,
      total: totalRegistro,
    };
    if (editandoId !== null) {
      setRegistros((previos) => previos.map((existente) => (existente.id === editandoId ? registro : existente)));
      notificar({ tipo: "exito", titulo: "Gasto actualizado", mensaje: `${producto.nombre} · ${despacho} se actualizó en la tabla.` });
      setEditandoId(null);
    } else {
      setRegistros((previos) => [...previos, registro]);
      notificar({ tipo: "exito", titulo: "Gasto agregado", mensaje: `${producto.nombre} · ${despacho} se agregó a la tabla.` });
    }
    limpiarMontos();
  };

  const confirmarQuitar = () => {
    if (aEliminar === null) return;
    if (aEliminar.id === editandoId) cancelarEdicion();
    setRegistros((previos) => previos.filter((registro) => registro.id !== aEliminar.id));
    notificar({ tipo: "exito", titulo: "Gasto eliminado", mensaje: `${aEliminar.producto.nombre} · ${aEliminar.despacho} se quitó de la tabla.` });
    setAEliminar(null);
  };

  return (
    <div className="space-y-6">
      <Aparicion orden={0}>
        <div
          className="rounded-xl border border-gray-200/60 bg-white p-4 shadow-xl sm:rounded-2xl sm:p-6 dark:border-[#334155]/80 dark:bg-[#0f172a]"
          style={{ boxShadow: "0px 4px 12px rgba(0,0,0,0.06)", fontFamily: "var(--font-poppins)" }}
        >
          <EncabezadoPagina
            variante="incrustado"
            icono={<HiOutlineClipboardDocumentList />}
            titulo="Control de Pagos – GASTOS EN DESTINO"
            descripcion="Registre los gastos en destino por producto y despacho, con el total general en tiempo real."
          />

          {/* Panel inset (mismo patrón que los filtros ZEUS) */}
          <div ref={formularioRef} className="scroll-mt-24 rounded-lg border border-slate-200/80 bg-slate-50/60 p-2.5 sm:rounded-xl sm:p-4">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Campo etiqueta="Producto">
                {(id) => (
                  <BuscadorProducto
                    key={versionBuscador}
                    id={id}
                    codigosAgregados={SIN_AGREGADOS}
                    alSeleccionar={setProducto}
                    productoInicial={producto}
                  />
                )}
              </Campo>
              <Campo etiqueta="N.º de despacho">
                {(id) => (
                  <Selector id={id} valor={despacho} opciones={DESPACHOS} marcador="Seleccione el N° de despacho" alCambiar={setDespacho} />
                )}
              </Campo>
              <Campo etiqueta="Responsable">
                {(id) => <Selector id={id} valor={responsable} opciones={PERSONAS_PAGOS} marcador="Yeimi, Hervin o Rodrigo" alCambiar={setResponsable} />}
              </Campo>
              <Campo etiqueta="Revisado por">
                {(id) => <Selector id={id} valor={revisadoPor} opciones={PERSONAS_PAGOS} marcador="Yeimi, Hervin o Rodrigo" alCambiar={setRevisadoPor} />}
              </Campo>
              <Campo etiqueta="Observaciones / comentarios" className="md:col-span-2">
                {(id) => (
                  <AreaTextoMayusculas
                    id={id}
                    filas={2}
                    redimensionable
                    valor={observaciones}
                    alCambiar={setObservaciones}
                    placeholder="OBSERVACIONES O COMENTARIOS DEL REQUERIMIENTO"
                  />
                )}
              </Campo>
              <Campo etiqueta="Firma del responsable" ayuda="Opcional. Sin firma, en el PDF sale solo el nombre.">
                {(id) => (
                  <BotonFirma id={id} cargo="Elaborado por" firmante={responsable} valor={firmaResponsable} alCambiar={setFirmaResponsable} />
                )}
              </Campo>
              <Campo etiqueta="Firma del revisor" ayuda="Opcional. Sin firma, en el PDF sale solo el nombre.">
                {(id) => <BotonFirma id={id} cargo="Revisado por" firmante={revisadoPor} valor={firmaRevisor} alCambiar={setFirmaRevisor} />}
              </Campo>
            </div>
          </div>

          {/* Conceptos de gasto */}
          <div className="mt-6 rounded-2xl border border-dashed border-zeus-azul/25 bg-zeus-celeste/30 p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <HiOutlineReceiptPercent className="h-5 w-5 text-zeus-tinta" />
              <h3 className="font-display text-sm font-semibold text-slate-800">Gastos en destino (USD)</h3>
              {editandoId !== null && (
                <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#E9F1FF] px-2.5 py-0.5 text-[11px] font-bold text-[#002D5A] dark:bg-[#1e3a5f]/60 dark:text-[#93c5fd]">
                  <HiOutlinePencilSquare className="h-3.5 w-3.5" />
                  Editando ítem {registros.findIndex((registro) => registro.id === editandoId) + 1}
                </span>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
              {CONCEPTOS_GASTO.map(({ id: concepto, etiqueta }) => (
                <Campo key={concepto} etiqueta={etiqueta}>
                  {(id) => (
                    <EntradaTexto
                      id={id}
                      mayusculas={false}
                      inputMode="decimal"
                      autoComplete="off"
                      valor={textosMontos[concepto]}
                      alCambiar={(valor) => setTextosMontos((previos) => ({ ...previos, [concepto]: sanearImporte(valor) }))}
                      placeholder="0.00"
                    />
                  )}
                </Campo>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-3 border-t border-zeus-azul/15 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div>
                  <p className="font-display text-[11px] font-semibold uppercase tracking-wide text-slate-600">Total del registro</p>
                  <p className="text-lg font-bold tabular-nums text-[#002D5A] dark:text-[#93c5fd]">{formatearImporteUsd(totalRegistro)}</p>
                </div>
                <div>
                  <p className="font-display text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                    Total general ({registros.length} {registros.length === 1 ? "registro" : "registros"})
                  </p>
                  <p className="text-lg font-bold tabular-nums text-[#002D5A] dark:text-[#93c5fd]">{formatearImporteUsd(granTotal)}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {editandoId !== null && (
                  <Boton variante="secundario" icono={<HiOutlineXMark />} onClick={cancelarEdicion}>
                    Cancelar edición
                  </Boton>
                )}
                <Boton
                  variante="primario"
                  icono={editandoId !== null ? <HiOutlineCheck /> : <HiOutlinePlus />}
                  disabled={!puedeAgregar}
                  onClick={agregar}
                >
                  {editandoId !== null ? "Guardar cambios" : "Agregar"}
                </Boton>
              </div>
            </div>
          </div>

          {/* Tabla */}
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
            <div className="overflow-x-auto">
              <table className="tabla-zeus w-full min-w-[720px] text-left text-xs">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-center">Item</th>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3">N.º despacho</th>
                    {conceptosVisibles.map(({ id, etiqueta }) => (
                      <th key={id} className="px-4 py-3 text-right">
                        {etiqueta}
                      </th>
                    ))}
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3">Responsable</th>
                    <th className="px-4 py-3">Revisado por</th>
                    <th className="px-4 py-3">Observaciones</th>
                    <th className="px-4 py-3 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <AnimatePresence initial={false}>
                    {registros.map((registro, indice) => (
                      <motion.tr
                        key={registro.id}
                        layout
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.22 }}
                        className={registro.id === editandoId ? "bg-[#E9F1FF] dark:bg-[#1e3a5f]/40" : "hover:bg-zeus-celeste/40"}
                      >
                        <td className="px-4 py-2.5 text-center text-xs text-slate-700">{indice + 1}</td>
                        <td className="px-4 py-2.5 text-xs text-slate-700">
                          {registro.producto.nombre}
                          <span className="block text-[11px] text-slate-500">{registro.producto.codigo}</span>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-700">{registro.despacho}</td>
                        {conceptosVisibles.map(({ id }) => (
                          <td key={id} className={`px-4 py-2.5 text-right text-xs tabular-nums ${registro.montos[id] > 0 ? "text-slate-700" : "text-slate-400"}`}>
                            {registro.montos[id] > 0 ? formatearImporteUsd(registro.montos[id]) : "—"}
                          </td>
                        ))}
                        <td className="px-4 py-2.5 text-right text-xs font-semibold tabular-nums text-[#002D5A] dark:text-[#93c5fd]">
                          {formatearImporteUsd(registro.total)}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-700">{registro.responsable}</td>
                        <td className="px-4 py-2.5 text-xs text-slate-700">{registro.revisadoPor || "—"}</td>
                        <td className="max-w-[200px] truncate px-4 py-2.5 text-xs text-slate-700" title={registro.observaciones}>
                          {registro.observaciones || "—"}
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              title="Editar"
                              aria-label={`Editar ${registro.producto.nombre}`}
                              onClick={() => iniciarEdicion(registro)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#E9F1FF] hover:text-[#002D5A] dark:hover:bg-[#1e3a5f]/50 dark:hover:text-[#93c5fd]"
                            >
                              <HiOutlinePencilSquare className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              title="Eliminar"
                              aria-label={`Quitar ${registro.producto.nombre}`}
                              onClick={() => setAEliminar(registro)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <HiOutlineTrash className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
                {registros.length > 0 && (
                  <tfoot>
                    <tr className="border-t-2 border-slate-200 bg-slate-50/70 dark:bg-[#16233a]">
                      <td colSpan={3} className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wide text-slate-600">
                        Total general
                      </td>
                      {conceptosVisibles.map(({ id }) => (
                        <td key={id} className="px-4 py-3 text-right text-xs font-semibold tabular-nums text-slate-700">
                          {formatearImporteUsd(totalPorConcepto(registros, id))}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right text-xs font-bold tabular-nums text-[#002D5A] dark:text-[#93c5fd]">
                        {formatearImporteUsd(granTotal)}
                      </td>
                      <td colSpan={4} />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
            {registros.length === 0 && (
              <EstadoVacio
                icono={<HiOutlineBanknotes />}
                titulo="Aún no hay gastos registrados"
                descripcion="Complete el producto, el despacho, el responsable y al menos un gasto, y pulse Agregar."
              />
            )}
          </div>
        </div>
      </Aparicion>

      <Modal
        abierto={aEliminar !== null}
        alCerrar={() => setAEliminar(null)}
        titulo="¿Está seguro?"
        subtitulo="Esta acción no se puede deshacer."
        tamano="mediano"
        pie={
          <>
            <Boton variante="secundario" onClick={() => setAEliminar(null)}>
              Cancelar
            </Boton>
            <Boton variante="primario" icono={<HiOutlineTrash />} onClick={confirmarQuitar}>
              Sí, eliminar
            </Boton>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Se eliminarán los gastos de <span className="font-semibold text-slate-800">{aEliminar?.producto.nombre}</span> del despacho{" "}
          <span className="font-semibold text-slate-800">{aEliminar?.despacho}</span>
          {aEliminar ? ` por ${formatearImporteUsd(aEliminar.total)}` : ""}.
        </p>
      </Modal>
    </div>
  );
}
