import * as XLSX from 'xlsx';

export const MAX_ROWS = 5000;
export const MAX_COLS = 100;

export function isSpreadsheetFile(name: string): boolean {
  return /\.(xlsx|xls|csv)$/i.test(name);
}

export function fileKind(name: string): 'xlsx' | 'csv' {
  return /\.csv$/i.test(name) ? 'csv' : 'xlsx';
}

/** Excel-style column label: 0 -> A, 25 -> Z, 26 -> AA. */
export function colName(index: number): string {
  let s = '';
  let i = index + 1;
  while (i > 0) {
    const m = (i - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    i = Math.floor((i - 1) / 26);
  }
  return s;
}

export type Grid = string[][];

/** Convert a worksheet to a rectangular string grid, capped at MAX_ROWS x MAX_COLS. */
export function sheetToGrid(ws: XLSX.WorkSheet): Grid {
  const rows = XLSX.utils.sheet_to_json<string[]>(ws, { header: 1, raw: false, defval: '' });
  const trimmed = rows.slice(0, MAX_ROWS).map(r => r.slice(0, MAX_COLS).map(v => (v == null ? '' : String(v))));
  const width = Math.min(MAX_COLS, trimmed.reduce((w, r) => Math.max(w, r.length), 0));
  return trimmed.map(r => (r.length < width ? [...r, ...Array<string>(width - r.length).fill('')] : r));
}

/** Serialize a grid to CSV with RFC-4180 quoting (commas, quotes, newlines). */
export function gridToCsv(grid: Grid): string {
  return grid
    .map(row =>
      row
        .map(cell => (/[",\r\n]/.test(cell) ? '"' + cell.replace(/"/g, '""') + '"' : cell))
        .join(','),
    )
    .join('\r\n');
}

/** Parse workbook bytes (xlsx/xls/csv) into named grids. */
export function parseWorkbook(data: ArrayBuffer, kind: 'xlsx' | 'csv'): Array<{ name: string; grid: Grid }> {
  const wb = kind === 'csv' ? XLSX.read(new TextDecoder().decode(data), { type: 'string' }) : XLSX.read(data, { type: 'array' });
  return wb.SheetNames.map(name => ({ name, grid: sheetToGrid(wb.Sheets[name]!) }));
}

/** Serialize grids to file bytes, matching the original file kind. */
export function gridsToBytes(sheets: Array<{ name: string; grid: Grid }>, kind: 'xlsx' | 'csv'): { data: ArrayBuffer | string; mime: string } {
  if (kind === 'csv') return { data: gridToCsv(sheets[0]?.grid || []), mime: 'text/csv' };
  const wb = XLSX.utils.book_new();
  for (const s of sheets) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(s.grid), s.name.slice(0, 31) || 'Sheet1');
  return { data: XLSX.write(wb, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer, mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
}

/** Build a downloadable blob from grids, matching the original file kind. */
export function gridsToBlob(sheets: Array<{ name: string; grid: Grid }>, kind: 'xlsx' | 'csv'): Blob {
  const { data, mime } = gridsToBytes(sheets, kind);
  return new Blob([data], { type: mime });
}
