// Runs after the builder: adds the offer pop-up, the shop link and Open Sans.
// Change the offer here. After `ends` the page switches to `after` by itself.
import { readFileSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
const review = true; // true: a test link stays out of Google. Set to false for the real launch.
const address = ""; // the live address, for example "https://piedavajums.virte.lv/". Adds the photo to the WhatsApp and Facebook preview.
// A real review from VIRTE's Google page, word for word, a part of it. Checked on 22.12.2026. Ask VIRTE before the real launch.
const said = { text: "Ļoti laba apkalpošana, visu laipni paskaidroja, pastāstīja! Iekārta strādā ļoti labi!", by: "Elīna", since: "BioVRT-3N pagalmā kopš 2021. gada" };
const offer = {
  // Opens after the visitor has looked at the kit photo or the prices for this many seconds, at the latest after `latest`.
  wait: { kit: 2, prices: 4, latest: 15 },
  ends: "2027-01-31T23:59:59+02:00",
  now: { big: "2600 €", title: "Kanalizācijas komplekts par 2026.\u00a0gada cenu", button: "Rezervēt komplektu", about: "Komplekts par 2026. gada cenu, līgums līdz 31.01.2027." },
  kits: [
    { model: "BioVRT-3N", wide: "1,27 m", name: "Mazais komplekts", price: "2600 €", facts: [["Attīra dienā", "600 l"]] },
    { model: "BioVRT-5N", wide: "1,5 m", name: "Lielais komplekts", price: "3090 €", facts: [["Attīra dienā", "1000 l"]] },
  ],
  after: { big: "0 €", title: "Bezmaksas konsultācija: kura iekārta der tavai mājai", button: "Saņemt konsultāciju", about: "Uznirstošais logs: bezmaksas konsultācija" },
};
const here = new URL("./", import.meta.url), at = (f) => new URL(f, here);
copyFileSync(at("photos/biovrt-izgriezta-tvertne.webp"), at("site/assets/img/biovrt-izgriezta-tvertne.webp"));
copyFileSync(at("photos/komplekts.webp"), at("site/assets/img/komplekts.webp"));
for (const f of ["piegade", "iekspuse"]) copyFileSync(at(`photos/top/${f}.webp`), at(`site/assets/img/top-${f}.webp`));
let page = readFileSync(at("site/index.html"), "utf8");
const attributes = page.match(/<form class="enquiry"[^>]*>/)[0].replace("enquiry-lv", "piedavajums");
const field = (id, label, more, error) => `<div><label for="${id}">${label}</label><input id="${id}" required aria-describedby="${id}-error" ${more}><p class="error" id="${id}-error" hidden>${error}</p></div>`;
const popup = `<dialog class="offer" aria-labelledby="offer-title">
<button class="offer-x" type="button" data-close aria-label="Aizvērt">×</button>
<div class="offer-top"><div><p class="offer-big"><small>no </small>${offer.now.big}</p><h2 id="offer-title">${offer.now.title}</h2><p class="offer-days" hidden></p></div>
<img src="assets/img/biovrt-izgriezta-tvertne.webp" alt="Bioloģiskā attīrīšanas iekārta BioVRT" width="600" height="762"></div>
<div class="offer-body">
${attributes}
<input type="hidden" name="form-name" value="piedavajums"><input type="hidden" name="page"><input type="hidden" name="piedavajums" value="${offer.now.about}">
<p hidden><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></p>
<input type="hidden" name="komplekts" value="Nav izvēlēts">
<p class="offer-ask">Atstāj numuru, un mēs piezvanīsim</p>
${field("o-name", "Tavs vārds", 'name="name" autocomplete="given-name" enterkeyhint="next"', "Ieraksti savu vārdu.")}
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
// Contacts are right above, so the footer has the logo, three links and the legal line.
const logo = page.match(/assets\/img\/virte-logo-balts[^"]*\.svg/)[0];
// The form is one row: question, phone, button. E-mail and address stand in the footer.
const contacts = page.match(/<p class="lead">Vai zvani pats:<\/p><address>[\s\S]*?<\/address>/)[0], map = contacts.match(/href="(https:\/\/www\.google[^"]*)"/)[1];
page = page.replace(contacts, "");
page = page.replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, () => `<footer class="site-footer"><div class="foot-logo"><img src="${logo}" alt="VIRTE Tehnoloģijas" width="340" height="166" loading="lazy"></div><p class="foot-legal"><span>SIA "VIRTE Tehnoloģijas", reģ. nr. 44103052685</span><a href="mailto:info@virte.lv">info@virte.lv</a><a href="${map}">Meliorācijas iela 19, Limbaži</a><a href="https://veikals.virte.lv/collections/all">E-veikals</a><a href="privacy.html">Privātums</a></p></footer>`);
// A landing page has no menu: only the logo stays at the top.
// The first screen: what it is, what it costs, two buttons.
const call = '<a class="button plain" href="tel:+37129620679">Zvanīt<i>&nbsp;29 620 679</i></a>';
swap('<p class="lead">Pilns komplekts no 2600 € ar PVN un piegādi. Cena spēkā līdz 31. janvārim.</p>', `<p class="lead">Bioloģiskā attīrīšanas iekārta ar caurulēm un piegādi. Pagalmā redzi tikai vākus.</p><p class="lead cost-line" data-later="Cenu pateiksim pa tālruni."><b>no 2600 €</b><span>ar PVN un piegādi<br>līdz 31. janvārim</span></p><div class="go"><button class="button" type="button" data-offer="">Rezervēt komplektu</button>${call}</div><p class="calm">Vispirms piezvanām un visu izrunājam.</p>`);
swap('<div class="words"><h1>', '<div class="words"><h1>');
const head = page.match(/<h1>.*?<\/h1>/)[0], lines = head;
// A landing page: first screen, the kit with prices, the form. Nothing else.
// name, dot x %, dot y %, outline of the part in the 1670 x 942 photo. Later ones lie on top.
const parts = [
  ["Iekārta", 84, 44, "1222,119 1230,115 1280,111 1380,112 1480,115 1555,120 1605,126 1617,131 1610,135 1600,136 1589,211 1613,217 1611,221 1585,222 1532,480 1507,632 1580,660 1580,665 1305,689 1290,684 1125,577 1124,572 1177,564 1182,520 1192,460 1202,380 1211,330 1211,308 1225,205 1225,201 1203,198 1203,195 1226,192 1236,126 1225,123"],
  ["Kompresors", 68.7, 53, "1100,450 1144,440 1150,376 1176,368 1196,380 1192,545 1100,540"],
  ["Enkurojums", 61.5, 57, "798,490 950,472 1134,546 1134,572 940,594 798,512"],
  ["Nosēdaka", 24, 37, "298,214 492,214 504,664 330,690 316,440"],
  ["Caurules, 40 m", 38, 71, "180,706 1050,574 1174,632 1174,652 870,712 500,850 238,908 160,840"],
  ["Savienojumi", 65, 75, "890,714 1190,640 1238,640 1240,714 970,776 930,760"],
  ["Ģeotekstils", 46, 87, "630,708 846,682 1034,850 1030,870 900,942 566,942 478,810"],
  ["Ventilācija", 6.8, 68, "56,406 136,406 154,852 102,860 72,440"],
];
const shots = [["piegade", "Piegāde bez maksas", 1100, 880], ["iekspuse", "Iekārtas iekšpuse", 900, 1200]].map(([f, t, w, h]) => `<figure class="shot"><img src="assets/img/top-${f}.webp" width="${w}" height="${h}" loading="lazy" alt="${t}"><figcaption>${t}</figcaption></figure>`).join("");
copyFileSync(at("photos/tvertnu-rinda.webp"), at("site/assets/img/tvertnu-rinda.webp"));
// Facts from the VIRTE shop pages, read on 22.12.2026. 60 W x 24 h x 365 / 12 = 44 kWh a month.
const answers = [
  ["Kāpēc iekārta viena pati ir lētāka?", "Viena pati tā maksā 1840 € vai 2220 €. Komplektā ir arī nosēdaka, 40 m cauruļu, enkurojums, ventilācija un piegāde."],
  ["Vai būs smaka?", "Attīrītais ūdens nesmird. To var izmantot kā tehnisko ūdeni."],
  ["Cik tā tērē elektrību?", "Ap 44 kWh mēnesī, ja 60 W kompresors strādā visu laiku."],
  ["Vai jāpērk baktērijas?", "Nē. Tās divu nedēļu laikā ieviešas pašas."],
  ["Vai iekārta ir pārbaudīta?", "Jā, pēc standarta EN 12566-3. Tai ir CE marķējums."],
];
const steps = ["Tu atstāj numuru", "Piezvanām un izvēlamies komplektu", "Atvedam visu līdz tavai mājai"];
const formAt = page.match(/<section class="enquire[^>]*>/)[0];
swap(formAt, `<section class="kit" id="komplekts"><h2>Šo visu tev atvedam</h2>
<div class="mosaic"><div class="kit-photo"><img src="assets/img/komplekts.webp" width="1670" height="942" loading="lazy" alt="Viss BioVRT komplekts uz laukuma: iekārta, kompresors, nosēdaka, caurules un savienojumi"><svg viewBox="0 0 1670 942" aria-hidden="true">${parts.map(([, , , shape], n) => `<polygon data-part="${n}"${n ? "" : ' class="is-on"'} points="${shape}"/>`).join("")}</svg>${parts.map(([name, x, y], n) => `<button type="button" data-part="${n}"${x < 15 ? ' class="to-right"' : x > 80 ? ' class="to-left is-on"' : ""} style="left:${x}%;top:${y}%"><span>${name}</span></button>`).join("")}</div>${shots}</div>
<div id="cenas"><h2 data-later="Komplekta cena">Izvēlies komplektu</h2>
<div class="plan-row" data-until>${offer.kits.map((k, n) => `<article class="plan"><figure><img src="assets/img/${n ? "tvertne-gaisaka" : "biovrt-izgriezta-tvertne"}.webp" width="600" height="762" loading="lazy" alt="Attīrīšanas iekārta ${k.model}"><figcaption><span>${k.wide}</span></figcaption></figure><h3>${k.name}</h3><p class="model">${k.model}</p><p class="price"><b>${k.price}</b><span>ar PVN un piegādi</span></p><button class="button" type="button" data-offer="${n}" aria-label="Rezervēt komplektu ${k.model}">Rezervēt komplektu</button><dl>${k.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></article>`).join("")}</div>
<div class="terms"><p data-later="Komplekta cenu pateiksim zvanā. Pati iekārta maksā no 1840 € ar PVN.">Der zemei, kas uzsūc ūdeni. Pieslēguma caurules, kabelis un oļi jāpērk atsevišķi.</p></div></div>
</section>
<figure class="said"><blockquote>„${said.text}”</blockquote><figcaption><b>${said.by}</b>${said.since}</figcaption></figure>
<section class="made"><h2>20 gadus ražojam Limbažos</h2><img src="assets/img/tvertnu-rinda.webp" alt="VIRTE ražotas melnas tvertnes ar CE marķējumu, rindā uz zāles"></section>
<section class="answers"><h2>Īsas atbildes</h2><dl>${answers.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></section>
${formAt}`);
const ask = page.match(/<section class="enquire[\s\S]*?<h2[^>]*>[^<]*<\/h2>/)[0];
swap(ask, `${ask}<ol class="next">${steps.map((t) => `<li>${t}</li>`).join("")}</ol>`);
swap('Šos datus izmantojam tikai, lai atbildētu uz tavu pieteikumu. ', 'Numuru izmantosim tikai, lai tev atzvanītu. ');
swap('<button class="button" type="submit">Uzzināt cenu</button>', '<button class="button" type="submit">Piezvaniet man</button>');
swap('<a class="button" href="#enquire">Uzzināt cenu</a></div>\n<dialog', '<a class="button" href="#cenas">Rezervēt</a></div>\n<dialog');
if (review) swap('</head>', '<meta name="robots" content="noindex">\n</head>');
copyFileSync(at("photos/kopsavilkums.jpg"), at("site/assets/img/kopsavilkums.jpg"));
if (address) swap('</head>', `<meta property="og:image" content="${address}assets/img/kopsavilkums.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${address}">\n</head>`);
writeFileSync(at("site/index.html"), page);
// The builder adds a second font for small text. It goes out: one family is enough.
const sheet = readFileSync(at("site/assets/style.css"), "utf8").replace(/@font-face \{ font-family: "Sofia Sans";[^}]*\}\n?/g, "").replaceAll('"Sofia Sans"', '"Hanken Grotesk"');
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
    document.querySelectorAll("[data-until]").forEach((p) => p.remove());
  } else {
    q(".offer-days").textContent = left === 1 ? "Šodien pēdējā diena" : "Vēl " + left + (left % 10 === 1 && left % 100 !== 11 ? " diena" : " dienas") + ", līdz 31. janvārim";
    q(".offer-days").hidden = false;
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
  // A price card names its kit in the pop-up, so there is nothing to choose there.
  const kits = offer.kits, title = q("h2"), big = q(".offer-big"), start = { title: title.innerHTML, big: big.innerHTML };
  const pick = (n) => { const k = kits[n]; q("[name=komplekts]").value = k ? k.name + ", " + k.model + ", " + k.price : "Nav izvēlēts";
    if (left <= 0) return; big.innerHTML = k ? k.price : start.big; title.innerHTML = k ? k.name + " par 2026.&nbsp;gada cenu" : start.title; };
  let sent = false, opened = false;
  document.querySelectorAll("[data-offer]").forEach((b) => b.addEventListener("click", () => {
    pick(b.dataset.offer);
    box.showModal();
  }));
  document.querySelectorAll("form.enquiry").forEach((form) => {
    const status = form.querySelector("[role=status]");
    new MutationObserver(() => {
      if (![form.dataset.preview, form.dataset.sent].includes(status.textContent) || form.classList.contains("is-done")) return;
      const thanks = document.createElement("div"), h = document.createElement("h2"), p = document.createElement("p"), name = form.elements.name?.value?.trim();
      thanks.className = "thanks"; thanks.tabIndex = -1;
      h.textContent = name ? "Paldies, " + name + "!" : "Paldies!"; p.textContent = "Mēs piezvanīsim uz " + form.elements.phone.value + ".";
      thanks.append(h, p); form.prepend(thanks); form.classList.add("is-done"); thanks.focus();
      const no = form.querySelector(".offer-no"); if (no) no.textContent = "Aizvērt";
      if (status.textContent === form.dataset.sent) status.hidden = true;
    }).observe(status, { childList: true });
  });
  // After closing, a small button stays so the visitor can open the offer again. It steps aside
  // where it would cover a form, the kit prices or the footer, and is gone once a number has been left.
  const tab = document.querySelector(".offer-tab"), clear = [".go", ".plan-row", ".enquire .enquiry", ".site-footer"].map((s) => document.querySelector(s)).filter(Boolean);
  let left_number = false, waiting = false;
  if (left <= 0) tab.textContent = "Bezmaksas konsultācija";
  const settle = () => { waiting = false; if (tab.hidden) return; const a = tab.getBoundingClientRect();
    tab.classList.toggle("is-away", clear.some((f) => { const b = f.getBoundingClientRect(); return b.top < a.bottom + 4 && b.bottom > a.top - 4 && b.left < a.right && b.right > a.left; })); };
  const soon = () => { if (!waiting) { waiting = true; requestAnimationFrame(settle); } };
  const keep = () => { if (left_number) return; tab.hidden = false; settle(); };
  tab.addEventListener("click", () => { pick(); box.showModal(); });
  addEventListener("scroll", soon, { passive: true }); addEventListener("resize", soon);
  addEventListener("lead", () => { left_number = true; tab.hidden = true; });
  box.addEventListener("close", () => { seen.set(); keep(); });
  if (Date.now() - seen.get() < 3 * 864e5) keep();
  box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("[data-close]")) box.close(); });
  // The bottom bar rests while a form is already on the screen.
  const bar = document.querySelector(".phone-bar"), shown = new Set();
  const watch = new IntersectionObserver((list) => { list.forEach((x) => shown[x.isIntersecting ? "add" : "delete"](x.target)); bar.classList.toggle("is-away", shown.size > 0); soon(); }, { rootMargin: "0px 0px -80px" });
  [".go", ".enquire .enquiry", ".site-footer"].map((s) => document.querySelector(s)).forEach((f) => watch.observe(f));
  // Once the prices are on the screen the bar books the kit in view instead of pointing to the prices.
  const cta = bar.querySelector("a:last-child"), plans = [...document.querySelectorAll(".plan")];
  const middle = (p) => { const r = p.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - innerHeight / 2); };
  let book = false;
  if (plans.length) new IntersectionObserver(([e]) => { book = e.isIntersecting || e.boundingClientRect.top < 0; }, { rootMargin: "0px 0px -35%" }).observe(document.querySelector(".plan-row"));
  cta.addEventListener("click", (e) => { e.preventDefault(); if (!book) return document.querySelector(".go [data-offer]").click(); plans.sort((a, b) => middle(a) - middle(b))[0].querySelector("[data-offer]").click(); });
  // The previews (this computer and the github.io link) show it on every load. Real visitors get it once in three days.
  const force = location.protocol === "file:" || ["8752", "8753"].includes(location.port) || location.hostname.endsWith(".github.io") || new URLSearchParams(location.search).has("piedavajums");
  if (!force && Date.now() - seen.get() < 3 * 864e5) return;
  // Never interrupts somebody who is already writing or has the menu open.
  const busy = () => document.body.classList.contains("menu-open") || document.activeElement?.closest("form");
  document.addEventListener("click", (e) => { if (e.target.closest("[data-offer]")) opened = true; });
  addEventListener("lead", () => { sent = true; seen.set(); });
  const open = () => { if (sent || box.open || opened) return; if (busy()) return setTimeout(open, 5000); box.showModal(); };
  // First the page, then the question: time counts only while the kit or the prices are on the screen.
  const looked = { kit: 0, prices: 0, latest: 0 }, places = { kit: document.querySelector(".kit-photo"), prices: document.querySelector(".plan-row") };
  const inView = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); return Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) > Math.min(r.height, innerHeight) * .5; };
  // Never in the middle of scrolling: it waits until the page has stood still for a moment.
  let moved = 0;
  addEventListener("scroll", () => { moved = performance.now(); }, { passive: true });
  const clock = setInterval(() => {
    if (document.hidden || box.open) return;
    looked.latest += .25;
    for (const k in places) if (inView(places[k])) looked[k] += .25;
    if (performance.now() - moved > 700 && Object.keys(looked).some((k) => looked[k] >= offer.wait[k])) { clearInterval(clock); open(); }
  }, 250);
})();
`);
console.log("offer added");
