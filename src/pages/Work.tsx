import SEO from "@/shared/components/SEO";
import MotionReveal from "@/shared/motion/MotionReveal";
import WorkList from "@/features/work/WorkList";
import ClosingAsk from "@/features/work/ClosingAsk";

/**
 * /work: every work example, each opening its case study. Replaces /products,
 * which now redirects here.
 */
export default function Work() {
  return (
    <div className="relative">
      <SEO
        title="Work Examples: Systems Shaped Around Different Kinds of Work"
        description="Anonymous examples of ziiro's work at their recorded stage: audits, system designs, builds and prototypes for sales and operations."
        canonical="/work"
        breadcrumb={[
          { name: "Home", path: "/" },
          { name: "Work examples", path: "/work" },
        ]}
      />

      <header className="clears-nav-page px-6 pb-14 md:px-10">
        <MotionReveal className="mx-auto max-w-7xl">
          <p className="text-[13px] font-medium text-[var(--text-secondary)]">
            Selected work · December 2026 catalog
          </p>
          <h1
            className="mt-6 max-w-4xl font-display font-semibold text-[var(--text-primary)]"
            style={{
              fontSize: "clamp(2.4rem, 5.4vw, 4.6rem)",
              letterSpacing: "-0.03em",
              lineHeight: 1.03,
            }}
          >
            Systems shaped around different kinds of work.
          </h1>
          <p className="mt-6 max-w-xl leading-relaxed text-[var(--text-secondary)]">
            These anonymous examples are shown at their recorded stage: audit,
            system design, build or prototype. Open one to see what we found,
            what we designed or built, and what people still decide.
          </p>
        </MotionReveal>
      </header>

      <section className="px-6 pb-8 md:px-10">
        <div className="mx-auto max-w-7xl">
          <WorkList />
        </div>
      </section>

      <ClosingAsk />
    </div>
  );
}
