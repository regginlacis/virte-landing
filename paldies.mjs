// Runs after forma.mjs: makes the thank-you page site/paldies.html, where every sent form ends up.
// Paste the codes from Meta, Google or Tag Manager between the quotes ` `.
const code = {
  everywhere: ``, // the base code (pixel, Google tag or Tag Manager): goes on the main page and the thank-you page
  thanks: ``, // the conversion, for example <script>fbq("track", "Lead")</script>: only on the thank-you page
};
import { readFileSync, writeFileSync } from "node:fs";
const at = (f) => new URL(f, import.meta.url);
let page = readFileSync(at("site/index.html"), "utf8");
const pick = (re) => { const m = page.match(re); if (!m) throw new Error(`Not found: ${re}`); return m[0]; };
const header = pick(/<header class="site-header">[\s\S]*?<\/header>/).replace('class="logo" href="#content"', 'class="logo" href="index.html"');
const yard = pick(/<div class="yard">[\s\S]*?<\/div>/), style = pick(/<link rel="stylesheet"[^>]*>/), font = pick(/<link rel="preload"[^>]*>/), icons = pick(/<link rel="icon"[^>]*><link rel="apple-touch-icon"[^>]*>/);
writeFileSync(at("site/paldies.html"), `<!DOCTYPE html>
<html lang="lv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Paldies | VIRTE Tehnoloģijas</title>
<meta name="robots" content="noindex">
${icons}
${font}
${style}
${code.everywhere}
</head>
<body class="thank">
${header}
<main id="content"><section class="hero hero-van">${yard}<div class="words"><h1>Paldies!</h1>
<p class="lead call">Tavs numurs ir saņemts. Mēs tev piezvanīsim.</p>
<p class="lead chosen"></p>
<div class="go"><a class="button" href="tel:+37129620679">Zvanīt tagad 29 620 679</a></div>
<p class="test"></p><a class="back" href="index.html">Atpakaļ uz lapu</a></div></section></main>
<script>(() => {
  let d; try { d = JSON.parse(sessionStorage.getItem("paldies")); } catch {}
  if (!d) return;
  const put = (s, text) => { if (text) document.querySelector(s).textContent = text; };
  put("h1", d.name && "Paldies, " + d.name + "!");
  put(".call", d.phone && "Mēs piezvanīsim uz " + d.phone + " un visu izrunāsim.");
  put(".chosen", d.kit);
  put(".test", d.test);
})();</script>
${code.thanks}
</body>
</html>
`);
if (code.everywhere) writeFileSync(at("site/index.html"), page.replace("</head>", () => code.everywhere + "\n</head>"));
console.log("thank-you page added");
