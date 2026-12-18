// Paste this into Extensions > Apps Script in your Google Sheet.
const KEY = 'CHANGE-THIS-SECRET';          // <- choose your own secret, use the same in the website
const SHEET = 'Clients';
const DEFAULT_HEADERS = ['Company','Contact person','Phone','Email','Plan','Sender ID','SMS credits','Joined','Added'];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if (s.getLastRow() === 0) { s.appendRow(DEFAULT_HEADERS); s.setFrozenRows(1); s.getRange(1,1,1,DEFAULT_HEADERS.length).setFontWeight('bold'); }
  return s;
}
const out_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const headers_ = s => s.getRange(1,1,1,s.getLastColumn()).getValues()[0].map(String);

function doGet(e) {
  if (e.parameter.key !== KEY) return out_({error:'unauthorized'});
  const s = getSheet_(), h = headers_(s), n = s.getLastRow() - 1;
  const rows = n > 0 ? s.getRange(2,1,n,h.length).getValues().map((v,i) => ({_row:i+2, values:v.map(x => x instanceof Date ? Utilities.formatDate(x, Session.getScriptTimeZone(), 'yyyy-MM-dd') : x)})) : [];
  return out_({headers:h, rows});
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.key !== KEY) return out_({error:'unauthorized'});
  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const s = getSheet_(); let h = headers_(s);
    if (d.action === 'add') {
      const row = h.map(c => /^added$/i.test(c) ? Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') : (d.values[c] ?? ''));
      const r = s.getLastRow() + 1;
      s.getRange(r,1,1,h.length).setNumberFormat('@').setValues([row]);
    } else if (d.action === 'update') {
      const rng = s.getRange(d.row,1,1,h.length), cur = rng.getValues()[0];
      h.forEach((c,i) => { if (c in d.values) cur[i] = d.values[c]; });
      rng.setNumberFormat('@').setValues([cur]);
    } else if (d.action === 'delete') {
      if (d.row > 1) s.deleteRow(d.row);
    } else if (d.action === 'addColumn') {
      const name = String(d.name).trim();
      if (name && h.indexOf(name) < 0) { s.getRange(1,h.length+1).setValue(name).setFontWeight('bold'); }
    }
    return out_({ok:true});
  } catch (err) { return out_({error:String(err)}); }
  finally { lock.releaseLock(); }
}
