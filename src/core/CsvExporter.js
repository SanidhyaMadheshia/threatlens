/**
 * RFC 4180 CSV serialisation with formula-injection protection
 * (cells starting with = + - @ tab or CR are prefixed with a single quote so
 * spreadsheet apps don't execute untrusted feed text as formulas).
 */
export class CsvExporter {
  static DEFAULT_COLUMNS = Object.freeze([
    { key: 'cveID', header: 'CVE ID' },
    { key: 'vendorProject', header: 'Vendor' },
    { key: 'product', header: 'Product' },
    { key: 'vulnerabilityName', header: 'Name' },
    { key: 'dateAdded', header: 'Date Added' },
    { key: 'dueDate', header: 'Due Date' },
    { key: 'knownRansomwareCampaignUse', header: 'Ransomware Use' },
    { key: 'cwes', header: 'CWEs' },
    { key: 'shortDescription', header: 'Description' },
    { key: 'requiredAction', header: 'Required Action' },
  ]);

  #columns;
  #delimiter;

  constructor({ columns = CsvExporter.DEFAULT_COLUMNS, delimiter = ',' } = {}) {
    if (!Array.isArray(columns) || columns.length === 0) throw new TypeError('columns required');
    this.#columns = columns;
    this.#delimiter = delimiter;
  }

  /** Escape a single value into a CSV cell. */
  static escape(value, delimiter = ',') {
    if (value === null || value === undefined) return '';
    let s = Array.isArray(value) ? value.join('; ') : String(value);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    const needsQuotes =
      s.includes('"') || s.includes(delimiter) || /[\r\n]/.test(s) || /^\s|\s$/.test(s);
    return needsQuotes ? `"${s.replace(/"/g, '""')}"` : s;
  }

  /** @param {object[]} rows */
  toCsv(rows) {
    const d = this.#delimiter;
    const header = this.#columns.map((c) => CsvExporter.escape(c.header, d)).join(d);
    const body = rows.map((row) =>
      this.#columns.map((c) => CsvExporter.escape(row[c.key], d)).join(d),
    );
    return [header, ...body].join('\r\n') + '\r\n';
  }

  /** Build a Blob (UTF-8 with BOM so Excel detects the encoding). */
  toBlob(rows) {
    return new Blob(['\uFEFF', this.toCsv(rows)], { type: 'text/csv;charset=utf-8' });
  }

  /** Trigger a browser download. DOM-only side effect kept at the edge. */
  download(rows, filename = 'threatlens-export.csv') {
    const url = URL.createObjectURL(this.toBlob(rows));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
