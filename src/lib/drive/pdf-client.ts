import { createClientOnlyFn } from '@tanstack/react-start';

// The compiler removes this implementation from server bundles. An import()
// inside useEffect alone still lets Nitro traverse PDF.js's Node dependencies.
export const loadPdfReader = createClientOnlyFn(async () => {
  const [pdf, worker] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.js'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.js?url'),
  ]);
  pdf.GlobalWorkerOptions.workerSrc = worker.default;
  return pdf;
});