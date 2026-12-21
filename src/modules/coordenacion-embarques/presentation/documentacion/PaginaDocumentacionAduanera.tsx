"use client";

import Link from "next/link";
import { Fragment, useMemo, useRef, useState } from "react";
import type { IconType } from "react-icons";
import {
  HiOutlineArchiveBox,
  HiOutlineArrowDownTray,
  HiOutlineBell,
  HiOutlineChartBar,
  HiOutlineCheckCircle,
  HiOutlineChevronDown,
  HiOutlineClipboardDocumentList,
  HiOutlineCloudArrowUp,
  HiOutlineDocumentCheck,
  HiOutlineDocumentDuplicate,
  HiOutlineDocumentText,
  HiOutlineEye,
  HiOutlineIdentification,
  HiOutlineLink,
  HiOutlinePencilSquare,
  HiOutlinePlusCircle,
  HiOutlineShieldCheck,
  HiOutlineShoppingCart,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlineTruck,
} from "react-icons/hi2";
import { mensajeDeError } from "@/modules/shared/infrastructure/http/clienteHttp";
import { ACEPTAR_TIPOS_PERMITIDOS } from "@/modules/archivos/domain/ArchivoAdjunto";
import { Aparicion } from "@/modules/shared/presentation/ui/Aparicion";
import { Boton } from "@/modules/shared/presentation/ui/Boton";
import { Campo, EntradaTexto } from "@/modules/shared/presentation/ui/Formulario";
import { Selector } from "@/modules/shared/presentation/ui/Selector";
import { SelectorFecha } from "@/modules/shared/presentation/ui/SelectorFecha";
import { useMontado } from "@/modules/shared/presentation/hooks/useMontado";
import { Insignia, type TonoInsignia } from "@/modules/shared/presentation/ui/Insignia";
import { Modal } from "@/modules/shared/presentation/ui/Modal";
import { useNotificaciones } from "@/modules/shared/presentation/ui/Notificaciones";
import { EncabezadoPagina } from "@/modules/shared/presentation/ui/Superficies";
import { fechaCorta } from "@/modules/shared/presentation/ui/calendario";
import { RUTAS } from "@/modules/shared/presentation/layout/navegacion";
import {
  DOCUMENTOS_ADUANEROS,
  TOTAL_DOCUMENTOS,
  archivosDe,
  claveDespacho,
  documentosCompletos,
  type ArchivoDocumento,
  type DocumentoAduanero,
} from "../../domain/documentacionAduanera";
import { ESTADOS_IMPORTACION, TIPOS_CARGA_IMPORTACION, type EstadoImportacion } from "../../domain/registroImportacion";
import {
  abrirArchivoDocumento,
  adjuntarArchivos,
  leerDocumentacion,
  leerImportacionesRegistradas,
  quitarArchivo,
  validarArchivos,
} from "./almacenDocumentacion";
import { ModalArchivosDocumento, formatearTamano } from "./ModalArchivosDocumento";

const ICONOS_DOCUMENTO: Record<DocumentoAduanero, IconType> = {
  proformaInvoice: HiOutlineDocumentDuplicate,
  facturaComercial: HiOutlineShoppingCart,
  packingList: HiOutlineChartBar,
  certificadoOrigen: HiOutlineIdentification,
  polizaSeguro: HiOutlineShieldCheck,
  mbl: HiOutlineArchiveBox,
  hbl: HiOutlineLink,
  avisoLlegada: HiOutlineBell,
  avisoLogistico: HiOutlineTruck,
  mandatoElectronico: HiOutlineDocumentCheck,
  formatosDam: HiOutlineClipboardDocumentList,
};

const TONOS_ESTADO: Record<EstadoImportacion, TonoInsignia> = {
  PRODUCCIÓN: "info",
  TRÁNSITO: "advertencia",
  ETA: "pausa",
  RETIRADO: "exito",
};

const TODOS = "Todos";

interface DestinoSubida {
  despacho: string;
  documento: DocumentoAduanero;
}

interface ArchivoPorQuitar extends DestinoSubida {
  archivo: ArchivoDocumento;
}

export function PaginaDocumentacionAduanera() {
  const notificar = useNotificaciones();
  const montado = useMontado();
  const [version, setVersion] = useState(0);

  // `version` fuerza la relectura del navegador tras cada cambio.
  const importaciones = useMemo(() => (montado && version >= 0 ? leerImportacionesRegistradas() : []), [montado, version]);
  const documentacion = useMemo(() => (montado && version >= 0 ? leerDocumentacion() : []), [montado, version]);

  const [despachoSeleccionado, setDespachoSeleccionado] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<string>(TODOS);
  const [filtroCarga, setFiltroCarga] = useState<string>(TODOS);
  const [filtroResponsable, setFiltroResponsable] = useState<string>(TODOS);
  const [llegadaDesde, setLlegadaDesde] = useState("");
  const [llegadaHasta, setLlegadaHasta] = useState("");
  const [filasAbiertas, setFilasAbiertas] = useState<Record<string, boolean>>({});
  const [visor, setVisor] = useState<DestinoSubida | null>(null);
  const [aQuitar, setAQuitar] = useState<ArchivoPorQuitar | null>(null);
  const [subiendo, setSubiendo] = useState(false);

  const entradaArchivos = useRef<HTMLInputElement>(null);
  const destinoSubida = useRef<DestinoSubida | null>(null);

  const documentacionDe = (despacho: string) => documentacion.find((registro) => registro.id === claveDespacho(despacho));
  const registroSeleccionado = despachoSeleccionado ? documentacionDe(despachoSeleccionado) : undefined;
  const refrescar = () => setVersion((v) => v + 1);

  const pedirArchivos = (destino: DestinoSubida) => {
    destinoSubida.current = destino;
    entradaArchivos.current?.click();
  };

  const subir = async (lista: FileList) => {
    const destino = destinoSubida.current;
    if (!destino) return;
    const { validos, rechazados } = validarArchivos(lista);
    for (const rechazado of rechazados) {
      notificar({ tipo: "error", titulo: `No se pudo subir ${rechazado.nombre}`, mensaje: rechazado.motivo });
    }
    if (validos.length === 0) return;
    setSubiendo(true);
    try {
      await adjuntarArchivos(destino.despacho, destino.documento, validos);
      refrescar();
      const etiqueta = DOCUMENTOS_ADUANEROS.find((documento) => documento.id === destino.documento)?.etiqueta ?? "documento";
      notificar({
        tipo: "exito",
        titulo: "Archivos subidos",
        mensaje: `${validos.length} archivo(s) agregado(s) a ${etiqueta} del despacho ${destino.despacho}.`,
      });
    } catch (error) {
      notificar({ tipo: "error", titulo: "No se pudieron guardar los archivos", mensaje: mensajeDeError(error) });
    } finally {
      setSubiendo(false);
    }
  };

  const abrir = async (archivo: ArchivoDocumento, descargar: boolean) => {
    try {
      const encontrado = await abrirArchivoDocumento(archivo, descargar);
      if (!encontrado) notificar({ tipo: "error", titulo: "Archivo no disponible", mensaje: `No se encontró ${archivo.nombre} en este navegador.` });
    } catch (error) {
      notificar({ tipo: "error", titulo: "No se pudo abrir el archivo", mensaje: mensajeDeError(error) });
    }
  };

  const descargarDocumento = (despacho: string, documento: DocumentoAduanero) => {
    const archivos = archivosDe(documentacionDe(despacho), documento);
    if (archivos.length === 1) void abrir(archivos[0], true);
    else setVisor({ despacho, documento });
  };

  const confirmarQuitar = () => {
    if (aQuitar === null) return;
    quitarArchivo(aQuitar.despacho, aQuitar.documento, aQuitar.archivo.id);
    refrescar();
    notificar({ tipo: "exito", titulo: "Archivo eliminado", mensaje: `${aQuitar.archivo.nombre} se quitó del documento.` });
    setAQuitar(null);
  };

  const gestionar = (despacho: string) => {
    setDespachoSeleccionado(despacho);
  };

  const cerrarGestion = () => setDespachoSeleccionado("");

  const despachos = useMemo(() => [...new Set(importaciones.map((importacion) => importacion.numeroDespacho))], [importaciones]);
  const responsables = useMemo(
    () => [...new Set(importaciones.map((importacion) => importacion.responsable).filter((nombre) => nombre !== ""))],
    [importaciones],
  );

  const sinTildes = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const textoBusqueda = sinTildes(busqueda.trim());
  const importacionesFiltradas = importaciones.filter((importacion) => {
    if (filtroEstado !== TODOS && importacion.estado !== filtroEstado) return false;
    if (filtroCarga !== TODOS && importacion.tipoCarga !== filtroCarga) return false;
    if (filtroResponsable !== TODOS && importacion.responsable !== filtroResponsable) return false;
    if (llegadaDesde !== "" && (importacion.fechaLlegada === "" || importacion.fechaLlegada < llegadaDesde)) return false;
    if (llegadaHasta !== "" && (importacion.fechaLlegada === "" || importacion.fechaLlegada > llegadaHasta)) return false;
    if (textoBusqueda === "") return true;
    return sinTildes(`${importacion.numeroDespacho} ${importacion.descripcionGeneral} ${importacion.responsable} ${importacion.naviera}`).includes(textoBusqueda);
  });
  const hayFiltros =
    busqueda.trim() !== "" ||
    [filtroEstado, filtroCarga, filtroResponsable].some((filtro) => filtro !== TODOS) ||
    llegadaDesde !== "" ||
    llegadaHasta !== "";
  const limpiarFiltros = () => {
    setBusqueda("");
    setFiltroEstado(TODOS);
    setFiltroCarga(TODOS);
    setFiltroResponsable(TODOS);
    setLlegadaDesde("");
    setLlegadaHasta("");
  };

  const importacionGestionada = despachoSeleccionado
    ? importaciones.find((importacion) => importacion.numeroDespacho === despachoSeleccionado)
    : undefined;
  const completosGestionada = documentosCompletos(registroSeleccionado);

  const etiquetaDocumento = (id: DocumentoAduanero) => DOCUMENTOS_ADUANEROS.find((documento) => documento.id === id)?.etiqueta ?? "";
  const archivosVisor = visor ? archivosDe(documentacionDe(visor.despacho), visor.documento) : [];

  return (
    <div className="space-y-6">
      <Aparicion orden={0}>
        <div
          className="rounded-xl border border-gray-200/60 bg-white p-4 shadow-xl sm:rounded-2xl sm:p-6 dark:border-[#334155]/80 dark:bg-[#0f172a]"
          style={{ boxShadow: "0px 4px 12px rgba(0,0,0,0.06)", fontFamily: "var(--font-poppins)" }}
        >
          <EncabezadoPagina
            variante="incrustado"
            icono={<HiOutlineDocumentText />}
            titulo="Documentación aduanera"
            descripcion="Gestione los 11 documentos de cada importación y consulte cuáles ya están cargados."
          />

          {/* Filtros */}
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-2.5 sm:rounded-xl sm:p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <Campo etiqueta="Buscar">
                {(id) => (
                  <EntradaTexto
                    id={id}
                    valor={busqueda}
                    alCambiar={setBusqueda}
                    mayusculas={false}
                    placeholder="Despacho o producto…"
                  />
                )}
              </Campo>
              <Campo etiqueta="Estado">
                {(id) => (
                  <Selector
                    id={id}
                    valor={filtroEstado}
                    opciones={[TODOS, ...ESTADOS_IMPORTACION]}
                    marcador="Todos"
                    alCambiar={setFiltroEstado}
                  />
                )}
              </Campo>
              <Campo etiqueta="Tipo de carga">
                {(id) => (
                  <Selector
                    id={id}
                    valor={filtroCarga}
                    opciones={[TODOS, ...TIPOS_CARGA_IMPORTACION]}
                    marcador="Todos"
                    alCambiar={setFiltroCarga}
                  />
                )}
              </Campo>
              <Campo etiqueta="Responsable">
                {(id) => (
                  <Selector
                    id={id}
                    valor={filtroResponsable}
                    opciones={[TODOS, ...responsables]}
                    marcador="Todos"
                    alCambiar={setFiltroResponsable}
                  />
                )}
              </Campo>
              <Campo etiqueta="Llegada desde">
                {(id) => <SelectorFecha id={id} valor={llegadaDesde} alCambiar={setLlegadaDesde} />}
              </Campo>
              <Campo etiqueta="Llegada hasta">
                {(id) => <SelectorFecha id={id} valor={llegadaHasta} alCambiar={setLlegadaHasta} />}
              </Campo>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-600">
                Mostrando <span className="text-[#002D5A] dark:text-[#93c5fd]">{importacionesFiltradas.length}</span> de {importaciones.length} importaciones
              </p>
              {hayFiltros && (
                <Boton variante="secundario" tamano="chico" icono={<HiOutlineXMark />} onClick={limpiarFiltros}>
                  Limpiar filtros
                </Boton>
              )}
            </div>
          </div>

          {/* Listado de importaciones */}
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <div className="overflow-x-auto">
              <table className="tabla-zeus w-full min-w-[860px] text-left text-xs">
                <thead>
                  <tr>
                    <th className="px-4 py-3">Fecha registro</th>
                    <th className="px-4 py-3">N.º despacho</th>
                    <th className="px-4 py-3">Responsable</th>
                    <th className="px-4 py-3">Productos</th>
                    <th className="px-4 py-3">Tipo de carga</th>
                    <th className="px-4 py-3">Llegada</th>
                    <th className="px-4 py-3 text-center">Estado</th>
                    <th className="px-4 py-3 text-center">Documentos</th>
                    <th className="px-4 py-3 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {importacionesFiltradas.map((importacion) => {
                    const registro = documentacionDe(importacion.numeroDespacho);
                    const completos = documentosCompletos(registro);
                    const abierta = Boolean(filasAbiertas[importacion.id]);
                    return (
                      <Fragment key={importacion.id}>
                        <tr className={abierta ? "bg-[#E9F1FF] dark:bg-[#1e3a5f]/40" : "hover:bg-zeus-celeste/40"}>
                          <td className="px-4 py-2.5 text-xs text-slate-700">{fechaCorta(importacion.fechaRegistro)}</td>
                          <td className="px-4 py-2.5 text-xs text-slate-700">
                            <button
                              type="button"
                              aria-expanded={abierta}
                              onClick={() => setFilasAbiertas((previas) => ({ ...previas, [importacion.id]: !previas[importacion.id] }))}
                              className="inline-flex items-center gap-1.5 font-bold text-[#002D5A] hover:underline dark:text-[#93c5fd]"
                            >
                              <HiOutlineChevronDown className={`h-4 w-4 transition-transform ${abierta ? "rotate-180" : ""}`} />
                              {importacion.numeroDespacho}
                            </button>
                          </td>
                          <td className="px-4 py-2.5 text-xs text-slate-700">{importacion.responsable || "—"}</td>
                          <td className="max-w-[220px] truncate px-4 py-2.5 text-xs text-slate-700" title={importacion.descripcionGeneral}>
                            {importacion.descripcionGeneral}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-slate-700">{importacion.tipoCarga}</td>
                          <td className="px-4 py-2.5 text-xs text-slate-700">{importacion.fechaLlegada ? fechaCorta(importacion.fechaLlegada) : "—"}</td>
                          <td className="px-4 py-2.5 text-center">
                            <Insignia tono={TONOS_ESTADO[importacion.estado]} texto={importacion.estado} />
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                completos === TOTAL_DOCUMENTOS
                                  ? "bg-[#059669] text-white"
                                  : completos > 0
                                    ? "bg-[#E9F1FF] text-[#002D5A] dark:bg-[#1e3a5f]/60 dark:text-[#93c5fd]"
                                    : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {completos}/{TOTAL_DOCUMENTOS}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-center">
                            <button
                              type="button"
                              title="Gestionar documentos"
                              aria-label={`Gestionar documentos del despacho ${importacion.numeroDespacho}`}
                              onClick={() => gestionar(importacion.numeroDespacho)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#002D5A] to-[#003B75] text-white shadow-sm transition hover:from-[#001F3D] hover:to-[#002D5A]"
                            >
                              <HiOutlinePencilSquare className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                        {abierta && (
                          <tr>
                            <td colSpan={9} className="bg-slate-50/70 px-4 py-4 dark:bg-[#16233a]">
                              <p className="mb-3 text-xs font-bold text-slate-800">Documentos de la importación {importacion.numeroDespacho}</p>
                              <div className="grid gap-2 lg:grid-cols-2">
                                {DOCUMENTOS_ADUANEROS.map(({ id, etiqueta }) => {
                                  const archivos = archivosDe(registro, id);
                                  const activo = archivos.length > 0;
                                  const Icono = ICONOS_DOCUMENTO[id];
                                  return (
                                    <div
                                      key={id}
                                      className={`flex items-center gap-3 rounded-lg border px-3 py-2 shadow-sm ${
                                        activo
                                          ? "border-[#002D5A]/20 bg-white dark:border-[#3b82f6]/30 dark:bg-[#0f172a]"
                                          : "border-dashed border-slate-300 bg-white/60 dark:border-[#475569] dark:bg-[#0f172a]/60"
                                      }`}
                                    >
                                      <span
                                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                          activo ? "bg-gradient-to-br from-[#002D5A] to-[#003B75] text-white" : "bg-slate-200 text-slate-400 dark:bg-[#1e293b]"
                                        }`}
                                      >
                                        <Icono className="h-4 w-4" />
                                      </span>
                                      <div className="min-w-0 flex-1">
                                        <p className={`truncate text-xs font-bold ${activo ? "text-slate-800" : "text-slate-400"}`}>{etiqueta}</p>
                                        <p className={`text-[11px] ${activo ? "font-semibold text-[#059669]" : "text-slate-400"}`}>
                                          {activo ? `${archivos.length} ${archivos.length === 1 ? "archivo" : "archivos"}` : "Sin archivo"}
                                        </p>
                                      </div>
                                      <button
                                        type="button"
                                        disabled={!activo}
                                        onClick={() => setVisor({ despacho: importacion.numeroDespacho, documento: id })}
                                        className="inline-flex items-center gap-1 rounded-lg border border-[#002D5A]/30 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#002D5A] transition hover:bg-[#E9F1FF] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:border-[#3b82f6]/40 dark:bg-[#0f172a] dark:text-[#93c5fd] dark:hover:bg-[#1e3a5f]/50 dark:disabled:hover:bg-[#0f172a]"
                                      >
                                        <HiOutlineEye className="h-3.5 w-3.5" /> Ver
                                      </button>
                                      <button
                                        type="button"
                                        disabled={!activo}
                                        onClick={() => descargarDocumento(importacion.numeroDespacho, id)}
                                        className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-br from-[#002D5A] to-[#003B75] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:from-[#001F3D] hover:to-[#002D5A] disabled:cursor-not-allowed disabled:opacity-40"
                                      >
                                        <HiOutlineArrowDownTray className="h-3.5 w-3.5" /> Descargar
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {importaciones.length > 0 && importacionesFiltradas.length === 0 && (
              <p className="px-6 py-10 text-center text-xs text-slate-500">Ninguna importación coincide con los filtros aplicados.</p>
            )}
            {importaciones.length === 0 && (
              <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
                <span className="mb-1 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#002D5A] to-[#003B75] text-2xl text-white shadow-md">
                  <HiOutlineDocumentText />
                </span>
                <p className="font-display text-sm font-semibold text-slate-800">Aún no hay importaciones registradas</p>
                <p className="max-w-sm text-xs text-slate-500">
                  Registre una importación para empezar a cargar su documentación aduanera.
                </p>
                <Link
                  href={RUTAS.itinerariosEmbarque}
                  className="mt-2 inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-[#002D5A] to-[#003B75] px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:from-[#001F3D] hover:to-[#002D5A] hover:shadow-lg active:scale-[0.98]"
                >
                  <HiOutlinePlusCircle className="h-4 w-4" />
                  Registrar importación
                </Link>
              </div>
            )}
          </div>
        </div>
      </Aparicion>

      <Modal
        abierto={despachoSeleccionado !== ""}
        alCerrar={cerrarGestion}
        titulo="Documentación aduanera"
        subtitulo={despachoSeleccionado ? `Despacho ${despachoSeleccionado}` : ""}
        tamano="extraGrande"
        pie={
          <Boton variante="primario" onClick={cerrarGestion}>
            Listo
          </Boton>
        }
      >
        <div className="space-y-5">
          {/* Resumen */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-[#334155] dark:bg-[#0f172a]">
            <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5">
              <div className="relative h-16 w-16 shrink-0">
                <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden="true">
                  <circle cx="32" cy="32" r="27" fill="none" strokeWidth="6" className="stroke-slate-200 dark:stroke-[#334155]" />
                  <circle
                    cx="32"
                    cy="32"
                    r="27"
                    fill="none"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 27}
                    strokeDashoffset={2 * Math.PI * 27 * (1 - completosGestionada / TOTAL_DOCUMENTOS)}
                    className={`transition-all duration-500 ${completosGestionada === TOTAL_DOCUMENTOS ? "stroke-[#059669]" : "stroke-[#002D5A] dark:stroke-[#3b82f6]"}`}
                  />
                </svg>
                <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                  <span className="font-display text-lg font-bold text-[#002D5A] dark:text-[#93c5fd]">{completosGestionada}</span>
                  <span className="mt-0.5 text-[10px] font-semibold text-slate-400">de {TOTAL_DOCUMENTOS}</span>
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Avance documental</p>
                <p className="mt-0.5 font-display text-sm font-semibold text-slate-800">
                  {completosGestionada === TOTAL_DOCUMENTOS
                    ? "Documentación completa"
                    : `${completosGestionada} cargados · ${TOTAL_DOCUMENTOS - completosGestionada} pendientes`}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-[#1e293b]">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${completosGestionada === TOTAL_DOCUMENTOS ? "bg-[#059669]" : "bg-[#002D5A] dark:bg-[#3b82f6]"}`}
                    style={{ width: `${(completosGestionada / TOTAL_DOCUMENTOS) * 100}%` }}
                  />
                </div>
              </div>
              <Campo etiqueta="N.º de despacho" className="w-full shrink-0 sm:w-60">
                {(id) => (
                  <Selector
                    id={id}
                    valor={despachoSeleccionado}
                    opciones={despachos}
                    marcador="Seleccione el N° de despacho"
                    alCambiar={setDespachoSeleccionado}
                  />
                )}
              </Campo>
            </div>
            {importacionGestionada && (
              <dl className="grid grid-cols-2 divide-x divide-slate-100 border-t border-slate-100 bg-slate-50/60 sm:grid-cols-4 dark:divide-[#334155] dark:border-[#334155] dark:bg-[#16233a]">
                <div className="px-4 py-2.5">
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Despacho</dt>
                  <dd className="mt-0.5 truncate text-xs font-semibold text-slate-800">{importacionGestionada.numeroDespacho}</dd>
                </div>
                <div className="px-4 py-2.5">
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Responsable</dt>
                  <dd className="mt-0.5 truncate text-xs font-semibold text-slate-800">{importacionGestionada.responsable || "—"}</dd>
                </div>
                <div className="px-4 py-2.5">
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Llegada</dt>
                  <dd className="mt-0.5 text-xs font-semibold text-slate-800">
                    {importacionGestionada.fechaLlegada ? fechaCorta(importacionGestionada.fechaLlegada) : "—"}
                  </dd>
                </div>
                <div className="px-4 py-2.5">
                  <dt className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Estado</dt>
                  <dd>
                    <Insignia tono={TONOS_ESTADO[importacionGestionada.estado]} texto={importacionGestionada.estado} />
                  </dd>
                </div>
              </dl>
            )}
          </div>

          {/* Tarjetas de documentos */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DOCUMENTOS_ADUANEROS.map(({ id, etiqueta }) => {
              const archivos = archivosDe(registroSeleccionado, id);
              const activo = archivos.length > 0;
              const Icono = ICONOS_DOCUMENTO[id];
              const subirAqui = () => pedirArchivos({ despacho: despachoSeleccionado, documento: id });
              return (
                <div
                  key={id}
                  className={`flex min-h-[148px] flex-col overflow-hidden rounded-xl transition-shadow ${
                    activo
                      ? "border border-[#002D5A]/60 bg-white shadow-md dark:border-[#3b82f6]/40 dark:bg-[#0f172a]"
                      : "border border-dashed border-slate-300 bg-white dark:border-[#475569] dark:bg-[#0f172a]"
                  }`}
                >
                  <div className={`flex items-center gap-2.5 px-3 py-2.5 ${activo ? "bg-gradient-to-r from-[#002D5A] to-[#003B75]" : ""}`}>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        activo ? "bg-white/15 text-white" : "bg-slate-100 text-slate-400 dark:bg-[#1e293b] dark:text-[#94a3b8]"
                      }`}
                    >
                      <Icono className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`truncate text-sm font-semibold ${activo ? "text-white" : "text-slate-700 dark:text-[#cbd5e1]"}`}>{etiqueta}</p>
                      {activo ? (
                        <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[#6ee7b7]">
                          <HiOutlineCheckCircle className="h-3.5 w-3.5" />
                          {archivos.length} {archivos.length === 1 ? "archivo" : "archivos"}
                        </p>
                      ) : (
                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Pendiente</p>
                      )}
                    </div>
                    {activo && (
                      <button
                        type="button"
                        title={`Agregar más archivos a ${etiqueta}`}
                        aria-label={`Agregar más archivos a ${etiqueta}`}
                        disabled={subiendo}
                        onClick={subirAqui}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white transition hover:bg-white/25 disabled:opacity-50"
                      >
                        <HiOutlineCloudArrowUp className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {activo ? (
                    <ul className="flex-1 space-y-1.5 p-2.5">
                      {archivos.map((archivo) => (
                        <li
                          key={archivo.id}
                          className="flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/70 px-2 py-1.5 dark:border-[#334155] dark:bg-[#1e293b]/60"
                        >
                          <HiOutlineDocumentText className="h-4 w-4 shrink-0 text-[#002D5A] dark:text-[#93c5fd]" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-medium text-slate-700 dark:text-[#e2e8f0]" title={archivo.nombre}>
                              {archivo.nombre}
                            </span>
                            <span className="block text-[10px] text-slate-500 dark:text-[#94a3b8]">{formatearTamano(archivo.tamanoBytes)}</span>
                          </span>
                          <button
                            type="button"
                            title="Ver"
                            aria-label={`Ver ${archivo.nombre}`}
                            onClick={() => void abrir(archivo, false)}
                            className="rounded-md p-1 text-slate-500 transition hover:bg-[#E9F1FF] hover:text-[#002D5A] dark:text-[#94a3b8] dark:hover:bg-[#1e3a5f]/50 dark:hover:text-[#93c5fd]"
                          >
                            <HiOutlineEye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Descargar"
                            aria-label={`Descargar ${archivo.nombre}`}
                            onClick={() => void abrir(archivo, true)}
                            className="rounded-md p-1 text-slate-500 transition hover:bg-[#E9F1FF] hover:text-[#002D5A] dark:text-[#94a3b8] dark:hover:bg-[#1e3a5f]/50 dark:hover:text-[#93c5fd]"
                          >
                            <HiOutlineArrowDownTray className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Eliminar"
                            aria-label={`Eliminar ${archivo.nombre}`}
                            onClick={() => setAQuitar({ despacho: despachoSeleccionado, documento: id, archivo })}
                            className="rounded-md p-1 text-slate-500 transition hover:bg-[#fee2e2] hover:text-[#dc2626] dark:text-[#94a3b8] dark:hover:bg-[#7f1d1d]/40 dark:hover:text-[#fca5a5]"
                          >
                            <HiOutlineTrash className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <button
                      type="button"
                      disabled={subiendo}
                      onClick={subirAqui}
                      className="m-2.5 flex flex-1 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-[#002D5A]/25 bg-[#E9F1FF]/40 px-3 py-4 text-[#002D5A] transition hover:border-[#002D5A]/50 hover:bg-[#E9F1FF] disabled:opacity-50 dark:border-[#3b82f6]/30 dark:bg-[#1e3a5f]/20 dark:text-[#93c5fd] dark:hover:bg-[#1e3a5f]/40"
                    >
                      <HiOutlineCloudArrowUp className="h-6 w-6" />
                      <span className="text-xs font-semibold">Subir archivos</span>
                      <span className="text-[10px] text-slate-500 dark:text-[#94a3b8]">Imagen, PDF, Word o Excel · máx. 15 MB</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      <input
        ref={entradaArchivos}
        type="file"
        multiple
        hidden
        accept={ACEPTAR_TIPOS_PERMITIDOS}
        onChange={(evento) => {
          const lista = evento.target.files;
          if (lista && lista.length > 0) void subir(lista);
          evento.target.value = "";
        }}
      />

      <ModalArchivosDocumento
        abierto={visor !== null && archivosVisor.length > 0}
        titulo={visor ? etiquetaDocumento(visor.documento) : "Archivos"}
        subtitulo={visor ? `Despacho ${visor.despacho}` : ""}
        archivos={archivosVisor}
        alCerrar={() => setVisor(null)}
        alAbrir={(archivo, descargar) => void abrir(archivo, descargar)}
      />

      <Modal
        abierto={aQuitar !== null}
        alCerrar={() => setAQuitar(null)}
        titulo="¿Está seguro?"
        subtitulo="Esta acción no se puede deshacer."
        tamano="mediano"
        nivel={1}
        pie={
          <>
            <Boton variante="secundario" onClick={() => setAQuitar(null)}>
              Cancelar
            </Boton>
            <Boton variante="primario" icono={<HiOutlineTrash />} onClick={confirmarQuitar}>
              Sí, eliminar
            </Boton>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Se eliminará <span className="font-semibold text-slate-800">{aQuitar?.archivo.nombre}</span>
          {aQuitar ? ` de ${etiquetaDocumento(aQuitar.documento)} (despacho ${aQuitar.despacho})` : ""}.
        </p>
      </Modal>
    </div>
  );
}
