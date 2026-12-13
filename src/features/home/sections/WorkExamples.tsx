import SectionHeader from "@/shared/ui/section-header";
import WorkList from "@/features/work/WorkList";

/**
 * Selected work, from the December 2026 catalog. Each row opens its case
 * study. The same list is the body of /work.
 */
export default function WorkExamples() {
  return (
    <section id="work" className="relative scroll-mt-24 px-6 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          index="02"
          label="Work examples"
          meta="December 2026 catalog"
          titleA="Systems shaped around"
          titleB="different kinds of work."
          sub="These anonymous examples are shown at their recorded stage: audit, system design, build or prototype."
        />
        <div className="mt-14">
          <WorkList />
        </div>
      </div>
    </section>
  );
}
