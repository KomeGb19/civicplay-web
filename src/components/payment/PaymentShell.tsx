"use client";

import { useState, type ReactNode } from "react";
import { Nav } from "@/components/landing/Nav";
import { MenuOverlay } from "@/components/landing/MenuOverlay";

/** Site chrome for payment result pages (same look as About and Payment). */
export function PaymentShell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <Nav progress={0} onOpenMenu={() => setMenuOpen(true)} />
      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />

      <div className="relative min-h-dvh overflow-hidden bg-navy text-cream">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(46,229,157,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(245,197,66,0.12),_transparent_45%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(247,241,228,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(247,241,228,0.5)_1px,transparent_1px)] [background-size:48px_48px]"
        />

        <main className="relative z-10 mx-auto flex min-h-dvh w-full max-w-xl items-center px-4 py-28 sm:px-6">
          {children}
        </main>
      </div>
    </>
  );
}
