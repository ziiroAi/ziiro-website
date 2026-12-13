/**
 * Every string the hero's column says, in one place (the two buttons carry
 * their own labels, in HeroActions.tsx).
 *
 * The descriptor, the headline and the support are the owner's revenue-leak
 * copy (hero-copy brief, 2026-12-06), word for word, British "enquiry"
 * included. They are the owner's wording, so they are not polished here. None
 * of them claims a client, a number or a result.
 */

/**
 * The positioning line, set as the small mono descriptor over the h1.
 *
 * It replaced the "Diagnose · Build · Optimize" pill. The three stages are
 * still the offer taxonomy where an engagement is bought (/products, /pricing,
 * /docs); Home now opens on what Ziiro is for. At 96 characters it is a
 * wrapped line rather than a pill (Hero.tsx): two lines beside the brain on
 * most desktops, three on a phone.
 */
export const EYEBROW = "Business improvement";

/**
 * The headline: one sentence in two tones of one sans family. Joined by
 * HEADLINE_LINE_GAP (Hero.tsx), the two halves are the brief's headline
 * exactly: "Stop losing customers between the first enquiry and the final
 * sale."
 *
 * The lead, the loss, sits in --text-primary; the tail, where it happens,
 * drops to --text-secondary, so the sentence turns once and resolves. The
 * split is after "customers" for that reason and for a practical one: "Stop
 * losing customers" is a run that can hold a single line both beside the
 * brain and on a 320px phone, and hero-copy.css sizes the headline so that it
 * does. The tail then breaks after "enquiry" on desktop and tablets (three
 * lines in all) and into three short lines on a phone, never leaving a word on
 * its own.
 */
// December 2026 repositioning (ziiro.polsia.io): the headline is the
// positioning itself. Was "Stop losing customers / between the first enquiry
// and the final sale."
export const HEADLINE_LEAD = "Technology partner";
export const HEADLINE_TAIL = "for operations and revenue.";

/**
 * The brief's subheadline: what Ziiro does about the headline's loss, in the
 * order it happens, the gaps found first and the systems built after. "Help
 * recover" is the owner's hedge and stays: the hero promises no figure.
 */
export const SUPPORT =
  "We study how work moves, find the leaks, and build tailored AI-assisted systems for operations, marketing and sales.";

export const TRUST = "Strategy sessions · Workflow mapping · Tailored AI-assisted systems";
