import { Layers, Users, WifiOff } from "lucide-react";
import { CardShowcase } from "@/components/cards/CardShowcase";
import { LINKS } from "@/lib/chapters";

const ORDER_HREF = `${LINKS.contactMailto}?subject=${encodeURIComponent(
  "Civic Play card game",
)}`;

/** About-page section: copy on the left, the animated 3D cards on the right. */
export function CardGameSection() {
  return (
    <section className="mb-24">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-green">
            Also on paper
          </p>
          <h2 className="mt-2 mb-6 font-display text-3xl font-bold text-cream">
            The Civic Play card game
          </h2>
          <p className="text-lg leading-relaxed text-cream/90">
            The same civic questions you play on your phone, printed on a deck
            of cards you can pass around the room.
          </p>

          <ul className="mt-6 space-y-4">
            {[
              {
                icon: Layers,
                text: "Each card carries one civic question on government, democracy or citizenship.",
              },
              {
                icon: Users,
                text: "Made for classrooms, clubs, youth groups and game nights.",
              },
              {
                icon: WifiOff,
                text: "No data, no battery, no sign-in. Just the cards.",
              },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green/20">
                  <Icon className="h-5 w-5 text-green" aria-hidden />
                </span>
                <span className="text-base text-cream/90">{text}</span>
              </li>
            ))}
          </ul>

          <a
            href={ORDER_HREF}
            className="mt-8 inline-block rounded-full bg-[var(--color-navy-deep)]/60 px-8 py-4 font-[family-name:var(--font-cal)] text-lg font-bold uppercase tracking-wide text-[var(--color-cream)] ring-2 ring-[var(--color-green)]/40 transition hover:-translate-y-1 hover:bg-[var(--color-green)] hover:text-[var(--color-navy-deep)]"
          >
            Ask about the cards
          </a>
        </div>

        <CardShowcase className="mx-auto w-full max-w-[560px]" />
      </div>
    </section>
  );
}
