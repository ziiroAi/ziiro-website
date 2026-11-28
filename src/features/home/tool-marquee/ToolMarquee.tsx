/**
 * The Home page's tool logo strip: a calm, endless row of the tools Ziiro builds with, in the band between the hero's
 * departments strip and THE FILM (pages/Index.tsx). The motion is CSS only (tool-marquee.css): the track holds the set
 * twice and slides left by exactly one set, so the seam never shows. The second set is aria-hidden with empty
 * alts, so a screen reader meets each tool once. The heading names tools, never a partnership.
 */
import { useId, type CSSProperties } from "react";
import TOOL_MARQUEE_CSS from "./tool-marquee.css?inline";
import { TOOLS, type Tool } from "./tools";

interface ToolMarqueeProps {
  tools?: readonly Tool[];
}

export function ToolMarquee({ tools = TOOLS }: ToolMarqueeProps): JSX.Element | null {
  const headingId = useId();
  if (tools.length === 0) return null;
  return (
    // --tm-count sets the loop's duration, so the speed stays the same however many tools there are.
    <section className="tm" aria-labelledby={headingId} style={{ "--tm-count": tools.length } as CSSProperties}>
      {/* The stylesheet travels with the strip. Home is a lazy chunk, and the prerendered page links only the entry
          stylesheet, so an imported one would leave the static strip unstyled, every logo at its full viewBox size,
          until the JS arrived. Inline it is in the HTML; EcosystemMap's PAUSE_CSS does the same. */}
      <style dangerouslySetInnerHTML={{ __html: TOOL_MARQUEE_CSS }} />
      {/* THE FILM's column (BrandFilm.tsx), so the strip and the film share both edges. */}
      <div className="mx-auto w-full max-w-[1400px] px-6 md:px-10">
        <div className="tm-col mx-auto w-full">
          {/* THE FILM's eyebrow (vsl-player.tsx Frame): a dot, then Space Mono, small, bold, uppercase, wide. */}
          <h2
            id={headingId}
            className="flex items-center gap-3 font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-[var(--text-secondary)]"
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--text-primary)] opacity-70" />
            Tools we build with
          </h2>
          <div className="tm-view">
            <div className="tm-track">
              <LogoSet tools={tools} />
              <LogoSet tools={tools} hidden />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LogoSet({ tools, hidden = false }: { tools: readonly Tool[]; hidden?: boolean }): JSX.Element {
  return (
    <ul className="tm-set" aria-hidden={hidden || undefined}>
      {/* width/height (the viewBox) reserve each logo's box before its file arrives, so a set never changes width and
          -50 % is always exactly one set. Eager, never lazy: a logo scrolling in must already be there. */}
      {tools.map((tool) => (
        <li key={tool.name} className="tm-item">
          <img
            className={tool.tone === "gray" ? "tm-logo is-gray" : "tm-logo"}
            src={tool.src}
            alt={hidden ? "" : tool.name}
            width={tool.width}
            height={tool.height}
            style={tool.scale === undefined ? undefined : ({ "--tm-scale": tool.scale } as CSSProperties)}
            decoding="async"
          />
        </li>
      ))}
    </ul>
  );
}
