// Runs after the builder: the top photo changes every few seconds.
// Only photos about home sewage here. File in photos/top, title, which part of the photo to keep in view.
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
const seconds = 3;
const first = "Uzstādīta iekārta pagalmā";
const photos = [
  ["iekarta-pirms", "Iekārta pirms uzstādīšanas", "50% 32%"],
  ["iekspuse", "Iekārtas iekšpuse", "50% 40%"],
  ["piegade", "Piegāde", "60% 45%"],
];
const at = (f) => new URL(f, import.meta.url);
let page = readFileSync(at("site/index.html"), "utf8");
const img = page.match(/<img class="hero-photo"[^>]*>/)?.[0];
if (!img) throw new Error("Top photo not found");
for (const [f] of photos) copyFileSync(at(`photos/top/${f}.webp`), at(`site/assets/img/top-${f}.webp`));
const slides = [img.replace('class="hero-photo"', `class="is-on" data-title="${first}"`),
  ...photos.map(([f, t, place]) => `<img style="--at:${place}" data-src="assets/img/top-${f}.webp" alt="${t}" data-title="${t}" aria-hidden="true">`)];
page = page.replace(img, () => `<div class="hero-photo slides">${slides.join("")}<p class="slide-title">${first}</p></div>`)
  .replace('<script src="assets/site.js" defer>', '<script src="assets/slides.js" defer></script>\n<script src="assets/site.js" defer>');
writeFileSync(at("site/index.html"), page);
writeFileSync(at("site/assets/slides.js"), `(() => {
  const box = document.querySelector(".slides"), all = [...box.querySelectorAll("img")];
  const title = box.querySelector(".slide-title");
  let now = 0, timer = 0, visible = true, busy = false;
  const playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  // A photo is downloaded only when it is about to be shown.
  const load = (i) => { const p = all[i]; if (p.dataset.src) { p.src = p.dataset.src; delete p.dataset.src; } return p.decode(); };
  async function show(i) {
    if (busy) return;
    busy = true;
    i = (i + all.length) % all.length;
    try {
      await load(i);
      all.forEach((p) => p.classList.remove("was-on")); all[now].classList.replace("is-on", "was-on"); all[now].setAttribute("aria-hidden", "true");
      now = i;
      all[now].classList.remove("was-on"); all[now].classList.add("is-on"); all[now].removeAttribute("aria-hidden");
      title.textContent = all[now].dataset.title;
      load((now + 1) % all.length).catch(() => {});
    } catch { all.splice(i, 1)[0].remove(); if (now > i) now--; }
    busy = false;
    plan();
  }
  function plan() {
    clearTimeout(timer);
    if (!playing || all.length < 2) return;
    timer = setTimeout(() => {
      if (!visible || document.hidden || document.querySelector("dialog[open]")) return plan();
      show(now + 1);
    }, ${seconds * 1000});
  }
  let x = null, y = 0;
  box.addEventListener("touchstart", (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (x === null) return;
    const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
    x = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(now + (dx < 0 ? 1 : -1));
  }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(box);
  if (document.readyState === "complete") plan(); else addEventListener("load", plan);
})();
`);
console.log(`top photos: ${slides.length}, every ${seconds} s`);
