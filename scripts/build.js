import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { injectPublicEnv } from "./inject-public-env.js";
import { generatePages } from "./generate-pages.js";
import { generateLegalPages } from "./generate-legal-pages.js";
import { generateSitemap } from "./generate-sitemap.js";
import { generateLlmsTxt } from "./generate-llms.js";
import { fetchFonts, fontFamilies } from "./fetch-fonts.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "public");

const cssFiles = [
  "css/fonts.css",
  "css/tokens.css",
  "css/base.css",
  "css/layout.css",
  "css/components/buttons.css",
  "css/components/header.css",
  "css/components/footer.css",
  "css/components/home.css",
  "css/components/pages.css",
  "css/components/form.css",
  "css/components/quote.css",
  "css/components/cookie-consent.css",
  "css/components/legal.css",
];

/** NL-pagina's (naast index en 404) en hun EN-tegenhangers */
const pageSlugs = ["pakketten", "projecten", "offerte", "over-ons", "contact"];
const enPageSlugs = ["packages", "projects", "quote", "about", "contact"];
const legalSlugs = ["privacy", "cookies", "algemene-voorwaarden", "disclaimer"];
const enLegalSlugs = ["privacy", "cookies", "terms", "disclaimer"];

const caseSlugs = [
  "kadirs-hairstyle",
  "autorijschool-yorulmaz",
  "bandendepot",
  "axanet",
  "kapsalon-zafer",
  "viralon",
];

const requiredFiles = [
  "index.html",
  "404.html",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "site.webmanifest",
  "browserconfig.xml",
  "favicon.png",
  "apple-touch-icon.png",
  "logo.png",
  "logo@2x.png",
  "images/og-axaweb.jpg",
  "js/page-main.js",
  "js/consent-default.js",
  "css/main.css",
  ...fontFamilies.flatMap((family) => family.files.map((file) => `fonts/${file}`)),
];

function assertExists(relativePath) {
  const fullPath = join(root, relativePath);
  if (!existsSync(fullPath)) {
    throw new Error(`Missing required file: ${relativePath}`);
  }
}

function bundleCss() {
  return cssFiles
    .map((file) => {
      const css = readFileSync(join(root, file), "utf8");
      return `/* ${file} */\n${css}`;
    })
    .join("\n\n");
}

function validateHtml(filePath, { allowNoindex = false, lang = "nl", requireHreflang = true } = {}) {
  const html = readFileSync(join(root, filePath), "utf8");
  const langPattern = lang === "en" ? /lang="en"/ : /lang="nl"/;
  const checks = [
    [langPattern, `Missing lang=${lang}`],
    [/<title>.+<\/title>/, "Missing title"],
    [/meta name="description"/, "Missing meta description"],
    [/<h1[\s>]/, "Missing H1"],
    [/rel="canonical"/, "Missing canonical"],
    [/property="og:title"/, "Missing og:title"],
    [/property="og:description"/, "Missing og:description"],
    [/property="og:image"/, "Missing og:image"],
    [/name="twitter:card"/, "Missing twitter:card"],
  ];

  if (requireHreflang) {
    checks.push(
      [/hreflang="nl-NL"/, "Missing hreflang nl-NL"],
      [/hreflang="en"/, "Missing hreflang en"]
    );
  }

  checks.forEach(([pattern, message]) => {
    if (!pattern.test(html)) {
      throw new Error(`${filePath}: ${message}`);
    }
  });

  if (!allowNoindex && !/content="index,\s*follow"/.test(html)) {
    throw new Error(`${filePath}: Expected robots index, follow`);
  }

  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  if (h1Count !== 1) {
    throw new Error(`${filePath}: Expected exactly one H1, found ${h1Count}`);
  }
}

await fetchFonts();
injectPublicEnv();
generatePages();
generateLegalPages();
generateSitemap();
generateLlmsTxt();

requiredFiles.forEach(assertExists);
[...pageSlugs, ...legalSlugs].forEach((slug) => assertExists(`${slug}.html`));
caseSlugs.forEach((slug) => assertExists(`projecten/${slug}.html`));
assertExists("en/index.html");
assertExists("en/404.html");
[...enPageSlugs, ...enLegalSlugs].forEach((slug) => assertExists(`en/${slug}.html`));
caseSlugs.forEach((slug) => assertExists(`en/projects/${slug}.html`));
caseSlugs.forEach((slug) => {
  ["desktop-hero", "desktop-mid", "mobile-hero"].forEach((name) => {
    assertExists(`images/projects/${slug}/${name}.webp`);
    assertExists(`images/projects/${slug}/${name}.jpg`);
  });
});

validateHtml("index.html");
validateHtml("404.html", { allowNoindex: true, requireHreflang: false });
[...pageSlugs, ...legalSlugs].forEach((slug) => validateHtml(`${slug}.html`));
caseSlugs.forEach((slug) => validateHtml(`projecten/${slug}.html`));
validateHtml("en/index.html", { lang: "en" });
validateHtml("en/404.html", { lang: "en", allowNoindex: true, requireHreflang: false });
[...enPageSlugs, ...enLegalSlugs].forEach((slug) => validateHtml(`en/${slug}.html`, { lang: "en" }));
caseSlugs.forEach((slug) => validateHtml(`en/projects/${slug}.html`, { lang: "en" }));

if (existsSync(dist)) {
  rmSync(dist, { recursive: true, force: true });
}

mkdirSync(dist, { recursive: true });

const staticCopies = [
  "index.html",
  "404.html",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "site.webmanifest",
  "browserconfig.xml",
  "favicon.png",
  "apple-touch-icon.png",
  "logo.png",
  "logo@2x.png",
  ...pageSlugs.map((slug) => `${slug}.html`),
  ...legalSlugs.map((slug) => `${slug}.html`),
];

staticCopies.forEach((file) => {
  cpSync(join(root, file), join(dist, file));
});

mkdirSync(join(dist, "images"), { recursive: true });
cpSync(join(root, "images", "og-axaweb.jpg"), join(dist, "images", "og-axaweb.jpg"));
cpSync(join(root, "images", "projects"), join(dist, "images", "projects"), { recursive: true });
cpSync(join(root, "projecten"), join(dist, "projecten"), { recursive: true });
cpSync(join(root, "en"), join(dist, "en"), { recursive: true });
cpSync(join(root, "js"), join(dist, "js"), { recursive: true });
cpSync(join(root, "css"), join(dist, "css"), { recursive: true });
cpSync(join(root, "fonts"), join(dist, "fonts"), { recursive: true });
mkdirSync(join(dist, "i18n"), { recursive: true });
["config.js", "routing.js"].forEach((file) => {
  cpSync(join(root, "i18n", file), join(dist, "i18n", file));
});

const bundledCss = bundleCss();
mkdirSync(join(dist, "css"), { recursive: true });
writeFileSync(join(dist, "css/bundle.css"), bundledCss, "utf8");

// /css wordt een jaar gecachet (immutable): de inhoudshash in de URL zorgt
// dat browsers na elke CSS-wijziging de nieuwe bundle ophalen.
const cssVersion = createHash("sha256").update(bundledCss).digest("hex").slice(0, 10);

function useBundleCss(fileName) {
  const htmlPath = join(dist, fileName);
  const html = readFileSync(htmlPath, "utf8")
    .replace('href="css/main.css"', `href="css/bundle.css?v=${cssVersion}"`)
    .replace('href="/css/main.css"', `href="/css/bundle.css?v=${cssVersion}"`);
  writeFileSync(htmlPath, html, "utf8");
}

["index.html", "404.html", "en/index.html", "en/404.html"].forEach(useBundleCss);
[...pageSlugs, ...legalSlugs].forEach((slug) => useBundleCss(`${slug}.html`));
[...enPageSlugs, ...enLegalSlugs].forEach((slug) => useBundleCss(`en/${slug}.html`));
caseSlugs.forEach((slug) => useBundleCss(`projecten/${slug}.html`));
caseSlugs.forEach((slug) => useBundleCss(`en/projects/${slug}.html`));

for (const slug of caseSlugs) {
  const dir = join(dist, "images", "projects", slug);
  if (!existsSync(dir)) continue;
  readdirSync(dir).forEach((file) => {
    if (file.endsWith(".png")) rmSync(join(dir, file), { force: true });
  });
}

console.log("Build completed successfully.");
console.log(`Output: ${dist}`);
