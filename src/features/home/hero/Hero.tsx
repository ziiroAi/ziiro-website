import { Fragment, useEffect, useRef } from "react";
import { createTimeline } from "animejs";

import { HEADLINE_LINE_GAP } from "@/shared/components/SplitHeadline";
import HeroActions from "./HeroActions";
import ScrollIndicator from "./ScrollIndicator";
import HeroStage from "./stage/HeroStage";
import { DEPARTMENTS } from "./orbit";
import {
  EYEBROW,
  HEADLINE_LEAD,
  HEADLINE_TAIL,
  SUPPORT,
  TRUST,
} from "./heroContent";
import HERO_COPY_CSS from "./hero-copy.css?inline";

/**
 * The homepage opener, "Core Brain". The right half, the frame and the strip
 * are built to the owner's reference picture (a 1536x1024 composition); the
 * left column is main's, carrying the owner's revenue-leak copy
 * (heroContent.ts).
 *
 * On desktop the hero takes the picture's verticals: every size is a
 * reference pixel times one unit (`--u` in index.css), measured from the
 * navbar's bottom edge, and the 941u below it are fitted to the rest of the
 * viewport. Horizontally the hero spans the full window. The column, the
 * strip and the bar's logo share one left edge (the bar's gutter), and the
 * stage is the right-hand half, with the brain centred in it. The column is
 * centred in the band under the bar. Narrower or portrait screens get a
 * stacked layout: the copy, then the stage, then the strip.
 *
 * The old WebGL orb ("Your AI" and the cycling role word) is retired from
 * here (git history has it). The roles the orb cycled now travel round the
 * brain, one per department, in the stage. The scroll cue is back, centred in
 * the strip's row on desktop.
 *
 * THE H1 AND THE BRAIN ARE NEVER HIDDEN. One of them is the LCP element
 * (usually the brain image), and anything hidden behind an
 * entrance animation paints late and drags LCP with it. Everything else in
 * the column rises in behind the h1; the orbit fades in over the brain.
 * Hiding sits behind the `js` class set in
 * index.html, so the prerendered page reads in full without JavaScript, and
 * under reduced motion nothing hides at all.
 */

/** Two digits, the way the reference sets every count in the strip. */
const pad2 = (n: number) => String(n).padStart(2, "0");

/**
 * A " · "-separated line with room around each dot, which wraps only at a dot. The separator keeps its
 * plain spaces inside the span, so the text node still reads "a · b" to a
 * crawler and a screen reader; the extra room is padding, not characters.
 */
function Separated({ text }: { text: string }) {
  const parts = text.split(" · ");
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={part}>
          {i > 0 && <span className="cb-sep"> · </span>}
          <span className="cb-seg">{part}</span>
        </Fragment>
      ))}
    </>
  );
}

const STRIP_LEFT = `[ ${pad2(DEPARTMENTS.length)} departments ]`;
const STRIP_RIGHT = "Audit · Map · System · Control";

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);

  /**
   * `--vw`: the page width WITHOUT a classic scrollbar. The hero sizes itself
   * in `--u`, a fraction of the width, and sizes the brain's loop from the
   * right half's width; `100vw` counts the scrollbar on Windows, which would
   * push the right-hand labels ~15px under it. On macOS the two are equal,
   * and `100vw` is the pre-hydration fallback in index.css. Only this hero
   * reads it, so the hero publishes it (it used to come from the navbar).
   */
  useEffect(() => {
    const root = document.documentElement;
    const publish = () => root.style.setProperty("--vw", `${root.clientWidth}px`);
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(root);
    return () => {
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // Nothing is hidden under this preference (index.css), so there is
    // nothing to reveal.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const q = (sel: string) => root.querySelectorAll<HTMLElement>(sel);
    const rise = { opacity: [0, 1], y: [10, 0], duration: 620 };

    // Short on purpose: the brain turns and the departments flow for as long as
    // the hero is on screen, and a long entrance on top of that is a third
    // thing moving. Everything is in by ~1.1s.
    const tl = createTimeline({ defaults: { ease: "out(3)" } });
    tl.add(q("[data-hero-eyebrow]"), rise, 0)
      .add(q("[data-hero-stage-fade]"), { opacity: [0, 1], duration: 900, ease: "out(2)" }, 120)
      .add(q("[data-hero-support]"), rise, 180)
      .add(q("[data-hero-actions]"), rise, 280)
      .add(q("[data-hero-trust]"), rise, 380)
      .add(q("[data-hero-strip]"), { opacity: [0, 1], duration: 620 }, 460)
      .add(q("[data-hero-scroll-slot]"), { opacity: [0, 1], duration: 700 }, 560);

    return () => {
      tl.cancel();
    };
  }, []);

  return (
    <section ref={rootRef} className="cb-hero" aria-labelledby="hero-heading">
      {/* The column's measure and the headline's size for this copy
          (hero-copy.css). Inline, so the prerendered page sets the headline
          at its final size from the first paint: Home is a lazy chunk, and
          an imported sheet would arrive after it. Outside the column, whose
          children the orbit measures. */}
      <style dangerouslySetInnerHTML={{ __html: HERO_COPY_CSS }} />
      <div className="cb-comp">
        {/* ── Left: the argument ─────────────────────────────────────────────
            main's column: a mono descriptor, the two-tone Helvetica h1, the
            grey support, the two pills and the Space Mono trust line.
            index.css places the column (and, on desktop, centres it in the
            band under the bar) and sets main's type; hero-copy.css gives the
            column its width beside the brain and sizes the headline for this
            copy. Margins are main's. */}
        <div className="cb-copy relative z-[2] flex flex-col items-start text-left">
          {/* The descriptor: the owner's positioning line, set like the page's
              other mono labels (THE FILM's, the tool strip's): 11px bold caps,
              0.25em tracking, the label grey. It was an outlined pill while it
              held three words; at 96 characters it wraps, and a pill that
              wraps reads as a blob, so it is a bare line with room between its
              lines. The caps are CSS, so crawlers and screen readers get the
              sentence as written. */}
          <p
            data-hero="eyebrow"
            data-hero-reveal
            data-hero-eyebrow
            className="cb-descriptor font-mono text-[11px] font-bold uppercase leading-[1.75] tracking-[0.25em] text-[var(--text-secondary)]"
          >
            {EYEBROW}
          </p>

          {/* One h1, one sentence in two tones of one family: the lead (the
              loss) in ink, the tail (where it happens) in grey.
              HEADLINE_LINE_GAP is a real character between the block lines,
              so the accessible and indexed text reads "Stop losing customers
              between the first enquiry and the final sale." rather than
              running the halves together; block layout discards it on screen.
              index.css sets its weight, tones and tracking (`.cb-h1`): main's
              medium Helvetica when the hero stacks, and the r8 mockup's bold
              beside the brain, the tail a grey that deepens towards its end.
              hero-copy.css sets its size for this sentence: three lines beside
              the brain ("Stop losing customers" / "between the first enquiry"
              / "and the final sale."), four on a phone, each half balanced so
              no line is left holding one word.
              Neither line carries a reveal hook: the h1 is NEVER hidden,
              because it can be the page's LCP element. */}
          <h1 id="hero-heading" data-hero="h1" className="cb-h1 mt-6 md:mt-7">
            <span className="cb-h1-lead block font-display">{HEADLINE_LEAD}</span>
            {HEADLINE_LINE_GAP}
            <span className="cb-h1-tail block font-display">{HEADLINE_TAIL}</span>
          </h1>

          <p
            data-hero="support"
            data-hero-reveal
            data-hero-support
            className="cb-support mt-5 max-w-[46ch] text-[15px] leading-relaxed md:mt-6 md:text-[16px]"
            style={{ color: "var(--text-secondary)" }}
          >
            {/* "AI-powered" never breaks at its hyphen: the word is wrapped
                here, so the copy stays plain text. A sentence without it
                renders whole. */}
            {SUPPORT.split("AI-powered").map((part, i) => (
              <Fragment key={i}>
                {i > 0 && <span className="whitespace-nowrap">AI-powered</span>}
                {part}
              </Fragment>
            ))}
          </p>

          <div className="mt-7 md:mt-8">
            <HeroActions />
          </div>

          <p
            data-hero="footnote"
            data-hero-reveal
            data-hero-trust
            className="mt-6 font-mono text-[10px] uppercase md:mt-7"
            // main's spacing, so no extra room around the dots: Separated only
            // keeps each phrase whole, so a phone wraps at a dot and never
            // inside "YOU KEEP THE ROADMAP".
            style={{
              letterSpacing: "0.24em",
              color: "var(--text-secondary)",
              ["--cb-sep-pad" as string]: "0",
            }}
          >
            <Separated text={TRUST} />
          </p>
        </div>

        {/* ── Right: the brain and its departments ─────────────────────── */}
        <HeroStage />

        {/* ── The strip along the bottom ──────────────────────────────────── */}
        <div data-hero-reveal data-hero-strip className="cb-strip relative z-[2]">
          {/* Space Mono, the trust line's face: two different monos stacked
              one above the other would read as a mistake. */}
          <p
            data-hero="strip-left"
            className="cb-strip-text cb-strip-left font-mono"
            style={{ color: "var(--cb-ink-500)" }}
          >
            {STRIP_LEFT}
          </p>
          <p
            data-hero="strip-right"
            className="cb-strip-text cb-strip-right font-mono"
            style={{ color: "var(--cb-muted)" }}
          >
            <Separated text={STRIP_RIGHT} />
          </p>
        </div>

        {/* The scroll cue, centred in the strip's row, between its two ends.
            Desktop only (index.css): stacked, the strip closes the hero and
            the page plainly carries on under it. The slot takes the entrance,
            so the cue's own opacity is free to follow the scroll. */}
        <div data-hero-reveal data-hero-scroll-slot className="cb-scroll">
          <ScrollIndicator />
        </div>
      </div>
    </section>
  );
}
