/**
 * Nishaana Login Logger — Google Apps Script Web App
 *
 * Receives a POST from the Cloudflare Worker (apps/server) on every login and
 * appends a row to the tracking sheet:
 *   https://docs.google.com/spreadsheets/d/1K7L_ztr-YSfqeY5d-4C7U-pOJfJ0wERI9gT8yD_OhpY/edit
 *
 * ----------------------------------------------------------------------------
 * SETUP (once):
 *  1. Open the sheet above → Extensions → Apps Script.
 *  2. Delete the starter code, paste this whole file, Save.
 *  3. Deploy → New deployment → type "Web app".
 *       - Execute as: Me
 *       - Who has access: Anyone
 *     Click Deploy, authorize, and copy the "/exec" Web app URL.
 *  4. Put that URL in the Worker:
 *       - local:      apps/server/.dev.vars  → GSHEET_WEBHOOK_URL=<url>
 *       - production: npx wrangler secret put GSHEET_WEBHOOK_URL   (paste <url>)
 *
 * The Worker sends JSON: { at, email, name, userId, ip, userAgent }.
 * ----------------------------------------------------------------------------
 */

// gid=0 is the first sheet; leave SHEET_NAME empty to always use it.
var SHEET_NAME = '';
var HEADERS = ['Timestamp', 'Email', 'Name', 'User ID', 'IP', 'User Agent'];

function doPost(e) {
  try {
    var body = {};
    if (e && e.postData && e.postData.contents) {
      body = JSON.parse(e.postData.contents);
    }
    var sheet = SHEET_NAME
      ? SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME)
      : SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

    // Write a header row once, if the sheet is empty.
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
    }

    sheet.appendRow([
      body.at || new Date().toISOString(),
      body.email || '',
      body.name || '',
      body.userId || '',
      body.ip || '',
      body.userAgent || '',
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Optional: visiting the /exec URL in a browser returns a health string.
function doGet() {
  return ContentService.createTextOutput('Nishaana login logger is live.');
}
