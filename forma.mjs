// Runs after the builder: phone and name limits in every form.
import { readFileSync, writeFileSync } from "node:fs";
const at = (f) => new URL(f, import.meta.url);
let page = readFileSync(at("site/index.html"), "utf8");
page = page.replace(/<input id="[^"]*phone"[^>]*>/g, (i) => i.replace(/ (placeholder|inputmode|pattern|maxlength)="[^"]*"/g, "").replace(">", ' inputmode="numeric" maxlength="20" pattern="[26][0-9 ]{7,9}" placeholder="20 123 456">'))
  .replace(/<input id="[^"]*name"[^>]*>/g, (i) => i.replace(">", ' maxlength="60">'))
  .replace(/(<p class="error" id="[^"]*phone-error" hidden>)[^<]*/g, "$1Pārbaudi numuru. Latvijas numurā ir 8 cipari.")
  .replace('<script src="assets/site.js" defer>', '<script src="assets/phone.js" defer></script>\n<script src="assets/site.js" defer>');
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
