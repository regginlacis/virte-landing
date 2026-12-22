// Runs after the builder: adds the offer pop-up, the shop link and Open Sans.
// Change the offer here. After `ends` the page switches to `after` by itself.
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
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
    { model: "BioVRT-3N", people: "2–4 cilvēkiem", price: "2600 €", facts: [["Attīra dienā", "600 l"], ["Tilpums", "1,5 m³"], ["Iekārtas diametrs", "1,27 m"], ["Nosēdakas diametrs", "50 cm"]] },
    { model: "BioVRT-5N", people: "4–6 cilvēkiem", price: "3090 €", facts: [["Attīra dienā", "1000 l"], ["Tilpums", "2,1 m³"], ["Iekārtas diametrs", "1,5 m"], ["Nosēdakas diametrs", "60 cm"]] },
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
<fieldset class="offer-kits"><legend>Cenas ar PVN un piegādi</legend>${offer.kits.map((k, n) => `<label><input type="radio" name="komplekts" value="${k.model}, ${k.people}, ${k.price}" id="o-kit-${n}"><span>${k.people}<b>${k.price}</b></span></label>`).join("")}</fieldset>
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
// Contacts are right above, so the footer keeps only the legal name, privacy and the shop.
page = page.replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, () => `<footer class="site-footer"><p>SIA "VIRTE Tehnoloģijas", reģ. nr. 44103052685</p><nav aria-label="Saites"><a href="https://veikals.virte.lv/">E-veikals</a><a href="privacy.html">Privātums</a></nav></footer>`);
// A landing page has no menu: only the phone number stays at the top.
swap('</header>', '<a class="head-shop" href="https://veikals.virte.lv/">E-veikals</a><a class="head-call" href="tel:+37129620679">29 620 679</a></header>');
// The first screen: two easy questions, the answer with a price, then the phone number.
// Small drawings for the quiz: how many people, what ground, and the yard with the answer.
const person = (n, sure) => `<path transform="translate(${n * 9} 0)" opacity="${n < sure ? 1 : .5}" d="M4 0a2.3 2.3 0 1 1 0 4.6A2.3 2.3 0 0 1 4 0zM.6 14V8.4a3.4 3.4 0 0 1 6.8 0V14z"/>`;
const crowd = (all, sure) => `<svg class="crowd" viewBox="0 0 ${all * 9 - 1} 14" width="${all * 9 - 1}" height="14" aria-hidden="true">${Array.from({ length: all }, (_, n) => person(n, sure)).join("")}</svg>`;
const dots = (x, y, w, h) => { let d = ""; for (let j = 0; j * 9 < h; j++) for (let i = 0; i * 12 < w; i++) d += `M${x + i * 12 + (j % 2) * 6} ${y + j * 9}h.01`; return `<path d="${d}" stroke="#a98a4c" stroke-width="2" stroke-linecap="round" fill="none"/>`; };
const soilArt = (ground, mark) => `<svg class="soil" viewBox="0 0 36 36" width="36" height="36" aria-hidden="true"><path fill="${ground}" d="M0 0h36v36H0z"/>${mark}<path fill="#6d9a35" d="M0 0h36v5H0z"/></svg>`;
const art = {
  "2–4": crowd(4, 2), "4–6": crowd(6, 4), "7+": crowd(7, 7),
  "Smilts, ūdens iesūcas ātri": soilArt("#dcc48f", dots(4, 11, 26, 24)),
  "Māls vai slapja zeme": soilArt("#a8704f", '<path d="M0 14h36M0 22h36M0 30h36" stroke="#8a5639" stroke-width="2"/>'),
  "Nezinu": soilArt("#c3ccd0", '<text x="18" y="29" text-anchor="middle" font-size="22" font-weight="700" fill="#14262e">?</text>'),
};
const yard = `<svg class="yard" viewBox="0 0 320 112" role="img" aria-label="">
<g class="ground sand"><path fill="#dcc48f" d="M0 42h320v70H0z"/>${dots(6, 54, 312, 56)}</g>
<g class="ground clay"><path fill="#a8704f" d="M0 42h320v70H0z"/><path d="M0 60h320M0 77h320M0 94h320" stroke="#8a5639" stroke-width="2"/></g>
<path class="ground plain" fill="#c3ccd0" d="M0 42h320v70H0z"/>
<path fill="#006288" d="M20 18h52v24H20z"/><path fill="#14262e" d="M12 19 46 1l34 18z"/><path fill="#fff" d="M28 25h10v9H28zM53 25h10v17H53z"/>
<path fill="#6d9a35" d="M0 40h320v5H0z"/>
<path d="M58 42v17h52" fill="none" stroke="#14262e" stroke-width="5"/>
<g class="field"><path d="M150 61h152" stroke="#14262e" stroke-width="5"/><path d="M186 44h14v36h-14z" fill="#14262e"/><path d="M181 37h24v5h-24z" fill="#14262e"/>
<path class="drops" d="M222 70v28M242 70v28M262 70v28M282 70v28" stroke="#006288" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 8" fill="none"/></g>
<g class="ask-out"><path d="M150 61h44" stroke="#14262e" stroke-width="5"/><circle cx="212" cy="61" r="15" fill="#fff"/><text x="212" y="69" text-anchor="middle" font-size="22" font-weight="700" fill="#14262e">?</text></g>
<g class="tank-art"><path fill="#14262e" d="M106 43h48v61h-48z"/><path fill="#7fb6cc" d="M110 64h40v36h-40z"/><path fill="#14262e" d="M101 37h58v6h-58z"/></g>
</svg>`;
const choice = (name, value) => `<button type="button" data-name="${name}" data-value="${value}">${art[value] || ""}<span>${value}</span></button>`;
const quiz = `${attributes.replace('class="enquiry"', 'class="enquiry quiz" id="tests"').replace('name="piedavajums"', 'name="tests"')}
<input type="hidden" name="form-name" value="tests"><input type="hidden" name="page"><input type="hidden" name="cilveki"><input type="hidden" name="zeme"><input type="hidden" name="atbilde">
<p hidden><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></p>
<div data-step><p class="count">Divi jautājumi, un uzzināsi cenu</p><p class="ask" id="ask-1" tabindex="-1">Cik cilvēku dzīvo mājā?</p><div class="choices" role="group" aria-labelledby="ask-1">${["2–4", "4–6", "7+"].map((v) => choice("cilveki", v)).join("")}</div></div>
<div data-step hidden><p class="ask" id="ask-2" tabindex="-1">Kāda ir zeme pagalmā?</p><div class="choices long" role="group" aria-labelledby="ask-2">${["Smilts, ūdens iesūcas ātri", "Māls vai slapja zeme", "Nezinu"].map((v) => choice("zeme", v)).join("")}</div><button class="back" type="button">Atpakaļ</button></div>
<div data-step hidden>${yard}<p class="ask" tabindex="-1"></p><p class="cost"></p><p class="why"></p><div class="last">${field("t-phone", "Tavs tālrunis", 'name="phone" type="tel" enterkeyhint="send" autocomplete="tel"', "Ieraksti tālruņa numuru.")}<button class="button" type="submit">Piezvaniet man</button><p role="status"></p><p class="consent">Zvans tevi ne pie kā nesaista. <a href="privacy.html">Privātums</a></p></div><button class="back" type="button">Atpakaļ</button></div>
</form>`;
swap('<p class="lead">Pilns komplekts no 2600 € ar PVN un piegādi. Cena spēkā līdz 31. janvārim.</p>', `<p class="lead cost-line" data-later="Ražojam Limbažos jau 20 gadus. Pasaki, kāda ir māja, un uzzināsi, kas tai der."><b>no 2600 €</b><span>ar PVN un piegādi<br>līdz 31. janvārim</span></p>${quiz}`);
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
<div><h2>Pārējais ir zem zāles</h2><p class="lead">Iekārta mājai ar 2–4 cilvēkiem. Ūdens, kas iztek, nesmird.</p>
<dl class="facts"><div><dt>līdz 95%</dt><dd>notekūdeņu attīra</dd></div><div><dt>10 gadi</dt><dd>garantija korpusam</dd></div><div><dt>20 gadi</dt><dd>ražojam Limbažos</dd></div></dl></div>
</section>
<section class="kit" id="komplekts"><h2>Šo visu tev atvedam</h2><p class="lead">Komplekts der zemei, kas uzsūc ūdeni.</p>
<div class="kit-photo"><img src="assets/img/komplekts.webp" width="1670" height="942" loading="lazy" alt="Viss BioVRT komplekts uz laukuma: iekārta, kompresors, nosēdaka, caurules un savienojumi"><svg viewBox="0 0 1670 942" aria-hidden="true">${parts.map(([, , , shape], n) => `<polygon data-part="${n}" points="${shape}"/>`).join("")}</svg>${parts.map(([name, x, y], n) => `<button type="button" data-part="${n}"${x < 15 ? ' class="to-right"' : x > 80 ? ' class="to-left"' : ""} style="left:${x}%;top:${y}%"><span>${name}</span></button>`).join("")}</div>
<div class="kit-body">
<div><div class="plans" data-until><h3>Izvēlies pēc cilvēku skaita</h3>
<div class="plan-row">${offer.kits.map((k, n) => `<article class="plan" data-plan="${n}"><p class="yours" hidden>Tavai mājai</p><h4>${k.people}</h4><p class="model">${k.model}</p><p class="price"><b>${k.price}</b><span>vienreizējs maksājums, ar PVN</span></p><button class="button" type="button" data-offer="${n}" aria-label="Rezervēt komplektu ${k.model}">Rezervēt komplektu</button><dl>${k.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></article>`).join("")}</div>
<p class="both">Abos ir viss, kas bildē, un bezmaksas piegāde.</p></div>
<p class="note" data-later="Komplekta cenu pateiksim zvanā. Pati iekārta maksā no 1840 € ar PVN.">Cenas spēkā, ja līgumu noslēdz līdz 31. janvārim.</p></div></div>
</section>
<section class="steps tone-panel" id="gaita">`);
swap('Par kavējumu maksājam 100 € nedēļā.', '<span data-later="Līgumā norunātajā nedēļā.">Par kavējumu maksājam 100 € nedēļā.</span>');
swap('<button class="button" type="submit">Uzzināt cenu</button>', '<button class="button" type="submit">Piezvaniet man</button>');
swap('<a class="button" href="#enquire">Uzzināt cenu</a></div>\n<dialog', '<a class="button" href="#tests">Uzzināt cenu</a></div>\n<dialog');
if (review) swap('</head>', '<meta name="robots" content="noindex">\n</head>');
copyFileSync(at("photos/kopsavilkums.jpg"), at("site/assets/img/kopsavilkums.jpg"));
if (address) swap('</head>', `<meta property="og:image" content="${address}assets/img/kopsavilkums.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${address}">\n</head>`);
writeFileSync(at("site/index.html"), page);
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
  // where it would cover a form or the kit prices, and is gone once a number has been left.
  const tab = document.querySelector(".offer-tab"), clear = [".quiz", ".enquire .enquiry", ".plan-row"].map((s) => document.querySelector(s)).filter(Boolean);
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
  // The two questions. The answer follows what VIRTE itself advises: a septic tank is enough where
  // the ground takes water well, clay needs the biological unit, and the kit with its drain field only suits ground that takes water.
  const quiz = document.querySelector(".quiz"), steps = [...quiz.querySelectorAll("[data-step]")], set = (n, v) => { quiz.elements[n].value = v; };
  const go = (i) => { steps.forEach((s, n) => { s.hidden = n !== i; }); steps[i].querySelector(".ask").focus({ preventScroll: true });
    const top = quiz.getBoundingClientRect().top; if (top < 70 || quiz.getBoundingClientRect().bottom > innerHeight) quiz.scrollIntoView({ block: "center" }); };
  const answer = () => {
    const people = quiz.elements.cilveki.value, soil = quiz.elements.zeme.value, on = left > 0;
    const n = people === "2–4" ? 0 : 1, unit = ["no 1840 €", "no 2220 €"][n], price = on ? offer.kits[n].price : unit;
    const kit = on ? "Ar PVN un piegādi." : "Pati iekārta, ar PVN.";
    if (people === "7+") return ["Tev vajag lielāku iekārtu", "", "Cenu pateiksim pa tālruni."];
    if (soil.startsWith("Smilts")) return [on ? "Tev der mūsu komplekts" : "Tev der bioloģiskā iekārta", price, kit + " Attīrītais ūdens iesūcas tavā pagalmā."];
    if (soil.startsWith("Māls")) return ["Tev der bioloģiskā iekārta", unit, "Pati iekārta, ar PVN. Kur novadīt ūdeni, izrunāsim zvanā."];
    return ["Tavas mājas izmēram", price, kit + " Zemi izrunāsim zvanā."];
  };
  quiz.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || b.type === "submit") return;
    opened = true;
    const i = steps.findIndex((s) => s.contains(b));
    if (b.matches(".back")) return go(i === 2 && quiz.elements.cilveki.value === "7+" ? 0 : i - 1);
    set(b.dataset.name, b.dataset.value);
    if (i === 0 && b.dataset.value !== "7+") return go(1);
    if (i === 0) set("zeme", "");
    const [title, cost, why] = answer(), last = steps[2];
    last.querySelector(".ask").textContent = title; last.querySelector(".cost").textContent = cost; last.querySelector(".why").textContent = why;
    const people = quiz.elements.cilveki.value, soil = quiz.elements.zeme.value, yard = last.querySelector(".yard");
    yard.dataset.ground = people === "7+" ? "plain" : soil.startsWith("Smilts") ? "sand" : soil.startsWith("Māls") ? "clay" : "plain";
    yard.dataset.size = people === "2–4" ? "s" : people === "4–6" ? "m" : "l";
    yard.setAttribute("aria-label", yard.dataset.ground === "sand" ? "Zīmējums: māja, iekārta zem zāles, un ūdens iesūcas zemē" : "Zīmējums: māja un iekārta zem zāles, ūdens novadīšana vēl jāizrunā");
    // The kit that fits the answers is marked further down. Clay or 7+ people: none of them.
    const fits = people === "7+" || soil.startsWith("Māls") ? -1 : people === "2–4" ? 0 : 1;
    document.querySelectorAll(".plan").forEach((p, n) => { p.classList.toggle("is-yours", n === fits); p.querySelector(".yours").hidden = n !== fits; });
    set("atbilde", title + (cost ? ", " + cost : ""));
    go(2);
  });
  new ResizeObserver(soon).observe(quiz);
  // The bottom bar rests while a form is already on the screen.
  const bar = document.querySelector(".phone-bar"), shown = new Set();
  const watch = new IntersectionObserver((list) => { list.forEach((x) => shown[x.isIntersecting ? "add" : "delete"](x.target)); bar.classList.toggle("is-away", shown.size > 0); soon(); }, { rootMargin: "0px 0px -80px" });
  [quiz, document.querySelector(".enquire .enquiry")].forEach((f) => watch.observe(f));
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
