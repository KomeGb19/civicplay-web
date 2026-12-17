"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { CardPack, formatNaira } from "./packs";
import { PaystackButton } from "./PaystackButton";

type LineItem = {
  pack: CardPack;
  quantity: number;
};

type OrderSummaryModalProps = {
  open: boolean;
  onClose: () => void;
  lineItems: LineItem[];
  grandTotalKobo: number;
  onPay: (order: {
    name: string;
    email: string;
    phone: string;
    lineItems: LineItem[];
    grandTotalKobo: number;
  }) => void;
  payError?: string;
  isInitializing?: boolean;
};

function cx(...c: Array<string | false | null | undefined>) {
  return c.filter(Boolean).join(" ");
}

export function OrderSummaryModal({
  open,
  onClose,
  lineItems,
  grandTotalKobo,
  onPay,
  payError = "",
  isInitializing = false,
}: OrderSummaryModalProps) {
  const [mounted, setMounted] = useState(false);
  const [formValues, setFormValues] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => setMounted(true), []);

  const reduce = !!useReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  // Scroll lock, Escape to close, focus trap, initial focus.
  useEffect(() => {
    if (!open || !rootRef.current) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeRef.current();
        return;
      }
      if (e.key !== "Tab" || !rootRef.current) return;
      const focusables = Array.from(
        rootRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), [tabindex='0'], input, select, textarea",
        ),
      );
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    const timer = window.setTimeout(() => {
      if (window.matchMedia("(pointer: fine)").matches) {
        rootRef.current
          ?.querySelector<HTMLElement>("[data-autofocus]")
          ?.focus();
      }
    }, 300);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [open]);

  const grandTotalNaira = grandTotalKobo / 100;

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMessage("");

      if (!formValues.name.trim()) {
        setErrorMessage("Please enter your name");
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formValues.email)) {
        setErrorMessage("Please enter a valid email address");
        return;
      }
      if (!/^\+?[\d\s-]{8,}$/.test(formValues.phone)) {
        setErrorMessage("Please enter a valid phone number");
        return;
      }

      setSubmitting(true);
      try {
        onPay({
          name: formValues.name.trim(),
          email: formValues.email.trim(),
          phone: formValues.phone.trim(),
          lineItems,
          grandTotalKobo,
        });
      } finally {
        setSubmitting(false);
      }
    },
    [formValues, lineItems, grandTotalKobo, onPay],
  );

  if (!mounted) return null;

  return createPortal(
    <div
      ref={rootRef}
      className={cx(
        "fixed inset-0 z-[70] role-none",
        open ? "pointer-events-auto" : "pointer-events-none",
      )}
      role="dialog"
      aria-modal={open}
      aria-label="Order summary"
    >
      <motion.div
        className="absolute inset-0 overflow-hidden bg-navy-deep/75 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={open ? { opacity: 1 } : { opacity: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      />
      <motion.div
        className={cx(
          "absolute inset-0 overflow-y-auto overflow-x-hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <div
          className="flex min-h-full items-center justify-center px-4 py-16"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="relative z-10 w-full max-w-2xl rounded-2xl bg-[var(--color-navy-deep)]/90 backdrop-blur-xl border border-cream/20 shadow-2xl"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={open ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 20, scale: 0.95 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.3 }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order summary"
              className="absolute right-6 top-6 z-20 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-white/10 text-cream backdrop-blur-md hover:bg-white/20 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="p-6 sm:p-8">
              <div className="mb-6">
                <h2 className="font-display text-xl font-bold text-cream">
                  Order Summary
                </h2>
                <p className="text-sm text-cream-muted">
                  Review your card pack order before payment.
                </p>
              </div>

              {lineItems.length === 0 ? (
                <div className="rounded-xl bg-navy-deep/30 border border-cream/10 p-8 text-center">
                  <p className="text-cream-muted">
                    Your cart is empty. Choose a pack to get started.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-4 rounded-full bg-[var(--color-navy-deep)] px-6 py-2.5 font-[family-name:var(--font-cal)] text-sm font-bold uppercase tracking-wide text-[var(--color-cream)] ring-2 ring-[var(--color-green)]/40 transition hover:bg-[var(--color-green)] hover:text-[var(--color-navy-deep)]"
                  >
                    Browse packs
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3 mb-6">
                    {lineItems.map((item) => (
                      <div
                        key={item.pack.id}
                        className="flex items-baseline gap-4 text-sm"
                      >
                        <div className="flex flex-col min-w-0">
                          <span className="font-medium text-cream truncate">
                            {item.pack.name}
                          </span>
                          <span className="text-xs text-cream/60">
                            {item.pack.decks} deck{item.pack.decks > 1 ? "s" : ""} ×
                            {item.quantity}
                          </span>
                        </div>
                        <span className="ml-auto text-cream font-[family-name:var(--font-cal)]">
                          {formatNaira(item.pack.priceKobo * item.quantity )}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mb-6">
                    <hr className="border-cream/10" />
                    <div className="flex items-baseline justify-between mt-3">
                      <span className="font-display font-bold text-cream">
                        Total
                      </span>
                      <span className="font-display text-2xl font-bold text-[var(--color-green)]">
                        {formatNaira(grandTotalKobo)}
                      </span>
                    </div>
                  </div>

                  <form id="order-form" onSubmit={handleSubmit} className="space-y-4 mb-6">
                    {errorMessage && (
                      <div className="rounded-lg p-3 bg-[var(--color-coral)]/10 border border-[var(--color-coral)]/20 text-[var(--color-coral)] text-sm">
                        {errorMessage}
                      </div>
                    )}
                    {payError && (
                      <div className="rounded-lg p-3 bg-[var(--color-coral)]/10 border border-[var(--color-coral)]/20 text-[var(--color-coral)] text-sm">
                        {payError}
                      </div>
                    )}
                    <div className="space-y-2">
                      <label
                        htmlFor="order-name"
                        className="block text-xs font-bold uppercase tracking-[0.2em] text-cream-muted"
                      >
                        Full name
                      </label>
                      <input
                        id="order-name"
                        type="text"
                        value={formValues.name}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, name: e.target.value }))
                        }
                        autoComplete="name"
                        data-autofocus
                        className="block w-full rounded-lg bg-navy-deep/50 border border-cream/20 px-4 py-3 text-cream placeholder:text-cream-muted focus:border-[var(--color-green)] focus:ring-2 focus:ring-[var(--color-green)]/30 transition-all"
                        placeholder="e.g. Adebayo Okafor"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="order-email"
                        className="block text-xs font-bold uppercase tracking-[0.2em] text-cream-muted"
                      >
                        Email address
                      </label>
                      <input
                        id="order-email"
                        type="email"
                        value={formValues.email}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, email: e.target.value }))
                        }
                        autoComplete="email"
                        className="block w-full rounded-lg bg-navy-deep/50 border border-cream/20 px-4 py-3 text-cream placeholder:text-cream-muted focus:border-[var(--color-green)] focus:ring-2 focus:ring-[var(--color-green)]/30 transition-all"
                        placeholder="adebayo@example.com"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label
                        htmlFor="order-phone"
                        className="block text-xs font-bold uppercase tracking-[0.2em] text-cream-muted"
                      >
                        Phone number
                      </label>
                      <input
                        id="order-phone"
                        type="tel"
                        value={formValues.phone}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, phone: e.target.value }))
                        }
                        autoComplete="tel"
                        className="block w-full rounded-lg bg-navy-deep/50 border border-cream/20 px-4 py-3 text-cream placeholder:text-cream-muted focus:border-[var(--color-green)] focus:ring-2 focus:ring-[var(--color-green)]/30 transition-all"
                        placeholder="08012345678"
                        required
                      />
                    </div>
                  </form>

                  <div className="space-y-3">
                    <PaystackButton
                      amountNaira={grandTotalNaira}
                      submitting={submitting || isInitializing}
                      onPay={() => {
                        const form = document.getElementById(
                          "order-form",
                        ) as HTMLFormElement | null;
                        form?.requestSubmit?.();
                      }}
                    />
                    <p className="text-xs text-center text-cream/60 leading-relaxed">
                      Pay securely with Paystack (card, bank transfer or USSD).
                     {/*  Prefer direct bank transfer?{" "}
                      <span className="text-[var(--color-green)] hover:underline cursor-pointer">
                        Zenith Bank · 1228957819 · Roundcheck Media
                      </span> */}
                    </p>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
