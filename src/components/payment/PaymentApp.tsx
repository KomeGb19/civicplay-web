"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Nav } from "@/components/landing/Nav";
import { MenuOverlay } from "@/components/landing/MenuOverlay";
import { EndFooter } from "@/components/landing/EndFooter";
import { CardPack } from "@/components/payment/CardPack";
import { OrderSummaryModal } from "@/components/payment/OrderSummaryModal";
import { CARD_PACKS, formatNaira, PackId } from "@/components/payment/packs";
import { FadeUp } from "@/components/animation";

const INITIAL_CART: Record<PackId, number> = {
  starter: 0,
  classroom: 0,
  club: 0,
};

export function PaymentApp() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const flag = params.get("payment");
  const openFromUrl = flag === "1" || flag === "true";
  const [isModalOpen, setIsModalOpen] = useState(openFromUrl);
  const [cart, setCart] = useState<Record<PackId, number>>(INITIAL_CART);
  const [cartTouched, setCartTouched] = useState(openFromUrl);
  const [payError, setPayError] = useState("");
  const [initializing, setInitializing] = useState(false);

  const lineItems = useMemo(
    () =>
      CARD_PACKS.filter((p) => (cart[p.id] || 0) > 0).map((p) => ({
        pack: p,
        quantity: cart[p.id] || 0,
      })),
    [cart],
  );

  const grandTotalKobo = useMemo(
    () => lineItems.reduce((sum, item) => sum + item.pack.priceKobo * item.quantity, 0),
    [lineItems],
  );

  const itemCount = useMemo(
    () => lineItems.reduce((sum, item) => sum + item.quantity, 0),
    [lineItems],
  );

  // When arriving via ?payment=1 deep link, open the order summary and show the cart bar.
  useEffect(() => {
    if (openFromUrl) {
      setIsModalOpen(true);
      setCartTouched(true);
    }
  }, [openFromUrl]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    if (flag === "1" || flag === "true") {
      const next = new URLSearchParams(params.toString());
      next.delete("payment");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }
  }, [params, pathname, router, flag]);

  const setPackQuantity = useCallback(
    (id: PackId, quantity: number) => {
      setCart((prev) => ({ ...prev, [id]: Math.max(0, quantity) }));
      setCartTouched(true);
    },
    [],
  );

  const handleCheckout = () => {
    setIsModalOpen(true);
  };

  const handlePay = async (order: {
    name: string;
    email: string;
    phone: string;
    lineItems: typeof lineItems;
    grandTotalKobo: number;
  }) => {
    setPayError("");
    setInitializing(true);
    try {
      const res = await fetch("/api/payment/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: order.name,
          email: order.email,
          phone: order.phone,
          lineItems: order.lineItems.map((item) => ({
            packId: item.pack.id,
            packName: item.pack.name,
            decks: item.pack.decks,
            quantity: item.quantity,
            unitPriceKobo: item.pack.priceKobo,
            subtotalKobo: item.pack.priceKobo * item.quantity,
          })),
          grandTotalKobo: order.grandTotalKobo,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.authorization_url) {
        throw new Error(data?.error || "Payment initialization failed");
      }

      setIsModalOpen(false);
      // Redirect customer to Paystack hosted checkout.
      window.location.href = data.authorization_url;
    } catch (error) {
      console.error("Paystack initialize failed:", error);
      setPayError(
        error instanceof Error ? error.message : "Payment could not be started.",
      );
    } finally {
      setInitializing(false);
    }
  };

  return (
    <>
      {/* Header Nav */}
      <Nav progress={0} onOpenMenu={() => setMenuOpen(true)} />

      {/* Mobile Menu Overlay */}
      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* Page shell — matches AboutPage UI pattern */}
      <div className="relative min-h-[calc(100vh-64px)] overflow-hidden bg-navy text-cream">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(46,229,157,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(245,197,66,0.12),_transparent_45%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(247,241,228,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(247,241,228,0.5)_1px,transparent_1px)] [background-size:48px_48px]"
        />

        <main className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-20 sm:px-6 pt-16">
          {/* Hero */}
          <section className="mb-16 text-center">
            <FadeUp reveal="mount" once delay={0} duration={0.8}>
              <h1 className="font-display text-4xl font-bold text-cream mb-4 sm:text-5xl">
                Get the Civic Play card game
              </h1>
            </FadeUp>
            <FadeUp reveal="mount" once delay={0.15} duration={0.8}>
              <p className="max-w-2xl mx-auto text-lg text-cream/90 leading-relaxed">
                The same civic questions from the quiz game, printed on a deck of
                cards you can pass around the classroom, club or game night. No
                data, no battery, no sign-in — just the cards.
              </p>
            </FadeUp>
          </section>

          {/* Pack gallery */}
          <section className="mb-16">
            <h2 className="font-display text-2xl font-bold text-cream mb-10 text-center sm:text-3xl">
              Choose your pack
            </h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {CARD_PACKS.map((pack, i) => (
                <li key={pack.id}>
                  <FadeUp reveal="mount" once delay={i * 0.12} duration={0.6}>
                    <CardPack
                      pack={pack}
                      quantity={cart[pack.id] || 0}
                      onQuantityChange={setPackQuantity}
                      featured={pack.id === "classroom"}
                    />
                  </FadeUp>
                </li>
              ))}
            </ul>
          </section>

          {/* Sticky cart bar */}
          {cartTouched && lineItems.length > 0 && (
            <div className="fixed bottom-0 left-0 right-0 z-[50] px-5 pb-6 pt-4 sm:px-8">
              <div className="max-w-5xl mx-auto p-4 rounded-2xl border border-cream/10 bg-[var(--color-navy-deep)]/90 backdrop-blur-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="text-sm leading-none">
                  <span className="font-medium text-cream">
                    {itemCount} item{itemCount > 1 ? "s" : ""}
                  </span>
                  <span className="text-cream-muted ml-2">
                    · {formatNaira(grandTotalKobo)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="rounded-full bg-[var(--color-green)] px-8 py-3 font-[family-name:var(--font-geist)] text-sm md:text-lg font-bold uppercase tracking-wide text-[var(--color-navy-deep)] shadow-[0_10px_30px_rgba(46,229,157,0.35)] transition hover:bg-green-bright hover:-translate-y-1"
                >
                  Checkout — {formatNaira(grandTotalKobo)}
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <EndFooter visible={false} />

      <OrderSummaryModal
        open={isModalOpen}
        onClose={closeModal}
        lineItems={lineItems}
        grandTotalKobo={grandTotalKobo}
        onPay={handlePay}
        payError={payError}
        isInitializing={initializing}
      />
    </>
  );
}
