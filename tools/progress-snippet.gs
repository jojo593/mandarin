// ADD THESE TWO PIECES to your existing Apps Script (do not replace the whole file, or your passcode resets).
// 1) In doPost, add this line directly under the line that starts: if (d.action === 'translate')
//      if (d.action === 'progress') return out(saveProgress_(d));
// 2) Paste this function at the bottom of the file:

function saveProgress_(d) {
  const book = String(d.book || 'jojo');
  if (!sheetFor(book)) return out({ error: 'No word book called "' + book + '"' });
  const s = d.snap || {};
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName('Progress');
  if (!sh) {
    sh = ss.insertSheet('Progress');
    sh.appendRow(['Book', 'Updated', 'Overall %', 'Words ticked', 'Total words', 'Review score today %', 'Recent tests', 'By category']);
  }
  const line = [book, String(s.updated || ''), Number(s.overall) || 0, Number(s.ticked) || 0, Number(s.total) || 0, s.reviewToday === '' ? '' : Number(s.reviewToday) || 0, String(s.tests || '').slice(0, 2000), String(s.cats || '').slice(0, 2000)];
  const vals = sh.getDataRange().getValues();
  let row = -1;
  for (let i = 1; i < vals.length; i++) if (String(vals[i][0]) === book) { row = i + 1; break; }
  if (row < 0) sh.appendRow(line); else sh.getRange(row, 1, 1, line.length).setValues([line]);
  return { ok: true };
}
