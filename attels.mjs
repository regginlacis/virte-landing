// Runs after the builder. The first screen is the yard, where only the lids show; right under it the kits stand below ground.
import { readFileSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
const at = (f) => new URL(f, import.meta.url);
let page = readFileSync(at("site/index.html"), "utf8");
const img = page.match(/<img class="hero-photo"[^>]*>/)?.[0], kit = '<section class="kit" id="komplekts">';
if (!img || !page.includes(kit)) throw new Error("Top photo or kit not found");
for (const f of ["zeme.webp", "zeme-tel.webp", "iekarta-pagalma-tel.webp", "iekarta-pagalma-1000.webp", "iekarta-pagalma-1400.webp", "iekarta-pagalma-1600.webp", "komplekts-tel.webp", "krava.webp", "krava-tel.webp"]) copyFileSync(at("photos/" + f), at("site/assets/img/" + f));
copyFileSync(at("photos/udens.webp"), at("site/assets/img/udens.webp"));
// The tank a little lighter, for dark backgrounds. Done in the picture, because a css filter makes scrolling heavy.
copyFileSync(at("photos/tvertne-gaisaka.webp"), at("site/assets/img/tvertne-gaisaka.webp"));
// Every screen gets the yard photo in its own size. The full one (375 KB) stays in photos/ only.
const full = img.match(/src="([^"]*)"/)[1], size = (rule, name) => `<source media="${rule}" srcset="assets/img/iekarta-pagalma-${name}.webp">`;
page = page.replace(img, () => `<div class="yard"><picture>${size("(max-width:500px)", "tel")}${size("(max-width:1000px)", "1000")}${size("(max-width:1500px)", "1400")}${img.replace(' class="hero-photo"', "").replace(full, "assets/img/iekarta-pagalma-1600.webp")}</picture></div>`);
if (!page.includes(full)) rmSync(at("site/" + full));
writeFileSync(at("site/index.html"), page);
console.log("yard and underground added");
