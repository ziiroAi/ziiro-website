// Official brand marks in public/logos/tools/, shapes unmodified (only each root viewBox is cropped to the artwork).
// Horizontal logo lockups for light backgrounds; Airtable is its icon mark only, because Airtable publishes its
// lockups as PNG, not SVG. The order mixes AI models, automation and CRM / sales tools, so that after Claude and
// OpenAI no two neighbours are the same kind.
export interface Tool {
  /** Brand name, used as the logo's alt text. */
  name: string;
  /** Public path of the official SVG logo, e.g. "/logos/tools/claude.svg". */
  src: string;
  /** The SVG's viewBox width and height, rendered on the img so its box is reserved before the file loads. */
  width: number;
  height: number;
  /**
   * Optical size: a height multiplier for a mark whose weight is off beside the lockups, up for one that reads small
   * (a bare icon, a compact cloud), down for a heavy, wide lockup. At most 1.4, the row's headroom
   * (tool-marquee.css --tm-room). Leave unset for every other logo.
   */
  scale?: number;
  /**
   * "gray": shown in grayscale instead of the strip's single ink. Only for a brand with no official one-colour mark,
   * whose white detail the single ink would fill in solid (manager.md, carousel Salesforce decision).
   */
  tone?: "gray";
}

export const TOOLS: readonly Tool[] = [
  { name: "Claude", src: "/logos/tools/claude.svg", width: 512, height: 110 },
  { name: "OpenAI", src: "/logos/tools/openai.svg", width: 512, height: 126 },
  { name: "Salesforce", src: "/logos/tools/salesforce.svg", width: 999, height: 699.242, tone: "gray", scale: 1.4 },
  { name: "Google Gemini", src: "/logos/tools/google-gemini.svg", width: 344, height: 126.43 },
  { name: "Zapier", src: "/logos/tools/zapier.svg", width: 500, height: 135.59 },
  { name: "Mistral AI", src: "/logos/tools/mistral-ai.svg", width: 751.461, height: 132.75, scale: 0.9 },
  { name: "n8n", src: "/logos/tools/n8n.svg", width: 84.69, height: 24 },
  { name: "Apollo.io", src: "/logos/tools/apollo-io.svg", width: 152, height: 40 },
  { name: "Make", src: "/logos/tools/make.svg", width: 97.34, height: 20, scale: 0.9 },
  { name: "Perplexity", src: "/logos/tools/perplexity.svg", width: 649, height: 129.776 },
  { name: "HubSpot", src: "/logos/tools/hubspot.svg", width: 512, height: 148.58 },
  { name: "Tray.ai", src: "/logos/tools/tray-ai.svg", width: 144, height: 41.826 },
  { name: "Slack", src: "/logos/tools/slack.svg", width: 2500, height: 632.6 },
  { name: "ElevenLabs", src: "/logos/tools/elevenlabs.svg", width: 694, height: 90, scale: 0.75 },
  { name: "Notion", src: "/logos/tools/notion.svg", width: 1198.78, height: 349.49 },
  { name: "Workato", src: "/logos/tools/workato.svg", width: 139.832, height: 22.355, scale: 0.9 },
  { name: "Airtable", src: "/logos/tools/airtable.svg", width: 24, height: 20.08, scale: 1.3 },
  { name: "journy.io", src: "/logos/tools/journy-io.svg", width: 1147.343, height: 277.72 },
  { name: "LangChain", src: "/logos/tools/langchain.svg", width: 130.19, height: 24 },
  { name: "Pipedrive", src: "/logos/tools/pipedrive.svg", width: 511.37, height: 115.94 },
  { name: "Google Workspace", src: "/logos/tools/google-workspace.svg", width: 512, height: 65.79 },
  { name: "Retool", src: "/logos/tools/retool.svg", width: 320.054, height: 62.101 },
  { name: "Stripe", src: "/logos/tools/stripe.svg", width: 512, height: 213.15 },
  { name: "Cohere", src: "/logos/tools/cohere.svg", width: 1918, height: 320, scale: 0.9 },
  { name: "Twilio", src: "/logos/tools/twilio.svg", width: 512, height: 154.15 },
];
