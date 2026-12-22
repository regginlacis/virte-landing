const EPASTS = ""; // Kam sūtīt ziņu par katru pieteikumu. Tukšs: šī konta e-pastam.
const LAUKI = ["Vārds", "Telefons", "Komplekts", "Piedāvājums", "Avots", "Lapa"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const data = (e && e.parameter) || {};
    // A text that starts with = + - or @ would run as a formula in the table, so it gets an apostrophe.
    const read = (k) => String(data[k] || "").trim().slice(0, 300);
    const safe = (v) => (/^[=+\-@\t\r]/.test(v) ? "'" + v : v);
    if (!/^\+371 ?[26]\d{7}$/.test(read("Telefons"))) return answer(false, "Nepareizs telefona numurs");
    // The page tries again when the connection breaks. The same number within two minutes is one enquiry.
    const cache = CacheService.getScriptCache(), key = read("Telefons") + read("Komplekts");
    if (cache.get(key)) return answer(true);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(["Saņemts"].concat(LAUKI));
    sheet.appendRow([new Date()].concat(LAUKI.map((k) => safe(read(k)))));
    cache.put(key, "1", 120);
    try {
      MailApp.sendEmail(EPASTS || Session.getEffectiveUser().getEmail(),
        "Jauns pieteikums: " + read("Vārds") + ", " + read("Telefons"),
        LAUKI.map((k) => k + ": " + read(k)).join("\n"));
    } catch (error) { console.error(error); } // The enquiry is already in the table.
    return answer(true);
  } catch (error) {
    console.error(error);
    return answer(false, "Neizdevās saglabāt");
  } finally { lock.releaseLock(); }
}

function answer(success, message) {
  return ContentService.createTextOutput(JSON.stringify({ success: success, message: message || "" })).setMimeType(ContentService.MimeType.JSON);
}
