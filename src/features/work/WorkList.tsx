import { Link } from "react-router-dom";

import MotionReveal, { MotionRevealItem } from "@/shared/motion/MotionReveal";
import { STAGGER } from "@/shared/motion/tokens";

import { CASES, WORK_DISCLAIMER, workPath } from "./entities/cases";

/**
 * The six work examples as one editorial index, each row a link to its case
 * study at /work/:slug.
 *
 * Rows on hairlines rather than a grid of cards: the six are read in order,
 * top to bottom, and a row carries the four things a reader scans for (what
 * kind of business, where, what stage the work reached, what the system was)
 * on one line each. The whole row is the target, so it can be hit anywhere.
 *
 * The stage is the only fill on the row, in the guide's yellow-green, because
 * it is the one fact that qualifies everything else on it: an audit and build
 * is shipped work, a system design is not.
 */
export default function WorkList() {
  return (
    <div>
      <MotionReveal as="ul" stagger={STAGGER.card} className="border-b border-[var(--border)]">
        {CASES.map((c, i) => (
          <MotionRevealItem as="li" key={c.slug} className="border-t border-[var(--border)]">
            <Link
              to={workPath(c.slug)}
              className="work-row group grid gap-x-10 gap-y-3 px-1 py-8 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_auto] md:items-start md:px-4 md:py-10"
            >
              <p className="flex items-baseline gap-4 text-[13px] leading-5 text-[var(--text-secondary)]">
                <span className="font-mono text-[11px] tabular-nums tracking-[0.12em] text-[var(--text-muted)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="font-medium text-[var(--text-primary)]">{c.sector}</span>
                  <span className="block">{c.place}</span>
                </span>
              </p>

              <div className="min-w-0">
                <h3
                  className="font-display font-semibold text-[var(--text-primary)]"
                  style={{
                    fontSize: "clamp(1.35rem, 2.2vw, 1.75rem)",
                    letterSpacing: "-0.02em",
                    lineHeight: 1.15,
                  }}
                >
                  {c.title}
                </h3>
                <p className="mt-3 max-w-[60ch] leading-relaxed text-[var(--text-secondary)]">
                  {c.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-3 md:flex-col md:flex-nowrap md:items-end md:gap-6">
                <span className="stage-tag">{c.stage}</span>
                <span className="work-row__more inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[13px] font-medium text-[var(--text-primary)]">
                  Read the case
                  <svg
                    aria-hidden="true"
                    width="15"
                    height="15"
                    viewBox="0 0 15 15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="work-row__arrow"
                  >
                    <path d="M3 7.5h9M8.4 3.9 12 7.5l-3.6 3.6" />
                  </svg>
                </span>
              </div>
            </Link>
          </MotionRevealItem>
        ))}
      </MotionReveal>

      <p className="mt-6 text-[13px] leading-relaxed text-[var(--text-muted)]">
        {WORK_DISCLAIMER}
      </p>
    </div>
  );
}
