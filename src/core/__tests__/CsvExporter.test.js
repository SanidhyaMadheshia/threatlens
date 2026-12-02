import { CsvExporter } from '../CsvExporter.js';

describe('CsvExporter', () => {
  test.each([
    ['plain', 'plain'],
    ['a,b', '"a,b"'],
    ['say "hi"', '"say ""hi"""'],
    ['line1\nline2', '"line1\nline2"'],
    [' padded', '" padded"'],
    [null, ''],
    [undefined, ''],
    [42, '42'],
    [['CWE-1', 'CWE-2'], 'CWE-1; CWE-2'],
  ])('escape(%p) -> %p', (input, expected) => {
    expect(CsvExporter.escape(input)).toBe(expected);
  });

  test.each(['=1+1', '+SUM(A1)', '-2+3', '@cmd', '\tx'])(
    'neutralises spreadsheet formula injection in %p',
    (input) => {
      expect(CsvExporter.escape(input).replace(/^"/, '').startsWith("'")).toBe(true);
    },
  );

  test('toCsv writes header + rows with CRLF line endings', () => {
    const csv = new CsvExporter({
      columns: [
        { key: 'id', header: 'ID' },
        { key: 'name', header: 'Name, full' },
      ],
    }).toCsv([
      { id: 'CVE-1', name: 'Foo' },
      { id: 'CVE-2', name: 'Bar "baz"' },
    ]);
    expect(csv).toBe('ID,"Name, full"\r\nCVE-1,Foo\r\nCVE-2,"Bar ""baz"""\r\n');
  });

  test('supports a custom delimiter', () => {
    const csv = new CsvExporter({ columns: [{ key: 'a', header: 'A' }], delimiter: ';' }).toCsv([
      { a: 'x;y' },
    ]);
    expect(csv).toBe('A\r\n"x;y"\r\n');
  });

  test('requires columns', () => {
    expect(() => new CsvExporter({ columns: [] })).toThrow(TypeError);
  });
});
