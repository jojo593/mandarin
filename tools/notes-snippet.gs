// ADD THESE TWO PIECES to your existing Apps Script (do not replace the whole file, or your passcode resets).
// 1) In doPost, add this line directly under the line that starts: if (d.action === 'translate')
//      if (d.action === 'note') return out(saveNote_(d));
// 2) Paste this function at the bottom of the file. Then Deploy > Manage deployments > edit > New version.
// Notes from Mandy then arrive in a "Notes" tab in your Sheet (newest at the bottom).

function saveNote_(d) {
  const n = d.note || {};
  const text = String(n.text || '').trim().slice(0, 4000);
  if (!text) return { error: 'Empty note' };
  const cache = CacheService.getScriptCache();
  const k = 'notes-count';
  const c = Number(cache.get(k) || 0);
  if (c >= 30) return { error: 'Too many notes right now, try again later' };
  cache.put(k, String(c + 1), 3600);
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName('Notes');
  if (!sh) {
    sh = ss.insertSheet('Notes');
    sh.appendRow(['Received', 'Book', 'From', 'Type', 'Note', 'App version', 'Done?']);
    sh.setColumnWidth(5, 520);
  }
  sh.appendRow([new Date(), String(d.book || ''), String(n.name || '').slice(0, 60), String(n.type || '').slice(0, 20), text, String(n.v || ''), '']);
  return { ok: true };
}
