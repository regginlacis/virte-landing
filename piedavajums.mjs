// Runs after the builder: adds the offer pop-up, the shop link and Open Sans.
// Change the offer here. After `ends` the page switches to `after` by itself.
import { readFileSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
const review = true; // true: a test link stays out of Google. Set to false for the real launch.
const address = ""; // the live address, for example "https://piedavajums.virte.lv/". Adds the photo to the WhatsApp and Facebook preview.
// Google rating, checked by hand on 22.12.2026. Look again before launch and now and then after it.
const google = { rating: 4.3, count: "3 atsauksmes", link: "https://www.google.com/maps?cid=695552981506481189" };
const stars = (n) => `<span class="stars" aria-hidden="true"><i></i><i style="width:${n * 20}%"></i></span>`;
const offer = {
  seconds: 3,
  ends: "2027-01-31T23:59:59+02:00",
  now: { big: "2600 €", title: "Kanalizācijas komplekts par 2026. gada cenu līdz 31. janvārim", button: "Rezervēt komplektu", about: "Komplekts par 2026. gada cenu, līgums līdz 31.01.2027." },
  kits: [
    { model: "BioVRT-3N", name: "Mazais komplekts", price: "2600 €", facts: [["Attīra dienā", "600 l"], ["Tilpums", "1,5 m³"], ["Iekārtas diametrs", "1,27 m"], ["Nosēdakas diametrs", "50 cm"]] },
    { model: "BioVRT-5N", name: "Lielais komplekts", price: "3090 €", facts: [["Attīra dienā", "1000 l"], ["Tilpums", "2,1 m³"], ["Iekārtas diametrs", "1,5 m"], ["Nosēdakas diametrs", "60 cm"]] },
  ],
  after: { big: "0 €", title: "Bezmaksas konsultācija: kura iekārta der tavai mājai", button: "Saņemt konsultāciju", about: "Uznirstošais logs: bezmaksas konsultācija" },
};
const here = new URL("./", import.meta.url), at = (f) => new URL(f, here);
for (const s of ["latin", "latin-ext"]) copyFileSync(at(`photos/open-sans-${s}.woff2`), at(`site/assets/fonts/open-sans-${s}.woff2`));
copyFileSync(at("photos/biovrt-izgriezts.webp"), at("site/assets/img/biovrt-izgriezts.webp"));
for (const f of ["biovrt-liels", "komplekts"]) copyFileSync(at(`photos/${f}.webp`), at(`site/assets/img/${f}.webp`));
let page = readFileSync(at("site/index.html"), "utf8");
const attributes = page.match(/<form class="enquiry"[^>]*>/)[0].replace("enquiry-lv", "piedavajums");
const field = (id, label, more, error) => `<div><label for="${id}">${label}</label><input id="${id}" required aria-describedby="${id}-error" ${more}><p class="error" id="${id}-error" hidden>${error}</p></div>`;
const popup = `<dialog class="offer" aria-labelledby="offer-title">
<button class="offer-x" type="button" data-close aria-label="Aizvērt">×</button>
<div class="offer-top"><div><p class="offer-big"><small>no </small>${offer.now.big}</p><h2 id="offer-title">${offer.now.title}</h2></div>
<img src="assets/img/biovrt-izgriezts.webp" alt="Bioloģiskā attīrīšanas iekārta BioVRT griezumā" width="420" height="640"></div>
<div class="offer-body"><p class="offer-days" hidden></p>
${attributes}
<input type="hidden" name="form-name" value="piedavajums"><input type="hidden" name="page"><input type="hidden" name="piedavajums" value="${offer.now.about}">
<p hidden><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></p>
<fieldset class="offer-kits"><legend>Cenas ar PVN un piegādi</legend>${offer.kits.map((k, n) => `<label><input type="radio" name="komplekts" value="${k.name}, ${k.model}, ${k.price}" id="o-kit-${n}"><span>${k.name.split(" ")[0]}<b>${k.price}</b></span></label>`).join("")}</fieldset>
${field("o-phone", "Tavs tālrunis", 'name="phone" type="tel" inputmode="tel" enterkeyhint="send" placeholder="+371" autocomplete="tel" pattern="[+0-9 \\(\\)\\-]{7,20}"', "Ieraksti tālruņa numuru.")}
<button class="button" type="submit">${offer.now.button}</button>
<p role="status"></p>
<p class="consent"><span data-later="Atzvanīsim un ieteiksim piemērotāko. Bez maksas.">Šis vēl nav pasūtījums.</span> <a href="privacy.html">Privātums</a></p>
<button class="offer-no" type="button" data-close>Nē, paldies</button>
</form></div></dialog>
<button class="offer-tab" type="button" aria-haspopup="dialog" hidden><b>no ${offer.now.big}</b> līdz 31. janvārim</button>
<script src="assets/offer.js" defer></script>
`;
const swap = (from, to) => { if (!page.includes(from)) throw new Error(`Not found: ${from}`); page = page.replace(from, () => to); };
swap('<script src="assets/site.js" defer>', popup + '<script src="assets/site.js" defer>');
// Contacts are right above, so the footer has the logo, three ways on and the legal line.
const logo = page.match(/assets\/img\/virte-logo-balts[^"]*\.svg/)[0];
const arrow = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 9h13M9.500 3.500 15 9l-5.500 5.500" fill="none" stroke="currentColor" stroke-width="2.400"/></svg>';
const links = [["E-veikals", "https://veikals.virte.lv/"], ["Facebook", "https://www.facebook.com/virtetehnologies"], ["YouTube", "https://www.youtube.com/channel/UC7ebjeBWPFw4NR-KtK32ggA"]];
page = page.replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, () => `<footer class="site-footer"><div class="foot-logo"><img src="${logo}" alt="VIRTE Tehnoloģijas" width="340" height="166" loading="lazy"><p class="foot-made">Ražojam Limbažos jau 20 gadus.</p></div><nav class="foot-links" aria-label="Saites">${links.map(([n, u]) => `<a href="${u}">${n}${arrow}</a>`).join("")}</nav><p class="foot-legal"><span>SIA "VIRTE Tehnoloģijas", reģ. nr. 44103052685</span><a href="privacy.html">Privātums</a></p></footer>`);
// A landing page has no menu: only the phone number stays at the top.
swap('</header>', '<a class="head-shop" href="https://veikals.virte.lv/">E-veikals</a><a class="head-call" href="tel:+37129620679">29 620 679</a></header>');
// The first screen: what it is, what it costs, two buttons.
const call = '<a class="button plain" href="tel:+37129620679">Zvanīt 29 620 679</a>';
swap('<p class="lead">Pilns komplekts no 2600 € ar PVN un piegādi. Cena spēkā līdz 31. janvārim.</p>', `<p class="lead">Attīrīšanas iekārta mājai, kurai nav pilsētas kanalizācijas. Atvedam ar visām detaļām.</p><p class="lead cost-line" data-later="Cenu pateiksim pa tālruni."><b>no 2600 €</b><span>ar PVN un piegādi<br>līdz 31. janvārim</span></p><div class="go"><a class="button" href="#cenas">Skatīt cenas</a>${call}</div>`);
swap('<div class="words"><h1>', `<div class="words"><a class="rating" href="${google.link}">${stars(google.rating)}<span>${String(google.rating).replace(".", ",")} no 5 Google, ${google.count}</span></a><h1>`);
// Under the grass: the tank with its real size, then the whole kit and the prices.
// name, dot x %, dot y %, outline of the part in the 1670 x 942 photo. Later ones lie on top.
const parts = [
  ["Iekārta", 84, 44, "1222,112 1616,124 1612,220 1584,222 1508,640 1580,662 1300,688 1125,572 1180,566 1215,204 1203,196"],
  ["Kompresors", 68.7, 53, "1100,450 1144,440 1150,376 1176,368 1196,380 1192,545 1100,540"],
  ["Enkurojums", 61.5, 57, "798,490 950,472 1134,546 1134,572 940,594 798,512"],
  ["Nosēdaka", 24, 37, "298,214 492,214 504,664 330,690 316,440"],
  ["Caurules, 40 m", 38, 71, "180,706 1050,574 1174,632 1174,652 870,712 500,850 238,908 160,840"],
  ["Savienojumi", 65, 75, "890,714 1190,640 1238,640 1240,714 970,776 930,760"],
  ["Ģeotekstils", 46, 87, "630,708 846,682 1034,850 1030,870 900,942 566,942 478,810"],
  ["Ventilācija", 6.8, 68, "56,406 136,406 154,852 102,860 72,440"],
];
swap('<section class="steps tone-panel" id="gaita">', `<section class="deep" id="iekarta">
<div class="tank"><img src="assets/img/biovrt-liels.webp" alt="Attīrīšanas iekārta BioVRT griezumā"><span class="high"><b>2 m</b></span><span class="wide"><b>1,27 m</b></span></div>
<div><h2>Kā tas strādā</h2>
<ol class="way"><li>Ūdens no virtuves, dušas un tualetes ietek iekārtā.</li><li>Iekārta attīra līdz 95% notekūdeņu.</li><li>Attīrītais ūdens iesūcas zemē. Tas nesmird.</li></ol>
<dl class="sure"><div><dt>10 gadi</dt><dd>garantija korpusam</dd></div><div><dt>20 gadi</dt><dd>ražojam Limbažos</dd></div></dl></div>
</section>
<section class="kit" id="komplekts"><h2>Šo visu tev atvedam</h2><p class="lead">Izvēlies detaļu bildē un redzēsi, kas tā ir.</p>
<div class="kit-photo"><img src="assets/img/komplekts.webp" width="1670" height="942" loading="lazy" alt="Viss BioVRT komplekts uz laukuma: iekārta, kompresors, nosēdaka, caurules un savienojumi"><svg viewBox="0 0 1670 942" aria-hidden="true">${parts.map(([, , , shape], n) => `<polygon data-part="${n}" points="${shape}"/>`).join("")}</svg>${parts.map(([name, x, y], n) => `<button type="button" data-part="${n}"${x < 15 ? ' class="to-right"' : x > 80 ? ' class="to-left"' : ""} style="left:${x}%;top:${y}%"><span>${name}</span></button>`).join("")}</div>
<div id="cenas"><h2 data-later="Komplekta cena">Izvēlies komplektu</h2>
<div class="plan-row" data-until>${offer.kits.map((k, n) => `<article class="plan"><h3>${k.name}</h3><p class="model">${k.model}</p><p class="price"><b>${k.price}</b><span>ar PVN un piegādi, vienreizējs maksājums</span></p><button class="button" type="button" data-offer="${n}" aria-label="Rezervēt komplektu ${k.model}">Rezervēt komplektu</button><dl>${k.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></article>`).join("")}</div>
<p class="note" data-later="Komplekta cenu pateiksim zvanā. Pati iekārta maksā no 1840 € ar PVN.">Cenas spēkā, ja līgumu noslēdz līdz 31. janvārim.</p>
<p class="note">Komplekts der zemei, kas uzsūc ūdeni. Nezini, kurš der tavai mājai? <a href="tel:+37129620679">Zvani 29 620 679</a></p></div>
</section>
<section class="steps tone-panel" id="gaita">`);
swap('Par kavējumu maksājam 100 € nedēļā.', '<span data-later="Līgumā norunātajā nedēļā.">Par kavējumu maksājam 100 € nedēļā.</span>');
swap('<button class="button" type="submit">Uzzināt cenu</button>', '<button class="button" type="submit">Piezvaniet man</button>');
swap('<a class="button" href="#enquire">Uzzināt cenu</a></div>\n<dialog', '<a class="button" href="#cenas">Skatīt cenas</a></div>\n<dialog');
if (review) swap('</head>', '<meta name="robots" content="noindex">\n</head>');
copyFileSync(at("photos/kopsavilkums.jpg"), at("site/assets/img/kopsavilkums.jpg"));
if (address) swap('</head>', `<meta property="og:image" content="${address}assets/img/kopsavilkums.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${address}">\n</head>`);
writeFileSync(at("site/index.html"), page);
// The builder adds a third font. It goes out: Sofia Sans Extra Condensed and Open Sans are enough.
const sheet = readFileSync(at("site/assets/style.css"), "utf8").replace(/@font-face \{ font-family: "Sofia Sans";[^}]*\}\n?/g, "").replaceAll('"Sofia Sans"', '"Open Sans"');
writeFileSync(at("site/assets/style.css"), sheet);
for (const s of ["latin", "latin-ext"]) rmSync(at(`site/assets/fonts/sofia-sans-${s}.woff2`), { force: true });
writeFileSync(at("site/assets/offer.js"), `(() => {
  const offer = ${JSON.stringify(offer)};
  const box = document.querySelector(".offer"), q = (s) => box.querySelector(s);
  const left = Math.ceil((new Date(offer.ends) - Date.now()) / 864e5);
  if (left <= 0) {
    box.classList.add("is-later");
    q(".offer-big").textContent = offer.after.big;
    q("h2").textContent = offer.after.title;
    q("[type=submit]").textContent = offer.after.button;
    q("[name=piedavajums]").value = offer.after.about;
    document.querySelectorAll("[data-later]").forEach((p) => { p.textContent = p.dataset.later; });
    q(".offer-kits").disabled = true;
    document.querySelectorAll("[data-until]").forEach((p) => p.remove());
  } else {
    q(".offer-days").textContent = left === 1 ? "Šodien pēdējā diena" : left <= 10 ? "Atlikušas " + left + " dienas" : "";
    q(".offer-days").hidden = left > 10;
  }
  // The kit photo names a part when the mouse is over it. On a phone a tap does the same.
  const kit = document.querySelector(".kit-photo"), name = (n) => kit.querySelectorAll("[data-part]").forEach((p) => p.classList.toggle("is-on", p.dataset.part === n));
  const part = (e) => e.target.closest("[data-part]")?.dataset.part;
  kit.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") name(part(e)); });
  kit.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") name(); });
  kit.addEventListener("click", (e) => name(part(e)));
  kit.addEventListener("focusin", (e) => name(part(e)));
  if (matchMedia("(hover: none)").matches) name("0");
  const seen = { get: () => { try { return Number(localStorage.getItem("offer")); } catch { return 0; } }, set: () => { try { localStorage.setItem("offer", Date.now()); } catch {} } };
  let sent = false, opened = false;
  document.querySelectorAll("[data-offer]").forEach((b) => b.addEventListener("click", () => {
    const kit = box.querySelector("#o-kit-" + b.dataset.offer);
    if (kit) kit.checked = true;
    box.showModal();
  }));
  // After closing, a small button stays so the visitor can open the offer again. It steps aside
  // where it would cover a form, the kit prices or the footer, and is gone once a number has been left.
  const tab = document.querySelector(".offer-tab"), clear = [".go", ".plan-row", ".enquire .enquiry", ".site-footer"].map((s) => document.querySelector(s)).filter(Boolean);
  let left_number = false, waiting = false;
  if (left <= 0) tab.textContent = "Bezmaksas konsultācija";
  const settle = () => { waiting = false; if (tab.hidden) return; const a = tab.getBoundingClientRect();
    tab.classList.toggle("is-away", clear.some((f) => { const b = f.getBoundingClientRect(); return b.top < a.bottom + 4 && b.bottom > a.top - 4 && b.left < a.right && b.right > a.left; })); };
  const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(settle); } };
  const keep = () => { if (left_number) return; tab.hidden = false; settle(); };
  tab.addEventListener("click", () => box.showModal());
  addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon);
  addEventListener("lead", () => { left_number = true; tab.hidden = true; });
  box.addEventListener("close", () => { seen.set(); keep(); });
  if (Date.now() - seen.get() < 3 * 864e5) keep();
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("[data-close]")) box.close(); });
  // The bottom bar rests while a form is already on the screen.
  const bar = document.querySelector(".phone-bar"), shown = new Set();
  const watch = new IntersectionObserver((list) => { list.forEach((x) => shown[x.isIntersecting ? "add" : "delete"](x.target)); bar.classList.toggle("is-away", shown.size > 0); soon(); }, { rootMargin: "0px 0px -80px" });
  [".go", ".enquire .enquiry", ".site-footer"].map((s) => document.querySelector(s)).forEach((f) => watch.observe(f));
  // The preview on this computer shows it on every load. Real visitors get it once in three days.
  const force = location.protocol === "file:" || location.port === "8752" || new URLSearchParams(location.search).has("piedavajums");
  if (!force && Date.now() - seen.get() < 3 * 864e5) return;
  // Never interrupts somebody who is already writing or has the menu open.
  const busy = () => document.body.classList.contains("menu-open") || document.activeElement?.closest("form");
  document.addEventListener("click", (e) => { if (e.target.closest("[data-offer]")) opened = true; });
  addEventListener("lead", () => { sent = true; seen.set(); });
  const open = () => { if (sent || box.open || opened) return; if (busy()) return setTimeout(open, 5000); box.showModal(); };
  setTimeout(open, offer.seconds * 1000);
})();
`);
console.log("offer added");
