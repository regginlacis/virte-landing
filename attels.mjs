// Runs after the builder. The first screen is the loaded truck: the headline says "Atvedīsim", the photo shows it. Right under it the kits stand below ground.
import { readFileSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
const at = (f) => new URL(f, import.meta.url);
let page = readFileSync(at("site/index.html"), "utf8");
const img = page.match(/<img class="hero-photo"[^>]*>/)?.[0], kit = '<section class="kit" id="komplekts">';
if (!img || !page.includes(kit)) throw new Error("Top photo or kit not found");
for (const f of ["zeme.webp", "zeme-tel.webp", "iekarta-pagalma-tel.webp", "iekarta-pagalma-1600.webp", "komplekts-tel.webp", "krava-ekrans.webp", "krava-ekrans-tel.webp", "tvertnu-rinda-1400.webp", "tvertnu-rinda-tel.webp"]) copyFileSync(at("photos/" + f), at("site/assets/img/" + f));
copyFileSync(at("photos/udens.webp"), at("site/assets/img/udens.webp"));
// The tank a little lighter, for dark backgrounds. Done in the picture, because a css filter makes scrolling heavy.
copyFileSync(at("photos/tvertne-gaisaka.webp"), at("site/assets/img/tvertne-gaisaka.webp"));
const full = img.match(/src="([^"]*)"/)[1];
// The number plate is blurred in the -ekrans copies.
page = page.replace(img, () => '<div class="yard"><picture><source media="(max-width:500px)" srcset="assets/img/krava-ekrans-tel.webp"><img src="assets/img/krava-ekrans.webp" width="1400" height="1050" alt="Kravas auto, piekrauts ar VIRTE tvertnēm" fetchpriority="high"></picture></div>');
if (!page.includes(full)) rmSync(at("site/" + full));
writeFileSync(at("site/index.html"), page);
console.log("yard and underground added");
