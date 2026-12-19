import {useEffect, useRef, useState} from 'react';
import type {PDFDocumentProxy, RenderTask} from 'pdfjs-dist';

interface PdfPageCanvasProps {
  pdfDoc: PDFDocumentProxy | null;
  pageNumber: number;
  /** Logical target width in CSS pixels; canvas scales automatically for HiDPI displays. */
  targetWidth?: number;
  /** Zoom multiplier applied on top of targetWidth (for fullscreen inspection). */
  zoom?: number;
  /** If true, defer PDF canvas rasterization until element nears viewport. */
  lazy?: boolean;
  /** Alt / accessible label describing the page. */
  label: string;
  className?: string;
}

export function PdfPageCanvas({
  pdfDoc,
  pageNumber,
  targetWidth = 1280,
  zoom = 1,
  lazy = false,
  label,
  className = '',
}: PdfPageCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shouldRender, setShouldRender] = useState(!lazy);
  const [isRendered, setIsRendered] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(297 / 210);

  useEffect(() => {
    if (!lazy || shouldRender) return;
    const node = wrapperRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      {rootMargin: '400px 0px'}
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [lazy, shouldRender]);

  useEffect(() => {
    if (!pdfDoc || !shouldRender) return;

    let cancelled = false;
    let renderTask: RenderTask | null = null;

    async function drawPage() {
      try {
        setHasError(false);
        const page = await pdfDoc!.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({scale: 1});
        const naturalRatio = baseViewport.width / baseViewport.height;
        setAspectRatio(naturalRatio);

        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = canvas.getContext('2d');
        if (!context) return;

        const deviceScale = Math.min(window.devicePixelRatio || 1, 2.25);
        const desiredCssWidth = Math.max(120, targetWidth * zoom);
        const baseScale = desiredCssWidth / baseViewport.width;
        // Clamp backing buffer so extremely zoomed CAD drawings stay sharp without exceeding browser canvas limits.
        const maxSide = 4096;
        const rawScale = baseScale * deviceScale;
        const clampedScale = Math.min(
          rawScale,
          maxSide / Math.max(baseViewport.width, baseViewport.height)
        );

        const viewport = page.getViewport({scale: clampedScale});
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        renderTask = page.render({
          canvas,
          canvasContext: context,
          viewport,
          background: '#FFFFFF',
        });

        await renderTask.promise;
        if (!cancelled) {
          setIsRendered(true);
        }
      } catch (err) {
        const errorName = err instanceof Error ? err.name : '';
        if (!cancelled && errorName !== 'RenderingCancelledException') {
          setHasError(true);
        }
      }
    }

    drawPage();

    return () => {
      cancelled = true;
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, pageNumber, targetWidth, zoom, shouldRender]);

  return (
    <div
      ref={wrapperRef}
      className={`relative w-full overflow-hidden bg-sheet ${className}`}
      style={{aspectRatio: String(aspectRatio)}}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className={`block h-full w-full transition-opacity duration-200 ${
          isRendered ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {!isRendered && !hasError && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center bg-sheet text-ink-subtle"
        >
          <span className="font-mono text-xs tabular-nums tracking-wider">
            {String(pageNumber).padStart(2, '0')} / 10
          </span>
        </div>
      )}

      {hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-sheet p-6 text-center text-sm text-ink-muted">
          <p>Bu sayfa görüntülenemedi.</p>
          <p className="mt-1 text-xs text-ink-subtle">Üst menüden PDF dosyasını indirebilirsiniz.</p>
        </div>
      )}
    </div>
  );
}
