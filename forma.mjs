// Runs after the builder: phone and name limits, and the real sending of every form. The address comes from kodi.txt.
import { readFileSync, writeFileSync } from "node:fs";
import { sendTo, web3 } from "./kodi.mjs";
const at = (f) => new URL(f, import.meta.url);
let page = readFileSync(at("site/index.html"), "utf8");
page = page.replace(/<input id="[^"]*phone"[^>]*>/g, (i) => i.replace(/ (placeholder|inputmode|pattern|maxlength)="[^"]*"/g, "").replace(">", ' inputmode="numeric" maxlength="20" pattern="[26][0-9 ]{7,9}" placeholder="20 123 456">'))
  .replace(/<input id="[^"]*name"[^>]*>/g, (i) => i.replace(">", ' maxlength="60">'))
  .replace(/(<p class="error" id="[^"]*phone-error" hidden>)[^<]*/g, "$1Pārbaudi numuru. Latvijas numurā ir 8 cipari.")
  .replace('<script src="assets/site.js" defer>', '<script src="assets/phone.js" defer></script>\n<script src="assets/site.js" defer>');
// The form goes to the address in kodi.txt. Without one it is a preview and says so.
if (!/action="\/" data-netlify="true" netlify-honeypot="website"/.test(page)) throw new Error("Not found: the form address");
page = page.replaceAll('action="/" data-netlify="true" netlify-honeypot="website"', `action="${sendTo}"`)
  .replace(/data-failed="[^"]*"/g, 'data-failed="Neizdevās nosūtīt. Pamēģini vēlreiz vai zvani"');
let code = readFileSync(at("site/assets/site.js"), "utf8");
const swap = (a, b) => { if (code.split(a).length !== 2) throw new Error("Not found in site.js: " + a); code = code.replace(a, () => b); };
swap('const preview = !online || ["localhost", "127.0.0.1"].includes(location.hostname);', `const sendTo = ${JSON.stringify(sendTo)}, sendKey = ${JSON.stringify(web3)};
const preview = !sendTo || !online || (["localhost", "127.0.0.1"].includes(location.hostname) && !sendTo.startsWith("http://localhost"));
// Which advert or page the visitor came from. It is read from the address, nothing is stored.
function cameFrom() {
  const asked = new URLSearchParams(location.search), named = ["utm_source", "utm_medium", "utm_campaign"].map((k) => asked.get(k)).filter(Boolean).join(" / ");
  if (named) return named;
  if (asked.has("gclid")) return "Google reklāma";
  if (asked.has("fbclid")) return "Facebook vai Instagram";
  try { return new URL(document.referrer).hostname; } catch { return "Tieši"; }
}
// Sends one enquiry. A broken connection or a busy server gets a second try; a refusal does not.
async function send(form) {
  const v = (n) => form.elements[n]?.value.trim() || "", phone = "+371 " + v("phone").replace(/\\D/g, "");
  const body = new URLSearchParams({ "Vārds": v("name"), "Telefons": phone, "Komplekts": v("komplekts"), "Piedāvājums": v("piedavajums"), "Avots": cameFrom(), "Lapa": location.origin + location.pathname });
  if (sendKey) { body.set("access_key", sendKey); body.set("from_name", "VIRTE lapa"); body.set("subject", "Jauns pieteikums: " + v("name") + ", " + phone); }
  for (let turn = 1; ; turn++) {
    let answer, status = 0;
    try {
      const response = await fetch(sendTo, { method: "POST", headers: { Accept: "application/json" }, body, signal: AbortSignal.timeout?.(15000) });
      status = response.status;
      answer = await response.json();
      if (response.ok && (answer.success === true || answer.ok === true)) return;
    } catch {}
    if (turn === 2 || (status >= 400 && status < 500) || answer?.success === false) throw new Error("Form returned " + status);
    await new Promise((r) => setTimeout(r, 1500));
  }
}`);
swap(`      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!response.ok) throw new Error(\`Form returned \${response.status}\`);
`, "      await send(form);\n");
swap("      status.textContent = form.dataset.failed;\n", `      const call = document.createElement("a");
      call.href = "tel:+37129620679"; call.textContent = "29 620 679";
      status.replaceChildren(form.dataset.failed + " ", call, ".");
`);
swap("    submit.disabled = true;\n", "    if (submit.disabled) return;\n    submit.disabled = true;\n");
writeFileSync(at("site/assets/site.js"), code);
// A new number on every build, so nobody sees an old saved style or script.
page = page.replace(/(assets\/[\w-]+\.(?:css|js))"/g, `$1?v=${Date.now().toString(36)}"`);
writeFileSync(at("site/index.html"), page);
writeFileSync(at("site/assets/phone.js"), `(() => {
  // Exactly 8 digits, first one 2 or 6. A pasted or autofilled +371 is taken off.
  function read(text) {
    let digits = text.replace(/\\D/g, "");
    if (/^\\s*(\\+|00)/.test(text) || digits.length > 8) digits = digits.replace(/^(00)?371/, "");
    digits = digits.slice(0, 8);
    const valid = /^[26]\\d{7}$/.test(digits) && !/^(\\d)\\1+$/.test(digits);
    return { shown: digits.replace(/^(\\d{2})(\\d{1,3})?(\\d{1,3})?$/, (m, a, b, c) => [a, b, c].filter(Boolean).join(" ")), valid };
  }
  document.querySelectorAll("input[type=tel]").forEach((field) => {
    const update = () => {
      const before = field.value.slice(0, field.selectionStart).replace(/\\D/g, "").length;
      const { shown, valid } = read(field.value);
      const atEnd = field.selectionStart === field.value.length;
      if (shown !== field.value) {
        field.value = shown;
        let place = shown.length;
        if (!atEnd) for (let i = 0, n = 0; i <= shown.length; i++) { if (n >= before) { place = i; break; } if (/\\d/.test(shown[i])) n++; }
        if (document.activeElement === field) field.setSelectionRange(place, place);
      }
      field.setCustomValidity(valid || !field.value ? "" : "x");
    };
    field.addEventListener("input", update);
    update();
  });
})();
`);
console.log("phone limits added");
