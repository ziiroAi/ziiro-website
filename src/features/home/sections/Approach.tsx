import SectionHeader from "@/shared/ui/section-header";
import ArrowFillLink from "@/shared/ui/arrow-fill-link";
import MotionReveal, { MotionRevealItem } from "@/shared/motion/MotionReveal";
import { STAGGER } from "@/shared/motion/tokens";

/**
 * The approach, in short: a clear path from problem to practice.
 *
 * Three steps, then one worked example of the kind of system the third step
 * produces. The example is labelled as an example and says so twice ("One
 * example of a tailored system, not a promised outcome"), because it is not a
 * client result and must never read as one.
 *
 * The full method (audit, map, system, control) and the departments map live
 * at /approach; this section points there.
 */
export const APPROACH_STEPS = [
  {
    title: "Audit the work",
    text: "Strategy sessions trace chats, sheets, accounts and quotations to find where time and money leak.",
  },
  {
    title: "Map departments and handoffs",
    text: "Lay out who does what, where work waits, and where information or opportunities get lost.",
  },
  {
    title: "Design and build the system",
    text: "Design a system to close those leaks, with clear jobs and handoffs. It automates repeated work and reports what it did; people approve consequential work.",
  },
];

const WORKFLOW = [
  { tag: "Signal", title: "A new enquiry", text: "Captured with the context your team needs." },
  { tag: "AI assist", title: "A useful next step", text: "A reply or reminder prepared for review." },
  { tag: "Team", title: "Follow-through", text: "The right person picks up at the right time." },
];

export function ExampleWorkflow() {
  return (
    <MotionReveal className="workflow-panel px-6 py-8 md:px-10 md:py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-[13px] font-medium">
          Example workflow
          <span className="workflow-panel__dim"> · Enquiry follow-up</span>
        </p>
        <p className="workflow-panel__accent text-[13px] font-medium">
          People review what matters
        </p>
      </div>

      <ol className="mt-8 grid gap-6 md:grid-cols-3 md:gap-0">
        {WORKFLOW.map((s, i) => (
          <li
            key={s.tag}
            className={`workflow-panel__line relative border-t pt-5 md:pr-8 ${
              i > 0 ? "md:border-l md:pl-8" : ""
            }`}
          >
            <p className="workflow-panel__accent font-mono text-[11px] uppercase tracking-[0.2em]">
              {s.tag}
            </p>
            <h3 className="mt-3 text-xl font-semibold tracking-[-0.015em]">{s.title}</h3>
            <p className="workflow-panel__dim mt-2 leading-relaxed">{s.text}</p>
          </li>
        ))}
      </ol>

      <p className="workflow-panel__dim mt-8 text-[13px]">
        One example of a tailored system, not a promised outcome.
      </p>
    </MotionReveal>
  );
}

export default function Approach() {
  return (
    <section id="approach" className="relative scroll-mt-24 px-6 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          index="01"
          label="Approach"
          meta="Strategy sessions · Workflow mapping"
          titleA="Start with the work."
          titleB="Find the right use for AI."
          sub="We identify operational bottlenecks, connect disconnected business systems and implement intelligent solutions that improve efficiency, revenue generation and business&nbsp;growth."
        />

        <MotionReveal
          as="ol"
          stagger={STAGGER.card}
          className="mt-16 grid gap-10 md:grid-cols-3 md:gap-12"
        >
          {APPROACH_STEPS.map((s, i) => (
            <MotionRevealItem as="li" key={s.title} className="border-t border-[var(--border-strong)] pt-6">
              <span className="font-mono text-[11px] tabular-nums tracking-[0.12em] text-[var(--text-muted)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3
                className="mt-4 font-display font-semibold text-[var(--text-primary)]"
                style={{ fontSize: "1.5rem", letterSpacing: "-0.02em", lineHeight: 1.15 }}
              >
                {s.title}
              </h3>
              <p className="mt-3 max-w-[38ch] leading-relaxed text-[var(--text-secondary)]">
                {s.text}
              </p>
            </MotionRevealItem>
          ))}
        </MotionReveal>

        <div className="mt-16">
          <ExampleWorkflow />
        </div>

        <div className="mt-10">
          <ArrowFillLink to="/approach">See the full approach</ArrowFillLink>
        </div>
      </div>
    </section>
  );
}
