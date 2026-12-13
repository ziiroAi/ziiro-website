/**
 * The architecture diagram for each case study: what the system is made of,
 * and the path one piece of work takes through it.
 *
 * Every node and every line of detail is drawn from the work catalog
 * (cases.ts carries the same facts as prose). Nothing here adds a capability
 * the catalog does not describe. Designs are drawn as designs: `mode` says
 * whether the diagram shows something built, designed or prototyped, and the
 * page labels it so.
 *
 * LAYOUT. Nodes sit on a grid: `col` and `row` are 1-based, with optional
 * spans. On a phone the grid is transposed (columns become rows), so a
 * diagram must keep to three rows or fewer to stay three columns wide there.
 * Lines are routed between the measured boxes at runtime, so a node can move
 * without anyone redrawing a path.
 *
 * THE TOUR. `tour` is the walk one piece of work takes, in order. Between two
 * consecutive stops joined by an edge the marker travels the line and draws
 * it in; between two stops with no edge it fades across. Stops may repeat
 * (work returns from a review). The marker waits longer at a `person` node:
 * that is where a person decides.
 */

export type NodeKind = "source" | "step" | "person" | "record" | "output";

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  kind: NodeKind;
  col: number;
  row: number;
  colSpan?: number;
  rowSpan?: number;
  /** What happens here, shown when the node is reached or hovered. */
  detail: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  /** A return path: results flowing back, drawn dashed. */
  feedback?: boolean;
}

export interface DiagramGroup {
  label: string;
  col: number;
  row: number;
  colSpan?: number;
  rowSpan?: number;
}

export interface Diagram {
  mode: "Built" | "Designed" | "Designed and prototyped";
  title: string;
  caption: string;
  /** What travels through the system, for the step readout: "a binder". */
  carries: string;
  cols: number;
  rows: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups?: DiagramGroup[];
  tour: string[];
}

export const DIAGRAMS: Record<string, Diagram> = {
  "rebar-detailing-chennai": {
    mode: "Built",
    title: "One project record, from binder to bar list",
    caption:
      "Follow one client binder through the platform. Every step writes to the same project record, and the yellow steps are where a person confirms before anything moves on.",
    carries: "a client binder",
    cols: 7,
    rows: 3,
    nodes: [
      { id: "binder", label: "Client binder", sub: "One large PDF of mixed sheets", kind: "source", col: 1, row: 2, detail: "The client's binder arrives as one large PDF of mixed sheets, as it always has." },
      { id: "reader", label: "Binder reader", sub: "Reads and matches each page", kind: "step", col: 2, row: 2, detail: "Read page by page and matched against what is on file. Identical sheets are skipped, revised sheets are proposed as revisions and new sheets are staged." },
      { id: "confirm", label: "Sheet check", sub: "Every sheet, before filing", kind: "person", col: 3, row: 2, detail: "A person confirms every sheet the reader proposes before it is filed. Nothing is filed on the system's word alone." },
      { id: "production", label: "Production", sub: "Five reviews, fixed order", kind: "step", col: 4, row: 2, detail: "Every drawing passes the same five reviews in a fixed order. Each return carries written comments and makes a new version, so no stage can be skipped." },
      { id: "reviews", label: "Reviewer signs off", sub: "At each of five stages", kind: "person", col: 4, row: 1, detail: "Every approval in the review chain is a person's. A failed quality check must name its category, so recurring errors are measured." },
      { id: "cad", label: "CAD export", sub: "Saved with each drawing", kind: "source", col: 5, row: 1, detail: "Weights come from the CAD export saved with each drawing, instead of being typed again at every revision." },
      { id: "weight", label: "Weight log", sub: "Alert on a 15% change", kind: "step", col: 5, row: 2, detail: "Weights are read from the export and a person confirms them. A change of more than 15% alerts the project manager." },
      { id: "engineer", label: "Engineer's answer", sub: "Flagged after three weeks", kind: "source", col: 6, row: 1, detail: "A submission with no answer from the engineer in three weeks is flagged, so an overdue reply no longer looks like yesterday's." },
      { id: "delivery", label: "Delivery", sub: "Submission and bar lists", kind: "step", col: 6, row: 2, detail: "The submission email and transmittal are prepared from the record. A bar list cannot be released for a drawing that is not approved." },
      { id: "portal", label: "Client portal", sub: "Status, files and RFIs", kind: "output", col: 7, row: 2, detail: "Each client sees the status, files and RFI answers of their own projects, instead of emailing to ask." },
      { id: "setup", label: "Setup", sub: "Job, team and folders", kind: "step", col: 1, row: 3, detail: "A job is created once, with a unique reference. Its folders are made automatically and the team is chosen from a live view of workload and capacity." },
      { id: "record", label: "One project record", sub: "Replaces seven hand-kept workbooks", kind: "record", col: 2, row: 3, colSpan: 5, detail: "Drawing log, weight log, bar lists, RFIs, change orders: one record per project, written by every step above, instead of seven separate workbooks." },
      { id: "dash", label: "Manager dashboards", sub: "What has waited longest", kind: "output", col: 7, row: 3, detail: "Managers see live dashboards and a priority report of what has waited longest, instead of weekly reports that were days old." },
    ],
    edges: [
      { from: "binder", to: "reader" },
      { from: "reader", to: "confirm" },
      { from: "confirm", to: "production" },
      { from: "reviews", to: "production" },
      { from: "production", to: "weight" },
      { from: "cad", to: "weight" },
      { from: "weight", to: "delivery" },
      { from: "engineer", to: "delivery" },
      { from: "delivery", to: "portal" },
      { from: "setup", to: "record" },
      { from: "confirm", to: "record" },
      { from: "production", to: "record" },
      { from: "delivery", to: "record" },
      { from: "record", to: "dash" },
    ],
    tour: ["setup", "record", "binder", "reader", "confirm", "production", "reviews", "production", "weight", "delivery", "engineer", "delivery", "portal", "record", "dash"],
  },

  "interior-design-studio-ncr": {
    mode: "Built",
    title: "The Business Brain behind the studio",
    caption:
      "Everything the owner used to carry on her phone, in one private portal she can ask. Follow one question from the owner through the Brain and out to her clients and contractors.",
    carries: "the owner's request",
    cols: 5,
    rows: 3,
    nodes: [
      { id: "owner", label: "The owner", sub: "Asks, or says it aloud", kind: "person", col: 1, row: 2, detail: "She asks what is pending on a site, or says a payment aloud. She stays the one who decides; the portal does the remembering." },
      { id: "chat", label: "Typed assistant", sub: "Ask anything about a site", kind: "step", col: 2, row: 1, detail: "One assistant she types to: what is pending, who is on which site, what is still owed." },
      { id: "voice", label: "Voice assistant", sub: "Hindi or English", kind: "step", col: 2, row: 3, detail: "One she talks to in Hindi or English. Say a payment aloud and it is recorded." },
      { id: "brain", label: "Business Brain", sub: "One private portal", kind: "record", col: 3, row: 1, rowSpan: 3, detail: "Every answer about the business, in one place she can ask and each client can see their part of. It used to live in her head and on her phone." },
      { id: "sites", label: "Sites and roadmap", sub: "Value, dates, day by day", kind: "step", col: 4, row: 1, detail: "Every running and finished site with its contract value, dates and notes, and a calendar of the work on each site, day by day." },
      { id: "payments", label: "Payments", sub: "Paid, owed, due out", kind: "step", col: 4, row: 2, detail: "What each site owner has paid and still owes, and what is owed to each contractor." },
      { id: "contractors", label: "Contractors and suppliers", sub: "Trade, materials, site", kind: "step", col: 4, row: 3, detail: "Who works on which site, with their trade and materials." },
      { id: "client", label: "Client view", sub: "Their project, their photos", kind: "output", col: 5, row: 1, detail: "Each client signs in and sees only their own project and its photos. A client who can see the work stops asking where the money went." },
      { id: "reminders", label: "Tomorrow's reminders", sub: "A WhatsApp per contractor", kind: "step", col: 5, row: 2, detail: "The portal drafts a WhatsApp message for every contractor due on site the next day, so the morning round of calls is gone." },
      { id: "send", label: "She reads and sends", sub: "Nothing goes out unseen", kind: "person", col: 5, row: 3, detail: "She reads each drafted reminder and presses send herself." },
    ],
    edges: [
      { from: "owner", to: "chat" },
      { from: "owner", to: "voice" },
      { from: "chat", to: "brain" },
      { from: "voice", to: "brain" },
      { from: "brain", to: "sites" },
      { from: "brain", to: "payments" },
      { from: "brain", to: "contractors" },
      { from: "sites", to: "client" },
      { from: "contractors", to: "reminders" },
      { from: "reminders", to: "send" },
    ],
    tour: ["owner", "voice", "brain", "payments", "brain", "sites", "client", "brain", "contractors", "reminders", "send"],
  },

  "architecture-practice-chandigarh": {
    mode: "Designed",
    title: "A lead engine in front, a delivery record behind",
    caption:
      "Follow one enquiry from the shop window to the principal's calendar. The engine sorts at the door, so no architect's hour goes on a caller who was never going to hire the practice.",
    carries: "an enquiry",
    cols: 6,
    rows: 3,
    nodes: [
      { id: "instagram", label: "Instagram", sub: "Now shows the starting fee", kind: "source", col: 1, row: 1, detail: "The widest channel, and the one that carried no price signal. The design puts the starting fee and minimum plot size wherever first impressions happen." },
      { id: "website", label: "Website and search", sub: "Fixed links and listings", kind: "source", col: 1, row: 2, detail: "Social buttons pointed at the website builder's accounts and search engines read template placeholders. Both are corrected, and the form asks budget, timeline and source." },
      { id: "referrals", label: "Referrals and partners", sub: "Asked for, on time", kind: "source", col: 1, row: 3, detail: "A request for a referral and a review at design sign-off and at handover, plus a tracked channel with plot brokers and material showrooms." },
      { id: "window", label: "Shop window", sub: "Fee and plot size stated", kind: "step", col: 2, row: 2, detail: "Every channel states the starting fee and minimum plot size up front, so the price signal arrives before the phone call." },
      { id: "answer", label: "Answered at once", sub: "Written reply and a call", kind: "step", col: 3, row: 2, detail: "An enquiry from any channel gets a written reply and a voice call straight away, and a follow-up on WhatsApp. Calls go only to people who enquired or opted in." },
      { id: "qualify", label: "Qualify", sub: "Budget, plot, timeline", kind: "step", col: 4, row: 2, detail: "The caller asks plot size, location, project type, budget and timeline, and states the starting fee politely." },
      { id: "fit", label: "A good fit", sub: "Booked with a brief", kind: "step", col: 5, row: 1, detail: "A good fit is booked into the principal's calendar with a one-page brief." },
      { id: "notyet", label: "Not yet", sub: "Kept warm", kind: "output", col: 5, row: 2, detail: "A good fit who is not ready is kept warm with relevant projects." },
      { id: "nofit", label: "Not a fit", sub: "A polite reply", kind: "output", col: 5, row: 3, detail: "A poor fit gets a polite reply, and no architect's time goes on the call." },
      { id: "meeting", label: "The principal meets", sub: "Who counts as a fit is his call", kind: "person", col: 6, row: 1, detail: "The first meeting stays the principal's. The fee shown and who counts as a fit are people's decisions too." },
      { id: "record", label: "Delivery record", sub: "Decided, changed, who by when", kind: "record", col: 6, row: 2, rowSpan: 2, detail: "Client and site meetings are recorded with consent. A summary of what was decided, what changed and who does what by when is checked by the architect, sent to the client and filed to the project." },
    ],
    edges: [
      { from: "instagram", to: "window" },
      { from: "website", to: "window" },
      { from: "referrals", to: "window" },
      { from: "window", to: "answer" },
      { from: "answer", to: "qualify" },
      { from: "qualify", to: "fit" },
      { from: "qualify", to: "notyet" },
      { from: "qualify", to: "nofit" },
      { from: "fit", to: "meeting" },
      { from: "meeting", to: "record" },
    ],
    tour: ["instagram", "window", "answer", "qualify", "nofit", "qualify", "notyet", "qualify", "fit", "meeting", "record"],
  },

  "marketing-agency-noida": {
    mode: "Designed",
    title: "Four departments, one pipeline, around the call",
    caption:
      "Follow one lead from the ad to the booked meeting. The pipeline is built for speed at the one point that loses most leads: the first call.",
    carries: "a lead",
    cols: 6,
    rows: 3,
    groups: [
      { label: "Marketing", col: 1, row: 1, colSpan: 2, rowSpan: 3 },
      { label: "Intelligence", col: 3, row: 1, rowSpan: 3 },
      { label: "Sales", col: 4, row: 1, rowSpan: 3 },
      { label: "Back Office", col: 5, row: 1, colSpan: 2, rowSpan: 3 },
    ],
    nodes: [
      { id: "study", label: "Study the niche", sub: "Ads that ran longest", kind: "step", col: 1, row: 1, detail: "Which ads in the client's niche have run longest, what they promise and how they open. An ad that has run for months is the best public sign of one that works." },
      { id: "build", label: "Build the ad", sub: "Hook, offer, proof", kind: "step", col: 1, row: 2, detail: "The client's own ad, built from the winners' hook, offer, proof and call to action, with a lead form that asks only what Sales needs." },
      { id: "approve", label: "Agency approves", sub: "Before it goes live", kind: "person", col: 1, row: 3, detail: "A person at the agency approves the ad before the campaign goes live." },
      { id: "campaign", label: "Campaign live", sub: "With a short lead form", kind: "step", col: 2, row: 2, detail: "The campaign runs with a lead form that asks only what Sales needs." },
      { id: "lead", label: "A lead arrives", sub: "Interest lasts minutes", kind: "source", col: 2, row: 3, detail: "For a few minutes the person who filled the form is interested and has the phone in their hand." },
      { id: "score", label: "Check and score", sub: "Real, unique, a fit", kind: "step", col: 3, row: 2, detail: "Every lead is checked the moment it arrives: is the number real, is it a duplicate, does it fit the client's area and budget. Marked hot, warm or cold; hot goes to Sales at once." },
      { id: "weekly", label: "Weekly readout", sub: "Ads that made meetings", kind: "step", col: 3, row: 1, detail: "Each week Intelligence tells Marketing which ads produced meetings, not just forms." },
      { id: "call", label: "Voice call at once", sub: "Hindi or English", kind: "step", col: 4, row: 2, detail: "The voice caller phones as soon as the lead is scored, inside permitted calling hours, as the client's own representative, and asks the client's qualifying questions." },
      { id: "retry", label: "Try again", sub: "At a different hour", kind: "step", col: 4, row: 3, detail: "No answer means another attempt at a different time of day, up to a set number of attempts, instead of one to three tries and giving up." },
      { id: "qualified", label: "Meeting offered", sub: "On the same call", kind: "step", col: 4, row: 1, detail: "A qualified lead is offered a meeting or a site visit on the same call. What the caller may promise is set by people." },
      { id: "book", label: "Meeting booked", sub: "Confirmation and reminder", kind: "step", col: 5, row: 1, detail: "Booked on the salesperson's calendar, with a confirmation and a reminder sent to the lead." },
      { id: "crm", label: "One CRM record", sub: "Recording and transcript", kind: "record", col: 5, row: 2, detail: "The lead, its score, the answers, the recording and the transcript, in one record instead of one sheet per campaign." },
      { id: "brief", label: "Salesperson's brief", sub: "In the lead's own words", kind: "output", col: 6, row: 1, detail: "What the lead wants, in their own words, instead of a name and a number." },
      { id: "story", label: "Every lead's story", sub: "For the monthly review", kind: "output", col: 6, row: 2, detail: "The agency can show its client what happened to every lead, instead of hearing that the leads were junk." },
    ],
    edges: [
      { from: "study", to: "build" },
      { from: "build", to: "approve" },
      { from: "approve", to: "lead" },
      { from: "build", to: "campaign" },
      { from: "campaign", to: "lead" },
      { from: "lead", to: "score" },
      { from: "score", to: "call" },
      { from: "call", to: "retry" },
      { from: "call", to: "qualified" },
      { from: "qualified", to: "book" },
      { from: "call", to: "crm" },
      { from: "book", to: "brief" },
      { from: "crm", to: "story" },
      { from: "score", to: "weekly" },
      { from: "weekly", to: "study", feedback: true },
    ],
    tour: ["study", "build", "approve", "lead", "score", "call", "retry", "call", "qualified", "book", "brief", "crm", "story", "weekly", "study"],
  },

  "software-company-noida": {
    mode: "Designed",
    title: "One record, read by every department's agent",
    caption:
      "Follow one task from arrival to the next department. The agent reads the router first, loads only what the task needs, and new facts go back into the Brain through one keeper.",
    carries: "a task",
    cols: 5,
    rows: 3,
    nodes: [
      { id: "task", label: "A task", sub: "From a person or an agent", kind: "source", col: 1, row: 2, detail: "A price, a client, a post, a proposal: it arrives from a person or from another agent." },
      { id: "router", label: "Router", sub: "Read first, every time", kind: "step", col: 2, row: 2, detail: "One page every agent reads first. It names the files to load for the task at hand, so an agent reads only what the task needs." },
      { id: "brain", label: "Business Brain", sub: "Core, offer, sales, clients, memory", kind: "record", col: 2, row: 3, colSpan: 2, detail: "Plain files grouped by what the company needs to know. Each fact has one home and carries its date and its source; the proof file decides what may be claimed to a buyer." },
      { id: "agent", label: "Department agent", sub: "One of seven", kind: "step", col: 3, row: 2, detail: "Sales, Deals, Marketing, Operations, Intelligence, Customer or Back Office: each with its own agent, working folder and list of jobs, set against a map of 137 business jobs." },
      { id: "approve", label: "A person approves", sub: "Claims, prices, anything to a client", kind: "person", col: 3, row: 1, detail: "What may be claimed to a buyer, prices, and anything that goes out to a client are approved by a person. The agents prepare the work." },
      { id: "board", label: "Shared board", sub: "The handoff", kind: "step", col: 4, row: 2, detail: "Agents hand work to each other by leaving a request on a shared board, and every decision is logged with its reason." },
      { id: "next", label: "Next department", sub: "Picks it up with context", kind: "output", col: 5, row: 2, detail: "The next department's agent picks the request up with the context it needs, on its first day as on its hundredth." },
      { id: "chief", label: "Chief agent", sub: "The one keeper of facts", kind: "step", col: 5, row: 3, detail: "Settles conflicts between departments and is the only one that changes company facts. When two sources disagree, there is a fixed order of trust." },
    ],
    edges: [
      { from: "task", to: "router" },
      { from: "router", to: "brain" },
      { from: "brain", to: "agent" },
      { from: "agent", to: "approve" },
      { from: "agent", to: "board" },
      { from: "board", to: "next" },
      { from: "board", to: "chief" },
      { from: "chief", to: "brain", feedback: true },
    ],
    tour: ["task", "router", "brain", "agent", "approve", "agent", "board", "next", "board", "chief", "brain"],
  },

  "marketing-agency-gurugram": {
    mode: "Designed and prototyped",
    title: "A growth system, and the operations layer under it",
    caption:
      "Top: the four-department pipeline we designed, each with one job, all working from one record. Bottom: the team operations layer we built as a prototype and showed the owner.",
    carries: "a lead, then a task",
    cols: 6,
    rows: 3,
    groups: [
      { label: "Growth system · designed", col: 1, row: 1, colSpan: 6, rowSpan: 2 },
      { label: "Team operations layer · prototype", col: 1, row: 3, colSpan: 6 },
    ],
    nodes: [
      { id: "marketing", label: "Marketing", sub: "Every lead in one place", kind: "step", col: 1, row: 1, detail: "Reach the right audience and capture every lead in one place, instead of across inboxes, DMs and sheets." },
      { id: "intel", label: "Intelligence", sub: "Qualifies, shows what works", kind: "step", col: 2, row: 1, detail: "Qualify leads and show what is performing and what is not: priorities to Sales, what to scale or cut to Marketing." },
      { id: "sales", label: "Sales", sub: "Every lead to a close", kind: "step", col: 3, row: 1, detail: "Work every lead through inbound and outbound calls until it closes. One owner at every stage." },
      { id: "backoffice", label: "Back Office", sub: "Same onboarding, every time", kind: "step", col: 4, row: 1, detail: "Onboard every new client the same way, from contract and payment to brand assets and ad-account access." },
      { id: "launch", label: "Campaign launch", sub: "On time", kind: "output", col: 5, row: 1, detail: "Launches stop slipping because onboarding no longer runs over scattered emails and calls." },
      { id: "record", label: "One shared record", sub: "Every department works from it", kind: "record", col: 1, row: 2, colSpan: 5, detail: "One record every department works from, with results from Sales and Back Office flowing back to Marketing." },
      { id: "chat", label: "Team chat", sub: "Where work is assigned", kind: "source", col: 1, row: 3, detail: "Tasks used to be given as chat messages, most without a deadline, and finished work often left no trace." },
      { id: "assistant", label: "Operations assistant", sub: "Message becomes a task", kind: "step", col: 2, row: 3, detail: "A message becomes a task with an owner and a deadline. It asks for whatever is missing, reminds people on the due day and takes late work up the chain." },
      { id: "digest", label: "Evening digest", sub: "One message a day", kind: "step", col: 3, row: 3, detail: "What was assigned, delivered and moved, what is overdue, what waits for approval, and which lead flows are failing." },
      { id: "approvals", label: "Owner approves", sub: "On one page", kind: "person", col: 4, row: 3, detail: "Important work waits for the owner's decision on one page. Nothing marked important goes live without it." },
      { id: "copy", label: "Copy and graphics", sub: "Drafted, checked against SOPs", kind: "step", col: 5, row: 3, detail: "Routine captions, ad copy and template graphics are drafted for the account managers and checked against the agency's own SOPs before a person reviews them." },
      { id: "monitor", label: "Lead-flow monitor", sub: "Silence reported same day", kind: "step", col: 6, row: 3, detail: "A lead flow that fails or goes silent is reported the same day. One client's flow once failed for days and nobody was told." },
    ],
    edges: [
      { from: "marketing", to: "intel" },
      { from: "intel", to: "sales" },
      { from: "sales", to: "backoffice" },
      { from: "backoffice", to: "launch" },
      { from: "marketing", to: "record" },
      { from: "intel", to: "record" },
      { from: "sales", to: "record" },
      { from: "backoffice", to: "record" },
      { from: "chat", to: "assistant" },
      { from: "assistant", to: "record" },
      { from: "assistant", to: "digest" },
      { from: "digest", to: "approvals" },
      { from: "copy", to: "approvals" },
      { from: "monitor", to: "record" },
    ],
    tour: ["marketing", "intel", "sales", "backoffice", "launch", "record", "chat", "assistant", "digest", "approvals", "copy", "approvals", "monitor", "record"],
  },
};

export function diagramFor(slug: string | undefined): Diagram | undefined {
  return slug ? DIAGRAMS[slug] : undefined;
}
