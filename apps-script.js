// Backend de SIN REMITENTE. No se ejecuta en GitHub Pages.
// Copiar en la hoja de cálculo: Extensiones > Apps Script. Ver README.md.

const TAB = "stories";
const MAX = 2000;

// GET /exec -> {"stories": ["texto", ...]}: solo aprobados, edited gana, más nuevos primero.
function doGet() {
  const rows = sheet().getDataRange().getValues().slice(1);
  const stories = rows
    .filter(r => r[3] === true)
    .map(r => String(r[2] || r[1]).trim())
    .filter(Boolean)
    .reverse();
  return json({ stories: stories });
}

// POST /exec, cuerpo texto: {"text": "...", "website": ""} -> {"ok": true} | {"ok": false, "error": "invalid"}
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (_) { return json({ ok: false, error: "invalid" }); }
  if (!d || typeof d !== "object") return json({ ok: false, error: "invalid" });
  if (d.website) return json({ ok: true }); // honeypot: bot, no se guarda nada
  const text = typeof d.text === "string" ? d.text.trim() : "";
  if (!text || text.length > MAX) return json({ ok: false, error: "invalid" });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet();
    // El apóstrofo inicial impide que el texto se interprete como fórmula.
    sh.appendRow([new Date(), "'" + text, "", false]);
    // Casilla de "approved" en la fila nueva (desmarcada).
    sh.getRange(sh.getLastRow(), 4).insertCheckboxes();
  } finally {
    lock.releaseLock();
  }
  return json({ ok: true });
}

function sheet() {
  return SpreadsheetApp.getActive().getSheetByName(TAB);
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
