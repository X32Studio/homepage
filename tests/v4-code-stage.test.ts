import { execFileSync, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";
import { runInNewContext } from "node:vm";
import { parse, type DefaultTreeAdapterTypes } from "parse5";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { getSiteContent } from "../src/lib/content";
import { getStackLayers } from "../src/lib/stack";

type Node = DefaultTreeAdapterTypes.Node;
type Element = DefaultTreeAdapterTypes.Element;
type SceneScenario = { layer: string; scene: string; status: string };
type Locale = "en" | "zh";
type Viewport = readonly [number, number];
type FramingResult = { viewport: number; failures: string[]; boxes: number[][]; labels: number };

const scenes: readonly SceneScenario[] = [
  { layer: "self-loop", scene: "self-loop-gate", status: "VERIFIED_MERGE" },
  { layer: "skills-system", scene: "skills-routing-dag", status: "ROUTING_LOCKED" },
  { layer: "argus", scene: "argus-jev-tree", status: "CONFLICT_PRESERVED" },
  { layer: "agent-dao", scene: "agent-dao-structure", status: "STRUCTURAL_EQUILIBRIUM" },
];
const locales: readonly Locale[] = ["en", "zh"];
const chapterStarts = [0, 32, 61, 99, 141, 169];
const seeds = [17, 52, 87];
const viewports: readonly Viewport[] = [[320, 844], [360, 844], [375, 844], [390, 844], [960, 900], [961, 900], [1159, 900], [1440, 900]];
const firefox = process.env.X32_FIREFOX || "firefox";
const browserAvailable = Boolean(process.env.X32_FIREFOX) || spawnSync(firefox, ["--version"]).status === 0;
const htmlPath = (locale: Locale) => locale === "en" ? "dist/index.html" : "dist/zh/index.html";
const read = (file: string) => readFileSync(file, "utf8");
const children = (node: Node): Node[] => "childNodes" in node ? node.childNodes : [];
const text = (node: Node): string => "value" in node ? node.value : children(node).map(text).join("");
const attr = (element: Element, name: string) => element.attrs.find((item) => item.name === name)?.value;
const has = (name: string) => (element: Element) => attr(element, name) !== undefined;
const tag = (name: string) => (element: Element) => element.tagName === name;

function find(node: Node, predicate: (element: Element) => unknown): Element[] {
  const match = "tagName" in node && predicate(node) ? [node] : [];
  return match.concat(children(node).flatMap((child) => find(child, predicate)));
}

function one(node: Node, predicate: (element: Element) => unknown): Element {
  const matches = find(node, predicate);
  expect(matches).toHaveLength(1);
  return matches[0]!;
}

class Control extends EventTarget {
  dataset: Record<string, string> = {};
  attributes = new Map<string, string>();
  classes = new Set<string>();
  classList = {
    add: (name: string) => this.classes.add(name),
    toggle: (name: string, force: boolean) => force ? this.classes.add(name) : this.classes.delete(name),
  };
  disabled = false;
  textContent = "";
  constructor(element?: Element) {
    super();
    for (const { name, value } of element?.attrs ?? []) {
      this.attributes.set(name, value);
      if (name.startsWith("data-")) {
        this.dataset[name.slice(5).replace(/-([a-z])/g, (_, first: string) => first.toUpperCase())] = value;
      }
    }
  }
  setAttribute(name: string, value: string) { this.attributes.set(name, value); }
  getAttribute(name: string) { return this.attributes.get(name); }
  querySelector(): Control | null { return null; }
  click() { if (!this.disabled) this.dispatchEvent(new Event("click")); }
}

class Media extends Control {
  currentTime = 0;
  readyState = 0;
  paused = true;
  ended = false;
  play() { this.paused = false; this.dispatchEvent(new Event("play")); return Promise.resolve(); }
  pause() { this.paused = true; this.dispatchEvent(new Event("pause")); }
  tick(seconds: number) { this.currentTime = seconds; this.dispatchEvent(new Event("timeupdate")); }
  loadMetadata() {
    this.currentTime = 0;
    this.readyState = 1;
    this.dispatchEvent(new Event("loadedmetadata"));
  }
}

class Canvas extends Control {
  constructor(public width = 1440, public height = 900) { super(); }
  drawnGate = "";
  draws = 0;
  getContext() {
    const noop = () => {};
    const gradient = () => ({ addColorStop: noop });
    return {
      setTransform: noop, setLineDash: noop, beginPath: noop, closePath: noop,
      moveTo: noop, lineTo: noop, arc: noop, fillRect: noop, strokeRect: noop,
      fill: noop, stroke: noop, save: noop, restore: noop,
      createRadialGradient: gradient, createLinearGradient: gradient,
      fillText: (label: string) => {
        this.draws++;
        if (label.startsWith("FAULT DEFLECTED")) this.drawnGate = "REJECT_LOOPBACK";
        if (label.startsWith("VERIFIED MERGE")) this.drawnGate = "VERIFIED_MERGE";
      },
    };
  }
}

let run = 0;

function stageDocument(locale: Locale, reduced = false) {
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout"] });
  const doc = parse(read(htmlPath(locale)));
  const motion = Object.assign(new EventTarget(), { matches: reduced });
  const window = Object.assign(new EventTarget(), {
    matchMedia: (query: string) => /prefers-reduced-motion\s*:\s*reduce/.test(query) ? motion :
      Object.assign(new EventTarget(), { matches: false }),
    devicePixelRatio: 1,
    setTimeout, clearTimeout, setInterval, clearInterval,
  });
  const frames = new Map<number, FrameRequestCallback>();
  let frameId = 0;
  let previousFrame = 0;
  const canvas = new Canvas();
  const thesis = new Canvas();
  const toggle = new Control(one(doc, has("data-hero-video-toggle")));
  const thesisToggle = new Control(one(doc, has("data-thesis-toggle")));
  const pills = find(doc, has("data-hero-scene-pill")).map((element) => new Control(element));
  const rail = find(doc, has("data-stack-jump")).map((element) => new Control(element));
  const readout = new Control(one(doc, has("data-hero-stage-readout")));
  const video = new Media();
  const root = new Control();
  const thesisRoot = { querySelector: (selector: string) => ({
    "[data-thesis-stage]": thesis, "[data-thesis-toggle]": thesisToggle,
  })[selector] ?? null };
  vi.stubGlobal("window", window);
  vi.stubGlobal("document", {
    querySelector: (selector: string) => ({
      "[data-hero-section]": root, "[data-hero-stage]": canvas, "[data-hero-video]": video,
      "[data-hero-video-toggle]": toggle, "[data-hero-stage-readout]": readout,
    })[selector] ?? null,
    querySelectorAll: (selector: string) => ({
      "[data-hero-scene-pill]": pills, "[data-stack-jump]": rail, "[data-thesis-root]": [thesisRoot],
    })[selector] ?? [],
  });
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => { frames.set(++frameId, cb); return frameId; });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  return {
    canvas, thesis, toggle, thesisToggle, pills, rail, readout, video, window, motion,
    async mount() {
      const id = ++run;
      for (const script of find(doc, (element) => tag("script")(element) && has("src")(element))) {
        const source = attr(script, "src")!;
        if (!source.startsWith("/_astro/") || attr(script, "type") !== "module") continue;
        await import(`${pathToFileURL(resolve("dist" + source)).href}?session=${id}`);
      }
    },
    frame(timestamp: number) {
      for (const [id, callback] of [...frames]) if (frames.delete(id)) callback(timestamp);
      vi.advanceTimersByTime(previousFrame ? timestamp - previousFrame : 0);
      previousFrame = timestamp;
    },
  };
}

function cinemaDocument(locale: Locale) {
  const doc = parse(read(htmlPath(locale)));
  const film = new Media();
  const play = new Control(one(doc, has("data-cinema-play")));
  const chapters = find(doc, has("data-cinema-chapter")).map((element) => new Control(element));
  const root = {
    querySelector: (selector: string) => ({
      "[data-cinema-video]": film, "[data-cinema-play]": play,
    })[selector] ?? null,
    querySelectorAll: (selector: string) => selector === "[data-cinema-chapter]" ? chapters : [],
  };
  const scripts = find(doc, (element) => element.tagName === "script" && attr(element, "type") === "module")
    .map((element) => {
      const src = attr(element, "src");
      return src?.startsWith("/_astro/") ? read("dist" + src) : text(element);
    }).filter((script) => script.includes("[data-cinema-root]"));
  expect(scripts).toHaveLength(1);
  runInNewContext(scripts[0]!, { document: {
    querySelectorAll: (selector: string) => selector === "[data-cinema-root]" ? [root] : [],
  } });
  return { film, play, chapters,
    active: () => chapters.filter((chapter) => chapter.getAttribute("aria-pressed") === "true")
      .map((chapter) => Number(chapter.dataset.startSeconds)) };
}

function recordGlyphs() {
  const glyphs = new Map<string, number[]>();
  const fillText = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (label, x, y, maxWidth?) {
    if (this.canvas.matches("[data-hero-stage]") && this.globalAlpha > 0) {
      const m = this.measureText(label);
      const scale = maxWidth === undefined ? 1 : Math.min(1, maxWidth / m.width);
      glyphs.set(label, [x - m.actualBoundingBoxLeft * scale, y - m.actualBoundingBoxAscent,
        x + m.actualBoundingBoxRight * scale, y + m.actualBoundingBoxDescent]);
    }
    return maxWidth === undefined ? fillText.call(this, label, x, y) : fillText.call(this, label, x, y, maxWidth);
  };
  Object.assign(window, { glyphs });
}

async function inspectFraming(frame: HTMLIFrameElement): Promise<FramingResult> {
  const win = frame.contentWindow! as Window & { glyphs: Map<string, number[]> };
  const doc = win.document;
  const select = <T extends HTMLElement = HTMLElement>(selector: string) => doc.querySelector<T>(selector)!;
  const failures: string[] = [];
  const check = (condition: boolean, message: string) => { if (!condition) failures.push(message); };
  const viewport = Number(frame.width);
  const stacked = viewport <= 1159;
  const scenePills = [...doc.querySelectorAll<HTMLButtonElement>("[data-hero-scene-pill]")];
  const toggle = select<HTMLButtonElement>("[data-hero-video-toggle]");
  await doc.fonts.ready;
  const canvas = select<HTMLCanvasElement>("[data-hero-stage]");
  await Promise.all(select("[data-hero-section]").getAnimations({ subtree: true }).map((animation) => animation.finished));
  const rect = (selector: string) => select(selector).getBoundingClientRect();
  const css = (selector: string) => win.getComputedStyle(select(selector));
  const [narrative, stage, controls, rail] = [".hero-narrative", ".hero-backdrop", ".hero-bar-wrap", ".index-rail"].map(rect);
  const surface = canvas.getBoundingClientRect();
  const video = select<HTMLVideoElement>("[data-hero-video]");
  const videoCss = win.getComputedStyle(video);
  const posterCss = css(".hero-poster-layer");
  if (stacked) {
    check(narrative.bottom <= stage.top && stage.bottom <= controls.top && controls.bottom <= rail.top,
      "narrative, stage, controls and index rail occupy separate rows in reading order");
    check(css(".hero-scrim").display === "none" && css(".hero-backdrop").backgroundColor === "rgb(7, 8, 10)",
      "unshaded stage on obsidian");
    check(videoCss.objectFit === "contain" && videoCss.objectPosition === "50% 50%", "video fit and centering");
    check(posterCss.backgroundSize === "contain" && posterCss.backgroundPosition === "50% 50%", "poster fit and centering");
  } else {
    check(narrative.right < rail.left && stage.top < rail.top && stage.bottom > rail.bottom, "desktop backdrop and rail dock");
    check(css(".hero-scrim").display !== "none" && videoCss.objectFit === "cover" && posterCss.backgroundSize === "cover",
      "desktop scrim and full-bleed fallback");
  }
  for (const selector of ["[data-hero-stage]", "[data-hero-video]", ".hero-poster-layer"]) {
    const { left, right, top, bottom, width, height } = rect(selector);
    const { opacity, visibility } = css(selector);
    check(Number(opacity) > 0 && visibility === "visible" && width > 0 && height > 0
      && left >= stage.left && right <= stage.right && top >= stage.top && bottom <= stage.bottom, selector);
  }
  const poster = doc.createElement("img");
  poster.src = posterCss.backgroundImage.slice(5, -2);
  await poster.decode();
  check(poster.naturalWidth > 0 && video.videoWidth > 0, "poster decodes and video has intrinsic dimensions");
  check(stage.left >= 0 && stage.right <= viewport && doc.documentElement.scrollWidth <= viewport, "horizontal overflow");
  if (toggle.getAttribute("aria-pressed") === "false") toggle.click();
  let labels = 0;
  for (const [index, pill] of scenePills.entries()) {
    if (index) { win.glyphs.clear(); pill.click(); }
    const scene = pill.dataset.heroScenePill;
    const outcome = ["SHIPPED LEDGER", "1 MOUNTED", "DECISION BOARD", "COMMIT LEDGER"][index]!;
    check([...win.glyphs.keys()].some((label) => label.startsWith(outcome)), `${scene} outcome painted`);
    for (const [label, [left, top, right, bottom]] of win.glyphs) {
      labels++;
      check(left >= 0 && top >= 0 && right <= surface.width && bottom <= surface.height
        && (stacked || surface.left + right <= rail.left || surface.top + bottom <= rail.top || surface.top + top >= rail.bottom),
      `${scene}: ${label} bounds [${left},${top},${right},${bottom}]`);
    }
    const readout = doc.createRange();
    readout.selectNodeContents(select("[data-readout-text]"));
    check(readout.getBoundingClientRect().right <= rect("[data-hero-stage-bar]").right, `${scene} readout fits the controls`);
  }
  return { viewport, failures, labels, boxes: [narrative, stage, controls, rail].map(({ x, y, width, height }) => [x, y, width, height]) };
}

async function browserFraming(locale: Locale) {
  const folder = mkdtempSync(resolve(tmpdir(), "x32-framing-"));
  const output = pathToFileURL(resolve("dist")).href;
  const html = read(htmlPath(locale));
  const fileUrl = (name: string) => pathToFileURL(resolve(folder, name)).href;
  let page = html;
  for (const [index, link] of find(parse(html), (el) => attr(el, "rel") === "stylesheet").entries()) {
    const href = attr(link, "href")!;
    const name = `style-${index}.css`;
    const css = read("dist" + href).replace(/url\((["']?)([^"')]+)\1\)/g, (_, _quote: string, value: string) =>
      `url("${new URL(value.startsWith("/") ? output + value : value, output + href)}")`);
    writeFileSync(resolve(folder, name), css);
    page = page.replace(href, fileUrl(name));
  }
  page = page.replace(/(["'])\/(?=_astro\/|media\/|assets\/)/g, `$1${output}/`);
  writeFileSync(resolve(folder, "page.html"), page.replace("<head>", `<head><script>(${recordGlyphs})();</script>`));
  writeFileSync(resolve(folder, "user.js"), 'user_pref("browser.dom.window.dump.enabled", true);\nuser_pref("security.fileuri.strict_origin_policy", false);');
  writeFileSync(resolve(folder, "matrix.html"), `<body><script>(async () => {
    const frame = document.body.appendChild(document.createElement("iframe"));
    for (const [width, height] of ${JSON.stringify(viewports)}) {
      frame.width = width; frame.height = height;
      await new Promise(resolve => { frame.onload = resolve; frame.src = "page.html?" + width; });
      dump("X32 " + JSON.stringify(await (${inspectFraming})(frame)) + "\\n");
    }
  })().catch(error => dump("X32 error " + error.stack + "\\n"));</script>`);
  return new Promise<FramingResult[]>((resolveResults, reject) => {
    const child = spawn(firefox, ["--headless", "--no-remote", "--profile", folder, fileUrl("matrix.html")],
      { stdio: ["ignore", "pipe", "ignore"], signal: AbortSignal.timeout(35_000) });
    const results: FramingResult[] = [];
    const lines = createInterface({ input: child.stdout });
    child.once("error", reject);
    child.once("exit", () => {
      if (results.length === viewports.length) resolveResults(results);
      else reject(new Error(`Firefox produced ${results.length}/${viewports.length} framing results`));
    });
    lines.on("line", (line) => {
      if (!line.startsWith("X32 ")) return;
      if (line.startsWith("X32 error ")) { child.kill(); reject(new Error(line)); return; }
      results.push(JSON.parse(line.slice(4)));
      if (results.length === viewports.length) child.kill();
    });
  }).finally(() => rmSync(folder, { recursive: true, force: true }));
}

beforeAll(() => {
  if (locales.some((locale) => !existsSync(htmlPath(locale)))) {
    execFileSync("npm", ["run", "build"], { stdio: "inherit", timeout: 115_000 });
  }
}, 120_000);
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it.each(locales)("STAGE-HERO publishes four paired scene controls, rail targets, and a fallback preload hint on %s", (locale) => {
  const doc = parse(read(htmlPath(locale)));
  const hero = one(doc, has("data-hero-section"));
  const canvas = one(hero, has("data-hero-stage"));
  expect(canvas.tagName).toBe("canvas");
  expect(attr(canvas, "aria-hidden")).toBe("true");
  expect(attr(one(hero, has("data-hero-video")), "preload")).toBe("metadata");
  const controls = one(hero, has("data-hero-stage-bar"));
  expect(find(controls, has("data-hero-scene-pill")).map((pill) => attr(pill, "data-hero-scene-pill")))
    .toEqual(scenes.map(({ scene }) => scene));
  expect(find(hero, has("data-stack-jump")).map((link) => [
    attr(link, "data-stack-jump"), attr(link, "data-stage-scene"), attr(link, "href"),
  ])).toEqual(scenes.map(({ layer, scene }) => [layer, scene, `#agentic-stack-${layer}`]));
});

it.each(locales)("STAGE-STACK exposes one split thesis stage and four distinct localized Idea Stage contracts on %s", (locale) => {
  const doc = parse(read(htmlPath(locale)));
  const thesis = one(doc, has("data-thesis-stage"));
  expect(thesis.tagName).toBe("canvas");
  expect(attr(thesis, "data-active-scene")).toBe("thesis-entropy-vs-order");
  const stack = one(doc, has("data-stack-stage"));
  expect(stack.tagName).toBe("canvas");
  expect(attr(stack, "data-active-scene")).toBe("self-loop-gate");
  expect(getStackLayers(locale).map(({ id, ideaMeta }) => [id, ideaMeta.sceneId]))
    .toEqual(scenes.map(({ layer, scene }) => [layer, scene]));
  for (const { ideaMeta } of getStackLayers(locale)) {
    expect(ideaMeta.axiomEn).not.toBe(ideaMeta.axiomZh);
    expect(ideaMeta.mechanismLabelEn).not.toBe(ideaMeta.mechanismLabelZh);
  }
});

it.each(locales)("STAGE-PLAY couples all rail previews and scene selectors and pauses both Hero streams on %s", async (locale) => {
  const page = stageDocument(locale);
  await page.mount();
  expect(page.video.paused).toBe(false);
  const select = (scene: string) => page.pills.filter((pill) => pill.getAttribute("aria-pressed") === "true")
    .map((pill) => pill.dataset.heroScenePill).includes(scene);
  for (const [index, { layer, scene, status }] of scenes.entries()) {
    for (const event of ["focus", "mouseenter"]) {
      let detail: unknown;
      page.window.addEventListener("x32:hero-scene-preview", (entry) => { detail = (entry as CustomEvent).detail; }, { once: true });
      page.rail[index]!.dispatchEvent(new Event(event));
      expect(detail).toEqual({ layerId: layer, sceneId: scene });
      expect(select(scene), layer).toBe(true);
      expect(page.readout.dataset.gateStatus, layer).toBe(status);
      page.pills[(index + 1) % scenes.length]!.click();
      expect(select(scenes[(index + 1) % scenes.length]!.scene)).toBe(true);
    }
    let jump: unknown;
    page.window.addEventListener("x32:select-layer", (entry) => { jump = (entry as CustomEvent).detail; }, { once: true });
    page.rail[index]!.click();
    expect(jump).toEqual({ id: layer, focus: true });
    expect(select(scene)).toBe(true);
  }
  page.toggle.click();
  const draws = page.canvas.draws;
  page.frame(1000);
  page.frame(1050);
  expect(page.canvas.draws).toBe(draws);
  expect(page.video.paused).toBe(true);
  expect(page.toggle.getAttribute("aria-pressed")).toBe("true");
  page.toggle.click();
  page.frame(1100);
  expect(page.canvas.draws).toBeGreaterThan(draws);
  expect(page.video.paused).toBe(false);
  expect(page.toggle.getAttribute("aria-pressed")).toBe("false");
});

it.each(locales)("STAGE-REDUCED holds Hero and thesis still while retaining scene selection on %s", async (locale) => {
  const page = stageDocument(locale, true);
  await page.mount();
  expect(page.video.paused).toBe(true);
  expect([page.toggle.disabled, page.thesisToggle.disabled]).toEqual([true, true]);
  const original = [page.canvas.draws, page.thesis.draws];
  for (const stamp of [1000, 1050, 1100]) page.frame(stamp);
  expect([page.canvas.draws, page.thesis.draws]).toEqual(original);
  page.pills[2]!.click();
  expect(page.pills[2]!.getAttribute("aria-pressed")).toBe("true");
  expect(page.readout.dataset.gateStatus).toBe("CONFLICT_PRESERVED");
});

it.each(locales)("STAGE-TRUTH keeps the Hero status aligned with the gate a visitor sees on %s", async (locale) => {
  const page = stageDocument(locale);
  await page.mount();
  const confirmed = new Set<string>();
  const observed = new Set<string>();
  for (let elapsed = 0; elapsed < 5_600; elapsed += 40) {
    page.frame(1000 + elapsed);
    observed.add(page.canvas.drawnGate);
    if (page.readout.dataset.gateStatus === page.canvas.drawnGate) confirmed.add(page.canvas.drawnGate);
  }
  expect(observed).toEqual(new Set(["VERIFIED_MERGE", "REJECT_LOOPBACK"]));
  expect(confirmed, "Gate states represented truthfully in the readout during a full gate cycle").toEqual(observed);
});

it.skipIf(!browserAvailable).each(locales)("STAGE-FRAMING keeps the composed Hero stage and both fallbacks visible on %s", async (locale) => {
  const results = await browserFraming(locale);
  if (process.env.X32_FRAMING_EVIDENCE) writeFileSync(resolve(process.env.X32_FRAMING_EVIDENCE, `${locale}.json`), JSON.stringify(results, null, 2));
  expect(results.filter(({ failures }) => failures.length)).toEqual([]);
}, 40_000);

it.each(locales)("STAGE-RETURN keeps Hero scene selection and the thesis toggle usable after cached Back on %s", async (locale) => {
  const page = stageDocument(locale);
  await page.mount();
  page.pills[1]!.click();
  expect(page.pills[1]!.getAttribute("aria-pressed")).toBe("true");
  page.thesisToggle.click();
  expect(page.thesisToggle.getAttribute("aria-pressed")).toBe("true");
  page.thesisToggle.click();
  expect(page.thesisToggle.getAttribute("aria-pressed")).toBe("false");
  for (const name of ["pagehide", "pageshow"]) {
    page.window.dispatchEvent(Object.assign(new Event(name), { persisted: true }));
  }
  page.pills[2]!.click();
  page.thesisToggle.click();
  const paused = page.thesisToggle.getAttribute("aria-pressed");
  page.thesisToggle.click();
  expect([page.pills[2]!.getAttribute("aria-pressed"), paused,
    page.thesisToggle.getAttribute("aria-pressed")]).toEqual(["true", "true", "false"]);
});

it.each(locales)("STAGE-CINEMA offers an on-demand attributed film with exactly six matching chapters on %s", (locale) => {
  const doc = parse(read(htmlPath(locale)));
  const showcase = one(doc, has("data-cinema-root"));
  const video = one(showcase, has("data-cinema-video"));
  expect(video.tagName).toBe("video");
  expect(attr(video, "preload")).toBe("none");
  expect(attr(video, "autoplay")).toBeUndefined();
  expect(attr(video, "controls")).toBeDefined();
  expect(attr(video, "playsinline")).toBeDefined();
  expect(attr(video, "poster")).toBe("/media/self-loop-showcase-poster.webp");
  expect(attr(video, "src") ?? attr(one(video, tag("source")), "src")).toBe("/media/self-loop-showcase.mp4");
  expect(text(showcase)).toMatch(/x32-video/);
  const chapters = find(showcase, has("data-cinema-chapter"));
  expect(chapters.map((chapter) => Number(attr(chapter, "data-start-seconds")))).toEqual(chapterStarts);
  expect(getSiteContent(locale).codeCinema.chapters.map(({ startSeconds }) => startSeconds)).toEqual(chapterStarts);
  for (const [chapter, seconds] of chapters.map((chapter, i) => [chapter, chapterStarts[i]!] as const)) {
    const stamp = [Math.floor(seconds / 60), seconds % 60].map((value) => String(value).padStart(2, "0")).join(":");
    expect(text(chapter)).toContain(stamp);
  }
});

it.each(locales)("STAGE-SEEK lets the last chapter click win when film metadata arrives late on %s", (locale) => {
  for (const seed of seeds) {
    const { film, play, chapters, active } = cinemaDocument(locale);
    const count = chapters.length;
    const chosen = [seed % count, (seed * 5 + 1) % count, (seed * 7 + 2) % count];
    for (const index of chosen) chapters[index]!.click();
    const target = chapterStarts[chosen[2]!];
    expect(film.readyState, `seed ${seed}`).toBe(0);
    film.loadMetadata();
    film.tick(film.currentTime);
    expect(film.currentTime, `seed ${seed}`).toBe(target);
    expect(active(), `seed ${seed}`).toEqual([target]);
    expect(play.getAttribute("aria-pressed")).toBe("true");
    play.click();
    expect(film.paused).toBe(true);
    expect(play.getAttribute("aria-pressed")).toBe("false");
  }
});

it.each(locales)("STAGE-BOUNDARY labels the chapter the visitor is actually watching on %s", (locale) => {
  const { film, chapters, active } = cinemaDocument(locale);
  chapters[0]!.click();
  film.loadMetadata();
  const mismatches = chapterStarts.slice(1).flatMap((boundary, index) => {
    film.tick(boundary - 0.2);
    const before = active();
    film.tick(boundary);
    const after = active();
    return before[0] === chapterStarts[index] && after[0] === boundary ? [] : [{ boundary, before, after }];
  });
  expect(mismatches).toEqual([]);
});
