import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Download, Maximize, Pause, Play, RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { arrowDir, FOCUSABLE, pickNext } from '@/lib/os/spatial';
import { seekPosition, viewerKind } from '@/lib/drive/viewer-rules';
import pdfWorkerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.js?url';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { Grid } from '@/lib/sheets/grid';

type Props = { item: { name: string; mime_type: string | null }; url: string; onClose: () => void; onDownload: () => void };

export function DriveViewer({ item, url, onClose, onDownload }: Props) {
  const kind = viewerKind(item.name, item.mime_type ?? '');
  const root = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLVideoElement | HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [sheets, setSheets] = useState<Array<{ name: string; grid: Grid }>>([]);
  const [sheet, setSheet] = useState(0);
  const toggle = () => {
    const el = media.current;
    if (!el) return;
    if (!el.paused) el.pause();
    else void el.play().catch(() => setError('This TV could not play the file. Its video or audio format may not be supported.'));
  };
  const seek = (delta: number) => {
    const el = media.current;
    if (el) el.currentTime = seekPosition(el.currentTime, delta, el.duration);
  };
  useEffect(() => {
    const controller = new AbortController();
    if (!['pdf', 'text', 'word', 'sheet'].includes(kind)) return;
    setLoading(true);
    void (async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error('The file could not be opened. Close it and try again.');
        const data = await response.arrayBuffer();
        if (controller.signal.aborted) return;
        if (kind === 'pdf') setBytes(data);
        else if (kind === 'word') {
          const mammoth = await import('mammoth');
          const result = await mammoth.extractRawText({ arrayBuffer: data });
          if (!controller.signal.aborted) setText(result.value);
        } else if (kind === 'sheet') {
          const { parseWorkbook, fileKind } = await import('@/lib/sheets/grid');
          if (!controller.signal.aborted) setSheets(parseWorkbook(data, fileKind(item.name)));
        } else setText(new TextDecoder().decode(data));
      } catch (e) {
        if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'This document could not be opened.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [kind, url, item.name]);

  useEffect(() => {
    const previous = document.activeElement;
    root.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'Escape' || e.key === 'BrowserBack' || e.keyCode === 461) {
        e.preventDefault(); e.stopPropagation(); onClose(); return;
      }
      if (media.current) {
        const code = e.keyCode;
        if (e.key === 'MediaPlayPause' || code === 10252 || e.key === ' ') { e.preventDefault(); toggle(); return; }
        if (code === 415 || e.key === 'MediaPlay') { e.preventDefault(); void media.current.play().catch(() => setError('Playback is unavailable for this file.')); return; }
        if (code === 19 || e.key === 'MediaPause') { e.preventDefault(); media.current.pause(); return; }
        if (code === 413 || e.key === 'MediaStop') { e.preventDefault(); media.current.pause(); media.current.currentTime = 0; return; }
        if (code === 412 || code === 417) { e.preventDefault(); seek(code === 412 ? -10 : 10); return; }
      }
      const els = Array.from(root.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(el => el.getBoundingClientRect().width > 0);
      const dir = arrowDir(e.key);
      if (dir) {
        e.preventDefault();
        const scrollArea = document.activeElement;
        if (scrollArea instanceof HTMLElement && scrollArea.classList.contains('drive-viewer-content')) {
          if (dir === 'up' && scrollArea.scrollTop <= 0) els[0]?.focus();
          else scrollArea.scrollBy({ top: dir === 'up' ? -240 : dir === 'down' ? 240 : 0, left: dir === 'left' ? -240 : dir === 'right' ? 240 : 0 });
          return;
        }
        const active = document.activeElement;
        if (!(active instanceof HTMLElement)) return;
        const others = els.filter(el => el !== active);
        const next = pickNext(active.getBoundingClientRect(), others.map(el => el.getBoundingClientRect()), dir);
        if (next >= 0) others[next]?.focus();
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const index = els.indexOf(document.activeElement as HTMLElement);
        els[(index + (e.shiftKey ? -1 : 1) + els.length) % els.length]?.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, [onClose]);

  const fullScreen = () => {
    if (root.current?.requestFullscreen) void root.current.requestFullscreen().catch(() => setError('Full screen is unavailable on this device.'));
  };
  return (
    <div ref={root} data-drive-viewer className="drive-viewer" role="dialog" aria-modal="true" aria-label={item.name}>
      <header className="drive-viewer-toolbar">
        <Button variant="ghost" size="icon" title="Back to Drive" aria-label="Back to Drive" onClick={onClose}><ArrowLeft /></Button>
        <h2>{item.name}</h2>
        {(kind === 'video' || kind === 'audio') && <>
          <Button variant="outline" size="icon" aria-label="Rewind 10 seconds" title="Rewind 10 seconds" onClick={() => seek(-10)}><RotateCcw /></Button>
          <Button variant="outline" size="icon" aria-label={playing ? 'Pause' : 'Play'} title={playing ? 'Pause' : 'Play'} onClick={toggle}>{playing ? <Pause /> : <Play />}</Button>
          <Button variant="outline" size="icon" aria-label="Forward 10 seconds" title="Forward 10 seconds" onClick={() => seek(10)}><RotateCw /></Button>
        </>}
        <Button variant="ghost" size="icon" title="Full screen" aria-label="Full screen" onClick={fullScreen}><Maximize /></Button>
        <Button variant="ghost" size="icon" title="Download" aria-label="Download file" onClick={onDownload}><Download /></Button>
      </header>
      {error && <p className="drive-viewer-error" role="alert">{error}</p>}
      {loading && <p className="drive-viewer-status" role="status">Opening document…</p>}
      {kind === 'sheet' && sheets.length > 1 && <nav className="drive-viewer-toolbar" aria-label="Worksheets">{sheets.map((s, i) => <Button key={i} variant={sheet === i ? 'secondary' : 'ghost'} onClick={() => setSheet(i)}>{s.name}</Button>)}</nav>}
      {kind === 'pdf' && bytes ? <PdfReader bytes={bytes} onError={setError} /> : <div ref={content} className="drive-viewer-content" tabIndex={0} aria-label="File content">
        {kind === 'video' && <video ref={el => { media.current = el; }} src={url} controls playsInline preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setError('This TV cannot play this video format. Try an MP4 with H.264 video and AAC audio.')} />}
        {kind === 'audio' && <audio ref={el => { media.current = el; }} src={url} controls preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setError('This TV cannot play this audio format.')} />}
        {kind === 'image' && <img src={url} alt={item.name} onError={() => setError('This picture could not be opened.')} />}
        {(kind === 'text' || kind === 'word') && !loading && <pre className="drive-document">{text || (error ? '' : 'This document is empty.')}</pre>}
        {kind === 'sheet' && !loading && <table className="drive-read-table"><tbody>{sheets[sheet]?.grid.map((row, r) => <tr key={r}>{row.map((cell, col) => <td key={col}>{cell}</td>)}</tr>)}</tbody></table>}
        {kind === 'unsupported' && <p className="drive-viewer-status">This file format cannot be opened on the TV. PDF, DOCX, text, Excel, CSV, pictures, and compatible videos and audio can be opened here.</p>}
      </div>}
    </div>
  );
}

function PdfReader({ bytes, onError }: { bytes: ArrayBuffer; onError: (error: string) => void }) {
  const [document, setDocument] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let disposed = false;
    let task: ReturnType<typeof import('pdfjs-dist')['getDocument']> | undefined;
    void import('pdfjs-dist/legacy/build/pdf.js').then(pdf => {
      if (disposed) return;
      pdf.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
      task = pdf.getDocument({ data: bytes.slice(0), isEvalSupported: false });
      void task.promise.then(doc => { if (!disposed) setDocument(doc); }).catch(e => { if (!disposed) onError(e instanceof Error ? e.message : 'PDF could not be opened.'); });
    }).catch(() => { if (!disposed) onError('PDF reader could not be loaded.'); });
    return () => { disposed = true; void task?.destroy(); };
  }, [bytes, onError]);
  useEffect(() => {
    if (!document) return;
    let cancelled = false;
    let render: ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']> | undefined;
    void document.getPage(page).then(p => {
      const el = canvas.current;
      const ctx = el?.getContext('2d');
      if (cancelled || !el || !ctx) return;
      const base = p.getViewport({ scale: 1 });
      const width = el.parentElement?.clientWidth ?? 900;
      const viewport = p.getViewport({ scale: Math.min(2, (width - 40) / base.width) * zoom });
      el.width = viewport.width; el.height = viewport.height;
      render = p.render({ canvasContext: ctx, viewport });
      void render.promise.catch(e => { if (!cancelled) onError(e instanceof Error ? e.message : 'PDF page could not be rendered.'); });
    }).catch(() => { if (!cancelled) onError('PDF page could not be opened.'); });
    return () => { cancelled = true; render?.cancel(); };
  }, [document, page, zoom, onError]);
  return <>
    <nav className="drive-viewer-toolbar" aria-label="PDF pages">
      <Button variant="outline" size="icon" aria-label="Previous page" title="Previous page" disabled={page <= 1} onClick={() => setPage(p => p - 1)}><ChevronLeft /></Button>
      <span>{document ? `${page} / ${document.numPages}` : 'Opening PDF…'}</span>
      <Button variant="outline" size="icon" aria-label="Next page" title="Next page" disabled={!document || page >= document.numPages} onClick={() => setPage(p => p + 1)}><ChevronRight /></Button>
      <Button variant="ghost" size="icon" aria-label="Zoom out" title="Zoom out" disabled={zoom <= .5} onClick={() => setZoom(z => Math.max(.5, z - .25))}><ZoomOut /></Button>
      <Button variant="ghost" size="icon" aria-label="Zoom in" title="Zoom in" disabled={zoom >= 2} onClick={() => setZoom(z => Math.min(2, z + .25))}><ZoomIn /></Button>
    </nav>
    <div className="drive-viewer-content drive-pdf" tabIndex={0} aria-label={`PDF page ${page}`} onKeyDown={e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.currentTarget.scrollTop += e.key === 'ArrowDown' ? 240 : -240; }
    }}><canvas ref={canvas} aria-label={`Page ${page}`} /></div>
  </>;
}