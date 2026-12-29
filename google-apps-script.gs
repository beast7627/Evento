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
    const dataRows = lastRow > 1
      ? sheet.getRange(2, 1, lastRow - 1, headers.length).getDisplayValues()
      : [];
    let existingIndex = data.enquiryId
      ? dataRows.findIndex(existing => existing[idColumn - 1] === data.enquiryId)
      : -1;

    // Older submissions may not have an enquiry ID. Match their stable event/contact details
    // so an edit can update the old row instead of creating a duplicate.
    if (existingIndex === -1) {
      existingIndex = dataRows.findIndex(existing =>
        sameValue_(existing[headers.indexOf('Name')], data.name) &&
        samePhone_(existing[headers.indexOf('Phone')], data.phone) &&
        sameValue_(existing[headers.indexOf('Email')], data.email) &&
        sameValue_(existing[headers.indexOf('Occasion')], data.occasion) &&
        sameValue_(existing[headers.indexOf('Event date')], data.eventDate) &&
        sameValue_(existing[headers.indexOf('Location')], data.location)
      );
    }

    if (existingIndex !== -1) {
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

function sameValue_(left, right) {
  return String(left || '').trim().toLowerCase() === String(right || '').trim().toLowerCase();
}

function samePhone_(left, right) {
  return String(left || '').replace(/\D/g, '') === String(right || '').replace(/\D/g, '');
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
