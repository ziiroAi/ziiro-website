import SEO from "@/shared/components/SEO";
import Hero from "@/features/home/hero/Hero";
import BrandFilm from "@/features/home/sections/BrandFilm";
import Approach from "@/features/home/sections/Approach";
import WorkExamples from "@/features/home/sections/WorkExamples";
import DotArtSection from "@/features/home/sections/DotArtSection";
import { ToolMarquee } from "@/features/home/tool-marquee/ToolMarquee";
import ScrollScene from "@/shared/motion/ScrollScene";

/**
 * One continuous story, not a stack of sections.
 *
 * DECEMBER 2026 REPOSITIONING. The page now runs Hero → tools → film →
 * Approach (#approach) → Work examples (#work) → the dot-art ending, whose ask
 * is "Talk through what could work better." The departments map
 * (SystemDirectory) moved to /approach, and FinalCta's hourly-session panel
 * left the page: the closing ask over the sphere is the page's one ask. Both
 * components are kept in the tree. The notes below describe the page before
 * that change and are kept for their reasoning about the scroll scenes.
 *
 * Continuity is carried by the content itself rather than by a background
 * effect: every block below the hero is scrub-linked to scroll via
 * ScrollScene, so a section is already receding while the next is arriving and
 * the two overlap instead of hard-cutting. There is no decorative particle
 * field behind the copy — it competed with the text and earned nothing.
 *
 * The handover is deliberately decisive: a block is gone, not dimmed, by the
 * time its neighbour is seated, so the reader is on one section at a time.
 * Nothing here takes the scroller hostage to do it — no wheel interception, no
 * scroll-snap, no paging. The page still scrolls exactly as fast as the reader
 * scrolls it, PageDown still pages, and #systems still lands; the effect
 * is opacity read off where the blocks happen to be. Under reduced motion each
 * scene renders at full strength with no scrub at all.
 *
 *   1. What is Ziiro?                   → Hero
 *   2. What does it actually run?       → SystemDirectory
 *   3. Why book today?                  → FinalCta
 *
 * "What powers it?" used to sit before the ask as the stack diagram. It moved
 * to /who-we-are, where it now runs as section 05 directly after Why Work With
 * Us, whose "Model-agnostic" line it exists to prove.
 *
 * "How does it work?" (HowItWorks) and "Why not an agency / hire / GPT?"
 * (WhyDifferent) were cut from this page on the owner's instruction. The
 * five-step engagement they carried is still written out in /docs, as the
 * stage arc at #lifecycle and the phase-by-phase method at #diagnose; the
 * four-ways comparison is not on the site any more. Both
 * components are left in the tree unused, at
 * src/features/home/sections/HowItWorks.tsx and .../WhyDifferent.tsx.
 * SystemDirectory is now the only numbered section header on the page, so its
 * "Sec. 01" is the whole sequence rather than the start of one.
 *
 * Three deliberate exceptions to the scrubbing:
 *
 * The **hero** is not wrapped. It owns its own entrance timeline, and layering
 * a scroll scrub on top of that would fight it for the same opacity during the
 * first second of the page.
 *
 * **FinalCta** is wrapped with `hold`, so it arrives but never dims. It is the
 * booking ask and the last thing on the page — fading it out as the reader
 * approaches the button would be actively hostile.
 *
 * The **dot-art world** runs after the ask, as the closing note. It owns its
 * own scroll and its own visual language, so it is left alone entirely.
 *
 * FOREST BANDS (W43 direction B, 13 Dec 2026). Light and forest take turns:
 * hero L, tools L, FILM F, Approach L, WORK F, dot-sphere ending L. A band is
 * painted on a div OUTSIDE its ScrollScene (data-surface="forest" re-points
 * the tokens, .band-forest paints the ground; index.css, FOREST BANDS), so
 * the content still fades and rises but always over a steady green. Inside
 * the wrapper the ground would fade with it and read grey-green. The one
 * SectionSeam the page had sat between Approach and Work; the band's edge
 * divides there now, so it is gone.
 *
 * The joins were SectionSeam rather than `border-t`. A hairline says these are
 * two separate documents; the seam is a soft band of the page's own light that
 * brightens as it crosses the middle of the screen, so a boundary reads as
 * something you pass through.
 */
export default function Home() {
  return (
    <div className="relative">
      <SEO
        title="Technology Partner for Operations, Revenue and Intelligence"
        description="ziiro helps businesses operate smarter, sell better and market more effectively through practical AI-powered systems."
        canonical="/"
      />

      <div className="relative z-10">
        <Hero />

        {/* The tools we build with, in the band between the hero's
            departments strip and the film, edge to edge of the viewport: this
            wrapper and the two above it carry no max-width or padding, so the
            strip is as wide as the page. The same short rise as the directory,
            because it too is a drawn object rather than copy. Not `hold`:
            nothing in it is worked with, so it recedes as the film arrives. No
            seam on either side, because the hero's strip already closes the
            hero and the film opens on its own hairline. */}
        {/* W43 2c: bottom padding is the light air above the film band. The
            film's own top padding used to give it, but it is painted forest
            now, so the logos sat 5px above the green edge. Same gap the band
            takes on /approach (mt-14 md:mt-20). */}
        <ScrollScene rise={20} className="pb-14 md:pb-20">
          <ToolMarquee />
        </ScrollScene>

        {/* The film, after the hero and the tool strip. `hold` so it
            arrives on the house curve but never dims: a video that fades out
            while the reader is watching it is the same hostility FinalCta
            avoids for the same reason. `fade={false}` (W43 2c): it still
            rises, but a half-faded white frame over the forest band read as a
            grey card on a phone, where the whole film is on screen while it
            fades in. */}
        <div data-surface="forest" className="band-forest">
          <ScrollScene rise={20} hold fade={false}>
            <BrandFilm />
          </ScrollScene>
        </div>

        {/* No seam between these two: the directory runs on the same near-black
            field as the hero, so the page opens as one dark block and a join
            across it would only read as a break in that field. */}
        {/* A shorter rise than the copy sections: the directory is a drawn
            object, and travel that reads as arrival on a paragraph reads as
            the diagram sliding. It leaves on the same decisive curve as
            everything else, so the hero's dark field hands over cleanly. */}
        {/* `hold` since W43: the workflow panel inside it is the page's
            forest preview, and Approach's exit dim was on exactly while the
            panel was on screen, so it read grey-green (#3C534C at 0.84), not
            forest. Held, it arrives and stays at full strength. */}
        <ScrollScene rise={30} hold>
          <Approach />
        </ScrollScene>

        {/* The page's only seam. It used to open HowItWorks, with a second one
            opening WhyDifferent and none before the ask — the ask arrived on a
            clean field because the argument had already resolved across those
            two. With both gone the directory hands straight to the ask, and
            that is the one join left on the page, so it takes the seam. Two
            seams here would be the doubled spacing the removal was meant to
            avoid; none would run the diagram into the ask with no boundary at
            all. */}
        {/* No seam here any more (W43): the forest band's edge divides. */}
        {/* `hold`: the work list is worked with (every row is a link), so it
            arrives and never dims, the same courtesy FinalCta had. */}
        <div data-surface="forest" className="band-forest">
          <ScrollScene rise={30} hold>
            <WorkExamples />
          </ScrollScene>
        </div>
      </div>

      <DotArtSection />
    </div>
  );
}
