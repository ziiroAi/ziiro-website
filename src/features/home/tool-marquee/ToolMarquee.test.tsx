// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { ToolMarquee } from "./ToolMarquee";
import { TOOLS, type Tool } from "./tools";

const SAMPLE: readonly Tool[] = [
  { name: "Claude", src: "/logos/tools/claude.svg", width: 512, height: 110 },
  { name: "OpenAI", src: "/logos/tools/openai.svg", width: 512, height: 126 },
  { name: "Salesforce", src: "/logos/tools/salesforce.svg", width: 999, height: 699.242 },
];

let host: HTMLDivElement;
let root: Root;

beforeAll(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});

function mount(tools?: readonly Tool[]) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(tools ? <ToolMarquee tools={tools} /> : <ToolMarquee />));
}

/** The logos a screen reader reaches: outside any aria-hidden subtree and named by their alt. */
function namedLogos(): HTMLImageElement[] {
  return [...host.querySelectorAll("img")].filter((img) => !img.closest('[aria-hidden="true"]') && img.alt !== "");
}

describe("ToolMarquee, the Home page's tool logo strip", () => {
  it("names every tool exactly once for assistive tech, by its logo's alt text", () => {
    mount(SAMPLE);
    expect(namedLogos().map((img) => [img.alt, img.getAttribute("src")])).toEqual(SAMPLE.map((t) => [t.name, t.src]));
  });

  it("repeats the set once more for the seamless loop, hidden from assistive tech", () => {
    mount(SAMPLE);
    const hidden = host.querySelectorAll('[aria-hidden="true"]');
    expect(hidden).toHaveLength(1);
    const copies = [...hidden[0].querySelectorAll("img")];
    expect(copies.map((img) => img.getAttribute("src"))).toEqual(SAMPLE.map((t) => t.src));
    expect(copies.map((img) => img.alt)).toEqual(SAMPLE.map(() => ""));
    expect(host.querySelectorAll("img")).toHaveLength(SAMPLE.length * 2);
  });

  it("never lazy-loads a logo, so the copy keeps its width and the loop stays seamless", () => {
    mount(SAMPLE);
    expect([...host.querySelectorAll("img")].filter((img) => img.getAttribute("loading") === "lazy")).toEqual([]);
  });

  it("renders nothing when the list is empty", () => {
    mount([]);
    expect(host.innerHTML).toBe("");
  });

  it("is labelled by a heading that names the tools without claiming a partnership", () => {
    mount(SAMPLE);
    const label = host.querySelector("section")?.getAttribute("aria-labelledby");
    const heading = label ? document.getElementById(label) : null;
    expect(heading?.tagName).toBe("H2");
    expect(heading?.textContent).toBe("Tools we build with");
  });

  it("shows TOOLS when given no list", () => {
    mount();
    expect(namedLogos().map((img) => img.alt)).toEqual(TOOLS.map((t) => t.name));
  });

  it("gives a tone gray tool's logos the gray modifier, in both sets, and an untoned tool's none", () => {
    mount([{ ...SAMPLE[2], tone: "gray" }, SAMPLE[0]]);
    const gray = (src: string) => [...host.querySelectorAll(`img[src="${src}"]`)].map((img) => img.classList.contains("is-gray"));
    expect(gray("/logos/tools/salesforce.svg")).toEqual([true, true]);
    expect(gray(SAMPLE[0].src)).toEqual([false, false]);
  });

  it("exempts Salesforce alone from the single ink: it has no official one-colour mark", () => {
    expect(TOOLS.filter((t) => t.tone === "gray").map((t) => t.name)).toEqual(["Salesforce"]);
  });

  it("reserves every logo's box before its file loads: width and height attributes on each img", () => {
    mount(SAMPLE);
    expect([...host.querySelectorAll("img")].map((img) => [img.getAttribute("width"), img.getAttribute("height")])).toEqual(
      [...SAMPLE, ...SAMPLE].map((t) => [String(t.width), String(t.height)]),
    );
  });

  it("exposes a scaled tool's optical scale to CSS as --tm-scale, in both sets, and leaves the others unset", () => {
    mount([{ ...SAMPLE[0], scale: 1.3 }, SAMPLE[1]]);
    const scale = (src: string) =>
      [...host.querySelectorAll<HTMLImageElement>(`img[src="${src}"]`)].map((img) => img.style.getPropertyValue("--tm-scale"));
    expect(scale(SAMPLE[0].src)).toEqual(["1.3", "1.3"]);
    expect(scale(SAMPLE[1].src)).toEqual(["", ""]);
  });

  it("takes every tool's width and height from its SVG's viewBox", () => {
    // Concatenated, not a template literal: Vite rewrites new URL(`…${x}`, import.meta.url) into an asset lookup.
    const viewBox = (src: string) =>
      readFileSync(new URL("../../../../public" + src, import.meta.url), "utf8").match(/viewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number);
    expect(TOOLS.map((t) => [t.name, t.width, t.height])).toEqual(TOOLS.map((t) => [t.name, ...(viewBox(t.src) ?? []).slice(2)]));
  });

  it("scales only where the optical weight is off, within the row's 1.4x headroom", () => {
    // Up: Salesforce's compact cloud and Airtable's bare icon read small. Down: the heavy, wide lockups (Make, and
    // from T8 Mistral AI, ElevenLabs, Workato and Cohere) read heaviest.
    expect(TOOLS.filter((t) => t.scale !== undefined).map((t) => [t.name, t.scale! > 1 ? "up" : "down"])).toEqual([
      ["Salesforce", "up"],
      ["Mistral AI", "down"],
      ["Make", "down"],
      ["ElevenLabs", "down"],
      ["Workato", "down"],
      ["Airtable", "up"],
      ["Cohere", "down"],
    ]);
    expect(TOOLS.filter((t) => t.scale !== undefined && !(t.scale > 0 && t.scale <= 1.4))).toEqual([]);
  });
});

/** A stylesheet's text with its whitespace collapsed, so rules read on one line. */
const css = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8").replace(/\s+/g, " ");

describe("tool-marquee.css, where the loop lives", () => {
  const strip = css("./tool-marquee.css");

  it("slides the track by exactly one set: each set ends in one gap and the keyframe stops at -50 %", () => {
    expect(strip).toMatch(/\.tm-set \{[^}]*gap: var\(--tm-gap\);[^}]*padding-right: var\(--tm-gap\);/);
    expect(strip).toContain("@keyframes tm-slide { to { transform: translateX(-50%); } }");
  });

  it("stands still under reduced motion: no animation, one wrapped set, no copy", () => {
    const still = strip.slice(strip.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(still).toMatch(/\.tm-track \{[^}]*animation: none;/);
    expect(still).toMatch(/\.tm-set \{[^}]*flex-wrap: wrap;/);
    expect(still).toContain(".tm-set[aria-hidden] { display: none; }");
  });

  it("keeps tone gray logos in grayscale in both themes, never the single ink that would fill them in solid", () => {
    expect(strip).toContain('.tm-logo.is-gray, [data-theme="dark"] .tm-logo.is-gray { filter: grayscale(1);');
  });

  it("sizes a scaled logo by --tm-scale but keeps its row: margins take the extra back, and the clip has 1.4x headroom", () => {
    expect(strip).toMatch(/\.tm-logo \{[^}]*height: calc\(var\(--tm-logo-h\) \* var\(--tm-scale, 1\)\);/);
    expect(strip).toMatch(/\.tm-logo \{[^}]*margin-block: calc\(var\(--tm-logo-h\) \* \(1 - var\(--tm-scale, 1\)\) \/ 2\);/);
    expect(strip).toMatch(/\.tm-view \{[^}]*--tm-room: calc\(var\(--tm-logo-h\) \* 0\.2\);/);
  });

  it("rides in the entry stylesheet through flow.css, so the prerendered strip is styled at first paint", () => {
    expect(css("../../funnel/flow/flow.css")).toContain('@import "../../home/tool-marquee/tool-marquee.css";');
  });
});
