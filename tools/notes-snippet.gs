// ADD THESE TWO PIECES to your existing Apps Script (do not replace the whole file, or your passcode resets).
// 1) In doPost, add this line directly under the line that starts: if (d.action === 'translate')
//      if (d.action === 'note') return out(saveNote_(d));
//    It must sit BELOW the existing teacher-passcode check, so only someone with the passcode can send a note.
//    (If that check comes before the 'translate' line in your script, put the new line after the check.)
// 2) Paste this function at the bottom of the file. Then Deploy > Manage deployments > edit > New version.
// Notes then arrive in a "Notes" tab in your Sheet (newest at the bottom).

function saveNote_(d) {
  if (String(d.pass) !== PASSCODE) return { error: 'Wrong passcode' };
  const n = d.note || {};
  const clean = v => { v = String(v || ''); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }; // stops spreadsheet formulas
  const text = clean(String(n.text || '').trim().slice(0, 4000));
  if (!text) return { error: 'Empty note' };
  const cache = CacheService.getScriptCache();
  const c = Number(cache.get('notes-count') || 0);
  if (c >= 30) return { error: 'Too many notes right now, try again later' };
  cache.put('notes-count', String(c + 1), 3600);
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName('Notes');
  if (!sh) {
    sh = ss.insertSheet('Notes');
    sh.appendRow(['Received', 'Book', 'From', 'Type', 'Note', 'App version', 'Done?']);
    sh.setColumnWidth(5, 520);
  }
  sh.appendRow([new Date(), clean(d.book), clean(String(n.name || '').slice(0, 60)), clean(String(n.type || '').slice(0, 20)), text, clean(String(n.v || '')), '']);
  return { ok: true };
}
