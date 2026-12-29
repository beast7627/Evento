const SPREADSHEET_ID = '1d-bOo0kEzJAHHmyE4XbVp1vrwqOH9gYCahy2yro7hP8';
const SHEET_NAME = 'Enquiries';
const HEADERS = [
  'Submitted at', 'Name', 'Phone', 'Email', 'Occasion', 'Event date', 'Location',
  'Guest count', 'Budget', 'Services', 'Notes', 'Contact method', 'Page URL', 'Enquiry ID'
];

function doPost(e) {
  try {
    const data = e.parameter || {};
    const sheet = getEnquiriesSheet_();
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
    const idColumn = headers.indexOf('Enquiry ID') + 1;
    const values = {
      'Submitted at': new Date(), 'Name': data.name || '', 'Phone': data.phone || '',
      'Email': data.email || '', 'Occasion': data.occasion || '',
      'Event date': data.eventDate || '', 'Location': data.location || '',
      'Guest count': data.guests || '', 'Budget': data.budget || '',
      'Services': data.services || '', 'Notes': data.notes || '',
      'Contact method': data.channel || '', 'Page URL': data.pageUrl || '',
      'Enquiry ID': data.enquiryId || ''
    };
    const row = headers.map(header => values[header] ?? '');
    const lastRow = sheet.getLastRow();
    const existingIds = lastRow > 1
      ? sheet.getRange(2, idColumn, lastRow - 1, 1).getDisplayValues().flat()
      : [];
    const existingIndex = existingIds.indexOf(data.enquiryId || '');
    if (data.enquiryId && existingIndex !== -1) {
      sheet.getRange(existingIndex + 2, 1, 1, headers.length).setValues([row]);
    } else {
      sheet.appendRow(row);
    }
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
  else {
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
    if (!headers.includes('Enquiry ID')) sheet.getRange(1, headers.length + 1).setValue('Enquiry ID');
  }
  return sheet;
}
