// Runs after the builder. The first screen is the yard, where only the lids show; right under it the page goes below ground, where the tank is.
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
const at = (f) => new URL(f, import.meta.url);
let page = readFileSync(at("site/index.html"), "utf8");
const img = page.match(/<img class="hero-photo"[^>]*>/)?.[0], kit = '<section class="kit" id="komplekts">';
if (!img || !page.includes(kit)) throw new Error("Top photo or kit not found");
copyFileSync(at("photos/zeme.webp"), at("site/assets/img/zeme.webp"));
// The tank a little lighter, for dark backgrounds. Done in the picture, because a css filter makes scrolling heavy.
copyFileSync(at("photos/tvertne-gaisaka.webp"), at("site/assets/img/tvertne-gaisaka.webp"));
const facts = [["līdz 95 %", "notekūdeņu attīra"], ["10 gadi", "garantija korpusam"], ["100 € nedēļā", "tev, ja piegāde kavējas"]];
page = page.replace(img, () => `<div class="yard">${img.replace("hero-photo", "")}</div>`)
  .replace(kit, () => `<section class="under"><img class="soil" src="assets/img/zeme.webp" width="1600" height="1000" alt=""><h2><small>Iekārta paslēpta</small> <span>zem</span> <span>zemes</span></h2><figure class="deep"><img class="tank" src="assets/img/tvertne-gaisaka.webp" width="600" height="762" alt="VIRTE attīrīšanas iekārta, kas pagalmā atrodas zem zemes"><figcaption>2 m</figcaption></figure><dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></section>\n${kit}`);
writeFileSync(at("site/index.html"), page);
console.log("yard and underground added");
