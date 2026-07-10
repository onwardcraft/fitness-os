/**
 * Facebook Instant Form Lead → Email Notifier
 * Sends an email whenever a new lead row appears in the connected tabs.
 *
 * How it works:
 *  - Runs on a time-driven trigger (every 5 min).
 *  - Scans each tab, finds rows that haven't been notified yet.
 *  - Emails the lead details, then writes "Notified <timestamp>" into a
 *    status column so the same lead is never emailed twice.
 *
 * ----------------------------------------------------------------------
 * SETUP (do this once):
 *  1. Open your Google Sheet → Extensions → Apps Script.
 *  2. Delete the starter code and paste this entire file.
 *  3. (Optional) If old leads already exist and you DON'T want them emailed:
 *     run `markAllExistingAsNotified` once (approve permissions when asked).
 *  4. Run `setupTrigger` once. This installs the 5-minute checker.
 *  5. Done — new leads email the recipients below within ~5 minutes.
 *
 * NOTE: Facebook writes rows via API, which does NOT fire onEdit — that is
 * why this uses a time-driven (polling) trigger instead.
 * ----------------------------------------------------------------------
 */

// ---------- CONFIG ----------
const CONFIG = {
  // Tabs (sheet names) to watch — must match the tab names exactly.
  SHEET_NAMES: ['BathExpert (V2)', 'BathExpert (V3)'],

  // Who gets notified. Comma-separated string.
  EMAIL_TO: 'callan@hiresalesrev.com,dave@hiresalesrev.com,ritiknamdevblog@gmail.com',

  // Optional: CC / reply-to (leave '' to skip)
  EMAIL_CC: '',
  REPLY_TO: '',

  // Header text of the status column the script manages.
  STATUS_HEADER: 'Notification Status',

  // Which row holds the column headers (usually 1).
  HEADER_ROW: 1,
};
// ----------------------------

/**
 * Main function — this is what the time trigger calls.
 */
function checkForNewLeads() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  CONFIG.SHEET_NAMES.forEach(function (name) {
    const sheet = ss.getSheetByName(name);
    if (!sheet) {
      Logger.log('Tab not found (skipping): ' + name);
      return;
    }
    processSheet(sheet, name);
  });
}

function processSheet(sheet, tabName) {
  const lastRow = sheet.getLastRow();
  const lastCol = sheet.getLastColumn();

  // Nothing but the header (or empty) → nothing to do.
  if (lastRow <= CONFIG.HEADER_ROW) return;

  // Read headers.
  const headers = sheet
    .getRange(CONFIG.HEADER_ROW, 1, 1, lastCol)
    .getValues()[0]
    .map(function (h) { return String(h).trim(); });

  // Find (or create) the status column.
  let statusColIndex = headers.indexOf(CONFIG.STATUS_HEADER); // 0-based
  let statusCol;
  if (statusColIndex === -1) {
    statusCol = lastCol + 1;
    sheet.getRange(CONFIG.HEADER_ROW, statusCol).setValue(CONFIG.STATUS_HEADER);
  } else {
    statusCol = statusColIndex + 1; // convert to 1-based
  }

  const firstDataRow = CONFIG.HEADER_ROW + 1;
  const numRows = lastRow - CONFIG.HEADER_ROW;
  if (numRows <= 0) return;

  // Grab all data + the status column in one read.
  const dataRange = sheet.getRange(firstDataRow, 1, numRows, Math.max(lastCol, statusCol));
  const data = dataRange.getValues();

  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    const rowNumber = firstDataRow + i;
    const statusVal = String(row[statusCol - 1] || '').trim();

    // Skip already-notified rows.
    if (statusVal !== '') continue;

    // Skip totally blank rows (safety).
    const hasContent = row.slice(0, lastCol).some(function (c) {
      return String(c).trim() !== '';
    });
    if (!hasContent) continue;

    // Build + send the email.
    try {
      sendLeadEmail(headers, row, tabName, statusCol);
      // Mark as notified so we never email it again.
      sheet.getRange(rowNumber, statusCol).setValue('Notified ' + nowStamp());
    } catch (err) {
      Logger.log('Failed to email row ' + rowNumber + ' on ' + tabName + ': ' + err);
      // Leave status blank so it retries next run.
    }
  }
}

function sendLeadEmail(headers, row, tabName, statusCol) {
  // Build a readable Field: Value list, skipping the status column & empties.
  const lines = [];
  const htmlRows = [];
  for (let c = 0; c < headers.length; c++) {
    if (c + 1 === statusCol) continue; // skip our own status column
    const label = headers[c];
    const value = row[c];
    if (label === '' && (value === '' || value == null)) continue;
    lines.push(label + ': ' + value);
    htmlRows.push(
      '<tr><td style="padding:6px 12px;border:1px solid #eee;font-weight:600;background:#fafafa">' +
        escapeHtml(label) +
      '</td><td style="padding:6px 12px;border:1px solid #eee">' +
        escapeHtml(String(value)) +
      '</td></tr>'
    );
  }

  const subject = '🔔 New Lead — ' + tabName;

  const plainBody =
    'You received a new lead in "' + tabName + '".\n\n' +
    lines.join('\n') +
    '\n\nSheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl();

  const htmlBody =
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#222">' +
      '<h2 style="margin:0 0 12px">🔔 New Lead — ' + escapeHtml(tabName) + '</h2>' +
      '<table style="border-collapse:collapse;border:1px solid #eee">' +
        htmlRows.join('') +
      '</table>' +
      '<p style="margin-top:16px">' +
        '<a href="' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '">Open the Google Sheet</a>' +
      '</p>' +
    '</div>';

  const options = {
    to: CONFIG.EMAIL_TO,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
    name: 'Lead Notifier',
  };
  if (CONFIG.EMAIL_CC) options.cc = CONFIG.EMAIL_CC;
  if (CONFIG.REPLY_TO) options.replyTo = CONFIG.REPLY_TO;

  MailApp.sendEmail(options);
}

// ---------- Helpers ----------
function nowStamp() {
  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  return Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm:ss');
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------- One-time setup ----------
/**
 * Run this ONCE to install the time-driven trigger.
 * It also removes any old copies so you don't get duplicates.
 */
function setupTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'checkForNewLeads') {
      ScriptApp.deleteTrigger(t);
    }
  });

  ScriptApp.newTrigger('checkForNewLeads')
    .timeBased()
    .everyMinutes(5) // options: 1, 5, 10, 15, 30
    .create();

  Logger.log('✅ Trigger installed — checkForNewLeads runs every 5 minutes.');
}

/**
 * OPTIONAL: run this once BEFORE setupTrigger if the sheet already has
 * old leads you do NOT want emailed. It marks all existing rows as notified.
 */
function markAllExistingAsNotified() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  CONFIG.SHEET_NAMES.forEach(function (name) {
    const sheet = ss.getSheetByName(name);
    if (!sheet) return;
    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();
    if (lastRow <= CONFIG.HEADER_ROW) return;

    const headers = sheet.getRange(CONFIG.HEADER_ROW, 1, 1, lastCol).getValues()[0]
      .map(function (h) { return String(h).trim(); });
    let statusColIndex = headers.indexOf(CONFIG.STATUS_HEADER);
    let statusCol = statusColIndex === -1 ? lastCol + 1 : statusColIndex + 1;
    if (statusColIndex === -1) {
      sheet.getRange(CONFIG.HEADER_ROW, statusCol).setValue(CONFIG.STATUS_HEADER);
    }
    const n = lastRow - CONFIG.HEADER_ROW;
    const stamp = 'Pre-existing (not emailed)';
    const vals = [];
    for (let i = 0; i < n; i++) vals.push([stamp]);
    sheet.getRange(CONFIG.HEADER_ROW + 1, statusCol, n, 1).setValues(vals);
  });
  Logger.log('✅ Marked existing rows as notified.');
}
