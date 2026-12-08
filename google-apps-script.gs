/**
 * Lockhart Foundation — website form receiver
 *
 * Receives Grant Program applications and newsletter sign-ups from the website,
 * adds each one as a row in this Google Sheet, and saves uploaded application
 * files to a Google Drive folder.
 *
 * Setup: see the steps in the chat, or the README that came with this file.
 */

// ---- Settings you can change ----------------------------------------------
var NOTIFY_EMAIL = '';                      // e.g. 'grants@lockhartfoundation.org' — leave '' for no emails
var DRIVE_FOLDER_NAME = 'Grant Application Files';
var MAX_FILE_MB = 10;
// ---------------------------------------------------------------------------

var APPLICATION_HEADERS = ['Submitted', 'First name', 'Last name', 'Email', 'Phone', 'Organization', 'Project summary', 'Application file'];
var NEWSLETTER_HEADERS = ['Submitted', 'Email', 'Page'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var data = JSON.parse(e.postData.contents || '{}');

    if (data.type === 'newsletter') {
      var email = clean(data.email, 200);
      if (!isEmail(email)) return reply({ ok: false, error: 'Invalid email' });
      sheet('Newsletter', NEWSLETTER_HEADERS).appendRow([new Date(), email, clean(data.page, 300)]);
      return reply({ ok: true });
    }

    if (data.type === 'application') {
      var a = {
        first: clean(data.first_name, 100), last: clean(data.last_name, 100),
        email: clean(data.email, 200), phone: clean(data.phone, 50),
        org: clean(data.organization, 200), summary: clean(data.summary, 3000)
      };
      if (!a.first || !a.last || !a.org || !a.summary || !isEmail(a.email)) {
        return reply({ ok: false, error: 'Missing required fields' });
      }

      var fileUrl = '';
      if (data.file && data.file.data) {
        var bytes = Utilities.base64Decode(data.file.data);
        if (bytes.length > MAX_FILE_MB * 1024 * 1024) return reply({ ok: false, error: 'File too large' });
        var name = clean(a.org + ' - ' + a.first + ' ' + a.last + ' - ' + (data.file.name || 'application'), 180);
        var file = folder().createFile(Utilities.newBlob(bytes, data.file.type || 'application/octet-stream', name));
        fileUrl = file.getUrl();
      }

      sheet('Applications', APPLICATION_HEADERS)
        .appendRow([new Date(), a.first, a.last, a.email, a.phone, a.org, a.summary, fileUrl]);

      if (NOTIFY_EMAIL) {
        MailApp.sendEmail({
          to: NOTIFY_EMAIL,
          replyTo: a.email,
          subject: 'New grant application: ' + a.org,
          body: 'Name: ' + a.first + ' ' + a.last + '\nEmail: ' + a.email + '\nPhone: ' + a.phone +
                '\nOrganization: ' + a.org + '\n\nSummary:\n' + a.summary +
                (fileUrl ? '\n\nApplication file: ' + fileUrl : '') +
                '\n\nAll applications: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
        });
      }
      return reply({ ok: true });
    }

    return reply({ ok: false, error: 'Unknown form' });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

// Visiting the web app URL in a browser shows this — a quick way to check it is live.
function doGet() {
  return ContentService.createTextOutput('Lockhart Foundation form receiver is running.');
}

// ---- helpers ----------------------------------------------------------------
function sheet(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function folder() {
  var it = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(DRIVE_FOLDER_NAME);
}

function clean(v, max) {
  var s = String(v == null ? '' : v).trim().slice(0, max || 500);
  // stop spreadsheet formula injection (a value starting with = + - @ would run as a formula)
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s); }

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
