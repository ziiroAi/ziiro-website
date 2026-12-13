import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Renderer, Camera, Transform, Geometry, Program, Mesh } from "ogl";
import { dotArtVertex, dotArtFragment } from "./dotArtShaders";
import {
  buildFormations,
  FORMATION_LABELS,
  SCENE_COUNT,
  SCENE_PULSE,
  SCENE_CLOTH,
  SCENE_BREATH,
  COLLAPSE_SEGMENT,
} from "./formations";

const SEGMENTS = SCENE_COUNT - 1; // one: sphere -> infinity
const FOV = 50;

/** The dots' ink, linear-ish 0..1 RGB. #0A0A0A, the page's own --text-primary:
 *  the sculpture is drawn on paper, so a dot is a mark and not a light. */
const INK = [0.098, 0.204, 0.176];

function isMobile(): boolean {
  return window.innerWidth < 768;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smooth01(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

// A camera key per scene boundary, plus a spline tail. Length must stay
// SEGMENTS + 2, because camAt() treats the final key as tail rather than as a
// boundary it can land on.
// zf scales the fitted base distance; x/y are world offsets.
const CAM_KEYS = [
  { x: 0, y: 0, zf: 0.85 }, // face to face with the sphere
  { x: 0, y: 0, zf: 1.4 }, // wide on the burst universe
  { x: 0, y: 3, zf: 1.7 }, // spline tail: drifting further out
];

// Catmull-Rom through the keys: velocity stays continuous across scene
// boundaries, so the camera never stops: one uninterrupted travel.
function camAt(u: number): { x: number; y: number; zf: number } {
  const last = CAM_KEYS.length - 2; // last boundary index
  const uu = Math.max(0, Math.min(u, last - 0.0001));
  const i = Math.floor(uu);
  const t = uu - i;
  const p0 = CAM_KEYS[Math.max(i - 1, 0)];
  const p1 = CAM_KEYS[i];
  const p2 = CAM_KEYS[i + 1];
  const p3 = CAM_KEYS[Math.min(i + 2, CAM_KEYS.length - 1)];
  const cr = (a: number, b: number, c: number, d: number) =>
    0.5 *
    (2 * b +
      (-a + c) * t +
      (2 * a - 5 * b + 4 * c - d) * t * t +
      (-a + 3 * b - 3 * c + d) * t * t * t);
  return {
    x: cr(p0.x, p1.x, p2.x, p3.x),
    y: cr(p0.y, p1.y, p2.y, p3.y),
    zf: cr(p0.zf, p1.zf, p2.zf, p3.zf),
  };
}

// Inherited momentum per transition segment: the direction dots ride
// while travelling, so each sculpture hands its energy to the next.
const WINDS: [number, number, number, number][] = [
  // [x, y, z, radial], one per transition. Length must equal SEGMENTS.
  [0, 0, 0, 26], // the sphere explodes into the universe
];

/**
 * The scroll length of the journey itself, sticky screen included. The
 * formation resolves across `JOURNEY_VH - 100` of scrolling, and anything
 * appended past it is dwell rather than journey.
 */
const JOURNEY_VH = 300;

interface DotArt3DProps {
  /**
   * Extra height appended to the section AFTER the formation has resolved.
   * The canvas stays pinned across it, so the finished sculpture holds on
   * screen instead of the page running out at the exact pixel it lands.
   * Zero restores the original behaviour, which is the reduced-motion path.
   */
  dwellVh?: number;
  /**
   * Called once if the scene cannot be built at all. The parent uses it to stop
   * reserving scroll length for a journey that is not going to happen.
   */
  onFail?: () => void;
}

export default function DotArt3D({ dwellVh = 0, onFail }: DotArt3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [failed, setFailed] = useState(false);

  // Read through a ref so an inline arrow prop can never tear the scene down
  // and rebuild it. The retired WebGL hero orb did the same, for the same reason.
  const onFailRef = useRef(onFail);
  onFailRef.current = onFail;

  useEffect(() => {
    const container = containerRef.current;
    const section = sectionRef.current;
    if (!container || !section) return;

    /* Nothing below this line may assume a context exists.
       WITHOUT THIS THE WHOLE SITE DIES, not just the globe. Measured with
       Chrome started with --disable-3d-apis: `new Renderer` threw
       "Cannot set properties of null (setting 'renderer')", the throw escaped
       the effect, React unmounted the tree, and the home page went from 2287
       characters, 3 h2 and 8 root children to 0, 0 and 0. This is the last
       thing before the footer, so it took the footer with it.
       Real visitors reach that path with GPU blocklists, hardware acceleration
       switched off, some privacy extensions, locked-down builds and old
       devices. The error boundary in DotArtSection is the backstop; this is
       the fix.

       ogl throws rather than returning a null context, but it does so a line
       AFTER assigning it, so both have to be guarded. */
    const bail = () => {
      setFailed(true);
      onFailRef.current?.();
    };

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        antialias: true,
        premultipliedAlpha: true,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
      if (!renderer.gl) throw new Error("no webgl context");
    } catch {
      bail();
      return;
    }

    const mobile = isMobile();
    const COUNT = mobile ? 6000 : 12000;
    const dotSize = mobile ? 1.6 : 2.2; // radius px -> diameters ~1.3-5.6px

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    container.appendChild(gl.canvas as HTMLCanvasElement);

    const camera = new Camera(gl, { fov: FOV, near: 0.1, far: 800 });
    const scene = new Transform();

    // --- Formations ---
    const formations = buildFormations(COUNT, mobile);

    // --- Billboard quad ---
    const quadVerts = new Float32Array([
      -1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1,
    ]);

    // --- Instance buffers ---
    const fromPositions = new Float32Array(COUNT * 3);
    const toPositions = new Float32Array(COUNT * 3);
    const fromSizes = new Float32Array(COUNT);
    const toSizes = new Float32Array(COUNT);
    const fromFlows = new Float32Array(COUNT);
    const toFlows = new Float32Array(COUNT);
    const seeds = new Float32Array(COUNT);

    fromPositions.set(formations[0].positions);
    toPositions.set(formations[0].positions);
    fromSizes.set(formations[0].sizes);
    toSizes.set(formations[0].sizes);
    fromFlows.set(formations[0].flows);
    toFlows.set(formations[0].flows);

    let s = 1234;
    const rand = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < COUNT; i++) {
      // ≈ index order (spatially coherent) with jitter, drives stagger
      seeds[i] = (i / COUNT) * 0.8 + rand() * 0.2;
    }

    /* A context is not enough. This shader is far larger than the retired hero orb's and
       the geometry is instanced, so two more things can fail on hardware that
       reports WebGL: the program can fail to compile or link, and WebGL1
       without ANGLE_instanced_arrays cannot draw this at all. Both throw, and
       an unguarded throw here reaches React the same way the null context did.
       The canvas is already in the DOM by this point, so it has to come back
       out before bailing or an empty one is left behind. */
    let geometry: Geometry;
    let program: Program;
    let mesh: Mesh;
    try {
      geometry = new Geometry(gl, {
        position: { size: 2, data: quadVerts },
        aFrom: { size: 3, data: fromPositions, instanced: 1 },
        aTo: { size: 3, data: toPositions, instanced: 1 },
        aSizeFrom: { size: 1, data: fromSizes, instanced: 1 },
        aSizeTo: { size: 1, data: toSizes, instanced: 1 },
        aFlowFrom: { size: 1, data: fromFlows, instanced: 1 },
        aFlowTo: { size: 1, data: toFlows, instanced: 1 },
        aSeed: { size: 1, data: seeds, instanced: 1 },
      });
      (geometry as unknown as { instancedCount: number }).instancedCount =
        COUNT;

      program = new Program(gl, {
        vertex: dotArtVertex,
        fragment: dotArtFragment,
        uniforms: {
          uTime: { value: 0 },
          uMorph: { value: 0 },
          uDotSize: { value: dotSize },
          uResolution: {
            value: [container.clientWidth, container.clientHeight],
          },
          uMouse: { value: [-10, -10, 0] }, // parked off-screen until a real pointer moves
          uRipple: { value: 0 },
          uRippleOrigin: { value: [0, 0, 0] },
          uPulse: { value: 0 },
          uCloth: { value: 0 },
          uBreath: { value: 0 },
          uCollapse: { value: 0 },
          uWind: { value: [0, 0, 0] },
          uWindRadial: { value: 0 },
          uColor: { value: INK },
        },
        transparent: true,
        depthTest: false,
        depthWrite: false,
      });

      mesh = new Mesh(gl, { geometry, program, mode: gl.TRIANGLES });
      mesh.setParent(scene);
    } catch {
      if (container.contains(gl.canvas as HTMLCanvasElement)) {
        container.removeChild(gl.canvas as HTMLCanvasElement);
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      bail();
      return;
    }

    // --- Camera distance that frames the artwork with margin ---
    const tanHalf = Math.tan((FOV * Math.PI) / 360);
    let zBase = 90;

    function resize() {
      const w = container!.clientWidth;
      const h = container!.clientHeight;
      renderer.setSize(w, h);
      camera.perspective({ aspect: w / h });
      program.uniforms.uResolution.value = [w, h];

      const aspect = w / h;
      const artH = 80; // world height the flat sculptures occupy
      const artW = 112;
      const fitH = (artH * 0.53) / tanHalf;
      const fitW = (artW * 0.53) / (tanHalf * aspect);
      zBase = Math.max(fitH, fitW);
    }
    resize();
    window.addEventListener("resize", resize);

    /* ── Guards, ported from the retired WebGL hero orb ─────────────────────
       This scene had none of them. It is the largest moving surface on the
       site, roughly a full viewport of particles, and it rendered forever:
       scrolled past, in a background tab, and for a reader who has asked the
       operating system for less motion. The hero orb this site used to open
       with already carried all four guards and was the source this was ported
       from, so this is that pattern rather than a new one.

       `reduced` is read live rather than once, because the preference can
       change while the page is open and the scene's whole character depends
       on it.

       These sit HERE, above the pointer and scroll handlers, rather than down
       with the loop they belong to: `onScroll` reads `running` and is called
       once immediately, so declaring them later put them in the temporal dead
       zone and threw on mount. `let` is not hoisted the way `function` is. */
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let running = false;
    let visible = document.visibilityState === "visible";
    let onScreen = true;
    // `time` and `raf` live up here for the same reason: `update()` reads both
    // and `onScroll` can call it before the loop section is reached.
    let time = 0;
    let raf = 0;
    /* `update()` also reads state declared further down (the formation buffer
       indices), and `onScroll` is invoked once during setup, before any of it
       exists. Hoisting each variable as it turns up is whack-a-mole and only
       fails at runtime, since a temporal dead zone is invisible to tsc and to
       eslint. So drawing is gated on the whole effect having finished instead:
       nothing renders until `ready`, which is set on the last line of setup. */
    let ready = false;

    // --- Pointer ---
    let mouseX = 0.5; // parallax (neutral center default)
    let mouseY = 0.5;
    let hoverX = -10; // magnetic grow (off-screen default; touch stays off)
    let hoverY = -10;
    let rippleStrength = 0;

    function onMouseMove(e: MouseEvent) {
      // Parallax is ambient motion the reader did not ask for, so it is the
      // first thing reduced motion switches off. Gated here rather than by not
      // binding the listener, because the preference can change at runtime.
      if (reduced) return;
      const rect = container!.getBoundingClientRect();
      mouseX = (e.clientX - rect.left) / rect.width;
      mouseY = 1 - (e.clientY - rect.top) / rect.height;
      hoverX = mouseX;
      hoverY = mouseY;
    }

    function onMouseLeave() {
      hoverX = -10;
      hoverY = -10;
      mouseX = 0.5;
      mouseY = 0.5;
    }

    function onClick() {
      // The ripple needs the loop to decay it, and under reduced motion there
      // is no loop. It is decoration either way, so it simply does not fire.
      if (reduced) return;
      rippleStrength = 1.0;
      program.uniforms.uRippleOrigin.value = [
        (mouseX * 2 - 1) * 45,
        (mouseY * 2 - 1) * 30,
        0,
      ];
    }

    container.addEventListener("mousemove", onMouseMove);
    container.addEventListener("mouseleave", onMouseLeave);
    container.addEventListener("click", onClick);

    // --- Scroll ---
    let scrollProgress = 0;
    let scrollTarget = 0;

    function onScroll() {
      const rect = section!.getBoundingClientRect();
      /* Derived from JOURNEY_VH rather than from the section's own height,
         which is the whole point: the section is now TALLER than the journey
         so the finished sculpture can hold. Measuring the element would fold
         that dwell back into the progress and simply spread the morph out
         again, which is not the same thing at all. Identical to the old
         `offsetHeight - innerHeight` whenever no dwell is appended. */
      const range = window.innerHeight * (JOURNEY_VH / 100 - 1);
      const raw = range > 0 ? -rect.top / range : 0;
      scrollTarget = Math.max(0, Math.min(1, raw));

      const idx = Math.max(
        0,
        Math.min(SCENE_COUNT - 1, Math.round(scrollTarget * SEGMENTS)),
      );
      setSceneIdx((prev) => (prev === idx ? prev : idx));
      // A parked scene still has to follow the scroll, as the retired hero
      // orb's did. This is the reduced-motion path: no loop, one frame per scroll
      // event, so the formation still resolves as the reader moves.
      if (ready && !running && visible && onScreen) update();
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    scrollProgress = scrollTarget; // no fast-forward replay after reload

    // --- Formation buffer swapping ---
    let currentFrom = -1;
    let currentTo = -1;

    function updateBuffers(fromIdx: number, toIdx: number) {
      if (fromIdx === currentFrom && toIdx === currentTo) return;
      currentFrom = fromIdx;
      currentTo = toIdx;

      type Attr = { data: Float32Array; needsUpdate: boolean };
      const attrs = geometry.attributes as unknown as Record<string, Attr>;
      attrs.aFrom.data.set(formations[fromIdx].positions);
      attrs.aTo.data.set(formations[toIdx].positions);
      attrs.aSizeFrom.data.set(formations[fromIdx].sizes);
      attrs.aSizeTo.data.set(formations[toIdx].sizes);
      attrs.aFlowFrom.data.set(formations[fromIdx].flows);
      attrs.aFlowTo.data.set(formations[toIdx].flows);
      for (const k of [
        "aFrom",
        "aTo",
        "aSizeFrom",
        "aSizeTo",
        "aFlowFrom",
        "aFlowTo",
      ]) {
        attrs[k].needsUpdate = true;
      }
    }

    // --- Animation loop --- (state declared above, with the guards)
    function update() {
      /* Reduced motion gets a static resolved state, not a blank frame: the
         formation is drawn, at the scroll position the reader is actually at,
         and simply does not move on its own. What stops is the ambient part,
         the perpetual dolly and orbit and sway, and the pointer parallax. The
         parallax is the reason this matters more here than anywhere else on
         the site: a large field of dots that shifts with the cursor is the
         textbook vestibular trigger the preference exists for.

         Freezing `time` is what does most of it. Every ambient term is a sine
         or cosine of `time`, so holding it still collapses them all to a
         constant rather than needing each one switched off by hand. */
      if (!reduced) time += 0.016;
      // Scroll only sets the destination; the world glides toward it. Under
      // reduced motion there is no loop to glide in, so it snaps: the reader's
      // own scroll is still the input, it just arrives without the easing.
      if (reduced) scrollProgress = scrollTarget;
      else scrollProgress += (scrollTarget - scrollProgress) * 0.035;

      const u = program.uniforms;
      u.uTime.value = time;
      u.uMouse.value = reduced ? [-10, -10, 0] : [hoverX, hoverY, 0];

      rippleStrength *= 0.96;
      u.uRipple.value = rippleStrength;

      // Scene segment + local progress
      const sceneFloat = scrollProgress * SEGMENTS;
      const seg = Math.max(0, Math.min(Math.floor(sceneFloat), SEGMENTS - 1));
      const t = Math.max(0, Math.min(1, sceneFloat - seg));

      updateBuffers(seg, seg + 1);

      // Wide morph window with heavy per-dot stagger: the previous shape
      // is always evolving into the next: no dead dwell, no hard cut
      const morphT = smooth01((t - 0.16) / 0.68);
      u.uMorph.value = morphT;
      u.uCollapse.value = seg === COLLAPSE_SEGMENT ? 1 : 0;

      const wind = WINDS[seg];
      u.uWind.value = [wind[0], wind[1], wind[2]];
      u.uWindRadial.value = wind[3];

      // Per-scene living effects, blended across the morph
      u.uPulse.value = lerp(SCENE_PULSE[seg], SCENE_PULSE[seg + 1], morphT);
      u.uCloth.value = lerp(SCENE_CLOTH[seg], SCENE_CLOTH[seg + 1], morphT);
      u.uBreath.value = lerp(SCENE_BREATH[seg], SCENE_BREATH[seg + 1], morphT);

      // Camera rides a spline through all boundary keys, and it never stops
      const cam = camAt(sceneFloat);
      let camX = cam.x;
      let camY = cam.y;
      // ...and keeps breathing: perpetual dolly, orbit, tilt and zoom
      const camZ = cam.zf * zBase * (1 + 0.025 * Math.sin(time * 0.09));

      camX += (mouseX - 0.5) * 2.5;
      camY += (mouseY - 0.5) * 1.5;
      camX += Math.sin(time * 0.05) * 2.0;
      camY += Math.cos(time * 0.04) * 1.2;

      camera.position.set(camX, camY, camZ);
      camera.lookAt([
        Math.sin(time * 0.045) * 2.0,
        Math.cos(time * 0.06) * 1.4,
        0,
      ]);

      // The whole cloud slowly sways: the world itself never holds still
      scene.rotation.y = Math.sin(time * 0.07) * 0.07;
      scene.rotation.x = Math.cos(time * 0.055) * 0.025;

      // The dots are one colour for the whole journey now: ink on paper. They
      // used to open dark and turn to light over the first 3% of the scroll,
      // because the section faded up a black ground underneath them and a dark
      // dot would have vanished into it. There is no ground any more, so the
      // handover has nothing to hand over to — and a near-white dot on white
      // paper is simply not there. uColor is set once, at build.
      renderer.render({ scene, camera });
      // Only re-arms while the loop is meant to be running, so a single
      // on-demand frame drawn by sync() or onScroll cannot restart it.
      if (running) raf = requestAnimationFrame(update);
    }

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(update);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    /** Run only when the scene is on screen, in a visible tab, and the reader
     *  has not asked for reduced motion. Otherwise park it, and if it is
     *  parked but still on screen, draw exactly one frame so what is on the
     *  canvas is the current scroll position rather than a stale one. */
    const sync = () => {
      if (visible && onScreen && !reduced) {
        start();
        return;
      }
      if (running) stop();
      if (ready && visible && onScreen) update();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { rootMargin: "120px" },
    );
    io.observe(section);

    const onVisibility = () => {
      visible = document.visibilityState === "visible";
      sync();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onMotionChange = () => {
      reduced = motionQuery.matches;
      sync();
    };
    motionQuery.addEventListener("change", onMotionChange);

    // Setup is complete: everything update() reads now exists.
    ready = true;
    sync();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseleave", onMouseLeave);
      container.removeEventListener("click", onClick);
      if (container.contains(gl.canvas as HTMLCanvasElement)) {
        container.removeChild(gl.canvas as HTMLCanvasElement);
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  /* No context, no journey. Reserving 300vh of scroll to animate something
     that cannot be drawn is three screens of empty white, so the section goes
     away entirely and DotArtSection closes the page on the ask alone, which is
     static markup that was already in the prerendered HTML and needs no
     context of any kind. */
  if (failed) return null;

  return (
    <section
      ref={sectionRef}
      className="relative w-full"
      style={{ height: `${JOURNEY_VH + dwellVh}vh` }}
    >
      <div className="sticky top-0 left-0 w-full h-screen overflow-hidden">
        <div ref={containerRef} className="absolute inset-0" />

        {/* Scene caption */}
        <div className="pointer-events-none absolute bottom-10 left-8 z-10 select-none md:left-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={sceneIdx}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="font-mono text-[11px] uppercase tracking-[0.35em]"
              style={{ color: "var(--text-muted)" }}
            >
              {String(sceneIdx + 1).padStart(2, "0")} /{" "}
              {FORMATION_LABELS[sceneIdx]}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
