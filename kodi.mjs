// Reads kodi.txt and stops the build when a code does not look right. Every other script takes the codes from here.
import { readFileSync } from "node:fs";
const codes = { forma: "", adrese: "", atzvana: "", meta: "", google: "", ads: "", gtm: "" };
for (const line of readFileSync(process.env.KODI || new URL("kodi.txt", import.meta.url), "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)) {
  if (!line.trim() || line.trim().startsWith("#")) continue;
  const [, name, value] = line.match(/^\s*([a-z]+)\s*=\s*(.*?)\s*$/) || [];
  if (!(name in codes)) throw new Error(`Kļūda failā kodi.txt, šo rindu nesaprotu: ${line}`);
  codes[name] = value.replace(/^["']|["']$/g, "");
}
const key = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const looks = {
  forma: { test: (v) => key.test(v) || /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(v) || /^https:\/\/formspree\.io\/f\/\w+$/.test(v) || /^http:\/\/localhost:\d+\/\w*$/.test(v) },
  adrese: /^https:\/\/[\w.-]+\.[a-z]{2,}\/([\w-]+\/)*$/, atzvana: /^[^<>"=]{3,60}$/,
  meta: /^\d{10,20}$/, google: /^G-[A-Z0-9]+$/, ads: /^AW-\d+\/[\w-]+$/, gtm: /^GTM-[A-Z0-9]+$/,
};
for (const k in codes) if (codes[k] && !looks[k].test(codes[k])) throw new Error(`Kļūda failā kodi.txt: "${k}" neizskatās pareizi: ${codes[k]}`);
if (codes.adrese && !codes.forma) throw new Error('Kļūda failā kodi.txt: "adrese" ir, bet "forma" ir tukša. Īsta lapa bez formas zaudētu pieteikumus.');
export const { forma, adrese, atzvana, ...track } = codes;
export const web3 = key.test(forma) ? forma : "";
export const sendTo = web3 ? "https://api.web3forms.com/submit" : forma;
export const live = Boolean(adrese);
