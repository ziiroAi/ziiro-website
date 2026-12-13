import { Link } from "react-router-dom";

import MotionReveal from "@/shared/motion/MotionReveal";
import ArrowFillLink from "@/shared/ui/arrow-fill-link";

/**
 * The ask that closes /work, a case study and /approach. The home page closes
 * on the same words over the dot-art sphere (DotArtSection).
 *
 * The filled pill goes to /contact, which carries a real form: a name, a
 * reply address and a message, which is exactly what the line above it says.
 * Booking a paid session stays available as the secondary route.
 */
export const ASK = {
  eyebrow: "Start a conversation",
  title: "Talk through what could work better.",
  body: "Share a reply address and a message. We'll take it from there.",
  primary: "Talk through a workflow",
};

export default function ClosingAsk() {
  return (
    <section className="px-6 py-24 md:px-10 md:py-32">
      <MotionReveal className="mx-auto max-w-7xl border-t border-[var(--border-strong)] pt-12">
        <p className="text-[13px] font-medium text-[var(--text-secondary)]">{ASK.eyebrow}</p>
        <h2
          className="mt-5 max-w-3xl font-display font-semibold text-[var(--text-primary)]"
          style={{
            fontSize: "clamp(2.1rem, 4.6vw, 3.6rem)",
            letterSpacing: "-0.03em",
            lineHeight: 1.05,
          }}
        >
          {ASK.title}
        </h2>
        <p className="mt-5 max-w-lg leading-relaxed text-[var(--text-secondary)]">{ASK.body}</p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            to="/contact"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[var(--text-primary)] px-6 text-[14px] font-medium text-[var(--background)] transition-opacity duration-150 hover:opacity-[0.86] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--text-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
          >
            {ASK.primary}
          </Link>
          <ArrowFillLink to="/book-a-call">Book a strategy session</ArrowFillLink>
        </div>
      </MotionReveal>
    </section>
  );
}
