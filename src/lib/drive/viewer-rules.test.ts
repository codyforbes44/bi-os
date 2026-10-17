import { describe, expect, it } from 'vitest';
import { seekPosition, viewerKind } from './viewer-rules';

describe('TV file readers', () => {
  it('opens imported video even without a MIME type', () => expect(viewerKind('Holiday.MP4')).toBe('video'));
  it('renders PDFs directly instead of requiring a TV PDF plugin', () => expect(viewerKind('Manual.pdf')).toBe('pdf'));
  it('reads Word documents', () => expect(viewerKind('Letter.docx')).toBe('word'));
  it('opens CSV as a spreadsheet instead of plain text', () => expect(viewerKind('Budget.csv', 'text/csv')).toBe('sheet'));
  it('does not execute uploaded HTML', () => expect(viewerKind('page.html', 'text/html')).toBe('text'));
  it('does not pretend to read legacy Word files', () => expect(viewerKind('Letter.doc')).toBe('unsupported'));
  it('keeps seeking within the media duration', () => {
    expect(seekPosition(5, -10, 60)).toBe(0);
    expect(seekPosition(55, 10, 60)).toBe(60);
  });
});