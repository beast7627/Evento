const SPREADSHEET_ID = '1d-bOo0kEzJAHHmyE4XbVp1vrwqOH9gYCahy2yro7hP8';
const SHEET_NAME = 'Enquiries';
const HEADERS = [
  'Submitted at', 'Name', 'Phone', 'Email', 'Occasion', 'Event date', 'Location',
  'Guest count', 'Budget', 'Services', 'Notes', 'Contact method', 'Page URL'
];

function doPost(e) {
  try {
    const data = e.parameter || {};
    const sheet = getEnquiriesSheet_();
    sheet.appendRow([
      new Date(), data.name || '', data.phone || '', data.email || '',
      data.occasion || '', data.eventDate || '', data.location || '',
      data.guests || '', data.budget || '', data.services || '', data.notes || '',
      data.channel || '', data.pageUrl || ''
    ]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(error) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getEnquiriesSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  return sheet;
}
