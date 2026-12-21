"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import {
  HiOutlineBanknotes,
  HiOutlineCheck,
  HiOutlinePencilSquare,
  HiOutlineXMark,
  HiOutlineBuildingStorefront,
  HiOutlineCube,
  HiOutlinePaperClip,
  HiOutlinePlus,
  HiOutlineTrash,
} from "react-icons/hi2";
import type { Producto } from "@/modules/catalogo-productos/domain/Producto";
import { BuscadorProducto } from "@/modules/requerimientos-logistica/presentation/BuscadorProducto";
import { Aparicion } from "@/modules/shared/presentation/ui/Aparicion";
import { Boton } from "@/modules/shared/presentation/ui/Boton";
import { BotonFirma } from "@/modules/shared/presentation/ui/BotonFirma";
import { AreaTextoMayusculas, Campo, EntradaTexto, ValorSoloLectura } from "@/modules/shared/presentation/ui/Formulario";
import { useNotificaciones } from "@/modules/shared/presentation/ui/Notificaciones";
import { Modal } from "@/modules/shared/presentation/ui/Modal";
import { Selector } from "@/modules/shared/presentation/ui/Selector";
import { EncabezadoPagina, EstadoVacio } from "@/modules/shared/presentation/ui/Superficies";
import {
  ADELANTO_VACIO,
  DESPACHOS,
  NUMEROS_ADELANTO,
  PERSONAS_PAGOS,
  SIN_ADELANTO,
  etiquetaAdelanto,
  calcularValorFob,
  formatearImporteUsd,
  sanearEntero,
  sanearImporte,
  type AdelantoPago,
  type Despacho,
  type NumeroAdelanto,
  type PersonaPagos,
  type RegistroPagoProveedor,
} from "../../domain/controlPagosProveedores";
import { condicionesPagoDeProveedor } from "../../domain/condicionesPagoProveedor";
import { BuscadorProveedor } from "./BuscadorProveedor";
import { CampoAdelanto } from "./CampoAdelanto";
import { useProveedoresSugeridos } from "./useProveedoresSugeridos";
import { ModalArchivosAdelanto } from "./ModalArchivosAdelanto";

const SIN_AGREGADOS: ReadonlySet<string> = new Set();
const ADELANTOS_INICIALES: Record<NumeroAdelanto, AdelantoPago> = { 1: ADELANTO_VACIO, 2: ADELANTO_VACIO, 3: ADELANTO_VACIO };

export function PaginaControlPagosProveedores() {
  const notificar = useNotificaciones();

  const [producto, setProducto] = useState<Producto | null>(null);
  const [versionBuscador, setVersionBuscador] = useState(0);
  const [despacho, setDespacho] = useState<Despacho | "">("");
  const [responsable, setResponsable] = useState<PersonaPagos | "">("");
  const [revisadoPor, setRevisadoPor] = useState<PersonaPagos | "">("");
  const [observaciones, setObservaciones] = useState("");
  const [firmaResponsable, setFirmaResponsable] = useState<string | null>(null);
  const [firmaRevisor, setFirmaRevisor] = useState<string | null>(null);

  const [proveedor, setProveedor] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [costoUnitario, setCostoUnitario] = useState("");
  const { proveedores: proveedoresSugeridos, cargando: cargandoProveedores } = useProveedoresSugeridos();
  const [adelantos, setAdelantos] = useState<Record<NumeroAdelanto, AdelantoPago>>(ADELANTOS_INICIALES);

  const [registros, setRegistros] = useState<readonly RegistroPagoProveedor[]>([]);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const formularioRef = useRef<HTMLDivElement>(null);
  const [aEliminar, setAEliminar] = useState<RegistroPagoProveedor | null>(null);
  const [visor, setVisor] = useState<{ registroId: string; numero: NumeroAdelanto } | null>(null);

  const cantidadNumero = Number.parseInt(cantidad, 10);
  const costoNumero = Number.parseFloat(costoUnitario);
  const importe = calcularValorFob(cantidadNumero, costoNumero);
  const puedeAgregar =
    producto !== null &&
    despacho !== "" &&
    responsable !== "" &&
    proveedor.trim() !== "" &&
    Number.isFinite(cantidadNumero) &&
    cantidadNumero > 0 &&
    Number.isFinite(costoNumero) &&
    costoNumero > 0;

  /** Al elegir un proveedor conocido, completa los adelantos si hay condiciones (si no, quedan para llenar a mano). */
  const seleccionarProveedor = (nombre: string) => {
    setProveedor(nombre);
    const sugeridas = condicionesPagoDeProveedor(nombre, registros);
    const sinDatos = NUMEROS_ADELANTO.every((numero) => adelantos[numero].opcion === "" && adelantos[numero].archivos.length === 0);
    if (sugeridas === null || !sinDatos) return;
    setAdelantos({
      1: { opcion: sugeridas.condiciones[1], archivos: [] },
      2: { opcion: sugeridas.condiciones[2], archivos: [] },
      3: { opcion: sugeridas.condiciones[3], archivos: [] },
    });
    notificar({ tipo: "exito", titulo: "Condiciones cargadas", mensaje: `Se completaron los adelantos de ${nombre}. Puede editarlos.` });
  };

  const cambiarAdelanto = (numero: NumeroAdelanto, cambio: Partial<AdelantoPago>) => {
    setAdelantos((previos) => ({ ...previos, [numero]: { ...previos[numero], ...cambio } }));
  };

  const limpiarDetalle = () => {
    setProducto(null);
    setVersionBuscador((v) => v + 1);
    setProveedor("");
    setCantidad("");
    setCostoUnitario("");
    setAdelantos(ADELANTOS_INICIALES);
  };

  const iniciarEdicion = (registro: RegistroPagoProveedor) => {
    setEditandoId(registro.id);
    setProducto(registro.producto);
    setVersionBuscador((v) => v + 1);
    setDespacho(registro.despacho);
    setResponsable(registro.responsable);
    setRevisadoPor(registro.revisadoPor);
    setObservaciones(registro.observaciones);
    setFirmaResponsable(registro.firmaResponsable);
    setFirmaRevisor(registro.firmaRevisor);
    setProveedor(registro.proveedor);
    setCantidad(String(registro.cantidad));
    setCostoUnitario(String(registro.costoUnitario));
    setAdelantos({ ...registro.adelantos });
    formularioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const cancelarEdicion = () => {
    setEditandoId(null);
    limpiarDetalle();
  };

  const agregar = () => {
    if (producto === null || despacho === "" || responsable === "" || !puedeAgregar) return;
    const registro: RegistroPagoProveedor = {
      id: editandoId ?? crypto.randomUUID(),
      producto,
      despacho,
      responsable,
      revisadoPor,
      observaciones,
      firmaResponsable,
      firmaRevisor,
      proveedor: proveedor.trim(),
      cantidad: cantidadNumero,
      costoUnitario: costoNumero,
      valorFob: importe,
      adelantos,
    };
    if (editandoId !== null) {
      setRegistros((previos) => previos.map((existente) => (existente.id === editandoId ? registro : existente)));
      notificar({ tipo: "exito", titulo: "Pago actualizado", mensaje: `${producto.nombre} · ${registro.proveedor} se actualizó en la tabla.` });
      setEditandoId(null);
    } else {
      setRegistros((previos) => [...previos, registro]);
      notificar({ tipo: "exito", titulo: "Pago agregado", mensaje: `${producto.nombre} · ${registro.proveedor} se agregó a la tabla.` });
    }
    limpiarDetalle();
  };

  const confirmarQuitar = () => {
    if (aEliminar === null) return;
    if (aEliminar.id === editandoId) cancelarEdicion();
    setRegistros((previos) => previos.filter((registro) => registro.id !== aEliminar.id));
    notificar({ tipo: "exito", titulo: "Pago eliminado", mensaje: `${aEliminar.producto.nombre} · ${aEliminar.proveedor} se quitó de la tabla.` });
    setAEliminar(null);
  };

  // Solo se muestran las columnas de adelanto que algún registro usa.
  const adelantosVisibles = NUMEROS_ADELANTO.filter((numero) =>
    registros.some((registro) => {
      const adelanto = registro.adelantos[numero];
      return (adelanto.opcion !== "" && adelanto.opcion !== SIN_ADELANTO) || adelanto.archivos.length > 0;
    }),
  );

  const registroVisor = visor ? registros.find((registro) => registro.id === visor.registroId) : undefined;
  const archivosVisor = registroVisor && visor ? registroVisor.adelantos[visor.numero].archivos : [];

  return (
    <div className="space-y-6">
      <Aparicion orden={0}>
        <div
          className="rounded-xl border border-gray-200/60 bg-white p-4 shadow-xl sm:rounded-2xl sm:p-6 dark:border-[#334155]/80 dark:bg-[#0f172a]"
          style={{ boxShadow: "0px 4px 12px rgba(0,0,0,0.06)", fontFamily: "var(--font-poppins)" }}
        >
          <EncabezadoPagina
            variante="incrustado"
            icono={<HiOutlineBanknotes />}
            titulo="Control de Pagos – PROVEEDORES"
            descripcion="Registre los pagos a proveedores por producto y despacho, con sus adelantos y respaldos."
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
                    placeholder="OBSERVACIONES O COMENTARIOS DEL PAGO"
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

          {/* Detalle de productos */}
          <div className="mt-6 rounded-2xl border border-dashed border-zeus-azul/25 bg-zeus-celeste/30 p-4">
            <div className="mb-3 flex items-center gap-2">
              <HiOutlineCube className="h-5 w-5 text-zeus-tinta" />
              <h3 className="font-display text-sm font-semibold text-slate-800">Detalle de productos</h3>
              {editandoId !== null && (
                <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#E9F1FF] px-2.5 py-0.5 text-[11px] font-bold text-[#002D5A] dark:bg-[#1e3a5f]/60 dark:text-[#93c5fd]">
                  <HiOutlinePencilSquare className="h-3.5 w-3.5" />
                  Editando ítem {registros.findIndex((registro) => registro.id === editandoId) + 1}
                </span>
              )}
            </div>
            <div className="grid items-start gap-3 md:grid-cols-6 xl:grid-cols-12">
              <Campo etiqueta="Proveedor" className="md:col-span-6 xl:col-span-6">
                {(id) => (
                  <BuscadorProveedor
                    id={id}
                    valor={proveedor}
                    proveedores={proveedoresSugeridos}
                    cargando={cargandoProveedores}
                    alCambiar={setProveedor}
                    alSeleccionar={seleccionarProveedor}
                  />
                )}
              </Campo>
              <Campo etiqueta="Cantidad" className="md:col-span-2 xl:col-span-2">
                {(id) => (
                  <EntradaTexto
                    id={id}
                    mayusculas={false}
                    inputMode="numeric"
                    autoComplete="off"
                    valor={cantidad}
                    alCambiar={(valor) => setCantidad(sanearEntero(valor))}
                    placeholder="0"
                  />
                )}
              </Campo>
              <Campo etiqueta="Costo unitario (USD)" className="md:col-span-2 xl:col-span-2">
                {(id) => (
                  <EntradaTexto
                    id={id}
                    mayusculas={false}
                    inputMode="decimal"
                    autoComplete="off"
                    valor={costoUnitario}
                    alCambiar={(valor) => setCostoUnitario(sanearImporte(valor))}
                    placeholder="0.00"
                  />
                )}
              </Campo>
              <Campo etiqueta="Valor FOB (USD)" className="md:col-span-2 xl:col-span-2" ayuda="Costo unitario × cantidad.">
                {(id) => <ValorSoloLectura id={id} icono={<HiOutlineBanknotes />} valor={importe > 0 ? formatearImporteUsd(importe) : "—"} />}
              </Campo>
              {NUMEROS_ADELANTO.map((numero) => (
                <CampoAdelanto
                  key={numero}
                  numero={numero}
                  className="md:col-span-2 xl:col-span-4"
                  adelanto={adelantos[numero]}
                  alCambiarOpcion={(opcion) => cambiarAdelanto(numero, { opcion })}
                  alAgregarArchivos={(archivos) => cambiarAdelanto(numero, { archivos: [...adelantos[numero].archivos, ...archivos] })}
                  alQuitarArchivos={() => cambiarAdelanto(numero, { archivos: [] })}
                />
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] text-slate-500">Al seleccionar un proveedor con condiciones de pago conocidas, los adelantos se completan solos. Si no hay datos, llénelos a mano; podrá editarlos después.</p>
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

          {/* Tabla de pagos registrados */}
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
            <div className="overflow-x-auto">
              <table className="tabla-zeus w-full min-w-[720px] text-left text-xs">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-center">Item</th>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3">N.º despacho</th>
                    <th className="px-4 py-3">Proveedor</th>
                    <th className="px-4 py-3 text-center">Cantidad</th>
                    <th className="px-4 py-3 text-right">Valor FOB</th>
                    {adelantosVisibles.map((numero) => (
                      <th key={numero} className="px-4 py-3 text-center">
                        {etiquetaAdelanto(numero)}
                      </th>
                    ))}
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
                        <td className="px-4 py-2.5 text-xs text-slate-700">{registro.proveedor}</td>
                        <td className="px-4 py-2.5 text-center text-xs tabular-nums text-slate-700">{registro.cantidad}</td>
                        <td className="px-4 py-2.5 text-right text-xs tabular-nums text-slate-700">
                          {formatearImporteUsd(registro.valorFob)}
                          <span className="block text-[11px] text-slate-500">{formatearImporteUsd(registro.costoUnitario)} c/u</span>
                        </td>
                        {adelantosVisibles.map((numero) => {
                          const adelanto = registro.adelantos[numero];
                          const cantidad = adelanto.archivos.length;
                          const sinDato = adelanto.opcion === "" || adelanto.opcion === SIN_ADELANTO;
                          return (
                            <td key={numero} className="px-4 py-2.5 text-center">
                              <div className="flex flex-col items-center gap-1">
                                <span className={sinDato ? "text-xs text-slate-400" : "text-xs text-slate-700"}>{sinDato ? "—" : adelanto.opcion}</span>
                                {cantidad > 0 && (
                                  <button
                                    type="button"
                                    title={`Ver ${cantidad} archivo(s) del ${etiquetaAdelanto(numero)}`}
                                    aria-label={`Ver ${cantidad} archivo(s) del ${etiquetaAdelanto(numero)}`}
                                    onClick={() => setVisor({ registroId: registro.id, numero })}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#002D5A]/20 bg-[#E9F1FF] px-2 py-1 text-[11px] font-bold text-[#002D5A] transition hover:border-[#002D5A]/50 hover:bg-[#d6e6ff] dark:border-[#3b82f6]/30 dark:bg-[#1e3a5f]/60 dark:text-[#93c5fd] dark:hover:bg-[#1e3a5f]"
                                  >
                                    <HiOutlinePaperClip className="h-3.5 w-3.5" />
                                    {cantidad}
                                  </button>
                                )}
                              </div>
                            </td>
                          );
                        })}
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
              </table>
            </div>
            {registros.length === 0 && (
              <EstadoVacio
                icono={<HiOutlineBuildingStorefront />}
                titulo="Aún no hay pagos registrados"
                descripcion="Complete el producto, el despacho, el proveedor y el valor FOB, y pulse Agregar."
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
          Se eliminará el pago de <span className="font-semibold text-slate-800">{aEliminar?.producto.nombre}</span> con el proveedor{" "}
          <span className="font-semibold text-slate-800">{aEliminar?.proveedor}</span>
          {aEliminar && NUMEROS_ADELANTO.some((n) => aEliminar.adelantos[n].archivos.length > 0) ? ", junto con sus archivos adjuntos" : ""}.
        </p>
      </Modal>

      <ModalArchivosAdelanto
        abierto={visor !== null && registroVisor !== undefined}
        titulo={visor ? `${etiquetaAdelanto(visor.numero)} · Archivos` : "Archivos"}
        subtitulo={registroVisor ? `${registroVisor.proveedor} · ${registroVisor.producto.nombre}` : ""}
        archivos={archivosVisor}
        alCerrar={() => setVisor(null)}
      />
    </div>
  );
}
