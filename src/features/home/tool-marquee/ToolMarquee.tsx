/**
 * The Home page's tool logo strip: a calm, endless row of the tools Ziiro builds with. The motion is CSS only
 * (tool-marquee.css, imported by funnel/flow/flow.css so the entry stylesheet carries it and the prerendered "/"
 * paints it styled): the track holds the set
 * twice and slides left by exactly one set, so the seam never shows. The second set is aria-hidden with empty
 * alts, so a screen reader meets each tool once. The heading names tools, never a partnership.
 */
import { useId, type CSSProperties } from "react";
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
      <h2 id={headingId} className="tm-heading">Tools we build with</h2>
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
