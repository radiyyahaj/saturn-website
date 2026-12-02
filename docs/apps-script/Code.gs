/**
 * Saturn Startup School — application intake.
 *
 * The form at saturn.africa/apply POSTs its JSON here and each
 * application becomes one row on the Raw tab of the selection workbook.
 *
 * Why it is written this way:
 *
 * - The row is built by reading the header row of the Raw tab and
 *   matching each heading to a field in the payload. Nothing about the
 *   column order is hardcoded here. The Screen, Review and Decisions
 *   tabs all reference Raw by column, so if someone reorders or inserts
 *   a column there, applications keep landing under the right headings
 *   instead of silently shifting one across.
 * - The POST is sent as text/plain by the site. A JSON content type
 *   would make the browser send a CORS preflight, and Apps Script web
 *   apps do not answer preflights, so the submission would fail before
 *   it arrived. text/plain is a "simple request" and goes straight
 *   through. The body is still JSON; we parse it ourselves.
 * - SHARED_SECRET keeps the sheet from being filled by anyone who finds
 *   the URL. It is not real security — the value ships in the page's
 *   JavaScript, so treat it as a lock on an unmarked door, not a vault.
 *   It stops drive-by posting, which is what we need here.
 * - Appends are wrapped in a lock. Two applications submitted in the
 *   same second would otherwise be able to claim the same row.
 */

var SHARED_SECRET = 'ag3hpqx9U6WoIz3sr4M8ojPpA38xeutd';
var SHEET_ID = '1msT6wRDCOJxW175WB7OqGcq48PWyF1wMjp8SVOHqa9Y';
var SHEET_NAME = 'Raw';
var NOTIFY = 'radiyya@saturn.africa';
/* Columns that must stay text whatever they look like. A number typed as
   0676169046 is read by Sheets as the number 676169046 and the leading
   zero is gone for good, which is most South African mobile numbers. */
var TEXT_COLUMNS = ['whatsapp'];

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);

    if (body.secret !== SHARED_SECRET) {
      return reply({ ok: false, error: 'rejected' });
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    var result;
    try {
      result = appendApplication(body);
    } finally {
      lock.releaseLock();
    }

    return reply(result);
  } catch (err) {
    /* Keep the failure rather than losing the application silently. */
    try {
      logFailure(err, e && e.postData ? e.postData.contents : '(no body)');
    } catch (ignored) {}
    return reply({ ok: false, error: String(err) });
  }
}

function appendApplication(body) {
  var sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('No sheet named ' + SHEET_NAME);

  var width = sheet.getLastColumn();
  var headers = sheet.getRange(1, 1, 1, width).getValues()[0];

  var unmatched = [];
  var row = headers.map(function (h) {
    var key = String(h).trim();
    if (!key) return '';
    if (!(key in body)) { unmatched.push(key); return ''; }
    var v = body[key];
    if (v === undefined || v === null) return '';
    if (v === true) return 'Yes';
    if (v === false) return 'No';
    /* The apostrophe marks a cell as text; Sheets consumes it and shows
       the value. Needed twice over for phone numbers: "+27 82 ..." would
       be read as a formula and land as #ERROR!, and "0676169046" would be
       read as a number and lose its leading zero. */
    if (TEXT_COLUMNS.indexOf(key) > -1 && v !== '') return "'" + String(v);
    if (typeof v === 'string' && /^[=+]/.test(v)) return "'" + v;
    return v;
  });

  sheet.appendRow(row);
  var at = sheet.getLastRow();

  notify(body, at);

  /* Reported back so a mismatch shows up in testing rather than as a
     quietly empty column weeks later. */
  return { ok: true, row: at, unmatched: unmatched };
}

/* Formspree used to email every submission. Keep that, or applications
   land in the sheet with nothing to tell anyone they arrived. Wrapped so
   a mail failure can never cost us the application itself. */
function notify(body, at) {
  try {
    MailApp.sendEmail({
      to: NOTIFY,
      subject: 'School 001 application | ' + (body.full_name || '') + ' | ' + (body.business_name || ''),
      replyTo: body.email || NOTIFY,
      body: 'Row ' + at + ' on the Raw tab.\n\n' +
            (body.summary || '') + '\n\n' +
            'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit'
    });
  } catch (err) {
    try { logFailure('mail: ' + err, JSON.stringify(body).slice(0, 2000)); } catch (ignored) {}
  }
}

/* A GET is only ever a human checking the URL is alive. */
function doGet() {
  return reply({ ok: true, note: 'Saturn Startup School intake is running.' });
}

function logFailure(err, raw) {
  var book = SpreadsheetApp.openById(SHEET_ID);
  var sheet = book.getSheetByName('Errors') || book.insertSheet('Errors');
  if (sheet.getLastRow() === 0) sheet.appendRow(['when', 'error', 'raw body']);
  sheet.appendRow([new Date(), String(err), String(raw).slice(0, 40000)]);
}

function reply(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* Run this once from the editor if notifications stop. Google only asks
   for a permission when code that needs it actually runs, and notify()
   is wrapped in a try/catch so the prompt never appears on its own. */
function authorizeMail() {
  MailApp.sendEmail(NOTIFY, 'Saturn intake: notifications are on',
    'This is the one-off check. New applications will email you here.');
}
