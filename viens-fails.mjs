// Runs last: packs the page, photos, fonts and scripts into one file for WhatsApp (virte-lapa.html).
// Nothing is sent anywhere from it. The forms only show the preview message.
import { readFileSync, writeFileSync } from "node:fs";
const at = (f) => new URL(f, import.meta.url), read = (f) => readFileSync(at("site/" + f), "utf8");
const types = { webp: "image/webp", jpg: "image/jpeg", png: "image/png", svg: "image/svg+xml", woff2: "font/woff2" };
const data = (f) => `data:${types[f.split(".").pop()]};base64,${readFileSync(at("site/" + f)).toString("base64")}`;
const css = read("assets/style.css").replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(${data("assets/" + f)})`);
const privacy = read("privacy.html").match(/<section class="legal">([\s\S]*?)<\/section>/)[1];
let page = read("index.html"), scripts = "";
page = page.replace('<html ', '<html data-single="1" ').replace(/<link rel="apple-touch-icon"[^>]*>/, "").replace(/<link rel="icon"[^>]*png[^>]*>/, "").replace(/<script src="assets\/track\.js[^>]*><\/script>\n?/, "").replace(/<link rel="preload"[^>]*>\n?/g, "").replace(/<meta property="og:image[^>]*>\n?/g, "")
  .replace(/<source media[^>]*>/g, "").replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}
.privacy{width:min(560px,calc(100% - 32px));padding:24px;border:0;border-radius:4px;color:#14262e;background:#fff}.privacy::backdrop{background:rgb(6 36 48/.7)}.privacy button{margin-top:16px}</style>`)
  .replace(/<script src="(assets\/[\w-]+\.js)[^"]*" defer><\/script>\n?/g, (_, f) => { scripts += `<script>${read(f).replace(/<\/script/g, "<\\/script")}</script>\n`; return ""; })
  .replace(/(src|href)="(assets\/[^"?]+)"/g, (_, a, f) => `${a}="${data(f)}"`)
  .replace(/href="index\.html"/g, 'href="#content"').replace(/href="privacy\.html"/g, 'href="#privatums" data-privacy');
scripts += `<script>document.addEventListener("click", (e) => { if (e.target.closest("[data-privacy]")) { e.preventDefault(); document.querySelector(".privacy").showModal(); } });</script>\n`;
page = page.replace("</body>", () => `<dialog class="privacy" aria-label="Privātums"><h2>Privātums</h2>${privacy}<form method="dialog"><button class="button">Aizvērt</button></form></dialog>\n${scripts}</body>`);
const left = page.match(/(?:src|href)="(?!data:|https:|tel:|mailto:|#)[^"]*"/g);
if (left) throw new Error("Not packed: " + left.join(", "));
writeFileSync(at("virte-lapa.html"), page);
console.log(`virte-lapa.html: ${(page.length / 1048576).toFixed(1)} MB`);
