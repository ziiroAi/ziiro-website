import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import type { Diagram, DiagramNode, NodeKind } from "./entities/diagrams";

/**
 * A case study's system, drawn, with one piece of work moving through it.
 *
 * MOTION THESIS. The diagram's one authored moment is the work itself: a
 * marker carries a binder, a lead or a task along the real path, and each
 * line draws in behind it as it passes, so by the end of a loop the reader
 * has watched the system get built out of the route the work takes. The
 * marker waits longest at the yellow nodes, which is where a person decides:
 * the pause is the point. Everything else is feedback: a reached node holds
 * its state, a hovered node lights its connections and names itself below.
 *
 * LAYOUT. Boxes are real HTML on a CSS grid (so they wrap, focus and
 * prerender), and the lines are an SVG layer routed between the boxes'
 * measured positions. On a phone the grid is transposed and the lines are
 * routed again from the new measurements; nothing is hand-drawn.
 *
 * BUDGET AND CONTROL. One small SVG and a rAF that runs only while the marker
 * is travelling. Nothing runs off screen, in a hidden tab, while a node is
 * hovered or focused, or when paused. Under reduced motion there is no
 * autoplay and no travelling marker: the reader steps through with the
 * controls and each step still lights its node and its line.
 */

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Geo {
  w: number;
  h: number;
  paths: string[];
  boxes: Record<string, Box>;
}

interface Link {
  edge: number;
  reverse: boolean;
}

const KIND_LABEL: Record<NodeKind, string> = {
  source: "Comes in",
  step: "The system",
  person: "A person decides",
  record: "The record",
  output: "Goes out",
};

/** How long the marker rests at each kind of stop, ms. A person holds it. */
const DWELL: Record<NodeKind, number> = {
  source: 1300,
  step: 1500,
  person: 2600,
  record: 1900,
  output: 1600,
};

/** Keep a line this far in from a box's corner, px. */
const INSET = 14;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const easeInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const centre = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

/**
 * A line from box `a` to box `b`. Side by side, it leaves a's side and
 * enters b's; stacked, it leaves a's top or bottom. Where the two boxes share
 * a band (a node beside a tall record), the line runs straight across the
 * middle of the shared band rather than corner to corner.
 */
function route(a: Box, b: Box): string {
  const xOverlap = a.x < b.x + b.w && b.x < a.x + a.w;
  if (!xOverlap) {
    const right = b.x >= a.x + a.w;
    const sx = right ? a.x + a.w : a.x;
    const ex = right ? b.x : b.x + b.w;
    const top = Math.max(a.y, b.y);
    const bottom = Math.min(a.y + a.h, b.y + b.h);
    let sy: number;
    let ey: number;
    if (bottom - top > INSET) {
      sy = ey = (top + bottom) / 2;
    } else {
      sy = clamp(b.y + b.h / 2, a.y + INSET, a.y + a.h - INSET);
      ey = clamp(a.y + a.h / 2, b.y + INSET, b.y + b.h - INSET);
    }
    const mx = (sx + ex) / 2;
    return `M${sx},${sy} C${mx},${sy} ${mx},${ey} ${ex},${ey}`;
  }
  const down = b.y >= a.y + a.h;
  const sy = down ? a.y + a.h : a.y;
  const ey = down ? b.y : b.y + b.h;
  const left = Math.max(a.x, b.x);
  const right = Math.min(a.x + a.w, b.x + b.w);
  const sx = right - left > INSET * 2 ? (left + right) / 2 : clamp(b.x + b.w / 2, a.x + INSET, a.x + a.w - INSET);
  const ex = clamp(sx, b.x + INSET, b.x + b.w - INSET);
  const my = (sy + ey) / 2;
  return `M${sx},${sy} C${sx},${my} ${ex},${my} ${ex},${ey}`;
}

function place(item: { col: number; row: number; colSpan?: number; rowSpan?: number }): CSSProperties {
  return {
    ["--c" as string]: item.col,
    ["--cs" as string]: item.colSpan ?? 1,
    ["--r" as string]: item.row,
    ["--rs" as string]: item.rowSpan ?? 1,
  };
}

function PersonGlyph() {
  return (
    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className="sd__glyph">
      <circle cx="6" cy="3.6" r="2.2" fill="currentColor" />
      <path d="M1.6 11c.4-2.5 2.2-4 4.4-4s4 1.5 4.4 4" fill="currentColor" />
    </svg>
  );
}

function Icon({ name }: { name: "prev" | "next" | "play" | "pause" }) {
  const common = {
    width: 15,
    height: 15,
    viewBox: "0 0 15 15",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (name === "prev") return <svg {...common}><path d="M12 7.5H3M6.6 3.9 3 7.5l3.6 3.6" /></svg>;
  if (name === "next") return <svg {...common}><path d="M3 7.5h9M8.4 3.9 12 7.5l-3.6 3.6" /></svg>;
  if (name === "pause") return <svg {...common}><path d="M5 3.5v8M10 3.5v8" /></svg>;
  return <svg {...common}><path d="M4.5 3.2v8.6l7-4.3z" fill="currentColor" stroke="none" /></svg>;
}

export default function SystemDiagram({ diagram }: { diagram: Diagram }) {
  const { nodes, edges, groups = [], tour } = diagram;

  // A marker id per diagram, without the colons useId puts in, which a
  // url(#…) reference does not accept everywhere.
  const markerId = `sd-arrow-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const figureRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const nodeEls = useRef(new Map<string, HTMLButtonElement>());
  const edgeEls = useRef<(SVGPathElement | null)[]>([]);
  const tokenRef = useRef<SVGGElement>(null);
  const drawRef = useRef<SVGPathElement>(null);
  /** Where the marker came to rest, so it waits on the edge it arrived by
   *  rather than jumping to the middle of the box and covering the label. */
  const restRef = useRef<{ step: number; x: number; y: number } | null>(null);

  const [geo, setGeo] = useState<Geo | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hover, setHover] = useState<string | null>(null);
  const [inView, setInView] = useState(false);
  const [entered, setEntered] = useState(false);
  const [reduced, setReduced] = useState(false);

  const byId = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])) as Record<string, DiagramNode>, [nodes]);

  /** For each hop in the tour, the edge it travels (either direction), or null for a fade across. */
  const links = useMemo<(Link | null)[]>(
    () =>
      tour.slice(0, -1).map((from, i) => {
        const to = tour[i + 1];
        const fwd = edges.findIndex((e) => e.from === from && e.to === to);
        if (fwd >= 0) return { edge: fwd, reverse: false };
        const back = edges.findIndex((e) => e.from === to && e.to === from);
        return back >= 0 ? { edge: back, reverse: true } : null;
      }),
    [tour, edges],
  );

  const litEdges = useMemo(() => {
    const lit = new Set<number>();
    for (let i = 0; i < step; i++) {
      const l = links[i];
      if (l) lit.add(l.edge);
    }
    return lit;
  }, [links, step]);

  const reached = useMemo(() => new Set(tour.slice(0, step + 1)), [tour, step]);
  const activeId = tour[step];
  const focusId = hover ?? activeId;
  const related = useMemo(() => {
    const ids = new Set<string>();
    if (!hover) return ids;
    for (const e of edges) {
      if (e.from === hover) ids.add(e.to);
      if (e.to === hover) ids.add(e.from);
    }
    return ids;
  }, [edges, hover]);

  // Preferences and visibility.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReduced(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = figureRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      setEntered(true);
      return;
    }
    let onScreen = false;
    const sync = () => setInView(onScreen && !document.hidden);
    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) setEntered(true);
        sync();
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  // Measure the boxes and route the lines; again on resize and once the fonts
  // have settled, since both move the boxes.
  const measure = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const boxes: Record<string, Box> = {};
    for (const n of nodes) {
      const el = nodeEls.current.get(n.id);
      if (!el) return;
      boxes[n.id] = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    }
    // A resting point is in the old layout's pixels; drop it.
    restRef.current = null;
    setGeo({
      w: grid.offsetWidth,
      h: grid.offsetHeight,
      boxes,
      paths: edges.map((e) => route(boxes[e.from], boxes[e.to])),
    });
  }, [nodes, edges]);

  useIsoLayoutEffect(() => {
    measure();
    const grid = gridRef.current;
    if (!grid) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(grid);
    void document.fonts?.ready.then(() => measure());
    return () => ro.disconnect();
  }, [measure]);

  // The walk. One effect per stop: rest, then travel to the next stop.
  useEffect(() => {
    const tok = tokenRef.current;
    const draw = drawRef.current;
    if (!geo || !tok || !draw) return;

    const setAt = (x: number, y: number) => tok.setAttribute("transform", `translate(${x} ${y})`);
    const here = byId[activeId];
    const box = geo.boxes[activeId];
    // Arrived by a line: wait where it ended, on the box's edge. Jumped or
    // started here: wait on the box's leading edge, clear of the label.
    const rest = restRef.current?.step === step ? restRef.current : { x: box.x, y: centre(box).y };
    setAt(rest.x, rest.y);
    draw.setAttribute("d", "");
    draw.style.strokeDasharray = "";
    tok.classList.toggle("is-waiting", here.kind === "person");
    tok.style.opacity = reduced ? "0" : "1";

    if (reduced || !playing || !inView || hover) return;

    let raf = 0;
    let timer = window.setTimeout(() => {
      tok.classList.remove("is-waiting");
      if (step === tour.length - 1) {
        // The loop is done: the marker leaves and every line resets to rest.
        tok.style.opacity = "0";
        timer = window.setTimeout(() => setStep(0), 900);
        return;
      }
      const link = links[step];
      const pathEl = link ? edgeEls.current[link.edge] : null;
      if (!link || !pathEl) {
        tok.style.opacity = "0";
        timer = window.setTimeout(() => setStep(step + 1), 340);
        return;
      }
      const len = pathEl.getTotalLength();
      draw.setAttribute("d", geo.paths[link.edge]);
      // Leaving by a different side than it arrived: fade across the box
      // rather than slide over the label.
      const start = pathEl.getPointAtLength(link.reverse ? len : 0);
      const from = restRef.current?.step === step ? restRef.current : rest;
      if (Math.hypot(start.x - from.x, start.y - from.y) > 4) {
        tok.style.transition = "none";
        tok.style.opacity = "0";
        void tok.getBoundingClientRect();
        tok.style.transition = "";
        tok.style.opacity = "1";
      }
      const duration = clamp(len * 2.6, 700, 1500);
      const t0 = performance.now();
      const frame = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const e = easeInOut(p);
        const at = link.reverse ? len * (1 - e) : len * e;
        const pt = pathEl.getPointAtLength(at);
        setAt(pt.x, pt.y);
        draw.style.strokeDasharray = link.reverse
          ? `0 ${len * (1 - e)} ${len * e} ${len}`
          : `${len * e} ${len}`;
        if (p < 1) {
          raf = requestAnimationFrame(frame);
        } else {
          restRef.current = { step: step + 1, x: pt.x, y: pt.y };
          setStep(step + 1);
        }
      };
      raf = requestAnimationFrame(frame);
    }, DWELL[here.kind]);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [geo, step, playing, inView, hover, reduced, activeId, byId, links, tour.length]);

  const go = (next: number) => setStep(((next % tour.length) + tour.length) % tour.length);
  const jumpTo = (id: string) => {
    const after = tour.indexOf(id, step + 1);
    go(after >= 0 ? after : tour.indexOf(id));
  };

  const shown = byId[focusId];
  const stepLabel = `${String(step + 1).padStart(2, "0")} / ${String(tour.length).padStart(2, "0")}`;

  return (
    <figure
      ref={figureRef}
      className="sd"
      data-in={entered ? "" : undefined}
      // The streams on the lines run only while the diagram is on screen
      // and the tab is visible, and never under reduced motion.
      data-flow={inView && !reduced ? "" : undefined}
      aria-label={diagram.title}
    >
      <div className="sd__scroll">
        <div
          ref={gridRef}
          className="sd__grid"
          style={{ ["--cols" as string]: diagram.cols, ["--rows" as string]: diagram.rows }}
          onMouseLeave={() => setHover(null)}
        >
          {groups.map((g) => (
            <div key={g.label} className="sd__item sd__group" style={place(g)} aria-hidden="true">
              <span className="sd__group-label">{g.label}</span>
            </div>
          ))}

          <svg
            className="sd__edges"
            width={geo?.w ?? 0}
            height={geo?.h ?? 0}
            viewBox={`0 0 ${geo?.w ?? 0} ${geo?.h ?? 0}`}
            aria-hidden="true"
          >
            <defs>
              <marker id={markerId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
                <path d="M1 1 7 4 1 7" fill="none" className="sd__arrow" />
              </marker>
            </defs>
            {geo &&
              edges.map((e, i) => {
                const touches = hover && (e.from === hover || e.to === hover);
                const state = touches ? "is-related" : litEdges.has(i) ? "is-lit" : hover ? "is-dim" : "";
                return (
                  <g key={`${e.from}-${e.to}`}>
                    <path
                      ref={(el) => {
                        edgeEls.current[i] = el;
                      }}
                      d={geo.paths[i]}
                      className={`sd__edge ${e.feedback ? "sd__edge--feedback" : ""} ${state}`}
                      markerEnd={`url(#${markerId})`}
                    />
                    {/* The data on the line: a stream of dots running from
                        `from` to `to`, always, so every connection reads as
                        live. Faint on a line the work has not reached yet,
                        bright and quicker once it has. */}
                    <path d={geo.paths[i]} className={`sd__flow ${state}`} />
                  </g>
                );
              })}
            <path ref={drawRef} className="sd__draw" />
          </svg>

          {/* The marker rides above the boxes, in its own layer. */}
          <svg
            className="sd__edges sd__edges--top"
            width={geo?.w ?? 0}
            height={geo?.h ?? 0}
            viewBox={`0 0 ${geo?.w ?? 0} ${geo?.h ?? 0}`}
            aria-hidden="true"
          >
            <g ref={tokenRef} className="sd__token" style={{ opacity: 0 }}>
              <circle r="13" className="sd__token-halo" />
              <circle r="5.5" className="sd__token-core" />
            </g>
          </svg>

          {nodes.map((n) => {
            const state = [
              n.id === activeId ? "is-active" : "",
              reached.has(n.id) ? "is-reached" : "",
              hover === n.id ? "is-hover" : "",
              hover && hover !== n.id && !related.has(n.id) ? "is-dim" : "",
            ].join(" ");
            return (
              <button
                key={n.id}
                type="button"
                ref={(el) => {
                  if (el) nodeEls.current.set(n.id, el);
                  else nodeEls.current.delete(n.id);
                }}
                className={`sd__item sd__node sd__node--${n.kind} ${state}`}
                style={{ ...place(n), ["--d" as string]: `${Math.min((n.col - 1) * 70, 420)}ms` }}
                aria-current={n.id === activeId ? "step" : undefined}
                onMouseEnter={() => setHover(n.id)}
                onFocus={() => setHover(n.id)}
                onBlur={() => setHover(null)}
                onClick={() => jumpTo(n.id)}
              >
                <span className="sd__label">
                  {n.kind === "person" && <PersonGlyph />}
                  {n.label}
                </span>
                {n.sub && <span className="sd__sub">{n.sub}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <figcaption className="sd__readout">
        <div className="min-w-0">
          <p className="sd__meta">
            <span className="tabular-nums">{hover ? "—" : stepLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{KIND_LABEL[shown.kind]}</span>
          </p>
          <p className="sd__now">{shown.label}</p>
          <p className="sd__detail">{shown.detail}</p>
        </div>
        <div className="sd__controls">
          <button type="button" className="sd__ctl" onClick={() => go(step - 1)} aria-label="Previous step">
            <Icon name="prev" />
          </button>
          {!reduced && (
            <button
              type="button"
              className="sd__ctl"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? `Pause the walk-through of ${diagram.carries}` : `Play the walk-through of ${diagram.carries}`}
              aria-pressed={!playing}
            >
              <Icon name={playing ? "pause" : "play"} />
            </button>
          )}
          <button type="button" className="sd__ctl" onClick={() => go(step + 1)} aria-label="Next step">
            <Icon name="next" />
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
