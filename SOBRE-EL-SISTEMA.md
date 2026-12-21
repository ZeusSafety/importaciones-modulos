# Sobre este sistema

## Qué es

**Zeus Safety · Importaciones (módulos)** es la aplicación web del flujo de **pre-negociación de importaciones** de Zeus Safety. Sirve para registrar, seguir y documentar el trabajo previo a una compra internacional: requerimientos de stock, cotizaciones con terceros y un tablero visual de estados.

Corre en **Next.js** (puerto `3001`), con UI alineada al diseño de **ZEUS_SAFETY** (shell, tipografía Poppins/Inter, contenedores de página, modo oscuro).

Hoy **no depende de un backend externo ni de una base de datos**: la API vive en Route Handlers de Next y persiste en **archivos JSON** bajo `storage/` (más catálogo de productos en `data/`).

---

## Qué se puede hacer

| Área | Para qué sirve |
|------|----------------|
| **Bitácora y reportes** | Panel de entrada con KPIs, gráficos y línea de tiempo del trabajo de importaciones. |
| **Requerimientos Importaciones** | Control mensual de stock (`REG_LOG`): cabecera, productos, firmas digitales, vista previa PDF, registro, aprobación y exportación. |
| **Cotizaciones** | Pre-negociaciones con **proveedores**, **agencias de carga** y **agencia de aduanas**: contactos, archivos, estados, filtros, maestro-detalle, Excel/PDF. |
| **Tablero Kanban** | Arrastrar pre-negociaciones entre columnas (*En proceso*, *En pausa*, *Completado*, *Anulado*). |
| **Coordinación de embarques** | Sección nueva con submódulos: *Registros de pagos*, *Itinerarios de embarque* y *Documentación aduanera* (pagos a proveedores y gastos en destino, registro de importaciones con sus productos y documentación aduanera con los 11 documentos por despacho; por ahora los datos se guardan en el navegador). |

---

## Qué se anda haciendo ahora (homologación ZEUS + nuevos módulos)

Trabajo de **paridad visual y UX** con el sistema ZEUS_SAFETY, sin reemplazar la lógica de negocio de importaciones:

1. **Shell** — Header, sidebar, tipografía e iconos al estilo ZEUS (sin menú corporativo/auth completo de ZEUS).
2. **Contenedor único de página** — Título, filtros/formulario y contenido van **dentro de un solo bloque blanco** (como `PageHeader` de visitas), no como tarjetas sueltas.
3. **Filtros / formularios inset** — Panel interno `bg-slate-50` + borde, dentro del contenedor.
4. **Kanban** — Columnas y cards al patrón de seguimientos/visitas comerciales.
5. **Modales y botones** — Cabecera, pie y acciones al lenguaje visual ZEUS.
6. **Modo oscuro** — Contraste con hex fijos donde el remapeo de `slate` invertía textos/fondos; lienzo de firma se mantiene blanco.
7. **Seguridad** — Base limpia tras limpieza de malware; hooks/escaneo en el repo.

---

## Cómo correrlo

```bash
pnpm install
pnpm dev          # http://localhost:3001
```

Más detalle técnico y arquitectura: ver `README.md`.
