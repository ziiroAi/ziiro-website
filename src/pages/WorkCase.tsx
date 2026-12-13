import { Link, useLocation } from "react-router-dom";

import SEO from "@/shared/components/SEO";
import MotionReveal from "@/shared/motion/MotionReveal";
import NotFound from "@/pages/NotFound";
import ClosingAsk from "@/features/work/ClosingAsk";
import SystemDiagram from "@/features/work/SystemDiagram";
import { diagramFor } from "@/features/work/entities/diagrams";
import {
  CASES,
  WORK_DISCLAIMER,
  caseBySlug,
  workPath,
  type Block,
} from "@/features/work/entities/cases";

/**
 * One case study at /work/:slug, opened from a row in the work list.
 *
 * Laid out as a document: the section's name in a narrow left column, its
 * text at a reading measure on the right, so the page can be scanned by its
 * headings and read by its paragraphs. The content is the work catalog's own
 * wording (features/work/entities/cases.ts).
 */

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case "p":
      return <p className="max-w-[68ch] leading-relaxed text-[var(--text-secondary)]">{block.text}</p>;

    case "note":
      return <p className="max-w-[68ch] text-[13px] italic leading-relaxed text-[var(--text-muted)]">{block.text}</p>;

    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag className="max-w-[68ch] space-y-5">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-4 leading-relaxed">
              {block.ordered ? (
                <span className="mt-[3px] w-6 shrink-0 font-mono text-[12px] tabular-nums text-[var(--text-muted)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
              ) : (
                <span aria-hidden="true" className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--text-primary)]" />
              )}
              <span className="text-[var(--text-secondary)]">
                {item.title && (
                  <strong className="font-semibold text-[var(--text-primary)]">{item.title} </strong>
                )}
                {item.text}
              </span>
            </li>
          ))}
        </Tag>
      );
    }

    case "flow":
      return (
        <ol className="grid gap-px overflow-hidden rounded-[0.35rem] border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
          {block.steps.map((s, i) => (
            <li key={s.name} className="bg-[var(--surface)] px-5 py-5">
              <span className="font-mono text-[11px] tabular-nums tracking-[0.12em] text-[var(--text-muted)]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-2 font-semibold text-[var(--text-primary)]">{s.name}</p>
              <p className="mt-1 text-[14px] leading-snug text-[var(--text-secondary)]">{s.text}</p>
            </li>
          ))}
        </ol>
      );

    case "table":
      return (
        <div className="-mx-6 overflow-x-auto px-6 md:mx-0 md:px-0">
          <table className="case-table min-w-[560px]">
            <thead>
              <tr>
                {block.head.map((h, i) => (
                  <th key={i} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export default function WorkCase() {
  // Read from the location rather than useParams: this page is also rendered
  // directly by the SSG entry, outside a matched <Route> (same as Watch).
  const { pathname } = useLocation();
  const slug = pathname.split("/").filter(Boolean).pop();
  const study = caseBySlug(slug);

  if (!study) return <NotFound />;

  const diagram = diagramFor(study.slug);
  const index = CASES.indexOf(study);
  const next = CASES[(index + 1) % CASES.length];
  const path = workPath(study.slug);
  // The catalog dates four of the six; the two designs carry a description
  // after the stage instead, which the stage tag and title already say.
  const detail = study.period.split(" · ")[1] ?? "";
  const when = /\d{4}/.test(detail) ? detail : "";

  return (
    <div className="relative">
      <SEO
        title={`${study.title}: ${study.sector}, ${study.place}`}
        description={`${study.stage}. ${study.problem} ${study.system}`}
        canonical={path}
        breadcrumb={[
          { name: "Home", path: "/" },
          { name: "Work examples", path: "/work" },
          { name: study.title, path },
        ]}
      />

      <article>
        <header className="clears-nav-page px-6 pb-14 md:px-10 md:pb-24">
          <MotionReveal className="mx-auto max-w-7xl">
            <Link
              to="/work"
              className="inline-flex min-h-[44px] items-center gap-2 text-[13px] font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:text-[var(--text-primary)]"
            >
              <svg aria-hidden="true" width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 7.5H3M6.6 3.9 3 7.5l3.6 3.6" />
              </svg>
              All work examples
            </Link>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
              <span className="stage-tag">{study.stage}</span>
              <p className="text-[13px] text-[var(--text-secondary)]">
                {study.sector} · {study.place}
              </p>
            </div>

            <h1
              className="mt-6 max-w-4xl font-display font-semibold text-[var(--text-primary)]"
              style={{
                fontSize: "clamp(2.3rem, 5vw, 4.3rem)",
                letterSpacing: "-0.03em",
                lineHeight: 1.04,
              }}
            >
              {study.title}
            </h1>
            <p className="mt-4 text-lg text-[var(--text-secondary)]">
              {study.heading}
              {when ? `, ${when}` : ""}.
            </p>

            <dl className="mt-12 grid gap-px overflow-hidden rounded-[0.35rem] border border-[var(--border)] bg-[var(--border)] md:grid-cols-2">
              <div className="bg-[var(--surface)] px-6 py-6">
                <dt className="text-[13px] font-medium text-[var(--text-muted)]">The problem</dt>
                <dd className="mt-2 text-lg leading-snug text-[var(--text-primary)]">{study.problem}</dd>
              </div>
              <div className="bg-[var(--surface)] px-6 py-6">
                <dt className="text-[13px] font-medium text-[var(--text-muted)]">The system</dt>
                <dd className="mt-2 text-lg leading-snug text-[var(--text-primary)]">{study.system}</dd>
              </div>
            </dl>
          </MotionReveal>
        </header>

        {/* The system, drawn: the case's architecture with one piece of work
            walking it (features/work/SystemDiagram). Labelled by what it
            shows, built or designed, so a design never reads as shipped. */}
        {diagram && (
          // A forest band (W43 direction B): the diagram is the case's
          // evidence. It followed the header with no top padding, so the band
          // adds the same air above as below.
          <section
            aria-labelledby="system-drawn"
            data-surface="forest"
            className="band-forest px-6 py-16 md:px-10 md:py-24"
          >
            <div className="mx-auto max-w-7xl rounded-[0.35rem] border border-[var(--border)] px-5 py-8 md:px-10 md:py-10">
              <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-5">
                <div className="max-w-2xl">
                  <p className="text-[13px] font-medium text-[var(--text-secondary)]">
                    The system, drawn · {diagram.mode}
                  </p>
                  <h2
                    id="system-drawn"
                    className="mt-3 font-display font-semibold text-balance text-[var(--text-primary)]"
                    style={{ fontSize: "clamp(1.5rem, 2.6vw, 2rem)", letterSpacing: "-0.02em", lineHeight: 1.12 }}
                  >
                    {diagram.title}
                  </h2>
                  <p className="mt-3 leading-relaxed text-[var(--text-secondary)]">{diagram.caption}</p>
                </div>
                <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-[12px] text-[var(--text-secondary)]" aria-label="Key">
                  <li className="flex items-center gap-2"><span className="sd-key sd-key--step" />The system</li>
                  <li className="flex items-center gap-2"><span className="sd-key sd-key--person" />A person decides</li>
                  <li className="flex items-center gap-2"><span className="sd-key sd-key--record" />The record</li>
                  <li className="flex items-center gap-2"><span className="sd-key sd-key--io" />In and out</li>
                </ul>
              </div>
              <div className="mt-10">
                <SystemDiagram diagram={diagram} />
              </div>
            </div>
          </section>
        )}

        <div className="px-6 md:px-10">
          <div className="mx-auto max-w-7xl">
            {study.sections.map((section, i) => (
              <MotionReveal
                as="section"
                key={section.title}
                // The first section's hairline would sit on the band's own
                // edge, where it only thickens it, so it goes when a band is
                // there.
                className={`grid gap-6 ${
                  i === 0 && diagram ? "" : "border-t border-[var(--border)]"
                } py-12 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-16 md:py-14`}
              >
                <h2
                  className="font-display font-semibold text-[var(--text-primary)]"
                  style={{ fontSize: "1.35rem", letterSpacing: "-0.015em", lineHeight: 1.2 }}
                >
                  {section.title}
                </h2>
                <div className="min-w-0 space-y-7">
                  {section.blocks.map((block, i) => (
                    <BlockView key={i} block={block} />
                  ))}
                </div>
              </MotionReveal>
            ))}

            <p className="border-t border-[var(--border)] pt-6 text-[13px] leading-relaxed text-[var(--text-muted)]">
              {WORK_DISCLAIMER}
              {study.hasClient ? " Client names are withheld." : ""}
            </p>

            <Link
              to={workPath(next.slug)}
              className="work-row group mt-14 flex flex-col gap-2 border border-[var(--border)] px-6 py-7 md:flex-row md:items-center md:justify-between"
            >
              <span>
                <span className="block text-[13px] text-[var(--text-secondary)]">
                  Next example · {next.sector} · {next.place}
                </span>
                <span className="mt-1 block text-xl font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                  {next.title}
                </span>
              </span>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className="work-row__arrow text-[var(--text-primary)]">
                <path d="M3 7.5h9M8.4 3.9 12 7.5l-3.6 3.6" />
              </svg>
            </Link>
          </div>
        </div>
      </article>

      <ClosingAsk />
    </div>
  );
}
