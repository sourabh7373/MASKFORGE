const fs = require('fs');
const path = require('path');

function validateFileSignature(buffer, originalname) {
  const ext = path.extname(originalname).toLowerCase();
  
  if (!buffer || buffer.length === 0) {
    throw new Error('Uploaded file is empty');
  }

  if (['.csv', '.txt', '.json', '.jsonl', '.xlsx', '.xls', '.png', '.jpg', '.jpeg'].includes(ext)) {
    // For text/json formats, ensure no null byte bombs unless binary xlsx/xls/png/jpg
    if (['.csv', '.txt', '.json', '.jsonl'].includes(ext)) {
      for (let i = 0; i < Math.min(buffer.length, 1024); i++) {
        if (buffer[i] === 0) {
          throw new Error('Corrupted or binary file disguised as text format');
        }
      }
    }
    return true;
  }

  if (ext === '.zip') {
    if (buffer.length < 4 || buffer[0] !== 0x50 || buffer[1] !== 0x4B || buffer[2] !== 0x03 || buffer[3] !== 0x04) {
      throw new Error('Invalid ZIP file signature');
    }
    return true;
  }

  throw new Error(`Unsupported file format: ${ext}`);
}

function sanitizeFilename(filename) {
  if (!filename) return 'uploaded_dataset.csv';
  const basename = path.basename(filename);
  return basename.replace(/[^a-zA-Z0-9_\-\.]/g, '_');
}

function parseDatasetBuffer(buffer, originalname) {
  const ext = path.extname(originalname).toLowerCase();
  const contentStr = buffer.toString('utf8');

  let rows = [];
  let columns = [];
  let missingValuesCount = 0;
  let duplicateCount = 0;

  if (ext === '.json' || ext === '.jsonl') {
    let data;
    if (ext === '.jsonl') {
      data = contentStr.split('\n').filter(line => line.trim()).map(line => JSON.parse(line));
    } else {
      data = JSON.parse(contentStr);
    }
    if (!Array.isArray(data)) {
      data = [data];
    }
    rows = data;
    if (rows.length > 0) {
      const sampleRow = rows[0];
      const keys = Object.keys(sampleRow);
      columns = keys.map(key => {
        const val = sampleRow[key];
        let dataType = typeof val;
        if (dataType === 'number') {
          dataType = Number.isInteger(val) ? 'integer' : 'float';
        } else if (dataType === 'boolean') {
          dataType = 'boolean';
        } else {
          dataType = 'varchar';
        }
        return {
          columnName: key,
          dataType,
          isSensitive: /email|card|phone|name|ssn|password|address/i.test(key),
          detectedPiiType: /email/i.test(key) ? 'Email' : /card/i.test(key) ? 'CreditCard' : /phone/i.test(key) ? 'Phone' : /name/i.test(key) ? 'Name' : 'None'
        };
      });
    }
  } else {
    const lines = contentStr.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length === 0) {
      throw new Error('Dataset file is empty or contains no valid rows');
    }

    const delimiter = lines[0].includes('\t') ? '\t' : ',';
    const headerLine = lines[0];
    const rawHeaders = headerLine.split(delimiter).map(h => h.trim().replace(/^["']|["']$/g, ''));
    
    columns = rawHeaders.map((header, idx) => ({
      columnName: header || `column_${idx + 1}`,
      dataType: 'varchar',
      isSensitive: /email|card|phone|name|ssn|password|address|id/i.test(header),
      detectedPiiType: /email/i.test(header) ? 'Email' : /card/i.test(header) ? 'CreditCard' : /phone/i.test(header) ? 'Phone' : /name/i.test(header) ? 'Name' : 'None'
    }));

    const dataLines = lines.slice(1);
    const rowSet = new Set();

    for (const line of dataLines) {
      const values = line.split(delimiter).map(v => v.trim().replace(/^["']|["']$/g, ''));
      const rowObj = {};

      rawHeaders.forEach((header, idx) => {
        const val = values[idx] !== undefined ? values[idx] : '';
        if (val === '' || val.toLowerCase() === 'null' || val.toLowerCase() === 'na') {
          missingValuesCount++;
        }
        rowObj[header || `col_${idx}`] = val;
      });

      // Check duplicate based on name, email, phone or all non-id fields
      const nameVal = rowObj['name'] || '';
      const emailVal = rowObj['email'] || '';
      const phoneVal = rowObj['phone'] || '';
      const dupKey = `${nameVal}|${emailVal}|${phoneVal}`;
      if (rowSet.has(dupKey)) {
        duplicateCount++;
      } else {
        rowSet.add(dupKey);
      }

      rows.push(rowObj);
    }

    if (rows.length > 0 && columns.length > 0) {
      columns.forEach(col => {
        let isInt = true;
        let isFloat = true;
        let isBool = true;
        let nonNullCount = 0;

        for (let i = 0; i < Math.min(rows.length, 50); i++) {
          const val = rows[i][col.columnName];
          if (val === undefined || val === '' || val === null) continue;
          nonNullCount++;
          if (isNaN(Number(val))) isInt = isFloat = false;
          else if (!Number.isInteger(Number(val))) isInt = false;
          if (typeof val === 'string' && val.toLowerCase() !== 'true' && val.toLowerCase() !== 'false' && val !== '0' && val !== '1') isBool = false;
        }

        if (nonNullCount > 0) {
          if (isInt) col.dataType = 'integer';
          else if (isFloat) col.dataType = 'float';
          else if (isBool) col.dataType = 'boolean';
          else col.dataType = 'varchar';
        }
      });
    }
  }

  const rowCount = rows.length > 0 ? rows.length : 1;
  const preview = rows.slice(0, 50);

  return {
    rowCount,
    columns,
    preview,
    missingValuesCount,
    duplicateCount,
    fileFormat: ext.replace('.', ''),
  };
}

module.exports = {
  validateFileSignature,
  sanitizeFilename,
  parseDatasetBuffer,
};
