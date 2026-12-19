import {useEffect, useState} from 'react';
import type {PDFDocumentProxy} from 'pdfjs-dist';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import {
  PORTFOLIO_DOWNLOAD_NAME,
  PORTFOLIO_PAGES,
  PORTFOLIO_PDF_URL,
} from '../data/portfolio';
import {PdfPageCanvas} from './PdfPageCanvas';

interface LightboxModalProps {
  pdfDoc: PDFDocumentProxy | null;
  pageNumber: number | null;
  onClose: () => void;
  onChangePage: (nextPage: number) => void;
}

const ZOOM_STEPS = [1, 1.5, 2, 2.5];

export function LightboxModal({
  pdfDoc,
  pageNumber,
  onClose,
  onChangePage,
}: LightboxModalProps) {
  const [zoomIndex, setZoomIndex] = useState(0);

  const isOpen = pageNumber !== null;
  const totalPages = PORTFOLIO_PAGES.length;
  const zoom = ZOOM_STEPS[zoomIndex];
  const info = pageNumber
    ? PORTFOLIO_PAGES.find((p) => p.pageNumber === pageNumber) ?? PORTFOLIO_PAGES[0]
    : null;

  useEffect(() => {
    if (!isOpen) {
      setZoomIndex(0);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && pageNumber && pageNumber < totalPages) {
        onChangePage(pageNumber + 1);
      } else if (event.key === 'ArrowLeft' && pageNumber && pageNumber > 1) {
        onChangePage(pageNumber - 1);
      } else if (event.key === '+' || event.key === '=') {
        setZoomIndex((idx) => Math.min(idx + 1, ZOOM_STEPS.length - 1));
      } else if (event.key === '-' || event.key === '_') {
        setZoomIndex((idx) => Math.max(idx - 1, 0));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, pageNumber, totalPages, onClose, onChangePage]);

  if (!isOpen || !pageNumber || !info) return null;

  const canGoPrev = pageNumber > 1;
  const canGoNext = pageNumber < totalPages;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${info.title} tam ekran görüntüleyici`}
      className="fixed inset-0 z-50 flex flex-col bg-[#14171B]/95 text-white"
    >
      {/* Lightbox top toolbar */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-baseline gap-3">
          <span className="font-mono text-xs tabular-nums text-white/60 whitespace-nowrap shrink-0">
            {info.code} / {String(totalPages).padStart(2, '0')}
          </span>
          <h2 className="truncate text-sm font-medium text-white sm:text-base">
            {info.title}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="hidden sm:flex items-center rounded-md border border-white/15 bg-white/5 p-0.5">
            <button
              type="button"
              onClick={() => setZoomIndex((idx) => Math.max(idx - 1, 0))}
              disabled={zoomIndex === 0}
              aria-label="Uzaklaştır"
              className="flex h-8 w-8 items-center justify-center rounded text-white/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[3.25rem] text-center font-mono text-xs tabular-nums text-white/90">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() =>
                setZoomIndex((idx) => Math.min(idx + 1, ZOOM_STEPS.length - 1))
              }
              disabled={zoomIndex === ZOOM_STEPS.length - 1}
              aria-label="Yakınlaştır"
              className="flex h-8 w-8 items-center justify-center rounded text-white/80 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <a
            href={PORTFOLIO_PDF_URL}
            download={PORTFOLIO_DOWNLOAD_NAME}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/15 px-3 text-xs font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">PDF İndir</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white/90 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable zoom viewport */}
      <div className="relative flex-1 overflow-auto p-4 sm:p-8">
        <div
          className="mx-auto flex min-h-full items-center justify-center"
          style={{
            width: zoom === 1 ? '100%' : `${Math.round(zoom * 100)}%`,
            maxWidth: zoom === 1 ? '1280px' : 'none',
          }}
        >
          <div className="w-full overflow-hidden bg-white shadow-2xl">
            <PdfPageCanvas
              pdfDoc={pdfDoc}
              pageNumber={pageNumber}
              targetWidth={1360}
              zoom={Math.min(zoom, 2)}
              label={`${info.title} — Sayfa ${pageNumber}`}
            />
          </div>
        </div>
      </div>

      {/* Bottom bar with page navigation */}
      <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => canGoPrev && onChangePage(pageNumber - 1)}
          disabled={!canGoPrev}
          className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-white/90 transition-colors hover:bg-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Önceki</span>
        </button>

        <p className="hidden truncate text-xs text-white/65 md:block">
          {info.subtitle}
        </p>

        <div className="flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={() => setZoomIndex((idx) => Math.max(idx - 1, 0))}
            disabled={zoomIndex === 0}
            aria-label="Uzaklaştır"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white/85 disabled:opacity-30"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="font-mono text-xs tabular-nums text-white/80">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() =>
              setZoomIndex((idx) => Math.min(idx + 1, ZOOM_STEPS.length - 1))
            }
            disabled={zoomIndex === ZOOM_STEPS.length - 1}
            aria-label="Yakınlaştır"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white/85 disabled:opacity-30"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => canGoNext && onChangePage(pageNumber + 1)}
          disabled={!canGoNext}
          className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-white/90 transition-colors hover:bg-white/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          <span>Sonraki</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
