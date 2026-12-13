import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import ZiiroMark from "@/shared/ui/ziiro-mark";
import { CSS_EASE, DURATION } from "@/shared/motion/tokens";
import { scrollTo } from "@/shared/motion/SmoothScroll";

/**
 * Site navigation, built to the measured reference.
 *
 * The bar is fixed and fully transparent AT THE TOP of a page, which is what
 * makes it read as part of the page rather than as a strip stuck over it. It
 * is not transparent all the way down: as the reader scrolls, a restrained
 * glass surface fades in behind it, because once real content is moving under
 * the bar the links have to stay readable against it.
 *
 * THIS NOTE USED TO SAY THE OPPOSITE, and the history is worth keeping. The
 * human asked for "no blur animation overall", it was read as "remove the
 * blur", and the blur was deleted. They had actually meant they could not SEE
 * it, and the reason was a build defect: Vite's CSS minifier was collapsing
 * the standard and prefixed properties, so production shipped only one of them
 * and the effect was dead on the live site while working in dev. That is fixed
 * now, and the built CSS carries both `-webkit-backdrop-filter` and
 * `backdrop-filter`. Anything added here that uses backdrop-filter must be
 * verified against the BUILT output, not the dev server, because that is
 * exactly how this shipped broken the first time.
 *
 * The surface is two restrained parts and no more: a 20px blur and a thin wash
 * of the page's own ground so contrast actually drops behind the links. Both
 * fade in together on the same scroll progress. It is not a glass card and
 * must not become one.
 *
 * THERE IS NO HAIRLINE. A third part used to sit here, a 1px edge on the bar's
 * bottom added for review item 13's "fine border". The human saw it on the page
 * and asked for it gone, with the blur alone doing the separating, so it was
 * removed rather than hidden. Checked against the BUILT output with body copy,
 * a heading and the dot-art particle field scrolled under the bar: the blur
 * carries it on its own at 20px.
 *
 * The one place an edge survives is the two accessibility blocks in index.css.
 * Both answer a reader who asked for less transparency or more contrast by
 * turning the backdrop solid and switching the blur OFF, so there the border is
 * the only thing left to define the bar's bottom. Do not remove those with this.
 *
 * The logo pill and the three links are there from the first paint. The call to
 * action is the only thing that arrives later, rising in continuously as the
 * reader leaves the hero rather than snapping in at a threshold.
 */

const LINKS = [
  // December 2026: the repositioning's two words, "Approach" and "Work
  // examples", lead the bar; Who We Are stays as the third. Mission keeps
  // its footer link.
  { label: "Approach", to: "/approach" },
  { label: "Work examples", to: "/work" },
  { label: "Who We Are", to: "/who-we-are" },
  // Three items, and Contact is deliberately not one of them. It was added
  // here briefly when the Book a Call CTA was repointed, on the reasoning that
  // Contact would otherwise leave the header entirely; the human saw the
  // four-item bar and wanted three back. Contact keeps its footer link and its
  // in-body links and is a real page; it simply does not sit in the header.
];

/** The reveal is pinned at 500ms by the measured spec, and there is no 0.5s in
 *  the duration tokens, so it is written out rather than rounded to a token
 *  that would put the mark and the wordmark on different clocks. */
const REVEAL_MS = 500;

/**
 * Geometry lifted off the supplied lockup (the mark followed by "iiro", the
 * mark standing in for the z). In that artwork the mark is 136 units tall, the
 * wordmark's x-height is 101 and the ink-to-ink gap between them is 18, so at a
 * 24px mark the text wants an x-height of 17.8px. Helvetica's x-height is
 * 0.52em, hence 34px. Helvetica Neue stops at Bold, so 700 with a tightened
 * track is as close to the artwork's heavier grotesque as the site's own stack
 * reaches.
 *
 * The pill's inset is a real padding rather than a wider box around the mark,
 * because the mark plus "iiro" has to read as the single word "Ziiro". Dead
 * space inside a square mark box was pushing the letters four pixels clear of
 * the mark and breaking the word in two.
 */
const MARK_PX = 24;
/**
 * 44, not 40, and the reason is touch rather than taste.
 *
 * At 40x40 the logo was the smallest standalone control on the site and sat
 * under the 44px target guidance on both axes. Raising it here is the whole
 * fix, because PILL_INSET below is DERIVED from this number: the inset
 * recomputes from 7 to 9, the pill stays a circle, and the mark stays 24px, so
 * the lockup's measured geometry is untouched.
 *
 * The bar gets 4px taller as a result. Nothing downstream cares any more,
 * because the bar publishes its real height as `--nav-h` and layout reads that
 * instead of assuming 80.
 *
 * The hit area could not be faked here the way it is on the links. This anchor
 * carries `overflow: hidden`, which the wordmark's 0fr-to-1fr reveal depends
 * on, and that clips any pseudo-element used to extend the target past the
 * box. Growing the box was the honest option.
 */
const PILL_PX = 44;
const WORD_PX = 34;
/** Pill inset, left and right, chosen so the resting pill is a circle:
 *  2 borders + 2 insets + the mark = PILL_PX. */
const PILL_INSET = (PILL_PX - 2 - MARK_PX) / 2;
/** Ink to ink, the lockup's own 18/136 of the mark height. */
const WORD_GAP_INK = MARK_PX * (18 / 136);
/** The wordmark's tracking. Named rather than inlined because the trailing
 *  compensation below has to subtract it, and the two going out of step is
 *  what sliced the "o". */
const WORD_TRACK_EM = -0.03;

/** Side bearings, measured off the rendered span at WORD_PX and stored as a
 *  FRACTION OF THE FONT SIZE rather than as pixels. A bearing is a property of
 *  the glyph, so it scales with the type; as a fixed px value it was only ever
 *  correct at one size, and anything that changed WORD_PX would have re-cut the
 *  word. The "i" carries 1.97px of air before its stem at 34px and the "o"
 *  1.29px after its bowl. */
const I_BEARING_EM = 1.97 / 34;
const O_BEARING_EM = 1.29 / 34;

const I_BEARING = I_BEARING_EM * WORD_PX;

/**
 * ── WHY THE TRAILING COMPENSATION IS NOT JUST THE BEARING ──────────────
 *
 * This used to be `marginRight: -O_BEARING`, and it sliced the bowl off the
 * final "o" against the pill's overflow.
 *
 * CSS letter-spacing is added after EVERY character including the last, so the
 * text box already ends WORD_TRACK_EM short of the glyph advance before any
 * margin is applied. Taking the full bearing off on top of that removed the
 * same air twice and then kept going into the ink:
 *
 *   box end = advance + track + margin
 *           = advance - 1.02 - 1.29   = advance - 2.31
 *   ink end = advance - 1.29 (the bearing)
 *   so the box ended 1.02px INSIDE the ink, and overflow:hidden cut it.
 *
 * The compensation is therefore the bearing NET of the tracking already taken,
 * which lands the box edge exactly on the end of the ink. Measured after the
 * fix: left inset 8.00, right inset 8.00, nothing clipped.
 */
const O_TRIM = -(O_BEARING_EM + WORD_TRACK_EM) * WORD_PX;
/** Vertical nudge on the wordmark, in px. Flex centres the 34px line box, which
 *  leaves the letters sitting low against the mark. The anchor that transfers
 *  between typefaces is the baseline: in the lockup the mark's bottom lands on
 *  the wordmark's baseline, a third of a pixel under it at this size, which is
 *  the overshoot a curved form needs to look level with a flat one. Measured
 *  off the rendered pill, that is 1.8px up from where the line box puts it. */
const WORD_SHIFT = -1.8;

/**
 * The reference's call to action is at opacity 0 at the very top, about 0.86
 * with a 1.4px lift one viewport down, and fully seated a little past two.
 * `1 - (1 - p)^3.3` over a span of 2.2 viewports hits all three of those
 * points, and expressing the span in viewports rather than the raw 2000px it
 * was measured at keeps the same feel on a laptop and on a tall monitor.
 */
const CTA_SPAN_VH = 2.2;
const CTA_CURVE = 3.3;
const CTA_LIFT = 10;

/**
 * How far the reader scrolls before the blur behind the bar is fully in, in px.
 *
 * The blur fades in rather than sitting there from the very top, for two
 * reasons. The hero is white space under the header, and blurring white against
 * white cannot produce a visible pixel, so at rest it would be pure cost for no
 * effect. And backdrop-filter is a per-frame GPU job that runs whether or not
 * it changes anything, on the one page that is also running the WebGL orb.
 *
 * 120px is short enough that the blur is already there by the time any real
 * content reaches the bar, and long enough that it arrives as a fade rather
 * than snapping on at a threshold.
 *
 * This ramp is kept under reduced motion, unlike the call to action's lift.
 * The preference is about movement; nothing here moves, and a cross-fade is
 * one of the standard things to reduce movement TO. Popping the blur on at a
 * hard cutoff would be the more jarring of the two.
 */
const BACKDROP_SPAN = 120;

/** Asks the scroll handler for one more measurement after a route change. */
const NAV_REMEASURE = "ziiro:nav-remeasure";

/** The pill and the bar's backing cross-fade when a forest band arrives under
 *  the bar: the same 0.3s the site's universal colour transition uses. */
const surfaceFade = {
  transitionProperty: "background-color, border-color, color",
  transitionDuration: "0.3s",
  transitionTimingFunction: "ease",
};

/** Pointer feedback across the bar. 0.15s is the value the reference uses on
 *  nearly everything that reacts to a cursor, and it is the difference between
 *  chrome that feels attached to the pointer and chrome that lags it. */
const micro = (properties: string) => ({
  transitionProperty: properties,
  transitionDuration: `${DURATION.micro}s`,
  transitionTimingFunction: CSS_EASE.out,
});

export default function Navbar() {
  const { pathname } = useLocation();

  // 0 at the top of the page, 1 once the call to action is fully seated.
  const [ctaProgress, setCtaProgress] = useState(0);
  // 0 at the top of the page, 1 once the blur behind the bar is fully in.
  const [backdropProgress, setBackdropProgress] = useState(0);
  // True while a forest band (W43: `[data-surface="forest"].band-forest`) or
  // the inset workflow panel (`.workflow-panel`) is under the vertical centre
  // of the link row (the bar's middle on desktop; its second line on a
  // phone). The <nav> then carries data-surface="forest" and the theme scope
  // in index.css re-points its links, logo pill, call to action and backing.
  // The
  // panel counts too (W43 wave 2c): on the light home page the light bar's
  // wash over it left the links at 2.1:1 (1.5:1 on a phone). On /approach the
  // panel sits inside a band, so nothing changes there.
  const [onForest, setOnForest] = useState(false);
  const [reduced, setReduced] = useState(false);

  // Three ways in, one open state. Hover covers pointers, focus-visible covers
  // the keyboard, and the pinned flag covers touch, which has no hover at all.
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const revealed = hovered || focused || pinned;

  const navRef = useRef<HTMLElement>(null);
  // The row of three links: the flip is tested on its vertical centre.
  const linksRef = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLAnchorElement>(null);
  // Read once in an effect rather than per event: whether the device can hover
  // decides whether a tap on the logo reveals or navigates.
  const canHover = useRef(true);

  useEffect(() => {
    canHover.current = window.matchMedia("(hover: hover)").matches;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduced(motion.matches);
    syncMotion();
    motion.addEventListener("change", syncMotion);

    let raf = 0;
    const measure = () => {
      raf = 0;
      const span = window.innerHeight * CTA_SPAN_VH;
      const p = span > 0 ? Math.min(Math.max(window.scrollY / span, 0), 1) : 1;
      setCtaProgress(1 - Math.pow(1 - p, CTA_CURVE));
      // Same frame as the call to action, on purpose: a second scroll listener
      // and a second rAF to read the same scrollY would double the work for a
      // value that changes on exactly the same beat.
      setBackdropProgress(
        Math.min(Math.max(window.scrollY / BACKDROP_SPAN, 0), 1),
      );
      // Same frame again. The bands are queried each time rather than cached,
      // because a route change swaps them without a remount of this bar; there
      // are at most two on a page, so the query is a handful of nodes.
      const bar = navRef.current?.getBoundingClientRect();
      if (bar) {
        // The line is the link row's vertical centre, not the bar's (W43 2c
        // R7). On desktop the row is centred in the bar, so both are 42px.
        // On a phone the row is the bar's second line (64-108px) and sits
        // wholly below the bar's middle (58px), so a band covered the links
        // for ~45px of scroll under a light bar before it flipped.
        const row = linksRef.current?.getBoundingClientRect();
        const line = row && row.height > 0
          ? row.top + row.height / 2
          : bar.top + bar.height / 2;
        let over = false;
        for (const band of document.querySelectorAll<HTMLElement>(
          '[data-surface="forest"].band-forest, .workflow-panel',
        )) {
          const r = band.getBoundingClientRect();
          if (r.top <= line && r.bottom > line) {
            over = true;
            break;
          }
        }
        setOnForest(over);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // A new route mounts its bands without a scroll event (and a lazy page a
    // moment later), so look again once the page has had a chance to land.
    window.addEventListener(NAV_REMEASURE, onScroll);
    return () => {
      motion.removeEventListener("change", syncMotion);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener(NAV_REMEASURE, onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const ping = () => window.dispatchEvent(new Event(NAV_REMEASURE));
    ping();
    const late = window.setTimeout(ping, 400);
    return () => window.clearTimeout(late);
  }, [pathname]);

  // A pill left open by a tap closes on anything that happens outside it, or on
  // Escape. Pointer and keyboard reveals put themselves away on their own.
  useEffect(() => {
    if (!pinned) return;

    const onDown = (e: PointerEvent) => {
      if (logo.current && !logo.current.contains(e.target as Node)) {
        setPinned(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPinned(false);
    };

    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [pinned]);

  useEffect(() => {
    setPinned(false);
  }, [pathname]);

  /**
   * ── THE BAR PUBLISHES ITS OWN HEIGHT AS `--nav-h` ─────────────────────
   *
   * At 390 the three links do not fit beside the logo, so they wrap onto a
   * second row and this bar becomes 112px tall instead of 80. Nothing
   * downstream knew that. The hero reserved a fixed 96px of top padding,
   * which clears an 80px bar and not a 112px one, so on the home page the
   * eyebrow pill sat inside the navbar and underneath the wrapped links.
   *
   * Any fixed number here would be wrong again the moment the bar changes:
   * a fourth link, a longer word, a larger tap target, a different font all
   * move it. So the bar measures itself and writes the result to the root
   * element, and layout that has to clear the header reads `--nav-h` instead
   * of guessing. See `.clears-nav` in index.css.
   *
   * ResizeObserver rather than a resize listener, because the height changes
   * when the links WRAP, which is a layout event and not necessarily a
   * viewport one: a font finishing loading re-wraps the row at a viewport
   * width that never changed.
   *
   * This is layout, not decoration, so it must not wait for the blur or the
   * reveal. It runs on mount and writes a real number before first paint of
   * anything that depends on it.
   */
  useEffect(() => {
    const bar = navRef.current;
    if (!bar) return;
    const publish = () => {
      const h = Math.round(bar.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty("--nav-h", `${h}px`);
    };
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(bar);
    return () => {
      ro.disconnect();
    };
  }, []);

  /**
   * Reduced motion gets the end state, not a slower version of the movement:
   * the call to action simply appears once the reader is properly into the
   * page, with no lift and no fade.
   */
  const ctaOpacity = reduced ? (ctaProgress > 0.5 ? 1 : 0) : ctaProgress;
  const ctaLift = reduced ? 0 : -CTA_LIFT * (1 - ctaProgress);
  // Below this it is invisible anyway, and an invisible link that still takes
  // clicks and still answers a screen reader is a trap sitting over the hero.
  const ctaIdle = ctaOpacity < 0.02;

  const reveal = (property: string) => ({
    transitionProperty: property,
    transitionDuration: reduced ? "0s" : `${REVEAL_MS}ms`,
    transitionTimingFunction: CSS_EASE.outSoft,
  });

  return (
    <nav
      ref={navRef}
      data-surface={onForest ? "forest" : undefined}
      className="fixed left-0 right-0 top-0 z-50 py-5"
    >
      {/* The progressive blur, and the only thing in this bar that is not a
          control. It is first so it paints behind everything below it, and
          aria-hidden because it is a surface, not content.

          Hidden outright while it is invisible rather than left at opacity 0:
          a backdrop-filter at zero opacity can still cost a compositor pass,
          and the top of the page is exactly where the homepage is busiest. */}
      <div
        className="site-nav-backdrop"
        aria-hidden="true"
        style={{
          opacity: backdropProgress,
          visibility: backdropProgress < 0.02 ? "hidden" : "visible",
        }}
      />
      {/* There is no hairline under the bar. A `.site-nav-edge` div used to sit
          here on the same scroll progress as the band above, and the blur does
          the separating alone now. `backdropProgress` stays because it drives
          that band; it was never the edge's own. The two accessibility blocks
          in index.css still draw a real border-bottom, and must: they switch
          the blur off, so there they are the only thing defining the edge. */}

      <div className="relative mx-auto flex w-full flex-wrap items-center justify-between px-6 md:px-10">
        {/* ─── The logo pill ───────────────────────────────────────────────
            At rest it is a circle holding just the mark. On hover, on
            focus-visible, or on a tap where there is no hover to be had, the
            mark turns and the pill opens to the right to let the name out.
            The wordmark is "iiro" rather than "ziiro": the mark is the z. */}
        <Link
          ref={logo}
          to="/"
          aria-label="Ziiro home"
          onMouseEnter={() => canHover.current && setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocus={(e) => {
            if (e.currentTarget.matches(":focus-visible")) setFocused(true);
          }}
          onBlur={() => setFocused(false)}
          onClick={(e) => {
            // A modified or non-primary click is the reader asking for a new
            // tab, and an unconditional preventDefault swallows it silently.
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            if (e.button !== 0) return;
            // Touch never gets the hover reveal, so there the first tap spends
            // itself opening the pill and the second one follows the link.
            // Pointer devices have already seen the reveal by the time they
            // click, so their click navigates, which is what the link is for.
            if (!canHover.current && !pinned) {
              e.preventDefault();
              setPinned(true);
              return;
            }
            // Clicking home while already home is a no-op for the router, so
            // nothing at all happened here before. Lenis gives it the same
            // eased return the rest of the page scrolls with.
            if (pathname !== "/") return;
            e.preventDefault();
            scrollTo(0);
          }}
          className="inline-flex shrink-0 items-center overflow-hidden rounded-full text-[var(--text-primary)]"
          style={{
            height: PILL_PX,
            paddingLeft: PILL_INSET,
            paddingRight: PILL_INSET,
            border: "1px solid var(--border)",
            background: "var(--background)",
            // Cross-fades with the bar when a band arrives under it.
            ...surfaceFade,
          }}
        >
          <span
            className="flex shrink-0 items-center justify-center"
            style={{
              width: MARK_PX,
              height: MARK_PX,
              // The mark is its own 180-degree rotation, so the turn lands back
              // on the shape it started from. The movement is the gesture; the
              // resting silhouette never changes.
              transform: revealed ? "rotate(180deg)" : "rotate(0deg)",
              ...reveal("transform"),
            }}
          >
            <ZiiroMark style={{ height: MARK_PX }} />
          </span>

          {/* 0fr to 1fr is what widens the pill: it resolves to the wordmark's
              own width with no measured pixel value to go stale, and the pill's
              overflow clips whatever has not been let out yet. */}
          <span
            style={{
              display: "grid",
              gridTemplateColumns: revealed ? "1fr" : "0fr",
              ...reveal("grid-template-columns"),
            }}
          >
            <span style={{ minWidth: 0, overflow: "hidden" }}>
              <span
                aria-hidden="true"
                className="block font-display font-bold"
                style={{
                  fontSize: WORD_PX,
                  lineHeight: 1,
                  letterSpacing: `${WORD_TRACK_EM}em`,
                  whiteSpace: "nowrap",
                  paddingLeft: WORD_GAP_INK - I_BEARING,
                  // The pill's own inset supplies the space on the right; this
                  // only cancels what is left of the "o"'s side bearing after
                  // the tracking has already taken part of it, so the ink sits
                  // the same distance from the edge as the mark does on the
                  // left. See O_TRIM for why it is not the whole bearing.
                  marginRight: O_TRIM,
                  // Optical, not box, centring: the mark is a symmetric form
                  // read from its middle, the word from the band between its
                  // x-height and its baseline, so centring the two boxes leaves
                  // the word low. See WORD_SHIFT for where the number comes
                  // from and why the baseline is the anchor.
                  transform: revealed
                    ? `translate(0, ${WORD_SHIFT}px)`
                    : `translate(-16px, ${WORD_SHIFT}px)`,
                  opacity: revealed ? 1 : 0,
                  ...reveal("transform, opacity"),
                }}
              >
                iiro
              </span>
            </span>
          </span>
        </Link>

        {/* ─── Centre: the three links ─────────────────────────────────────
            From sm up they are absolutely centred, so they sit on the page's
            axis rather than in whatever space is left between the pill and the
            call to action, which changes width as the reader scrolls.

            Below sm there is no room for all three on the pill's line, so they
            wrap to their own centred row underneath. One element either way:
            rendering a second copy for small screens would put every link in
            the document twice.

            `-my-3 py-3` takes each link from 36px to a 44px tap target and
            hands the padding straight back to the layout, so the row's
            occupied height is the 20px of ink it always was. `leading-5` is
            the last half-pixel: 13px text rides a 19.5px line by default,
            which lands the padded box on 43.5 and just under the target. */}
        <div ref={linksRef} className="order-3 mt-3 flex w-full items-center justify-center gap-6 sm:absolute sm:left-1/2 sm:top-1/2 sm:mt-0 sm:w-auto sm:-translate-x-1/2 sm:-translate-y-1/2 sm:gap-7 xl:gap-9">
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              aria-current={pathname === link.to ? "page" : undefined}
              className={`-my-3 whitespace-nowrap py-3 text-[13px] leading-5 tracking-wide hover:text-[var(--text-primary)] ${
                pathname === link.to
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)]"
              }`}
              style={micro("color")}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* ─── Right: the call to action ─────────────────────────────────
            Two elements, and the split is the point. The wrapper carries the
            scroll-driven state; the link carries the pointer-driven state.

            They used to be one element, and that element had BOTH an opacity
            recomputed on every scroll frame and a 0.15s transition on opacity.
            A transition retargeted every frame does not track its input, it
            chases it: measured from a standing start, the button sat at 0 for
            three frames and then eased 0.33, 0.53, 0.68, 0.79, 0.87, 0.93,
            0.96 while the scroll position had already arrived. Scroll is the
            reader's gesture here, so the rule that applies is that a
            gesture-driven value animates from where it actually is and can be
            reversed at any moment. A transition can do neither: reverse the
            scroll mid-fade and it restarts toward the new target from wherever
            the easing curve had got to.

            So the wrapper has no transition at all at full motion, and the
            opacity is simply the scroll position. Under reduced motion the
            progress is deliberately binary (see ctaOpacity), and a bare
            binary flip is a hard cut, so that case gets a cross-fade instead:
            the preference asks for a gentler equivalent, not for nothing.

            The link keeps its own opacity transition, which is now only ever
            driving the hover. Before the split the two shared one declaration
            and could not be tuned apart. */}
        <div
          className="flex items-center"
          style={{
            opacity: ctaOpacity,
            transform: `translateY(${ctaLift}px)`,
            visibility: ctaIdle ? "hidden" : "visible",
            pointerEvents: ctaIdle ? "none" : undefined,
            ...(reduced
              ? {
                  transitionProperty: "opacity",
                  transitionDuration: `${DURATION.swap}s`,
                  transitionTimingFunction: CSS_EASE.out,
                }
              : null),
          }}
        >
          <Link
            to="/book-a-call"
            data-reveal
            tabIndex={ctaIdle ? -1 : undefined}
            aria-hidden={ctaIdle || undefined}
            // `min-h-[44px]`: this measured 123x36, under the touch guidance on
            // its short axis. The padding stays as it was and the minimum does
            // the work, so the pill keeps its proportions and simply stops
            // being too short to hit. Same idiom the rest of the site uses.
            className="flex min-h-[44px] items-center rounded-full bg-[var(--text-primary)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wide text-[var(--background)] hover:opacity-90"
            // Opacity for the hover; colour and ground for the cross-fade
            // over a forest band, on the bar's 0.3s.
            style={{
              transitionProperty: "opacity, color, background-color",
              transitionDuration: `${DURATION.micro}s, 0.3s, 0.3s`,
              transitionTimingFunction: CSS_EASE.out,
            }}
          >
            Book a Call
          </Link>
        </div>
      </div>
    </nav>
  );
}
