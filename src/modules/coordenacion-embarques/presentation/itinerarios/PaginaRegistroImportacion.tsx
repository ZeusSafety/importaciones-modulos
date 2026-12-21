"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import {
  HiOutlineCheck,
  HiOutlineClipboardDocumentCheck,
  HiOutlineCube,
  HiOutlineInformationCircle,
  HiOutlinePencilSquare,
  HiOutlinePlus,
  HiOutlinePlusCircle,
  HiOutlineQrCode,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";
import type { Producto } from "@/modules/catalogo-productos/domain/Producto";
import { BuscadorProducto } from "@/modules/requerimientos-logistica/presentation/BuscadorProducto";
import { fechaLocalDe } from "@/modules/shared/domain/fechas";
import { guardarEnColeccion } from "@/modules/shared/presentation/respaldoNavegador";
import { IconoBarco } from "@/modules/shared/presentation/layout/iconosNavegacion";
import { Aparicion } from "@/modules/shared/presentation/ui/Aparicion";
import { Boton } from "@/modules/shared/presentation/ui/Boton";
import { AreaTextoMayusculas, Campo, EntradaTexto, ValorSoloLectura } from "@/modules/shared/presentation/ui/Formulario";
import { Modal } from "@/modules/shared/presentation/ui/Modal";
import { useNotificaciones } from "@/modules/shared/presentation/ui/Notificaciones";
import { Selector } from "@/modules/shared/presentation/ui/Selector";
import { SelectorFecha } from "@/modules/shared/presentation/ui/SelectorFecha";
import { EncabezadoPagina, EstadoVacio } from "@/modules/shared/presentation/ui/Superficies";
import {
  DIAS_SOBREESTADIA,
  ESTADOS_IMPORTACION,
  PUERTOS_ORIGEN,
  TEXTO_CONTENEDOR_CONSOLIDADO,
  TIPOS_CARGA_IMPORTACION,
  UNIDADES_MEDIDA,
  type DetalleImportacion,
  type DiasSobreestadia,
  type EstadoImportacion,
  type PuertoOrigen,
  type RegistroImportacion,
  type TipoCargaImportacion,
  type UnidadMedida,
} from "../../domain/registroImportacion";
import { PERSONAS_PAGOS, sanearEntero, type PersonaPagos } from "../../domain/controlPagosProveedores";

const COLECCION_LOCAL = "itinerarios-embarque";

interface DatosGenerales {
  fechaRegistro: string;
  numeroDespacho: string;
  responsable: PersonaPagos | "";
  fechaInicioProduccion: string;
  fechaFinProduccion: string;
  fechaLlenadoContenedor: string;
  fechaSalida: string;
  fechaLlegada: string;
  tipoCarga: TipoCargaImportacion;
  naviera: string;
  numeroContenedor: string;
  estado: EstadoImportacion;
  puertoOrigen: PuertoOrigen | "";
  sobreestadia: DiasSobreestadia | "";
  descripcionGeneral: string;
}

function datosIniciales(): DatosGenerales {
  return {
    fechaRegistro: fechaLocalDe(new Date().toISOString()),
    numeroDespacho: "",
    responsable: "",
    fechaInicioProduccion: "",
    fechaFinProduccion: "",
    fechaLlenadoContenedor: "",
    fechaSalida: "",
    fechaLlegada: "",
    tipoCarga: "CONSOLIDADO",
    naviera: "",
    numeroContenedor: "",
    estado: "PRODUCCIÓN",
    puertoOrigen: "",
    sobreestadia: "",
    descripcionGeneral: "",
  };
}

export function PaginaRegistroImportacion() {
  const notificar = useNotificaciones();

  const [datos, setDatos] = useState<DatosGenerales>(datosIniciales);
  const [detalles, setDetalles] = useState<readonly DetalleImportacion[]>([]);

  const [producto, setProducto] = useState<Producto | null>(null);
  const [versionBuscador, setVersionBuscador] = useState(0);
  const [unidad, setUnidad] = useState<UnidadMedida | "">("");
  const [cantidad, setCantidad] = useState("");
  const [cantidadCaja, setCantidadCaja] = useState("");
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [aEliminar, setAEliminar] = useState<DetalleImportacion | null>(null);
  const [preguntarContinuidad, setPreguntarContinuidad] = useState(false);
  const detalleRef = useRef<HTMLDivElement>(null);

  const actualizar = <K extends keyof DatosGenerales>(campo: K, valor: DatosGenerales[K]) => {
    setDatos((previos) => ({ ...previos, [campo]: valor }));
  };

  const esConsolidado = datos.tipoCarga === "CONSOLIDADO";
  const codigosAgregados = new Set(detalles.filter((d) => d.id !== editandoId).map((d) => d.producto.codigo));
  const cantidadNumero = Number.parseInt(cantidad, 10);
  const cantidadCajaNumero = Number.parseInt(cantidadCaja, 10);
  const puedeAgregarProducto =
    producto !== null && unidad !== "" && Number.isFinite(cantidadNumero) && cantidadNumero > 0;

  const limpiarDetalle = () => {
    setProducto(null);
    setVersionBuscador((v) => v + 1);
    setUnidad("");
    setCantidad("");
    setCantidadCaja("");
    setEditandoId(null);
  };

  const agregarProducto = () => {
    if (producto === null || unidad === "" || !puedeAgregarProducto) return;
    const detalle: DetalleImportacion = {
      id: editandoId ?? crypto.randomUUID(),
      producto,
      unidadMedida: unidad,
      cantidad: cantidadNumero,
      cantidadEnCaja: Number.isFinite(cantidadCajaNumero) ? cantidadCajaNumero : 0,
    };
    if (editandoId !== null) {
      setDetalles((previos) => previos.map((existente) => (existente.id === editandoId ? detalle : existente)));
      notificar({ tipo: "exito", titulo: "Producto actualizado", mensaje: `${producto.nombre} se actualizó en la lista.` });
    } else {
      setDetalles((previos) => [...previos, detalle]);
      notificar({ tipo: "exito", titulo: "Producto agregado", mensaje: `${producto.nombre} se agregó a la lista.` });
      if (detalles.length === 0) setPreguntarContinuidad(true);
    }
    limpiarDetalle();
  };

  const iniciarEdicion = (detalle: DetalleImportacion) => {
    setEditandoId(detalle.id);
    setProducto(detalle.producto);
    setVersionBuscador((v) => v + 1);
    setUnidad(detalle.unidadMedida);
    setCantidad(String(detalle.cantidad));
    setCantidadCaja(detalle.cantidadEnCaja > 0 ? String(detalle.cantidadEnCaja) : "");
    detalleRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const confirmarQuitar = () => {
    if (aEliminar === null) return;
    if (aEliminar.id === editandoId) limpiarDetalle();
    setDetalles((previos) => previos.filter((detalle) => detalle.id !== aEliminar.id));
    notificar({ tipo: "exito", titulo: "Producto eliminado", mensaje: `${aEliminar.producto.nombre} se quitó de la lista.` });
    setAEliminar(null);
  };

  const registrar = (): boolean => {
    const faltantes: string[] = [];
    if (datos.fechaRegistro === "") faltantes.push("fecha de registro");
    if (datos.numeroDespacho.trim() === "") faltantes.push("N.º de despacho");
    if (datos.fechaInicioProduccion === "") faltantes.push("fecha de inicio de la producción");
    if (datos.fechaFinProduccion === "") faltantes.push("fecha de culminación de la producción");
    if (datos.fechaLlegada === "") faltantes.push("fecha de llegada");
    if (datos.descripcionGeneral.trim() === "") faltantes.push("descripción general de productos");
    if (detalles.length === 0) faltantes.push("al menos un producto en la lista");
    if (faltantes.length > 0) {
      notificar({ tipo: "error", titulo: "Faltan datos", mensaje: `Complete: ${faltantes.join(", ")}.` });
      return false;
    }
    const registro: RegistroImportacion = {
      id: crypto.randomUUID(),
      fechaRegistro: datos.fechaRegistro,
      numeroDespacho: datos.numeroDespacho.trim(),
      responsable: datos.responsable,
      fechaInicioProduccion: datos.fechaInicioProduccion,
      fechaFinProduccion: datos.fechaFinProduccion,
      fechaLlenadoContenedor: datos.fechaLlenadoContenedor,
      fechaSalida: datos.fechaSalida,
      fechaLlegada: datos.fechaLlegada,
      tipoCarga: datos.tipoCarga,
      naviera: datos.naviera.trim(),
      numeroContenedor: esConsolidado ? TEXTO_CONTENEDOR_CONSOLIDADO : datos.numeroContenedor.trim(),
      estado: datos.estado,
      puertoOrigen: datos.puertoOrigen,
      sobreestadia: datos.sobreestadia,
      descripcionGeneral: datos.descripcionGeneral.trim(),
      detalles,
      registradoEn: new Date().toISOString(),
    };
    guardarEnColeccion(COLECCION_LOCAL, registro);
    notificar({ tipo: "exito", titulo: "Importación registrada", mensaje: `El despacho ${registro.numeroDespacho} se registró correctamente.` });
    setDatos(datosIniciales());
    setDetalles([]);
    limpiarDetalle();
    return true;
  };

  const registrarYEmpezarNueva = () => {
    setPreguntarContinuidad(false);
    registrar();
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
            icono={<IconoBarco className="h-5 w-5 sm:h-6 sm:w-6" />}
            titulo="Registro de Importaciones"
            descripcion="Registre el itinerario de embarque y los productos de cada importación."
          />

          {/* Información general */}
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-2.5 sm:rounded-xl sm:p-4">
            <div className="mb-3 flex items-center gap-2">
              <HiOutlineInformationCircle className="h-5 w-5 text-zeus-tinta" />
              <h3 className="font-display text-sm font-semibold text-slate-800">Información general</h3>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Campo etiqueta="Fecha de registro *">
                {(id) => <SelectorFecha id={id} valor={datos.fechaRegistro} alCambiar={(v) => actualizar("fechaRegistro", v)} />}
              </Campo>
              <Campo etiqueta="N.º de despacho *">
                {(id) => (
                  <EntradaTexto
                    id={id}
                    mayusculas
                    autoComplete="off"
                    valor={datos.numeroDespacho}
                    alCambiar={(v) => actualizar("numeroDespacho", v)}
                    placeholder="N.º DE DESPACHO"
                  />
                )}
              </Campo>
              <Campo etiqueta="Responsable">
                {(id) => (
                  <Selector id={id} valor={datos.responsable} opciones={PERSONAS_PAGOS} marcador="Seleccione el responsable" alCambiar={(v) => actualizar("responsable", v)} />
                )}
              </Campo>
              <Campo etiqueta="Fecha inicio de la producción *">
                {(id) => <SelectorFecha id={id} valor={datos.fechaInicioProduccion} alCambiar={(v) => actualizar("fechaInicioProduccion", v)} />}
              </Campo>
              <Campo etiqueta="Fecha de culminación de la producción *">
                {(id) => <SelectorFecha id={id} valor={datos.fechaFinProduccion} alCambiar={(v) => actualizar("fechaFinProduccion", v)} />}
              </Campo>
              <Campo etiqueta="Llenado del contenedor">
                {(id) => <SelectorFecha id={id} valor={datos.fechaLlenadoContenedor} alCambiar={(v) => actualizar("fechaLlenadoContenedor", v)} />}
              </Campo>
              <Campo etiqueta="Fecha de salida">
                {(id) => <SelectorFecha id={id} valor={datos.fechaSalida} alCambiar={(v) => actualizar("fechaSalida", v)} />}
              </Campo>
              <Campo etiqueta="Fecha de llegada *">
                {(id) => <SelectorFecha id={id} valor={datos.fechaLlegada} alCambiar={(v) => actualizar("fechaLlegada", v)} />}
              </Campo>
              <Campo etiqueta="Tipo de carga">
                {(id) => (
                  <Selector
                    id={id}
                    valor={datos.tipoCarga}
                    opciones={TIPOS_CARGA_IMPORTACION}
                    marcador="Seleccione el tipo de carga"
                    alCambiar={(v) => actualizar("tipoCarga", v)}
                  />
                )}
              </Campo>
              <Campo etiqueta="Naviera">
                {(id) => (
                  <EntradaTexto id={id} mayusculas autoComplete="off" valor={datos.naviera} alCambiar={(v) => actualizar("naviera", v)} placeholder="NAVIERA" />
                )}
              </Campo>
              <Campo etiqueta="N.º de contenedor">
                {(id) => (
                  <EntradaTexto
                    id={id}
                    mayusculas
                    autoComplete="off"
                    disabled={esConsolidado}
                    valor={esConsolidado ? TEXTO_CONTENEDOR_CONSOLIDADO : datos.numeroContenedor}
                    alCambiar={(v) => actualizar("numeroContenedor", v)}
                    placeholder="N.º DE CONTENEDOR"
                  />
                )}
              </Campo>
              <Campo etiqueta="Estado">
                {(id) => <Selector id={id} valor={datos.estado} opciones={ESTADOS_IMPORTACION} marcador="Seleccione el estado" alCambiar={(v) => actualizar("estado", v)} />}
              </Campo>
              <Campo etiqueta="Puerto de origen">
                {(id) => (
                  <Selector id={id} valor={datos.puertoOrigen} opciones={PUERTOS_ORIGEN} marcador="Seleccione el puerto" alCambiar={(v) => actualizar("puertoOrigen", v)} />
                )}
              </Campo>
              <Campo etiqueta="Sobreestadía">
                {(id) => (
                  <Selector id={id} valor={datos.sobreestadia} opciones={DIAS_SOBREESTADIA} marcador="Seleccione los días" alCambiar={(v) => actualizar("sobreestadia", v)} />
                )}
              </Campo>
              <Campo etiqueta="Descripción general de productos *" className="md:col-span-2 xl:col-span-3">
                {(id) => (
                  <AreaTextoMayusculas
                    id={id}
                    filas={2}
                    redimensionable
                    valor={datos.descripcionGeneral}
                    alCambiar={(v) => actualizar("descripcionGeneral", v)}
                    placeholder="DESCRIBA BREVEMENTE LOS PRODUCTOS QUE CONTIENE ESTA IMPORTACIÓN..."
                  />
                )}
              </Campo>
            </div>
          </div>

          {/* Detalle de productos */}
          <div ref={detalleRef} className="mt-6 rounded-2xl border border-dashed border-zeus-azul/25 bg-zeus-celeste/30 p-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <HiOutlineCube className="h-5 w-5 text-zeus-tinta" />
              <h3 className="font-display text-sm font-semibold text-slate-800">Detalle de productos</h3>
              {editandoId !== null && (
                <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#E9F1FF] px-2.5 py-0.5 text-[11px] font-bold text-[#002D5A] dark:bg-[#1e3a5f]/60 dark:text-[#93c5fd]">
                  <HiOutlinePencilSquare className="h-3.5 w-3.5" />
                  Editando ítem {detalles.findIndex((detalle) => detalle.id === editandoId) + 1}
                </span>
              )}
            </div>
            <div className="grid items-end gap-3 md:grid-cols-6 xl:grid-cols-12">
              <Campo etiqueta="Producto" className="md:col-span-6 xl:col-span-4">
                {(id) => (
                  <BuscadorProducto
                    key={versionBuscador}
                    id={id}
                    codigosAgregados={codigosAgregados}
                    alSeleccionar={setProducto}
                    productoInicial={producto}
                  />
                )}
              </Campo>
              <Campo etiqueta="Código" className="md:col-span-3 xl:col-span-2">
                {(id) => <ValorSoloLectura id={id} icono={<HiOutlineQrCode />} valor={producto ? producto.codigo : "—"} />}
              </Campo>
              <Campo etiqueta="Unidad de medida" className="md:col-span-3 xl:col-span-2">
                {(id) => <Selector id={id} valor={unidad} opciones={UNIDADES_MEDIDA} marcador="Seleccione" alCambiar={setUnidad} />}
              </Campo>
              <Campo etiqueta="Cantidad" className="md:col-span-3 xl:col-span-2">
                {(id) => (
                  <EntradaTexto id={id} mayusculas={false} inputMode="numeric" autoComplete="off" valor={cantidad} alCambiar={(v) => setCantidad(sanearEntero(v))} placeholder="0" />
                )}
              </Campo>
              <Campo etiqueta="Cantidad en caja" className="md:col-span-3 xl:col-span-2">
                {(id) => (
                  <EntradaTexto id={id} mayusculas={false} inputMode="numeric" autoComplete="off" valor={cantidadCaja} alCambiar={(v) => setCantidadCaja(sanearEntero(v))} placeholder="0" />
                )}
              </Campo>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
              {editandoId !== null && (
                <Boton variante="secundario" icono={<HiOutlineXMark />} onClick={limpiarDetalle}>
                  Cancelar edición
                </Boton>
              )}
              <Boton
                variante="primario"
                icono={editandoId !== null ? <HiOutlineCheck /> : <HiOutlinePlus />}
                disabled={!puedeAgregarProducto}
                onClick={agregarProducto}
              >
                {editandoId !== null ? "Guardar cambios" : "Agregar a la lista"}
              </Boton>
            </div>
          </div>

          {/* Tabla */}
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200">
            <div className="overflow-x-auto">
              <table className="tabla-zeus w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-center">Item</th>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3">Código</th>
                    <th className="px-4 py-3">Unidad de medida</th>
                    <th className="px-4 py-3 text-center">Cantidad</th>
                    <th className="px-4 py-3 text-center">Cantidad en caja</th>
                    <th className="px-4 py-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <AnimatePresence initial={false}>
                    {detalles.map((detalle, indice) => (
                      <motion.tr
                        key={detalle.id}
                        layout
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.22 }}
                        className={detalle.id === editandoId ? "bg-[#E9F1FF] dark:bg-[#1e3a5f]/40" : "hover:bg-zeus-celeste/40"}
                      >
                        <td className="px-4 py-2.5 text-center text-xs text-slate-700">{indice + 1}</td>
                        <td className="px-4 py-2.5 text-xs text-slate-700">{detalle.producto.nombre}</td>
                        <td className="px-4 py-2.5 text-xs text-slate-700">{detalle.producto.codigo}</td>
                        <td className="px-4 py-2.5 text-xs text-slate-700">{detalle.unidadMedida}</td>
                        <td className="px-4 py-2.5 text-center text-xs tabular-nums text-slate-700">{detalle.cantidad}</td>
                        <td className="px-4 py-2.5 text-center text-xs tabular-nums text-slate-700">{detalle.cantidadEnCaja > 0 ? detalle.cantidadEnCaja : "—"}</td>
                        <td className="px-4 py-2.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              title="Editar"
                              aria-label={`Editar ${detalle.producto.nombre}`}
                              onClick={() => iniciarEdicion(detalle)}
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-[#E9F1FF] hover:text-[#002D5A] dark:hover:bg-[#1e3a5f]/50 dark:hover:text-[#93c5fd]"
                            >
                              <HiOutlinePencilSquare className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              title="Eliminar"
                              aria-label={`Quitar ${detalle.producto.nombre}`}
                              onClick={() => setAEliminar(detalle)}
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
            {detalles.length === 0 && (
              <EstadoVacio
                icono={<HiOutlineCube />}
                titulo="Aún no hay productos en la lista"
                descripcion="Busque un producto, indique unidad y cantidad, y pulse Agregar a la lista."
              />
            )}
          </div>

          <div className="mt-5 flex justify-end">
            <Boton variante="primario" icono={<HiOutlineClipboardDocumentCheck />} onClick={registrar}>
              Registrar importación
            </Boton>
          </div>
        </div>
      </Aparicion>

      <Modal
        abierto={preguntarContinuidad}
        alCerrar={() => setPreguntarContinuidad(false)}
        titulo="Producto agregado"
        subtitulo="¿Cómo desea continuar?"
        tamano="mediano"
        pie={
          <>
            <Boton variante="secundario" icono={<HiOutlineClipboardDocumentCheck />} onClick={registrarYEmpezarNueva}>
              Registrar y empezar una nueva
            </Boton>
            <Boton variante="primario" icono={<HiOutlinePlusCircle />} onClick={() => setPreguntarContinuidad(false)}>
              Seguir en esta importación
            </Boton>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Puede seguir agregando productos al despacho{" "}
          <span className="font-semibold text-slate-800">{datos.numeroDespacho.trim() || "actual"}</span>, o guardar esta
          importación ahora y limpiar todos los campos para registrar una nueva.
        </p>
      </Modal>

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
          Se quitará <span className="font-semibold text-slate-800">{aEliminar?.producto.nombre}</span> de la lista de productos.
        </p>
      </Modal>
    </div>
  );
}
