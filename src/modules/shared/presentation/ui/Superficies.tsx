import type { ReactNode } from "react";

interface PropsEncabezadoPagina {
  icono: ReactNode;
  titulo: string;
  descripcion: string;
  acciones?: ReactNode;
  /**
   * `tarjeta` = bloque suelto (default).
   * `incrustado` = solo fila de título para ir dentro de un contenedor único (patrón ZEUS PageHeader).
   */
  variante?: "tarjeta" | "incrustado";
  /** Sin borde inferior (p. ej. cuando el contenido sigue de inmediato sin subtítulo de sección). */
  sinSeparador?: boolean;
}

export function EncabezadoPagina({ icono, titulo, descripcion, acciones, variante = "tarjeta", sinSeparador = false }: PropsEncabezadoPagina) {
  const contenido = (
    <>
      <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
        <span
          className={`flex shrink-0 items-center justify-center text-white shadow-sm ${
            variante === "incrustado"
              ? "h-9 w-9 rounded-lg bg-gradient-to-br from-[#002D5A] to-[#004080] text-lg sm:h-11 sm:w-11 sm:rounded-xl"
              : "h-12 w-12 rounded-xl bg-[#002D5A] text-xl shadow-md shadow-[#002D5A]/25"
          }`}
        >
          {icono}
        </span>
        <div className="min-w-0">
          <h1
            className={`font-bold leading-tight text-[#002D5A] dark:text-[#f1f5f9] ${
              variante === "incrustado" ? "text-base sm:text-xl" : "font-display text-xl"
            }`}
            style={{ fontFamily: "var(--font-poppins)" }}
          >
            {titulo}
          </h1>
          <p className={`text-slate-500 dark:text-[#94a3b8] ${variante === "incrustado" ? "mt-0.5 text-xs font-medium" : "text-sm"}`}>
            {descripcion}
          </p>
        </div>
      </div>
      {acciones ? <div className="flex shrink-0 flex-wrap items-center gap-2">{acciones}</div> : null}
    </>
  );

  if (variante === "incrustado") {
    return (
      <div
        className={`mb-4 flex flex-wrap items-center justify-between gap-3 ${
          sinSeparador ? "" : "border-b border-gray-200 pb-4 dark:border-[#334155]"
        }`}
      >
        {contenido}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-[#334155]/80 dark:bg-[#0f172a]">
      {contenido}
    </div>
  );
}

interface PropsTarjetaSeccion {
  icono: ReactNode;
  titulo: string;
  subtitulo: string;
  acciones?: ReactNode;
  /** Ocupa todo el alto de la celda de la grilla, para igualar tarjetas vecinas. */
  altoCompleto?: boolean;
  /**
   * `tarjeta` = bloque suelto (default).
   * `incrustado` = sección interna dentro del contenedor único de página (patrón ZEUS).
   */
  variante?: "tarjeta" | "incrustado";
  children: ReactNode;
}

export function TarjetaSeccion({
  icono,
  titulo,
  subtitulo,
  acciones,
  altoCompleto = false,
  variante = "tarjeta",
  children,
}: PropsTarjetaSeccion) {
  const incrustado = variante === "incrustado";
  return (
    <section
      className={`overflow-hidden ${
        incrustado
          ? `${altoCompleto ? "flex h-full flex-col" : ""}`
          : `rounded-2xl border border-slate-200/80 bg-superficie shadow-sm ${altoCompleto ? "flex h-full flex-col" : ""}`
      }`}
    >
      <header
        className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
          incrustado ? "mb-4 border-b border-gray-200/70 pb-3 dark:border-[#334155]" : "border-b border-slate-100 px-5 py-4"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-zeus-celeste text-base text-zeus-tinta">
            {icono}
          </span>
          <div>
            <h2 className="font-display text-[15px] font-semibold text-slate-900 dark:text-[#f1f5f9]">{titulo}</h2>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-[#94a3b8]">{subtitulo}</p>
          </div>
        </div>
        {acciones && <div className="flex flex-wrap gap-2">{acciones}</div>}
      </header>
      <div className={`${incrustado ? "" : "p-5"} ${altoCompleto ? "flex flex-1 flex-col" : ""}`}>{children}</div>
    </section>
  );
}

/** Marco redondeado para tablas dentro de una tarjeta, con la paginación incluida al pie. */
export function ContenedorTabla({ children }: { children: ReactNode }) {
  return <div className="overflow-hidden rounded-xl border border-slate-200 bg-superficie shadow-sm">{children}</div>;
}

export function EstadoVacio({ icono, titulo, descripcion }: { icono: ReactNode; titulo: string; descripcion: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <span className="mb-1 flex h-14 w-14 items-center justify-center rounded-2xl bg-zeus-celeste text-2xl text-zeus-tinta">
        {icono}
      </span>
      <p className="font-display text-sm font-semibold text-slate-800">{titulo}</p>
      <p className="max-w-sm text-xs text-slate-500">{descripcion}</p>
    </div>
  );
}

export function Cargando({ texto }: { texto: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-500">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-zeus-azul border-t-transparent" />
      {texto}
    </div>
  );
}
