/**
 * The Home page's tool logo strip: a calm, endless row of the tools Ziiro builds with, edge to edge of the viewport in
 * the band between the hero's departments strip and THE FILM (pages/Index.tsx). The motion is CSS only
 * (tool-marquee.css): the track holds the set twice and slides left by exactly one set, so the seam never shows. The
 * second set is aria-hidden with empty alts, so a screen reader meets each tool once. No visible heading (the human's
 * call): the section's accessible name says what the logos are, and it names tools, never a partnership.
 */
import type { CSSProperties } from "react";
import TOOL_MARQUEE_CSS from "./tool-marquee.css?inline";
import { TOOLS, type Tool } from "./tools";

interface ToolMarqueeProps {
  tools?: readonly Tool[];
}

export function ToolMarquee({ tools = TOOLS }: ToolMarqueeProps): JSX.Element | null {
  if (tools.length === 0) return null;
  return (
    // --tm-count sets the loop's duration, so the speed stays the same however many tools there are.
    <section className="tm" aria-label="Tools we build with" style={{ "--tm-count": tools.length } as CSSProperties}>
      {/* The stylesheet travels with the strip. Home is a lazy chunk, and the prerendered page links only the entry
          stylesheet, so an imported one would leave the static strip unstyled, every logo at its full viewBox size,
          until the JS arrived. Inline it is in the HTML; EcosystemMap's PAUSE_CSS does the same. */}
      <style dangerouslySetInnerHTML={{ __html: TOOL_MARQUEE_CSS }} />
      <div className="tm-view">
        <div className="tm-track">
          <LogoSet tools={tools} />
          <LogoSet tools={tools} hidden />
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
