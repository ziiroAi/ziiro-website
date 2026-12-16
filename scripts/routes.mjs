// The single route table. Prerendering, the sitemap, and the llms.txt coverage
// check all read from here, so a new page can't be prerendered but missing from
// the sitemap (or listed in the sitemap but never built).
//
// `sources` are the files that actually render the route. The sitemap derives
// <lastmod> from the newest git commit touching them, so the date reflects when
// the page changed rather than when someone remembered to edit an XML file.
export const routes = [
  {
    path: "/",
    sources: ["src/pages/Index.tsx", "src/features/home"],
    changefreq: "weekly",
    priority: "1.0",
    // Fallback <lastmod> for build environments without usable git history
    // (shallow clones). Bump only if the git lookup ever stops working.
    fallback: "2026-08-01",
  },
  // December 2026: /products became the work examples. /products itself is a
  // client-side redirect to /work now, so it is no longer prerendered.
  {
    path: "/approach",
    sources: [
      "src/pages/Approach.tsx",
      "src/features/home/sections/Approach.tsx",
      "src/features/home/directory",
      "src/features/work/ClosingAsk.tsx",
    ],
    changefreq: "monthly",
    priority: "0.9",
    fallback: "2026-12-13",
  },
  {
    path: "/work",
    sources: ["src/pages/Work.tsx", "src/features/work"],
    changefreq: "monthly",
    priority: "0.9",
    fallback: "2026-12-13",
  },
  // One case study per URL. The slugs are CASES in
  // src/features/work/entities/cases.ts; keep the two lists in step.
  ...[
    "rebar-detailing-united-states",
    "interior-design-studio-ncr",
    "architecture-practice-chandigarh",
    "marketing-agency-noida",
    "software-company-noida",
    "marketing-agency-gurugram",
  ].map((slug) => ({
    path: `/work/${slug}`,
    sources: ["src/pages/WorkCase.tsx", "src/features/work/entities/cases.ts"],
    changefreq: "monthly",
    priority: "0.8",
    fallback: "2026-12-13",
  })),
  {
    path: "/who-we-are",
    sources: ["src/pages/WhoWeAre.tsx", "src/features/who-we-are", "src/shared/ui/vsl-player.tsx"],
    changefreq: "monthly",
    priority: "0.8",
    fallback: "2026-08-01",
  },
  {
    path: "/watch/how-ziiro-works",
    sources: ["src/pages/Watch.tsx", "src/features/watch/videos.ts"],
    changefreq: "monthly",
    priority: "0.8",
    fallback: "2026-08-06",
    // Emits the <video:video> sitemap extension. This is how Google discovers
    // a video independently of crawling the page, and the fields mirror the
    // VideoObject schema on the watch page itself.
    video: {
      title: "I built an AI agency. Here's exactly how it works.",
      description:
        "A screen-share walkthrough of Ziiro, top to bottom: what we do, how we work, what you invest, and where your data goes.",
      thumbnail: "https://i.ytimg.com/vi/_R1Z7rfoaJA/maxresdefault.jpg",
      playerLoc:
        "https://www.youtube-nocookie.com/embed/_R1Z7rfoaJA?rel=0&modestbranding=1&playsinline=1",
      durationSeconds: 470,
      publicationDate: "2026-07-26",
    },
  },
  {
    path: "/mission",
    sources: ["src/pages/Mission.tsx"],
    changefreq: "monthly",
    priority: "0.8",
    fallback: "2026-07-27",
  },
  {
    path: "/contact",
    sources: ["src/pages/Contact.tsx"],
    changefreq: "monthly",
    priority: "0.7",
    fallback: "2026-07-27",
  },
  {
    path: "/pricing",
    // Pricing renders three questions out of the shared bank, so a change to
    // the bank is a change to this page, the same as it is for /docs.
    sources: ["src/pages/Pricing.tsx", "src/features/faq/entities/questions.ts"],
    changefreq: "monthly",
    priority: "0.7",
    fallback: "2026-07-27",
  },
  {
    path: "/docs",
    // Docs renders the shared FAQ, the audit phases, and the walkthrough entry,
    // so a change to any of those is a change to this page.
    sources: [
      "src/pages/Docs.tsx",
      "src/features/faq/entities/questions.ts",
      "src/features/who-we-are/entities",
      "src/features/watch/videos.ts",
    ],
    changefreq: "monthly",
    priority: "0.6",
    fallback: "2026-09-16",
  },
  {
    path: "/book-a-call",
    // The conversion page. Its rate and minimum come from rates.ts, so a
    // change there is a change to this page.
    sources: ["src/pages/BookACall.tsx", "src/features/pricing/entities/rates.ts"],
    changefreq: "monthly",
    priority: "0.9",
    fallback: "2026-09-21",
  },
  {
    path: "/faq",
    sources: ["src/pages/Faq.tsx", "src/features/faq"],
    // The answers change when the offer or the policy behind one changes,
    // which is not a schedule. It is not weekly and pretending otherwise
    // teaches a crawler to ignore the whole file.
    changefreq: "monthly",
    priority: "0.6",
    fallback: "2026-09-21",
  },
  {
    path: "/careers",
    sources: ["src/pages/Careers.tsx"],
    // There is nothing to apply for, so nothing here goes stale on a schedule.
    // It changes when the hiring position changes, which is not a cadence.
    changefreq: "yearly",
    priority: "0.4",
    fallback: "2026-09-20",
  },
  {
    path: "/security",
    // The posture entity is the page's real content, and the diagram draws the
    // two edge functions, so a change to any of them changes this page.
    sources: [
      "src/pages/Security.tsx",
      "src/features/security",
      "api",
    ],
    changefreq: "monthly",
    priority: "0.5",
    fallback: "2026-09-21",
  },
  {
    path: "/privacy",
    sources: ["src/pages/Privacy.tsx"],
    changefreq: "yearly",
    priority: "0.3",
    fallback: "2026-07-27",
  },
  {
    path: "/terms",
    sources: ["src/pages/Terms.tsx"],
    changefreq: "yearly",
    priority: "0.3",
    fallback: "2026-07-27",
  },
];

/** Every path we prerender, in route-table order. */
export const routePaths = routes.map((r) => r.path);
