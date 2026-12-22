// Runs after the builder: the first screen shows the yard with only the lids, and under it the same unit in the ground.
// The delivery and inside photos stand under the kit.
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
const photos = [["piegade", "Piegāde", 1100, 880], ["iekspuse", "Iekārtas iekšpuse", 900, 1200]];
const at = (f) => new URL(f, import.meta.url);
let page = readFileSync(at("site/index.html"), "utf8");
const img = page.match(/<img class="hero-photo"[^>]*>/)?.[0], prices = '<div id="cenas">';
if (!img || !page.includes(prices)) throw new Error("Top photo or prices not found");
for (const [f] of photos) copyFileSync(at(`photos/top/${f}.webp`), at(`site/assets/img/top-${f}.webp`));
page = page.replace(img, () => `<div class="hero-photo scene">${img.replace(' class="hero-photo"', "")}<div class="ground"><img src="assets/img/biovrt-izgriezta-tvertne.webp" width="600" height="762" alt="Tā pati iekārta zem zemes"><p>Zem zemes</p></div></div>`)
  .replace(prices, () => `<div class="proof">${photos.map(([f, t, w, h]) => `<figure><img src="assets/img/top-${f}.webp" width="${w}" height="${h}" loading="lazy" alt="${t}"><figcaption>${t}</figcaption></figure>`).join("")}</div>\n${prices}`);
writeFileSync(at("site/index.html"), page);
console.log("first screen and photos added");
