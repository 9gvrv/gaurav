import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createWriteStream, mkdirSync } from "node:fs";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";

const PORT = 3217;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const CHROME =
  process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const LOG_PATH = "/tmp/opencode/portfolio-dev.log";

let server;
let browser;

async function waitForServer(url, timeoutMs = 120_000) {
  const started = Date.now();
  let lastError;

  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
      lastError = new Error(`HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }

    if (server?.exitCode !== null && server?.exitCode !== undefined) {
      throw new Error(`Dev server exited with code ${server.exitCode}`);
    }

    await new Promise((resolve) => setTimeout(resolve, 400));
  }

  throw new Error(
    `Timed out waiting for ${url}: ${lastError?.message ?? "unknown error"}`,
  );
}

async function openPage(options = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    ...options,
  });
  const page = await context.newPage();
  await page.goto(BASE_URL, { waitUntil: "load" });
  await page.locator("h1").waitFor({ timeout: 30_000 });
  return { context, page };
}

before(
  async () => {
    mkdirSync("/tmp/opencode", { recursive: true });
    const log = createWriteStream(LOG_PATH, { flags: "a" });

    server = spawn(
      process.execPath,
      ["node_modules/next/dist/bin/next", "dev", "-p", String(PORT)],
      {
        cwd: process.cwd(),
        env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
        detached: true,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );

    server.stdout.pipe(log);
    server.stderr.pipe(log);
    server.on("exit", (code) => {
      log.write(`\n[dev server exited with ${code}]\n`);
    });

    await waitForServer(BASE_URL);
    browser = await chromium.launch({
      executablePath: CHROME,
      headless: true,
      args: ["--no-sandbox", "--disable-dev-shm-usage"],
    });
  },
  { timeout: 150_000 },
);

after(async () => {
  await browser?.close();

  if (server?.pid) {
    try {
      process.kill(-server.pid, "SIGTERM");
    } catch {
      // The server may already be gone.
    }
  }
});

test("renders one h1 and all sections in the approved order", async () => {
  const { context, page } = await openPage();
  try {
    assert.equal((await page.locator("h1").innerText()).trim(), "Gaurav Raut");

    const sections = await page
      .locator("main section")
      .evaluateAll((elements) =>
        elements.map((element) => element.getAttribute("data-section")),
      );

    assert.deepEqual(sections, [
      "intro",
      "github-activity",
      "projects",
      "contact",
    ]);
  } finally {
    await context.close();
  }
});

test("theme toggle switches to light and survives a reload", async () => {
  const { context, page } = await openPage();
  try {
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "dark",
      "dark theme should be the default",
    );

    const toggle = page.getByRole("button", { name: /theme/i });
    await toggle.click();

    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    assert.equal(await toggle.getAttribute("data-current-theme"), "light");
    assert.equal(
      await page.evaluate(() => localStorage.getItem("theme")),
      "light",
    );

    const lightChrome = await page
      .locator('meta[name="theme-color"]')
      .evaluateAll((metas) =>
        metas.map((meta) => meta.getAttribute("content")?.toLowerCase()),
      );
    assert.ok(lightChrome.length > 0);
    assert.ok(
      lightChrome.every((color) => color === "#f2f1eb"),
      "theme-color metadata should follow the light theme",
    );

    // Read the light token itself, then wait for the body to paint it.
    // Sampling the body directly can catch a mid-transition frame.
    const lightBackground = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.backgroundColor = "var(--bg)";
      document.body.append(probe);
      const color = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return color;
    });
    await page.waitForFunction(
      (expected) => getComputedStyle(document.body).backgroundColor === expected,
      lightBackground,
    );

    await page.reload({ waitUntil: "load" });
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
    await page.waitForFunction(
      (expected) => getComputedStyle(document.body).backgroundColor === expected,
      lightBackground,
    );
    await page.waitForFunction(
      () =>
        document
          .querySelector("[data-current-theme]")
          ?.getAttribute("data-current-theme") === "light",
    );
    assert.equal(
      await page.getByRole("button", { name: /theme/i }).getAttribute(
        "data-current-theme",
      ),
      "light",
      "the toggle should reflect the restored theme after reload",
    );
  } finally {
    await context.close();
  }
});

test("saved theme is restored by an inline script before content", async () => {
  const html = await (await fetch(BASE_URL)).text();
  const scriptIndex = html.indexOf('id="theme-init"');
  const mainIndex = html.indexOf("<main");

  assert.ok(scriptIndex > -1, "theme-init script should exist in the document");
  assert.ok(
    scriptIndex < mainIndex,
    "theme-init must appear before page content",
  );
  assert.match(
    html.slice(scriptIndex, scriptIndex + 800),
    /localStorage\.getItem/,
    "theme-init should read the stored theme",
  );
  assert.doesNotMatch(
    html,
    /self\.__next_s[^<]*theme-init/,
    "theme bootstrap must not be queued behind the client bundle",
  );

  const context = await browser.newContext();
  try {
    await context.addInitScript(() => {
      try {
        localStorage.setItem("theme", "light");
      } catch {
        // The assertion below reports the failure.
      }

      window.__firstFrameTheme = null;
      requestAnimationFrame(function capture() {
        const theme = document.documentElement.dataset.theme;
        if (theme) {
          window.__firstFrameTheme = theme;
          return;
        }
        requestAnimationFrame(capture);
      });
    });

    const page = await context.newPage();
    await page.goto(BASE_URL, { waitUntil: "load" });
    assert.equal(
      await page.evaluate(() => window.__firstFrameTheme),
      "light",
      "light theme should be on the document by the first painted frame",
    );
  } finally {
    await context.close();
  }
});

test("page has landmarks, a skip link and an accessible theme control", async () => {
  const { context, page } = await openPage();
  try {
    assert.equal(await page.locator("header").count(), 1);
    assert.equal(await page.locator("main").count(), 1);
    assert.equal(await page.locator("footer").count(), 1);

    const skipLink = page.getByRole("link", { name: /skip to content/i });
    assert.equal(await skipLink.getAttribute("href"), "#main-content");

    const toggle = page.getByRole("button", { name: /theme/i });
    assert.ok((await toggle.boundingBox()).width >= 44);
    assert.ok((await toggle.boundingBox()).height >= 44);
  } finally {
    await context.close();
  }
});

test("technology chips include recognisable icons, not just text", async () => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  try {
    const page = await context.newPage();
    await page.goto(`${BASE_URL}/projects/ragnest`, { waitUntil: "load" });

    const icons = page.locator("[data-tech-icon] svg");
    const iconCount = await icons.count();
    assert.ok(
      iconCount >= 4,
      `expected at least 4 technology icons, found ${iconCount}`,
    );

    const decorative = await icons.evaluateAll((elements) =>
      elements.every((element) => element.getAttribute("aria-hidden") === "true"),
    );
    assert.ok(decorative, "technology marks should be decorative");

    const chipsHaveText = await page
      .locator(".tech-chip")
      .evaluateAll((elements) =>
        elements.every((element) => (element.textContent ?? "").trim().length > 0),
      );
    assert.ok(chipsHaveText, "every technology chip needs a readable label");
  } finally {
    await context.close();
  }
});

test("contact call to action opens a mail draft", async () => {
  const { context, page } = await openPage();
  try {
    const emailLink = page.locator("a.email-button");
    const href = await emailLink.getAttribute("href");
    assert.ok(href?.startsWith("https://mail.google.com/mail/"), href ?? "");
    assert.match(href ?? "", /to=gauravraut9124%40gmail\.com/);
    assert.ok(await emailLink.isVisible());

    assert.equal(
      await page.locator("a.email-address").getAttribute("href"),
      "mailto:gauravraut9124@gmail.com",
    );

    const addresses = await page
      .locator('a[href^="mailto:"]')
      .evaluateAll((links) => [
        ...new Set(
          links.map((link) =>
            (link.getAttribute("href") ?? "")
              .replace(/^mailto:/, "")
              .split("?")[0],
          ),
        ),
      ]);
    assert.equal(addresses.length, 1, "all mailto links need one address");
    assert.match(addresses[0], /^[^@\s]+@[^@\s]+$/);
  } finally {
    await context.close();
  }
});

test("no viewport width causes sideways scrolling", async () => {
  const { context, page } = await openPage();
  try {
    for (const width of [320, 360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      assert.ok(
        overflow <= 1,
        `expected no horizontal overflow at ${width}px, got ${overflow}px`,
      );
    }
  } finally {
    await context.close();
  }
});

test("reduced motion disables the one page-load fade", async () => {
  const { context, page } = await openPage();
  try {
    await page.emulateMedia({ reducedMotion: "reduce" });

    const fade = page.locator("[data-page-fade]");
    assert.equal(await fade.count(), 1);

    const animation = await fade.evaluate(
      (element) => getComputedStyle(element).animationName,
    );
    assert.equal(animation, "none");
  } finally {
    await context.close();
  }
});

test("every visible link has an accessible name", async () => {
  const { context, page } = await openPage();
  try {
    const unlabelled = await page.locator("a").evaluateAll((links) =>
      links
        .filter((link) => link.offsetParent !== null)
        .filter((link) => {
          const text = (link.textContent ?? "").trim();
          return text.length === 0 && !link.getAttribute("aria-label");
        })
        .map((link) => link.getAttribute("href")),
    );

    assert.deepEqual(unlabelled, []);
  } finally {
    await context.close();
  }
});

test("metadata, social image, sitemap and robots are present", async () => {
  const html = await (await fetch(BASE_URL)).text();

  assert.match(html, /<title>[^<]*Gaurav Raut[^<]*<\/title>/);
  assert.match(html, /name="description" content="[^"]+"/);
  assert.match(html, /property="og:image"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);

  const sitemap = await fetch(`${BASE_URL}/sitemap.xml`);
  assert.equal(sitemap.status, 200);
  assert.match(await sitemap.text(), /<urlset/);

  const robots = await fetch(`${BASE_URL}/robots.txt`);
  assert.equal(robots.status, 200);
  assert.match(await robots.text(), /Sitemap:/);
});

test("portfolio links to the résumé page", async () => {
  const { context, page } = await openPage();
  try {
    const link = page.locator('a[href="/resume"]');
    assert.ok((await link.count()) > 0, "home should link to /resume");
    assert.match(await link.first().innerText(), /r\u00e9sum\u00e9/i);
  } finally {
    await context.close();
  }
});

test("résumé route embeds the synced PDF and offers a download", async () => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  try {
    const page = await context.newPage();
    await page.goto(`${BASE_URL}/resume`, { waitUntil: "load" });

    assert.equal((await page.locator("h1").innerText()).trim(), "Résumé");

    const viewer = page.locator("object.resume-object");
    assert.equal(await viewer.getAttribute("data"), "/resume/cv.pdf");
    assert.equal(await viewer.getAttribute("type"), "application/pdf");

    const download = page.getByRole("link", { name: /download pdf/i });
    assert.equal(await download.getAttribute("href"), "/resume/cv.pdf");
    assert.equal(
      await download.getAttribute("download"),
      "Gaurav_Raut_Resume.pdf",
    );

    const response = await fetch(`${BASE_URL}/resume/cv.pdf`);
    assert.equal(response.status, 200);
    const magic = Buffer.from(await response.arrayBuffer()).subarray(0, 4);
    assert.equal(magic.toString("latin1"), "%PDF");

    for (const width of [320, 360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      assert.ok(
        overflow <= 1,
        `résumé page overflows at ${width}px by ${overflow}px`,
      );
    }
  } finally {
    await context.close();
  }
});

test("a pixel-art avatar sits beside the name", async () => {
  const { context, page } = await openPage();
  try {
    const avatar = page.getByRole("img", {
      name: "Pixel-art creeper avatar",
    });
    assert.equal(await avatar.count(), 1);
    assert.equal(await avatar.isVisible(), true);

    const boxes = await page.evaluate(() => {
      const identity = document.querySelector(".hero-identity");
      const image = identity?.children[0]?.getBoundingClientRect();
      const name = identity?.querySelector("h1")?.getBoundingClientRect();
      return image && name
        ? { imageRight: image.right, nameLeft: name.left }
        : null;
    });
    assert.ok(boxes, "hero identity should contain the avatar and the name");
    assert.ok(
      boxes.nameLeft >= boxes.imageRight - 1,
      "avatar should sit to the left of the name",
    );
  } finally {
    await context.close();
  }
});

test("projects render as a normal section with visible cards", async () => {
  const { context, page } = await openPage();
  try {
    const section = page.locator('section[data-section="projects"]');
    assert.equal(
      await section.locator("details").count(),
      0,
      "projects should not be collapsible",
    );
    assert.equal(await section.locator(".project-card").count(), 4);
    assert.ok(await section.locator(".project-card").first().isVisible());
  } finally {
    await context.close();
  }
});

test("intro shows the three bio paragraphs and availability, with socials kept at the bottom", async () => {
  const { context, page } = await openPage();
  try {
    const paragraphs = page.locator(".hero-bio p");
    assert.equal(await paragraphs.count(), 3);
    assert.match(
      await paragraphs.nth(0).innerText(),
      /Developer interested in building products/,
    );
    assert.match(await paragraphs.nth(2).innerText(), /rabbit holes/);

    const bioStyles = await paragraphs.evaluateAll((elements) =>
      elements.map((element) => {
        const style = getComputedStyle(element);
        return {
          size: style.fontSize,
          lineHeight: style.lineHeight,
          color: style.color,
          font: style.fontFamily,
          topMargin: style.marginTop,
        };
      }),
    );
    assert.ok(
      bioStyles.every(
        (style) =>
          style.size === "16px" &&
          style.lineHeight === bioStyles[0].lineHeight &&
          style.color === bioStyles[0].color &&
          style.font === bioStyles[0].font &&
          style.topMargin === "0px",
      ),
      "all three bio paragraphs share one style with no space between them",
    );
    assert.equal(await page.locator(".hero-skills").count(), 0);
    assert.equal(await page.locator(".hero-meta").count(), 0);

    const status = page.locator(".hero-status");
    assert.match(await status.innerText(), /Open to work/i);
    assert.notEqual(
      await status.evaluate((element) => getComputedStyle(element).color),
      await paragraphs
        .nth(2)
        .evaluate((element) => getComputedStyle(element).color),
      "status row should be brighter than muted body text",
    );
    assert.equal(
      await status.evaluate((element) => getComputedStyle(element).fontWeight),
      "600",
    );
    const resumeLink = status.getByRole("link", { name: /r\u00e9sum\u00e9/i });
    assert.equal(await resumeLink.getAttribute("href"), "/resume");

    assert.equal(
      await page.locator('section[data-section="intro"] nav').count(),
      0,
      "socials should not appear in the intro",
    );
    const bottomSocials = page.locator(
      'section[data-section="contact"] nav[aria-label="Contact social links"]',
    );
    assert.equal(await bottomSocials.count(), 1);
    assert.ok(await bottomSocials.isVisible());
  } finally {
    await context.close();
  }
});

test("project cards use local thumbnails and open prerendered detail pages", async () => {
  const { context, page } = await openPage();
  try {
    const cards = page.locator(".project-card");
    assert.equal(await cards.count(), 4, "every project should have a card");

    const cardHeights = await cards.evaluateAll((elements) =>
      elements.map((element) => Math.round(element.getBoundingClientRect().height)),
    );
    assert.equal(
      new Set(cardHeights).size,
      1,
      `all cards should share one height, got ${cardHeights.join(", ")}`,
    );

    const ragnest = cards.first();
    assert.match(
      (await ragnest.locator("img").getAttribute("src")) ?? "",
      /\/images\/projects\/ragnest\.png/,
    );
    assert.equal(
      await ragnest.locator("a.project-card-main").getAttribute("href"),
      "/projects/ragnest",
    );
    assert.equal(
      (await ragnest.locator(".project-card-title").innerText()).trim(),
      "Ragnest",
    );
    assert.equal(
      (await ragnest.locator(".project-card-stack").innerText()).trim(),
      "Next.js / FastAPI / PostgreSQL",
    );
    assert.match(
      await ragnest.locator(".project-card-summary").innerText(),
      /grounded in your own documents/i,
    );
    assert.equal(await ragnest.locator("a.project-link").count(), 2);

    assert.match(
      (await cards.nth(1).locator("img").getAttribute("src")) ?? "",
      /project-fallback\.svg/,
      "projects without a thumbnail should use the fallback",
    );

    const imageResponse = await fetch(`${BASE_URL}/images/projects/ragnest.png`);
    assert.equal(imageResponse.status, 200);
    const magic = Buffer.from(await imageResponse.arrayBuffer()).subarray(1, 4);
    assert.equal(magic.toString("latin1"), "PNG");

    await ragnest.locator("a.project-card-main").click();
    await page.waitForURL("**/projects/ragnest");
    assert.equal(
      (await page.locator("h1").innerText()).trim(),
      "[RAGNEST] A Multi-Tenant RAG Application",
    );
    assert.match(await page.locator(".project-brief").innerText(), /problem/i);
    assert.match(await page.locator(".project-brief").innerText(), /outcome/i);
    assert.ok((await page.locator(".tech-list li").count()) >= 4);
  } finally {
    await context.close();
  }
});

test("all project detail pages are prerendered and listed in the sitemap", async () => {
  for (const slug of ["ragnest", "plana", "uptime-monitor", "research-agent"]) {
    const response = await fetch(`${BASE_URL}/projects/${slug}`);
    assert.equal(response.status, 200, `${slug} should resolve`);
    assert.match(await response.text(), /<h1/);
  }

  const sitemap = await fetch(`${BASE_URL}/sitemap.xml`);
  assert.match(await sitemap.text(), /\/projects\/ragnest/);
});

test("small content fixes are reflected on the home page", async () => {
  const { context, page } = await openPage();
  try {
    const ragnestLive = page.getByRole("link", {
      name: "Ragnest: Live Preview",
    });
    assert.equal(await ragnestLive.getAttribute("href"), "https://ragnest.vercel.app");

    assert.equal(
      await page.locator('section[data-section="contact"] a[href="/resume"]').count(),
      0,
      "the contact section should not repeat the résumé link",
    );
  } finally {
    await context.close();
  }
});

test("sections stack the label above one full-width content column", async () => {
  const { context, page } = await openPage();
  try {
    await page.setViewportSize({ width: 1280, height: 900 });

    for (const id of ["projects", "contact"]) {
      const boxes = await page.evaluate((sectionId) => {
        const section = document.querySelector(
          `section[data-section="${sectionId}"]`,
        );
        const label = section?.querySelector(".section-label");
        const body = section?.querySelector(".section-body");
        if (!label || !body) return null;

        const l = label.getBoundingClientRect();
        const b = body.getBoundingClientRect();
        return {
          labelBottom: l.bottom,
          bodyTop: b.top,
          labelLeft: l.left,
          bodyLeft: b.left,
          bodyWidth: b.width,
        };
      }, id);

      assert.ok(boxes, `${id} should have a label stacked above its content`);
      assert.ok(
        boxes.labelBottom <= boxes.bodyTop + 1,
        `${id} label should sit above the content`,
      );
      assert.ok(
        Math.abs(boxes.labelLeft - boxes.bodyLeft) <= 1,
        `${id} label and content should share one left edge`,
      );
      assert.ok(
        boxes.bodyWidth > 600,
        `${id} content should use the full-width column, not a narrow rail`,
      );
    }

    const sectionStyles = await page.evaluate(() =>
      [...document.querySelectorAll("main section.section-shell")].map(
        (section) => ({
          id: section.getAttribute("data-section"),
          borderTop: getComputedStyle(section).borderTopWidth,
          marginTop: parseFloat(getComputedStyle(section).marginTop),
        }),
      ),
    );
    assert.ok(
      sectionStyles.length >= 3 &&
        sectionStyles.every((section) =>
          ["projects", "contact"].includes(section.id ?? "")
            ? section.borderTop === "1px"
            : section.borderTop === "0px",
        ),
      "only projects and contact should have a divider",
    );
    assert.equal(
      await page.getByRole("link", { name: /more on github/i }).count(),
      0,
      "the chart should stand alone without a trailing link",
    );
    assert.equal(
      await page
        .locator('section[data-section="github-activity"] .section-label')
        .count(),
      0,
      "the chart should not have a section heading",
    );

    const gaps = await page.evaluate(() => {
      const status = document.querySelector(".hero-status")?.getBoundingClientRect();
      const github = document
        .querySelector('section[data-section="github-activity"]')
        ?.getBoundingClientRect();
      const projects = document
        .querySelector('section[data-section="projects"]')
        ?.getBoundingClientRect();
      return {
        introToGithub:
          status && github ? github.top - status.bottom : null,
        githubToProjects:
          github && projects ? projects.top - github.bottom : null,
      };
    });
    assert.ok(
      gaps.introToGithub !== null && gaps.introToGithub <= 16,
      `intro-to-chart gap should be tight, got ${gaps.introToGithub}`,
    );
    assert.ok(
      gaps.githubToProjects !== null && gaps.githubToProjects <= 32,
      `chart-to-projects gap should be tight, got ${gaps.githubToProjects}`,
    );

    const projectsLabel = page.locator(
      'section[data-section="projects"] .section-label',
    );
    assert.equal((await projectsLabel.innerText()).trim(), "PROJECTS");
    assert.equal(
      await projectsLabel.evaluate(
        (element) => getComputedStyle(element, "::before").content,
      ),
      '"— "',
    );
  } finally {
    await context.close();
  }
});
