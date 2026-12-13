import SEO from "@/shared/components/SEO";
import MotionReveal, { MotionRevealItem } from "@/shared/motion/MotionReveal";
import { STAGGER } from "@/shared/motion/tokens";
import SystemDirectory from "@/features/home/directory/SystemDirectory";
import { ExampleWorkflow } from "@/features/home/sections/Approach";
import ClosingAsk from "@/features/work/ClosingAsk";

/**
 * /approach: how ziiro works, end to end.
 *
 * The method is the work catalog's "How ziiro works" (audit, map, system,
 * control) and its closing "The pattern", in the catalog's words. The
 * departments map (SystemDirectory) moved here from the home page, which now
 * goes from the film straight to the approach and the work.
 */
const METHOD = [
  {
    title: "Audit",
    text: "We read how the business really works: its chats, its sheets, its ad accounts, its quotations, and what the owner tells us.",
  },
  {
    title: "Map",
    text: "We lay the work out department by department: who does what, where it waits, and where it gets lost.",
  },
  {
    title: "System",
    text: "We design one system that gives each department a clear job and a clean handoff to the next.",
  },
  {
    title: "Control",
    text: "The system does the repeated work and reports what it did. People approve whatever matters.",
  },
];

const PATTERN = [
  {
    title: "The leak is rarely where the owner first looks.",
    text: "The agency owner's worry was late work and missing reports. The audit traced both to tasks without deadlines and a missing record. The studio owner's worry was contractors and cash. The audit traced it to pricing.",
  },
  {
    title: "A system is departments with one job each.",
    text: "The same four, Marketing, Intelligence, Sales and Back Office, run both agency systems and sit among the Business Brain's seven. Each time they are arranged around a different problem.",
  },
  {
    title: "People keep the decisions that matter.",
    text: "The system prepares, records and reminds. A person approves.",
  },
];

export default function Approach() {
  return (
    <div className="relative">
      <SEO
        title="Approach: Audit the Work, Map It, Build the System"
        description="ziiro studies how a business actually runs, finds where money and time leak, and builds the system that closes the leak: audit, map, system, control."
        canonical="/approach"
        breadcrumb={[
          { name: "Home", path: "/" },
          { name: "Approach", path: "/approach" },
        ]}
      />

      <header className="clears-nav-page px-6 pb-16 md:px-10">
        <MotionReveal className="mx-auto max-w-7xl">
          <p className="text-[13px] font-medium text-[var(--text-secondary)]">
            Technology partner for operations, revenue and&nbsp;intelligence
          </p>
          <h1
            className="mt-6 max-w-4xl font-display font-semibold text-[var(--text-primary)]"
            style={{
              fontSize: "clamp(2.4rem, 5.4vw, 4.6rem)",
              letterSpacing: "-0.03em",
              lineHeight: 1.03,
            }}
          >
            A clear path from problem to practice.
          </h1>
          <p className="mt-6 max-w-xl leading-relaxed text-[var(--text-secondary)]">
            We study how work moves, find the leaks, and build tailored
            AI-assisted systems for sales and operations. Every piece of work
            in our catalog followed the same four steps.
          </p>
        </MotionReveal>
      </header>

      <section className="px-6 md:px-10">
        <MotionReveal
          as="ol"
          stagger={STAGGER.card}
          className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10"
        >
          {METHOD.map((m, i) => (
            <MotionRevealItem as="li" key={m.title} className="border-t border-[var(--border-strong)] pt-6">
              <span className="font-mono text-[11px] tabular-nums tracking-[0.12em] text-[var(--text-muted)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2
                className="mt-4 font-display font-semibold text-[var(--text-primary)]"
                style={{ fontSize: "1.6rem", letterSpacing: "-0.02em", lineHeight: 1.1 }}
              >
                {m.title}
              </h2>
              <p className="mt-3 leading-relaxed text-[var(--text-secondary)]">{m.text}</p>
            </MotionRevealItem>
          ))}
        </MotionReveal>
      </section>

      {/* One forest band (W43 direction B) holds the evidence: the example
          workflow and the pattern across the work. The four steps above have
          no bottom padding of their own, so the band keeps its distance with
          a margin (3.5rem / 5rem) rather than meeting the step text. Inside,
          the workflow's top padding and the pattern's bottom padding give the
          band the same air above and below. */}
      <div data-surface="forest" className="band-forest mt-14 md:mt-20">
      <section className="px-6 pt-20 md:px-10 md:pt-28">
        <div className="mx-auto max-w-7xl">
          <ExampleWorkflow />
        </div>
      </section>

      <section className="px-6 py-20 md:px-10 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <MotionReveal>
            <h2
              className="font-display font-semibold text-[var(--text-primary)]"
              style={{ fontSize: "clamp(1.9rem, 3.4vw, 2.6rem)", letterSpacing: "-0.025em", lineHeight: 1.08 }}
            >
              The pattern across the work.
            </h2>
          </MotionReveal>
          <MotionReveal as="ul" stagger={STAGGER.card} className="space-y-8">
            {PATTERN.map((p) => (
              <MotionRevealItem as="li" key={p.title} className="border-t border-[var(--border)] pt-6">
                <p className="text-lg font-semibold tracking-[-0.01em] text-[var(--text-primary)]">{p.title}</p>
                <p className="mt-2 max-w-[65ch] leading-relaxed text-[var(--text-secondary)]">{p.text}</p>
              </MotionRevealItem>
            ))}
          </MotionReveal>
        </div>
      </section>
      </div>

      {/* The departments map, moved here from the home page unchanged. */}
      <SystemDirectory />

      <ClosingAsk />
    </div>
  );
}
