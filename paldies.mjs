// Runs after forma.mjs: makes the thank-you page site/paldies.html, tidies the privacy and 404 pages, and adds the tracking.
// All codes stand in kodi.txt. Without any tracking code there is no tracking and no cookie question.
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { track, atzvana, sendTo, live, adrese } from "./kodi.mjs";
const at = (f) => new URL(f, import.meta.url), read = (f) => readFileSync(at("site/" + f), "utf8"), write = (f, text) => writeFileSync(at("site/" + f), text);
const tracking = Object.values(track).some(Boolean);

let page = read("index.html");
const pick = (re) => { const m = page.match(re); if (!m) throw new Error(`Not found: ${re}`); return m[0]; };
const style = pick(/<link rel="stylesheet"[^>]*>/), font = pick(/<link rel="preload"[^>]*>/), icons = pick(/<link rel="icon"[^>]*>(?=<link rel="apple)|<link rel="icon"[\s\S]*?<link rel="apple-touch-icon"[^>]*>/);
const footer = pick(/<footer class="site-footer">[\s\S]*?<\/footer>/), logo = pick(/assets\/img\/virte-logo-balts[^"]*\.svg/);
const header = `<header class="site-header"><a class="logo" href="index.html"><img src="${logo}" alt="VIRTE Tehnoloģijas, uz sākumlapu"></a></header>`;
const ends = read("assets/offer.js").match(/"ends":"([^"]+)"/)[1];
const script = tracking ? `<script src="assets/track.js?v=${Date.now().toString(36)}" defer></script>\n` : "";

// Thank-you page: one screen, few words. The water and the V are drawn by udens.js.
const vPath = readFileSync(at("photos/virte-v.svg"), "utf8").match(/ d="([^"]+)"/)[1];
writeFileSync(at("site/assets/udens.js"), readFileSync(at("udens.js"), "utf8"));
const calls = (to) => `Piezvanīsim${atzvana ? " " + atzvana : ""}${to}.`;
// The words of the thank-you, for the pop-up and for the page: the name, the kit and the number that was left.
write("assets/paldies.js", `window.paldies = (root) => {
  const one = (s) => root.querySelector(s);
  let d = window.said; if (!d) try { d = JSON.parse(sessionStorage.getItem("paldies")); } catch {}
  if (!d) return;
  // The first name, the way it is said when speaking to somebody: Jānis, Jāni. Mārtiņš, Mārtiņ.
  let name = (d.name || "").trim().split(/\\s+/)[0];
  if (name) name = name[0].toLocaleUpperCase("lv") + name.slice(1);
  if (name.length > 4 && /[^s]is$/.test(name)) name = name.slice(0, -1); else if (/ņš$/.test(name)) name = name.slice(0, -1);
  const intime = Date.now() <= new Date("${ends}");
  one("h1,h2").textContent = (intime ? "Tu paspēji" : "Paldies") + (name ? ", " + name : "") + "!";
  one(".prize").hidden = true;
  if (intime) { one(".prize b").textContent = d.kit ? d.kit.name + " par " + d.kit.price.replace(" ", "\\u00a0") : "Komplekts par 2026.\\u00a0gada cenu"; one(".prize span").innerHTML = (d.kit ? "2026.&nbsp;gada cena" : "Tā") + " ir tava, ja&nbsp;līgumu noslēdzam līdz 31.&nbsp;janvārim."; one(".prize").hidden = false; }
  if (d.phone) one(".heard").textContent = ${JSON.stringify("Pieteikums ir saņemts. " + calls("*"))}.replace("*", " uz " + d.phone.replaceAll(" ", "\\u00a0"));
  one(".test").textContent = d.test ? "Šis ir priekšskatījums, tāpēc numurs nekur netika nosūtīts." : "";
};
if (document.body.classList.contains("thank")) window.paldies(document);
`);
write("paldies.html", `<!DOCTYPE html>
<html lang="lv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Paldies | VIRTE Tehnoloģijas</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#06506f">
${icons}
${font}
${style}
</head>
<body class="thank">
<canvas class="water" aria-hidden="true"></canvas>
${header}
<main id="content"><div class="won">
<svg class="mark" viewBox="0 0 28 32.8" aria-hidden="true"><path fill="#fff" d="${vPath}"/></svg>
<h1>Paldies!</h1>
<p class="prize" hidden><b></b><span>2026.&nbsp;gada cena ir tava, ja&nbsp;līgumu noslēdzam līdz 31.&nbsp;janvārim.</span></p>
<p class="heard">Pieteikums ir saņemts. ${calls("")}</p>
<p class="own">Numurs nepareizs? <a href="tel:+37129620679">Zvani 29&nbsp;620&nbsp;679</a></p>
<p class="test"></p>
</div></main>
<footer class="tiny"><span>SIA „VIRTE Tehnoloģijas”</span><a href="privacy.html">Privātuma politika</a></footer>
<script src="assets/paldies.js?v=${Date.now().toString(36)}"></script>
<script src="assets/udens.js?v=${Date.now().toString(36)}"></script>
${script}</body>
</html>
`);

// The privacy page is VIRTE's own policy, word for word, from their shop: privatuma-politika.html.
const legal = readFileSync(at("privatuma-politika.html"), "utf8").replace(/<!--[\s\S]*?-->\s*/, "").trim();
// Privacy and 404 get the same header and footer as the page itself.
const partners = [track.meta && "Meta", (track.google || track.ads || track.gtm) && "Google"].filter(Boolean).join(" un ");
for (const f of ["privacy.html", "404.html"]) {
  let html = read(f).replace("<body>", '<body class="plain">').replace(/<link rel="stylesheet"[^>]*>/, style)
    .replace(/<header class="site-header">[\s\S]*?<\/header>/, () => header).replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, () => footer)
    .replace(/<div class="phone-bar">[\s\S]*?<\/div>/, "").replace(/<script src="assets\/site\.js"[^>]*><\/script>\n?/, "");
  if (f === "privacy.html" && !html.includes('name="robots"')) html = html.replace("</head>", '<meta name="robots" content="noindex">\n</head>');
  if (tracking) html = html.replace("</body>", script + "</body>");
  if (tracking && f === "privacy.html") html = html.replace(/(<section class="legal">[\s\S]*?)(<\/section>)/, `$1<p>Ja piekriti sīkdatnēm, ${partners} saņem ziņu, ka lapa ir apmeklēta un pieteikums nosūtīts. Tā redzam, kura reklāma strādā. Tavu vārdu un numuru šādi nenododam. Bez piekrišanas nekas netiek ielādēts.</p><p><button class="button" type="button" data-cookies>Mainīt sīkdatņu izvēli</button></p>$2`);
  if (f === "privacy.html") html = html.replace("<h1>Privātums</h1>", "<h1>Privātuma politika</h1>").replace(/<title>[^<]*<\/title>/, "<title>Privātuma politika | VIRTE Tehnoloģijas</title>");
  if (f === "privacy.html") html = html.replace(/<section class="legal">[\s\S]*?(?=<p>Ja piekriti sīkdatnēm|<\/section>)/, () => `<section class="legal">${legal}`);
  write(f, html);
}

// Tracking: loads only after a yes, and counts every sent form once, on the thank-you page.
if (tracking) {
  write("index.html", page.replace("</body>", script + "</body>"));
  write("assets/track.js", `(() => {
  const id = ${JSON.stringify(track)}, key = "sikdatnes";
  const store = { get: () => { try { return localStorage.getItem(key); } catch { return null; } }, set: (v) => { try { localStorage.setItem(key, v); } catch {} } };
  const load = (src) => { const s = document.createElement("script"); s.async = true; s.src = src; document.head.append(s); };
  function start() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    const google = [id.google, id.ads.split("/")[0]].filter(Boolean);
    if (google.length) { load("https://www.googletagmanager.com/gtag/js?id=" + google[0]); gtag("js", new Date()); google.forEach((g) => gtag("config", g)); }
    if (id.gtm) { dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" }); load("https://www.googletagmanager.com/gtm.js?id=" + id.gtm); }
    if (id.meta) {
      const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      window._fbq = f; f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
      load("https://connect.facebook.net/en_US/fbevents.js");
      fbq("set", "autoConfig", false, id.meta); fbq("init", id.meta); fbq("track", "PageView");
    }
    lead();
  }
  // A sent form counts once, in the pop-up or on the thank-you page. Reloading it, or a try-out on the preview, does not.
  addEventListener("paldies", () => { if (window.dataLayer) lead(); });
  function lead() {
    let d; try { d = JSON.parse(sessionStorage.getItem("paldies")); } catch {}
    if (!d || d.test || d.counted) return;
    d.counted = true; sessionStorage.setItem("paldies", JSON.stringify(d));
    const kit = d.kit ? d.kit.model : "nav izvēlēts";
    if (id.meta) fbq("track", "Lead", { content_name: kit });
    if (id.google) gtag("event", "generate_lead", { komplekts: kit });
    if (id.ads) gtag("event", "conversion", { send_to: id.ads });
    if (id.gtm) dataLayer.push({ event: "pieteikums", komplekts: kit });
  }
  function ask() {
    if (document.querySelector(".cookies")) return;
    const bar = document.createElement("div");
    bar.className = "cookies"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Sīkdatnes");
    bar.innerHTML = '<p>Vai drīkstam ar sīkdatnēm uzskaitīt, kura reklāma tevi atveda? <a href="privacy.html">Vairāk</a></p><div><button type="button" value="yes">Piekrītu</button><button type="button" value="no">Nepiekrītu</button></div>';
    bar.addEventListener("click", (e) => {
      const answer = e.target.value; if (!answer) return;
      const before = store.get(); store.set(answer); bar.remove();
      if (answer === "yes" && !window.dataLayer) start();
      if (answer === "no" && before === "yes") {
        document.cookie.split("; ").map((c) => c.split("=")[0]).filter((c) => /^_(fb|ga|gcl)/.test(c)).forEach((c) => { for (const at of ["", "; domain=" + location.hostname, "; domain=." + location.hostname.split(".").slice(-2).join(".")]) document.cookie = c + "=; max-age=0; path=/" + at; });
        location.reload();
      }
    });
    document.body.append(bar);
  }
  document.querySelector("[data-cookies]")?.addEventListener("click", ask);
  const said = store.get();
  if (said === "yes") start(); else if (said !== "no") ask();
})();
`);
} else rmSync(at("site/assets/track.js"), { force: true });
console.log(`thank-you page added, tracking ${tracking ? "on: " + Object.keys(track).filter((k) => track[k]).join(", ") : "off"}`);
// Only the live page may be found: a map for Google with the one page that matters.
for (const f of ["robots.txt", "sitemap.xml"]) rmSync(at("site/" + f), { force: true });
if (live) {
  write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${adrese}sitemap.xml\n`);
  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${adrese}</loc></url></urlset>\n`);
}
console.log(`${live ? "ĪSTA LAPA: " + adrese : "PRIEKŠSKATĪJUMS, Google to nerāda"}. Forma: ${sendTo ? "sūta" : "nesūta, kodi.txt trūkst forma"}`);
