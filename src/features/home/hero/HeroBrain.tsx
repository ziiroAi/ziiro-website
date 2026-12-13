import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

import { START_PITCH, START_YAW, scrollPose } from "./brainFrame";
import { createBrainMotion } from "./brainMotion";
import { LAP_S, type OrbitHandle } from "./orbit";
import SplineBrain, { type BrainScene } from "./SplineBrain";

/**
 * The hero's brain: the Spline glass brain, as HeroStage's brain layer.
 *
 * It fills the stage's brain box (`.cb-stage__brain`, centred on the
 * department loop) and draws the brain centred in it (brainFrame.ts), about
 * half the departments' ring across. The plexus on it and the strings round it
 * are the web's (orbit/web.ts), on a canvas above.
 *
 * - The still. A render of the scene at the start pose, on white. It is in the
 *   prerendered HTML and usually the page's LCP element, so it is treated the
 *   way the orange raster it replaces was: no `decoding="async"`, high fetch
 *   priority, and a preload in HeroStage. It is what a phone, a browser
 *   without WebGL, or a failed load keeps.
 * - The live scene (SplineBrain). From lg up it loads after the entrance, then
 *   crossfades in over the still at the same pose.
 *
 * ONE CLOCK. brainMotion turns the live brain, and the departments, the web
 * and the plexus on the brain follow its pose (through the orbit's handle):
 * one full turn of the brain is one lap of its clock (LAP_S, 40s), and
 * dragging the brain moves them with it. Without the live brain the orbit
 * keeps its own clock at the same pace; under reduced motion it rests.
 *
 * To re-render the still after a scene, pose, framing or material change:
 * render the scene the way SplineBrain sets it up, at START_YAW and
 * START_PITCH (brainFrame.ts), into a box 800 css px square (the brain box)
 * at 2x, so 1600 square, on white and without the badge. Save it at 1600px
 * wide and at 800px, as AVIF at quality 60 and WebP at 80.
 * brain-raster/tools/render_brain_still.py does all of it from the dev server.
 */

const STILL_AVIF_SRCSET = "/media/hero-brain-800.avif 800w, /media/hero-brain.avif 1600w";
const STILL_WEBP_SRCSET = "/media/hero-brain-800.webp 800w, /media/hero-brain.webp 1600w";
/** The brain box's width, 2 × BRAIN_BOX of the loop's radius (index.css):
 *  about 31vw beside the copy, at most 360px on a stacked tablet, and about
 *  48vw on a phone. */
const STILL_SIZES = "(min-width: 1024px) and (min-aspect-ratio: 1/1) 31vw, (min-width: 660px) 360px, 48vw";

/** For HeroStage's preload: the same files and sizes, so the preload is the
 *  request the <img> makes. Strings, because react-refresh only lets a
 *  component file export primitives alongside the component. */
export const BRAIN_STILL_AVIF_SRCSET = STILL_AVIF_SRCSET;
export const BRAIN_STILL_SIZES = STILL_SIZES;

/** React 18 has no `fetchPriority` prop and warns on the camelCase form; the
 *  lowercase attribute passes straight through to the DOM and to SSR. */
const HIGH_PRIORITY = { fetchpriority: "high" } as Record<string, string>;

export default function HeroBrain({ orbitRef }: { orbitRef?: RefObject<OrbitHandle> }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  // The live scene's handle. Null wherever the scene declines to load (below
  // lg, no WebGL, no URL, a failed load), so the still is the brain there.
  const [scene, setScene] = useState<BrainScene | null>(null);
  const onReady = useCallback((s: BrainScene) => setScene(s), []);

  useEffect(() => {
    const root = rootRef.current;
    const surface = surfaceRef.current;
    if (!scene || !root || !surface) return;

    const orbit = orbitRef?.current ?? null;
    const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The scroll: how far through the hero the page is, from Lenis's own
    // scroll value when it is running (the page's native one otherwise). The
    // hero's height is read on resize, never in the frame. Desktop only, and
    // never under reduced motion.
    const hero = root.closest<HTMLElement>(".cb-hero");
    const desktop = window.matchMedia("(min-width: 1024px) and (min-aspect-ratio: 1/1)");
    let heroHeight = hero?.offsetHeight ?? 0;
    const heroSize = new ResizeObserver(() => {
      heroHeight = hero?.offsetHeight ?? 0;
    });
    if (hero) heroSize.observe(hero);
    const scrolled = () => {
      if (!animate || !desktop.matches || !heroHeight) return scrollPose(0);
      return scrollPose((window.__lenis?.scroll ?? window.scrollY) / heroHeight);
    };

    // Under reduced motion nothing may move unless the visitor moves it, and
    // the glass's own material shimmers over time. So the renderer draws the
    // pose, then sleeps; a drag wakes it, and it sleeps again once the drag has
    // settled. (Time enough for its anti-aliasing to converge.)
    let sleep = 0;
    const settle = () => {
      if (animate) return;
      scene.play();
      window.clearTimeout(sleep);
      sleep = window.setTimeout(() => scene.stop(), 1200);
    };

    const motion = createBrainMotion({
      surface,
      stage: root,
      startYaw: START_YAW,
      lapS: LAP_S,
      // The orbit is already flowing when the brain arrives, and it now
      // follows the brain: easing in from rest would stall it.
      startMoving: true,
      animate,
      onFrame(pose) {
        const scroll = scrolled();
        const yaw = pose.yaw + scroll.turn;
        // brainMotion tilts from level; the brain rests tilted by START_PITCH.
        const pitch = START_PITCH + pose.pitch;
        scene.setPose({ ...pose, yaw, pitch });
        scene.setZoom(scroll.zoom);
        orbit?.follow({
          turn: pose.turn + scroll.turn,
          yaw,
          pitch,
          zoom: scroll.zoom,
          fade: scroll.fade,
        });
        settle();
      },
    });
    scene.setPose({ yaw: START_YAW, pitch: START_PITCH, turn: START_YAW });

    // Run only while it can be seen: the stage on screen, the tab visible,
    // the desktop layout. Off screen the orbit waits where it is with the
    // brain; below lg it goes back to its own clock.
    let onScreen = true;
    const wide = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      if (onScreen && !document.hidden && wide.matches) {
        orbit?.drive(true);
        scene.play();
        motion.start();
        settle();
      } else {
        motion.stop();
        scene.stop();
        if (!wide.matches) orbit?.drive(false);
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(root);
    document.addEventListener("visibilitychange", sync);
    wide.addEventListener("change", sync);
    sync();

    return () => {
      window.clearTimeout(sleep);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      wide.removeEventListener("change", sync);
      motion.dispose();
      heroSize.disconnect();
      orbit?.drive(false);
    };
  }, [scene, orbitRef]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="glass-brain"
      data-live={scene ? "" : undefined}
    >
      {/* The brand duotone (design guide, 12 Dec 2026). The brain is drawn in
          grey chrome, still and live alike; this maps its luminance onto the
          palette, deep forest green in the folds through a mid green to the
          page's own pale ground at the glints, so the white the scene clears
          to lands exactly on --background. Shape, pose and motion are
          untouched: only the colour of each pixel changes. Applied to both
          layers in index.css (.glass-brain-still, .glass-brain-canvas-box). */}
      <svg width="0" height="0" className="absolute" focusable="false">
        <filter id="brain-duotone" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
          />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.098 0.267 0.929" />
            <feFuncG type="table" tableValues="0.204 0.420 0.953" />
            <feFuncB type="table" tableValues="0.176 0.357 0.922" />
          </feComponentTransfer>
        </filter>
      </svg>
      <picture className="contents">
        <source type="image/avif" srcSet={STILL_AVIF_SRCSET} sizes={STILL_SIZES} />
        <img
          src="/media/hero-brain.webp"
          srcSet={STILL_WEBP_SRCSET}
          sizes={STILL_SIZES}
          width={1600}
          height={1600}
          alt=""
          draggable={false}
          className="glass-brain-still"
          {...HIGH_PRIORITY}
        />
      </picture>
      <SplineBrain onReady={onReady} />
      {/* The brain's hit area. Only once the live scene is up: the still
          cannot be turned. */}
      {scene && <div ref={surfaceRef} className="glass-brain-drag" />}
    </div>
  );
}
