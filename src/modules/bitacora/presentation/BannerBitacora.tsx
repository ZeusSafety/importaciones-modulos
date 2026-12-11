"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import {
  HiOutlineComputerDesktop,
  HiOutlineGlobeAmericas,
  HiOutlinePresentationChartLine,
  HiOutlineTruck,
} from "react-icons/hi2";

function PillBanner({ icono, children }: { icono: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/20 px-2.5 py-1 backdrop-blur-md transition-all duration-200 hover:border-white/35 hover:bg-white/15 sm:gap-2 sm:px-3 sm:py-1.5">
      <span className="flex shrink-0 text-white/90 [&>svg]:h-3.5 [&>svg]:w-3.5">{icono}</span>
      <span className="text-[10px] font-medium text-white sm:text-xs" style={{ fontFamily: "var(--font-poppins)" }}>
        {children}
      </span>
    </div>
  );
}

function IconoDestacado() {
  return (
    <span className="relative hidden h-[5.5rem] w-[5.5rem] shrink-0 items-center justify-center sm:flex lg:h-24 lg:w-24">
      <span
        className="pointer-events-none absolute inset-0 rounded-full opacity-70"
        style={{
          background: "radial-gradient(circle, rgba(233,241,255,0.28) 0%, transparent 68%)",
        }}
        aria-hidden
      />
      <span className="absolute inset-[10%] rounded-full border border-white/20 bg-white/[0.08] shadow-[inset_0_0_24px_rgba(255,255,255,0.06)]" />
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-white/20 to-white/5 text-white ring-1 ring-[#E5A017]/45 lg:h-16 lg:w-16">
        <HiOutlinePresentationChartLine className="h-7 w-7" aria-hidden />
      </span>
    </span>
  );
}

export function BannerBitacora() {
  return (
    <section
      className="zeus-welcome-banner relative isolate overflow-hidden rounded-[16px] border border-white/12 text-white backdrop-blur-md sm:rounded-[24px]"
      style={{
        background: "linear-gradient(135deg, #001F45 0%, #05376D 44%, #0A2A57 100%)",
        boxShadow: "0 20px 60px -12px rgba(0, 45, 90, 0.28), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}
    >
      <Image
        src="/images/banner-zeus.png"
        alt=""
        width={2170}
        height={725}
        priority
        className="pointer-events-none absolute inset-y-0 right-0 -z-20 h-full w-auto max-w-none object-cover object-right opacity-50 [mask-image:linear-gradient(to_right,transparent,black_22%)] sm:opacity-80 md:opacity-100"
      />

      <div
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full opacity-50 blur-2xl"
        style={{ background: "radial-gradient(circle, rgba(233,241,255,0.22) 0%, transparent 68%)" }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-8 h-48 w-48 rounded-full opacity-40 blur-2xl"
        style={{ background: "radial-gradient(circle, rgba(229,160,23,0.16) 0%, transparent 70%)" }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "linear-gradient(120deg, black 20%, transparent 75%)",
        }}
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-0 w-[58%] bg-gradient-to-r from-[#001F45] via-[#001F45]/88 to-transparent sm:w-[52%]" aria-hidden />
      <span className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#E5A017] via-[#E5A017]/55 to-transparent" aria-hidden />

      <div className="relative z-10 flex min-h-[11.5rem] items-center gap-4 px-3 py-3.5 sm:min-h-48 sm:gap-6 sm:px-6 sm:py-6 lg:px-8">
        <IconoDestacado />
        <div className="min-w-0">
          <h1
            className="mb-2.5 text-xl font-semibold tracking-tight text-white sm:mb-4 sm:text-2xl lg:text-[28px]"
            style={{ fontFamily: "var(--font-poppins)" }}
          >
            Bitácora y Reportes
          </h1>
          <p
            className="mb-2.5 max-w-xl text-[11px] font-normal leading-relaxed text-blue-50/95 sm:mb-4 sm:text-sm"
            style={{ fontFamily: "var(--font-poppins)" }}
          >
            Estado de los despachos en negociación y actividad reciente del sistema.
          </p>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <PillBanner icono={<HiOutlineComputerDesktop />}>Panel de Control</PillBanner>
            <PillBanner icono={<HiOutlineGlobeAmericas />}>Importaciones</PillBanner>
            <PillBanner icono={<HiOutlineTruck />}>Despachos</PillBanner>
          </div>
        </div>
      </div>
    </section>
  );
}
