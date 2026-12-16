/**
 * The work examples: six anonymous case studies, each at its recorded stage.
 *
 * Source of truth: `06 Business/(C) work catalog/(C) ziiro work catalog.md`
 * (December 2026). The card lines (`sector`, `place`, `stage`, `title`,
 * `summary`) follow the short form used on ziiro.polsia.io; everything under
 * `sections` is the catalog's own wording. Nothing here names a client, and
 * system designs and prototypes are described as design work, not as
 * delivered results. Do not add a figure, a result or a client name that the
 * catalog does not carry.
 */

export type Block =
  | { kind: "p"; text: string }
  /** A plain or numbered list. `title` items render as a bold lead-in. */
  | {
      kind: "list";
      ordered?: boolean;
      items: { title?: string; text: string }[];
    }
  /** The catalog's `<!-- flow -->` lists: a left-to-right sequence. */
  | { kind: "flow"; steps: { name: string; text: string }[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  /** A figure source or a footnote, set small. */
  | { kind: "note"; text: string };

export interface CaseSection {
  title: string;
  blocks: Block[];
}

export interface CaseStudy {
  slug: string;
  sector: string;
  place: string;
  /** The recorded stage: what kind of work this was. */
  stage: string;
  /** The card's headline: the system, not the client. */
  title: string;
  /** One line under the card headline. */
  summary: string;
  /** The detail page's h1: who the work was for. */
  heading: string;
  /** "Audit and build · July to December 2026", as the catalog dates it. */
  period: string;
  /** At-a-glance, from the catalog's summary table. */
  problem: string;
  system: string;
  /**
   * Whether the work was done for a client. False for the two system
   * designs drawn from a problem seen across businesses (catalog: "Where this
   * comes from"); the page says "Client names are withheld." only when true.
   */
  hasClient: boolean;
  sections: CaseSection[];
}

export const CASES: CaseStudy[] = [
  {
    slug: "rebar-detailing-united-states",
    sector: "Rebar detailing",
    place: "United States",
    stage: "Audit and build",
    title: "One project platform",
    summary:
      "Carries setup, production with five recorded reviews, delivery and a client portal on one project record.",
    heading: "A rebar detailing company in the United States",
    period: "Audit and build · July to December 2026",
    problem:
      "Drawings, submissions and bar lists moved through spreadsheets and email.",
    system:
      "One project platform: setup, production, delivery and a client portal.",
    hasClient: true,
    sections: [
      {
        title: "The business",
        blocks: [
          {
            kind: "p",
            text: "A structural engineering services company in the United States, with more than eighty engineers across three cities in India. It does outsourced rebar detailing, bar lists and project management for concrete contractors and steel fabricators in the United States and Canada. Dozens of projects run in parallel, each with its own client, team and deadlines.",
          },
        ],
      },
      {
        title: "What we audited",
        blocks: [
          {
            kind: "p",
            text: "The company's own requirements document, a discovery call with its management, the weight log workbook kept for each project, and a review of the working prototype with every role. Each finding was traced to a requirement and rated by its effect on quality, delivery, cost, revenue and control.",
          },
        ],
      },
      {
        title: "What we found",
        blocks: [
          {
            kind: "list",
            ordered: true,
            items: [
              {
                title: "Spreadsheets were the database.",
                text: "Seven separate workbooks were kept by hand: the drawing log, weight log, bar list log, control codes, RFIs, change orders and invoices.",
              },
              {
                title: "Reviews left no record.",
                text: "Every drawing passed five review stages by email before it reached the engineer. None was recorded, and a stage could be skipped.",
              },
              {
                title: "The same data was typed twice.",
                text: "The weight of every drawing was typed again from CAD into a workbook at every revision. Client binders were split into sheets and filed by hand.",
              },
              {
                title: "Work was pulled, never pushed.",
                text: "Nobody was told when work was waiting for them. An engineer's reply three weeks overdue looked the same as a submission sent yesterday.",
              },
              {
                title: "Clients and management saw old news.",
                text: "Clients emailed to ask for status, and management read weekly reports that were days old.",
              },
            ],
          },
          {
            kind: "p",
            text: "The audit counted 15 findings, 9 of them high impact. It found strengths too: the review chain was already well defined and the engineers were experienced. The process did not need replacing. It needed a system that carried it.",
          },
        ],
      },
      {
        title: "What we recommended first",
        blocks: [
          {
            kind: "p",
            text: "Five actions that cost nothing, for the first week: give every drawing a due date and one owner, check every Monday for submissions older than three weeks, name binder sheets one way, lock the trackers and turn on version history, and send every submission from one shared mailbox.",
          },
        ],
      },
      {
        title: "What we built",
        blocks: [
          {
            kind: "p",
            text: "One platform that carries a project from the client's binder to the released bar list, in four parts on one project record.",
          },
          {
            kind: "flow",
            steps: [
              { name: "Setup", text: "The job, the team and the folders" },
              { name: "Production", text: "Detailing and five recorded reviews" },
              { name: "Delivery", text: "Submission, engineer's answer, bar lists" },
              { name: "Client portal", text: "Status, files and RFIs" },
            ],
          },
          {
            kind: "list",
            items: [
              {
                title: "Setup.",
                text: "A job is created once, with a unique reference. Its folders are made automatically, and the team is chosen from a live view of workload and capacity.",
              },
              {
                title: "Binder reader.",
                text: "The client's binder, one large PDF of mixed sheets, is read page by page and matched against what is on file. Identical sheets are skipped, revised sheets are proposed as revisions and new sheets are staged. A person confirms every sheet before it is filed.",
              },
              {
                title: "Production.",
                text: "Every drawing passes the same five reviews in a fixed order. Each return carries written comments and makes a new version. A quality check that fails must name its category, so recurring errors are measured.",
              },
              {
                title: "Weight log.",
                text: "Weights are read from the CAD export saved with each drawing, and a person confirms them. A change of more than 15% alerts the project manager.",
              },
              {
                title: "Delivery.",
                text: "The submission email and transmittal are prepared from the record. A submission with no answer from the engineer in three weeks is flagged. A bar list cannot be released for a drawing that is not approved.",
              },
              {
                title: "Client portal and dashboards.",
                text: "Each client sees the status, files and RFI answers of their own projects. Managers see live dashboards and a priority report of what has waited longest.",
              },
            ],
          },
        ],
      },
      {
        title: "What people still decide",
        blocks: [
          {
            kind: "p",
            text: "Every sheet the binder reader proposes. Every weight before anyone relies on it. Every approval in the review chain. The system reads and prepares, and a person confirms before anything is filed.",
          },
        ],
      },
      {
        title: "Why this was the right thing to build",
        blocks: [
          {
            kind: "p",
            text: "The company already knew how a drawing should move. It lost time in the gaps between people. A review chain that the system carries cannot be skipped or forgotten, and data read once from the source does not have to be typed again.",
          },
        ],
      },
    ],
  },
  {
    slug: "interior-design-studio-ncr",
    sector: "Interior design studio",
    place: "NCR",
    stage: "Audit and build",
    title: "Website and private Business Brain portal",
    summary:
      "A private portal for sites, payments, contractors, suppliers, client views and two assistants.",
    heading: "An interior design studio",
    period: "Audit and build · July to August 2026",
    problem:
      "The owner ran every site, payment and contractor from her own phone.",
    system: "The Business Brain: a private portal with two assistants.",
    hasClient: true,
    sections: [
      {
        title: "The business",
        blocks: [
          {
            kind: "p",
            text: "A one-person interior design studio in the NCR. The owner designs, quotes, buys material, briefs contractors and collects payments herself, for homes and small commercial spaces. Almost all of her work comes from referrals.",
          },
        ],
      },
      {
        title: "What we audited",
        blocks: [
          {
            kind: "p",
            text: "A long interview with the owner and one of her own quotations, run through ziiro's audit engine. The engine scores the seven functions of a business, lists every leak it finds, and puts a cost and a payback period on each fix.",
          },
        ],
      },
      {
        title: "What we found",
        blocks: [
          {
            kind: "list",
            ordered: true,
            items: [
              {
                title: "Demand was healthy.",
                text: "About nine in ten clients came through referrals, and her projects had grown several times over in eighteen months.",
              },
              {
                title: "Design was being given away.",
                text: "Her own quotation listed the design fee as complimentary.",
              },
              {
                title: "Nobody knew the margin.",
                text: "She kept whatever was left from a fixed quote, kept no accounts and paid herself no regular salary.",
              },
              {
                title: "She was the operating system.",
                text: "She phoned every contractor every morning. When labour did not turn up, she heard it from the client.",
              },
              {
                title: "Approvals did not stick.",
                text: "Clients approved a 2D drawing, then asked for free changes once the space was built.",
              },
              {
                title: "Payments stalled.",
                text: "The first money goes into demolition, so the client saw a broken site, doubted where the money had gone and delayed the next payment.",
              },
            ],
          },
        ],
      },
      {
        title: "What we recommended first",
        blocks: [
          {
            kind: "p",
            text: "Three fixes that need no software: charge for design, hold to the payment schedule already printed on her quotations, and get sign-off on a 3D view before building. The audit ranked these above every build, because they cost almost nothing and pay back fastest.",
          },
        ],
      },
      {
        title: "What we built",
        blocks: [
          {
            kind: "p",
            text: "The studio's website, and behind it a private portal we call the Business Brain.",
          },
          {
            kind: "list",
            items: [
              {
                title: "Sites.",
                text: "Every running and finished site, with its contract value, dates and notes.",
              },
              {
                title: "Payments.",
                text: "What each site owner has paid and still owes, and what is owed to each contractor.",
              },
              {
                title: "Contractors and suppliers.",
                text: "Who works on which site, with their trade and materials.",
              },
              {
                title: "Roadmap.",
                text: "A calendar of the work on each site, day by day.",
              },
              {
                title: "Client view.",
                text: "Each of her clients signs in and sees only their own project and its photos.",
              },
              {
                title: "Two assistants.",
                text: "One she types to, and one she talks to in Hindi or English. She can ask what is pending on a site, or say a payment aloud and have it recorded.",
              },
              {
                title: "Tomorrow's reminders.",
                text: "The portal drafts a WhatsApp message for every contractor due on site the next day. She reads it and presses send.",
              },
            ],
          },
        ],
      },
      {
        title: "Why this was the right thing to build",
        blocks: [
          {
            kind: "p",
            text: "Every answer about the business sat in the owner's head or on her phone. The Business Brain puts it in one place that she can ask, and that each client can see their own part of. A client who can see the work stops asking where the money went.",
          },
        ],
      },
    ],
  },
  {
    slug: "architecture-practice-chandigarh",
    sector: "Architecture practice",
    place: "Chandigarh region",
    stage: "Audit and system design",
    title: "Lead engine and delivery record",
    summary:
      "A designed lead engine in front of the practice, with a delivery record behind it.",
    heading: "An architecture practice in the Chandigarh region",
    period: "Audit and system design · September 2026",
    problem:
      "Every enquiry became a phone call, and the best clients came by chance.",
    system:
      "A lead engine in front of the practice and a delivery record behind it.",
    hasClient: true,
    sections: [
      {
        title: "The business",
        blocks: [
          {
            kind: "p",
            text: "An architecture and interior design practice in the Chandigarh region, established for over a decade. A principal architect and a team of seven or eight architects design premium homes, commercial and hospitality projects, with outside consultants for structure and services. It holds a premium fee and turns small work away.",
          },
        ],
      },
      {
        title: "What we audited",
        blocks: [
          {
            kind: "p",
            text: "A discovery meeting with the principal, and a line-by-line check of the practice's public presence: its website, its search listing, the listing sites and its Instagram.",
          },
        ],
      },
      {
        title: "What we found",
        blocks: [
          {
            kind: "list",
            ordered: true,
            items: [
              {
                title: "Every enquiry became a phone call.",
                text: "Nothing asked for budget, timeline or plot size first. A team member spoke to every caller and judged fit by feel. Missed calls went to voicemail.",
              },
              {
                title: "The widest channel carried no price signal.",
                text: "Instagram brought the most enquiries that could not afford the practice, and it was the one place where its starting fee appeared nowhere.",
              },
              {
                title: "The website was leaking.",
                text: "Its social buttons pointed to the website builder's accounts and not the practice's own, and the business details that search engines read were still template placeholders.",
              },
              {
                title: "The best clients came by chance.",
                text: "Referrals brought the right clients, and nothing asked for one at the moments a client was happiest.",
              },
              {
                title: "Nothing was measured by source.",
                text: "Which channel brought the right clients was a feeling, so marketing was decided on instinct.",
              },
              {
                title: "Delivery would feel growth first.",
                text: "The principal named late delivery, miscommunication and plans drifting on site as the problems of today. More projects on the same team would magnify them.",
              },
            ],
          },
          {
            kind: "p",
            text: "The last point is the whole industry's problem. In a 2026 survey of architecture firms, 70% named scope creep as the most common cause of project overruns.",
          },
          {
            kind: "note",
            text: "Figure: 2026 Architecture Industry Benchmark Report, as published by Total Synergy.",
          },
        ],
      },
      {
        title: "The system we designed",
        blocks: [
          {
            kind: "p",
            text: "A lead engine in front of the practice, and a delivery record behind it.",
          },
          {
            kind: "flow",
            steps: [
              { name: "Shop window", text: "Starting fee and plot size stated" },
              { name: "Enquiry", text: "Gets a reply and a call at once" },
              { name: "Qualify", text: "Budget, plot, timeline, source" },
              { name: "Sort", text: "A fit, not yet, or not a fit" },
              { name: "Meeting", text: "Booked, with a one-page brief" },
            ],
          },
          {
            kind: "list",
            items: [
              {
                title: "Fix the shop window.",
                text: "Point every link at the practice's own accounts, correct what search engines read, state a starting fee and a minimum plot size wherever first impressions happen, and extend the contact form to ask budget, timeline and source.",
              },
              {
                title: "Inbound, answered at once.",
                text: "An enquiry from any channel gets a written reply and a voice call. The caller asks plot size, location, project type, budget and timeline, states the starting fee politely, and follows up on WhatsApp.",
              },
              {
                title: "Three outcomes.",
                text: "A good fit is booked into the principal's calendar with a one-page brief. A good fit who is not ready is kept warm with relevant projects. A poor fit gets a polite reply, and no architect's time goes on the call.",
              },
              {
                title: "Outbound and partners.",
                text: "Personal emails and LinkedIn messages to developers and to commercial and hospitality owners, and a tracked referral channel with the people who meet the right clients first: plot brokers and material showrooms. Voice calls and WhatsApp go only to people who enquired or opted in.",
              },
              {
                title: "Referrals made routine.",
                text: "A request for a referral and a review at design sign-off and at handover.",
              },
              {
                title: "Delivery record.",
                text: "Client and site meetings are recorded with consent. A summary of what was decided, what changed and who does what by when is checked by the architect, sent to the client and filed to the project. As the project book grows, one live view shows every project's stage and next milestone.",
              },
            ],
          },
        ],
      },
      {
        title: "What people still decide",
        blocks: [
          {
            kind: "p",
            text: "The fee that is shown. Who counts as a fit. Every summary before it goes to a client. The first meeting itself.",
          },
        ],
      },
      {
        title: "Why this design",
        blocks: [
          {
            kind: "p",
            text: "The quality of the work was never the problem. The practice was losing its architects' hours to people who were never going to hire it, and its best source of clients was left to chance. The system filters at the door, asks for referrals on time and writes every decision down, so a larger project book runs the way a small one does.",
          },
        ],
      },
    ],
  },
  {
    slug: "marketing-agency-noida",
    sector: "Marketing agency",
    place: "Noida",
    stage: "System design",
    title: "Four-department ad-to-meeting system",
    summary:
      "A designed pipeline across Marketing, Intelligence, Sales and Back Office.",
    heading: "A Noida marketing agency",
    period: "System design · from the ad to the booked meeting",
    problem: "Hot leads went cold before anyone called them.",
    system: "An ad-to-meeting system across four departments.",
    hasClient: false,
    sections: [
      {
        title: "The business",
        blocks: [
          {
            kind: "p",
            text: "A marketing agency in Noida that runs Meta lead campaigns for local businesses: property brokers, clinics, coaching institutes. The team is small. The owner sells, manages the accounts and answers the clients.",
          },
        ],
      },
      {
        title: "Where this comes from",
        blocks: [
          {
            kind: "p",
            text: "In the Gurugram audit, and in our calls and research with other agency owners, one problem kept coming up: leads are paid for and then not called in time. This is the system ziiro designed for that problem.",
          },
        ],
      },
      {
        title: "The problem: hot leads go cold",
        blocks: [
          { kind: "p", text: "Follow one lead." },
          {
            kind: "list",
            ordered: true,
            items: [
              { text: "A person fills the form on an ad. For a few minutes they are interested and have the phone in their hand." },
              { text: "The lead lands in a sheet. If the automation behind it has stopped, nobody notices for days." },
              { text: "The first call comes hours later, or the next morning. A lead from 9 pm or from a Sunday waits longest." },
              { text: "The lead does not pick up. After one to three tries the caller moves on." },
              { text: "A lead who says \"call me on Saturday\" is noted in WhatsApp and forgotten." },
              { text: "The salesperson who finally meets the lead gets a name and a number, and nothing about what the lead wants." },
              { text: "At the monthly review the client says the leads were junk. The agency cannot show what happened to each one." },
              { text: "The client pauses the campaign, and the agency has to find a new client to replace them." },
            ],
          },
          {
            kind: "p",
            text: "Calling data says the same. In one published set of 18.4 million outbound calls in India in 2026, 41% connected on the first attempt and 66% by the third. Most callers stop after one to three attempts, while a booked site visit often takes six to ten.",
          },
          {
            kind: "note",
            text: "Figures: public reports from calling and call-tracking companies, 2026.",
          },
        ],
      },
      {
        title: "The system: four departments, one pipeline",
        blocks: [
          {
            kind: "flow",
            steps: [
              { name: "Marketing", text: "Studies the niche and builds the ad" },
              { name: "Campaign", text: "Goes live with a lead form" },
              { name: "Intelligence", text: "Checks and scores each lead" },
              { name: "Sales", text: "Calls, verifies and qualifies" },
              { name: "Back Office", text: "Logs the lead and books the meeting" },
            ],
          },
          {
            kind: "list",
            items: [
              {
                title: "Marketing: put the right ad in front of the right people.",
                text: "Study the competition in the client's niche: which ads have run longest, what they promise and how they open. Break the winners down into hook, offer, proof and call to action. Build the client's own ad from what was learned, with a lead form that asks only what Sales needs. A person at the agency approves the ad before the campaign goes live.",
              },
              {
                title: "Intelligence: decide which leads get a call first.",
                text: "Check every lead the moment it arrives: is the number real, is it a duplicate, does it fit the client's area and budget. Mark it hot, warm or cold. Send hot leads to Sales at once and keep warm ones for a follow-up round. Each week, tell Marketing which ads produced meetings, not just forms.",
              },
              {
                title: "Sales: speak to every hot lead while the interest is fresh.",
                text: "The voice caller phones the lead as soon as it is scored, inside permitted calling hours, in Hindi or English, as the client's own representative. It confirms who it is speaking to, asks the client's qualifying questions and answers the first objections. If nobody answers, it tries again at a different time of day, up to a set number of attempts. A qualified lead is offered a meeting or a site visit on the same call.",
              },
              {
                title: "Back Office: make sure nothing said on the call is lost.",
                text: "Write the lead, its score, the answers, the recording and the transcript into the CRM. Book the meeting on the salesperson's calendar and send the lead a confirmation and a reminder. Give the salesperson a short brief before the meeting, and record what happened after it, so the agency can show its client the story of every lead.",
              },
            ],
          },
        ],
      },
      {
        title: "What people still decide",
        blocks: [
          {
            kind: "p",
            text: "The ad before it goes live. The qualifying questions, and what the caller may promise. The calling hours. Anything about price. The system prepares the work and a person approves it.",
          },
        ],
      },
      {
        title: "What changes",
        blocks: [
          {
            kind: "table",
            head: ["", "Today", "With the system"],
            rows: [
              ["First call", "Hours later, or the next day", "As the lead arrives, inside calling hours"],
              ["Follow-up", "One to three tries, then given up", "A set number of tries at different hours"],
              ["Lead record", "One sheet per campaign", "One CRM record, with recording and transcript"],
              ["Salesperson's brief", "A name and a number", "What the lead wants, in their own words"],
              ["Monthly review", "\"The leads are junk\"", "The story of every lead, on record"],
              ["Ad decisions", "Clicks and cost per lead", "Which ads produced meetings"],
            ],
          },
        ],
      },
      {
        title: "Why this design",
        blocks: [
          {
            kind: "p",
            text: "The agency has already paid for the lead. The cheapest gain left is to make sure someone speaks to it. The Gurugram agency needed structure across its whole pipeline. This agency needs speed at one point in it, so the same four departments are arranged around the call.",
          },
        ],
      },
    ],
  },
  {
    slug: "software-company-noida",
    sector: "Software company",
    place: "Noida",
    stage: "System design",
    title: "Business Brain for a whole company",
    summary:
      "One structured company record with department agents working from it.",
    heading: "A software company in Noida",
    period: "System design · the Business Brain for a whole company",
    problem: "What the company knew lived in chats and in people's heads.",
    system:
      "The Business Brain for a whole company: one record, with department agents working from it.",
    hasClient: false,
    sections: [
      {
        title: "The business",
        blocks: [
          {
            kind: "p",
            text: "A software company in Noida: a small team that sells, builds and supports its own product, working together mostly over chat and calls.",
          },
        ],
      },
      {
        title: "Where this comes from",
        blocks: [
          {
            kind: "p",
            text: "The businesses in this catalog kept what they knew in chats and in people's heads. This is the system ziiro designed for that problem, described for a software company.",
          },
        ],
      },
      {
        title: "The problem",
        blocks: [
          {
            kind: "p",
            text: "What the company knows is spread over chat groups, a CRM, a notes tool, and calls where decisions are made and never written down. Every new teammate, and every new AI session, starts from zero. The same question gets two answers, and a line in a pitch drifts away from what is true.",
          },
        ],
      },
      {
        title: "One structured record of the company",
        blocks: [
          { kind: "p", text: "Plain files, grouped by what the company needs to know." },
          {
            kind: "table",
            head: ["Part", "What it holds"],
            rows: [
              ["Core", "The company, the team, the buyer, what is true this week, and the proof file"],
              ["Offer", "What is sold, the prices, and older offers a prospect may have heard"],
              ["Sales", "The playbook, scripts, objections and past proposals"],
              ["Clients", "One file per client: who they are, what was done, the money, what is open"],
              ["Communication", "The founder's voice, the channels, and who may send what"],
              ["Platforms", "The rules for each content platform"],
              ["Knowledge", "How each product works, operations and engineering"],
              ["Memory", "Every correction the founder has made, and the questions still open"],
              ["Log and raw", "A dated record of every change, and the untouched sources behind each fact"],
            ],
          },
          {
            kind: "list",
            items: [
              {
                title: "A router.",
                text: "One page that every agent reads first. It names the files to load for the task at hand: a price, a client, a post, a proposal. An agent reads only what the task needs.",
              },
              {
                title: "Four rules.",
                text: "Each fact has one home. Each fact carries its date and its source. The proof file decides what may be claimed to a buyer. When two sources disagree, there is a fixed order of trust.",
              },
              {
                title: "A shared board.",
                text: "Agents hand work to each other by leaving a request on a shared board. A chief agent settles conflicts between departments and is the only one that changes company facts. Every decision is logged with its reason.",
              },
            ],
          },
        ],
      },
      {
        title: "Departments and a skill tree",
        blocks: [
          {
            kind: "p",
            text: "The company's work is split into seven departments, and each department's work into job groups, set against a published map of 137 business jobs. Each department has its own agent, its own working folder and its own list of jobs.",
          },
          {
            kind: "table",
            head: ["Department", "Job groups"],
            rows: [
              ["Sales", "Targeting, lead sourcing, enrichment, outreach writing, sequencing and sending"],
              ["Deals", "Inbound, reply handling, call cycle, deal documents, pipeline upkeep"],
              ["Marketing", "Creation, repurposing, distribution, insights, brand deals"],
              ["Operations", "Onboarding, client communication, build operations, knowledge, reliability"],
              ["Intelligence", "Company, people, markets, monitoring, synthesis"],
              ["Customer", "Support, success, community"],
              ["Back Office", "Money in, finance operations, records, reporting, office, talent"],
            ],
          },
        ],
      },
      {
        title: "How a task moves",
        blocks: [
          {
            kind: "flow",
            steps: [
              { name: "Task", text: "Arrives from a person or another agent" },
              { name: "Router", text: "The agent reads it first" },
              { name: "Files", text: "It loads only what the task needs" },
              { name: "Work", text: "Done in its own department" },
              { name: "Board", text: "A handoff for the next department" },
              { name: "Brain", text: "New facts go back in, dated" },
            ],
          },
        ],
      },
      {
        title: "What people still decide",
        blocks: [
          {
            kind: "p",
            text: "What may be claimed to a buyer. Prices. Anything that goes out to a client. Changes to company facts, which pass through one keeper. The agents prepare the work and a person approves it.",
          },
        ],
      },
      {
        title: "Why this design",
        blocks: [
          {
            kind: "p",
            text: "An agent is only as good as what it can read. Put what the company knows in one dated, sourced record, give each department a clear job, and an agent can do useful work on its first day, the same as a new teammate who was handed the right files.",
          },
        ],
      },
    ],
  },
  {
    slug: "marketing-agency-gurugram",
    sector: "Marketing agency",
    place: "Gurugram",
    stage: "Audit, system design and prototype",
    title: "Four-department growth system",
    summary:
      "The system was designed alongside a team operations prototype shown to the owner.",
    heading: "A Gurugram marketing agency",
    period: "Audit, system design and prototype · October to November 2026",
    problem:
      "Leads and new clients had no single owner, and work inside the team could not be seen.",
    system: "A four-department growth system, and a team operations prototype.",
    hasClient: true,
    sections: [
      {
        title: "The business",
        blocks: [
          {
            kind: "p",
            text: "A performance marketing agency in Gurugram with a team of about twelve. It runs Google, Meta, LinkedIn and YouTube campaigns and SEO for its clients, most of them in real estate.",
          },
        ],
      },
      {
        title: "What we audited",
        blocks: [
          {
            kind: "p",
            text: "With the owner's permission we read the agency's own working record: the team's WhatsApp group, the business calendar, the automation account that carries leads into sheets, the SOPs and content packs, and the ad accounts.",
          },
        ],
      },
      {
        title: "What we found",
        blocks: [
          {
            kind: "list",
            ordered: true,
            items: [
              {
                title: "Client acquisition had no system.",
                text: "Leads came in from paid ads, LinkedIn, the website and referrals, then landed in different inboxes, DMs and sheets. Nobody owned a lead from start to finish, so replies were uneven and some leads went cold with no follow-up on record.",
              },
              {
                title: "Onboarding was different for every client.",
                text: "After a client said yes, the team chased the contract, the payment, the brand assets and the ad-account access over scattered emails and calls. Launches slipped.",
              },
              {
                title: "Work inside the team could not be seen.",
                text: "Tasks were given as chat messages, most of them without a deadline. Finished work and approvals often left no trace in the chat. One client's lead flow failed for days and nobody was told.",
              },
            ],
          },
        ],
      },
      {
        title: "The system we designed",
        blocks: [
          {
            kind: "p",
            text: "One pipeline run by four departments. Each has one job and hands its work on with the context the next one needs.",
          },
          {
            kind: "table",
            head: ["Department", "Its one job", "Hands off to"],
            rows: [
              ["Marketing", "Reach the right audience and capture every lead in one place", "Intelligence, then Sales"],
              ["Sales", "Work every lead through inbound and outbound calls until it closes", "Back Office, for won deals"],
              ["Intelligence", "Qualify leads and show what is performing and what is not", "Sales for priorities, Marketing for what to scale or cut"],
              ["Back Office", "Onboard every new client the same way, from contract to campaign launch", "The client, and Intelligence"],
            ],
          },
          {
            kind: "p",
            text: "Four principles hold it together: one owner at every stage, clean handoffs, one record that every department works from, and results from Sales and Back Office flowing back to Marketing.",
          },
        ],
      },
      {
        title: "What we built first",
        blocks: [
          {
            kind: "p",
            text: "A working prototype of the team operations layer, shown to the owner on a call.",
          },
          {
            kind: "list",
            items: [
              {
                title: "Operations assistant.",
                text: "It sits in the team's chat. A message becomes a task with an owner and a deadline. It asks for whatever is missing, reminds people on the due day and takes late work up the chain.",
              },
              {
                title: "Evening digest.",
                text: "Once a day the owner gets one message: what was assigned, delivered and moved, what is overdue, what waits for approval, and which lead flows are failing.",
              },
              {
                title: "Copy and graphics modules.",
                text: "Routine captions, ad copy and template graphics are drafted for the account managers, then checked against the agency's own SOPs before a person reviews them.",
              },
              {
                title: "Approvals.",
                text: "Important work waits for the owner's decision on one page. Nothing marked important goes live without it.",
              },
              {
                title: "Lead-flow monitor.",
                text: "A lead flow that fails or goes silent is reported the same day.",
              },
            ],
          },
        ],
      },
      {
        title: "Why this was the right thing to build",
        blocks: [
          {
            kind: "p",
            text: "The agency did not lack demand or people. It lacked a record: of who owns a lead, of what a new client still owes at onboarding, of which task is due today. Each part of the system puts one of those records in one place.",
          },
        ],
      },
    ],
  },
];

export const workPath = (slug: string) => `/work/${slug}`;

export function caseBySlug(slug: string | undefined): CaseStudy | undefined {
  return CASES.find((c) => c.slug === slug);
}

/** The line every list of this work carries, from the catalog. */
export const WORK_DISCLAIMER =
  "System designs and prototypes are described as design work, not as delivered results.";
