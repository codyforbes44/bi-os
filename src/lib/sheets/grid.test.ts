import { describe, expect, it } from 'vitest';
import * as XLSX from 'xlsx';
import { colName, gridToCsv, isSpreadsheetFile, fileKind, sheetToGrid, parseWorkbook, gridsToBytes, MAX_ROWS } from './grid';

describe('colName', () => {
  it('labels columns like Excel', () => {
    expect(colName(0)).toBe('A');
    expect(colName(25)).toBe('Z');
    expect(colName(26)).toBe('AA');
    expect(colName(27)).toBe('AB');
    expect(colName(701)).toBe('ZZ');
    expect(colName(702)).toBe('AAA');
  });
});

describe('isSpreadsheetFile / fileKind', () => {
  it('accepts xlsx, xls and csv case-insensitively', () => {
    expect(isSpreadsheetFile('Budget.XLSX')).toBe(true);
    expect(isSpreadsheetFile('old.xls')).toBe(true);
    expect(isSpreadsheetFile('data.csv')).toBe(true);
    expect(isSpreadsheetFile('notes.txt')).toBe(false);
    expect(fileKind('data.CSV')).toBe('csv');
    expect(fileKind('book.xlsx')).toBe('xlsx');
  });
});

describe('gridToCsv', () => {
  it('quotes cells containing commas, quotes and newlines', () => {
    const csv = gridToCsv([
      ['a', 'b,c', 'say "hi"'],
      ['line1\nline2', '', 'x'],
    ]);
    expect(csv).toBe('a,"b,c","say ""hi"""\r\n"line1\nline2",,x');
  });
});

describe('sheetToGrid', () => {
  it('pads ragged rows to a rectangle', () => {
    const ws = XLSX.utils.aoa_to_sheet([[1, 2, 3], [4]]);
    const grid = sheetToGrid(ws);
    expect(grid).toEqual([
      ['1', '2', '3'],
      ['4', '', ''],
    ]);
  });
  it('caps rows at MAX_ROWS', () => {
    const ws = XLSX.utils.aoa_to_sheet(Array.from({ length: MAX_ROWS + 10 }, (_, i) => [i]));
    expect(sheetToGrid(ws)).toHaveLength(MAX_ROWS);
  });
});

describe('parseWorkbook', () => {
  it('parses CSV text with quoted commas', () => {
    const buf = new TextEncoder().encode('name,note\nAlice,"a, b"').buffer as ArrayBuffer;
    const sheets = parseWorkbook(buf, 'csv');
    expect(sheets).toHaveLength(1);
    expect(sheets[0]!.grid[1]).toEqual(['Alice', 'a, b']);
  });
  it('round-trips xlsx through gridsToBytes', () => {
    const { data } = gridsToBytes([{ name: 'Data', grid: [['h1', 'h2'], ['1', '2']] }], 'xlsx');
    const sheets = parseWorkbook(data as ArrayBuffer, 'xlsx');
    expect(sheets[0]!.name).toBe('Data');
    expect(sheets[0]!.grid).toEqual([
      ['h1', 'h2'],
      ['1', '2'],
    ]);
  });
});
