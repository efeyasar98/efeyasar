import {useCallback, useEffect, useRef, useState} from 'react';
import {getDocument, GlobalWorkerOptions} from 'pdfjs-dist';
import type {PDFDocumentProxy} from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Mail,
  Maximize2,
  Phone,
} from 'lucide-react';
import {
  PORTFOLIO_CONTACT,
  PORTFOLIO_DOWNLOAD_NAME,
  PORTFOLIO_PAGES,
  PORTFOLIO_PDF_URL,
  PROJECT_SUMMARIES,
  SOFTWARE_SKILLS,
  TECHNICAL_SKILLS,
} from './data/portfolio';
import {PdfPageCanvas} from './components/PdfPageCanvas';
import {LightboxModal} from './components/LightboxModal';

GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type ViewMode = 'deck' | 'scroll' | 'pdf';

export default function App() {
  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('deck');
  const [activePage, setActivePage] = useState(1);
  const [lightboxPage, setLightboxPage] = useState<number | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const viewerRef = useRef<HTMLElement>(null);
  const thumbRailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    const loadingTask = getDocument({url: PORTFOLIO_PDF_URL});

    loadingTask.promise
      .then((doc) => {
        if (!active) return;
        setPdfDoc(doc);
        setIsLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setPdfError('PDF önizlemesi yüklenemedi. Dosyayı doğrudan açabilir veya indirebilirsiniz.');
        setIsLoading(false);
      });

    return () => {
      active = false;
      loadingTask.destroy();
    };
  }, []);

  // Keyboard arrow navigation when browsing deck view
  useEffect(() => {
    if (viewMode !== 'deck' || lightboxPage !== null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'ArrowRight') {
        setActivePage((p) => Math.min(p + 1, PORTFOLIO_PAGES.length));
      } else if (event.key === 'ArrowLeft') {
        setActivePage((p) => Math.max(p - 1, 1));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, lightboxPage]);

  // Keep active thumbnail centered smoothly inside horizontal rail
  useEffect(() => {
    if (viewMode !== 'deck') return;
    const rail = thumbRailRef.current;
    if (!rail) return;
    const activeThumb = rail.querySelector<HTMLButtonElement>(
      `[data-thumb-page="${activePage}"]`
    );
    if (activeThumb) {
      const targetLeft =
        activeThumb.offsetLeft - rail.clientWidth / 2 + activeThumb.clientWidth / 2;
      rail.scrollTo({left: Math.max(0, targetLeft), behavior: 'smooth'});
    }
  }, [activePage, viewMode]);

  const jumpToPage = useCallback((pageNum: number) => {
    setActivePage(pageNum);
    if (viewMode === 'scroll') {
      const el = document.getElementById(`portfolio-page-${pageNum}`);
      if (el) {
        el.scrollIntoView({behavior: 'smooth', block: 'start'});
        return;
      }
    }
    if (viewMode === 'pdf') {
      setViewMode('deck');
    }
    viewerRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }, [viewMode]);

  const handleCopyLink = useCallback(async () => {
    const shareUrl = window.location.href.split('#')[0];
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_CONTACT.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  }, []);

  const currentInfo =
    PORTFOLIO_PAGES.find((p) => p.pageNumber === activePage) ?? PORTFOLIO_PAGES[0];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Top Bar Contract: 3 zones, single line, zero clutter */}
      <header className="sticky top-0 z-30 border-b border-rule bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-4 sm:px-8">
          <a
            href="#top"
            className="text-base font-semibold tracking-tight text-ink whitespace-nowrap shrink-0"
          >
            {PORTFOLIO_CONTACT.name}
          </a>

          <nav
            aria-label="Portfolyo bölümleri"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted"
          >
            <button
              type="button"
              onClick={() => jumpToPage(2)}
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Genel Bakış
            </button>
            <button
              type="button"
              onClick={() => jumpToPage(3)}
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Projeler
            </button>
            <button
              type="button"
              onClick={() => jumpToPage(9)}
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Detaylar
            </button>
            <a
              href="#iletisim"
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              İletişim
            </a>
          </nav>

          <a
            href={PORTFOLIO_PDF_URL}
            download={PORTFOLIO_DOWNLOAD_NAME}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-xs font-medium text-white transition-colors hover:bg-accent-hover whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>PDF İndir</span>
          </a>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1280px] px-4 sm:px-8">
        {/* Balanced Split Hero: immediate access to the actual PDF cover sheet */}
        <section className="grid grid-cols-1 items-stretch gap-8 py-8 sm:py-12 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-ink-muted">
                <span>{PORTFOLIO_CONTACT.role}</span>
                <span aria-hidden="true" className="mx-2 text-rule-strong">·</span>
                <span>{PORTFOLIO_CONTACT.location}</span>
                <span aria-hidden="true" className="mx-2 text-rule-strong">·</span>
                <span className="font-mono tabular-nums">10 Sayfa PDF</span>
              </p>

              <h1
                className="mt-4 text-[clamp(2.25rem,4vw,3.5rem)] font-bold leading-[1.06] tracking-tight text-ink"
                style={{textWrap: 'balance'}}
              >
                Mimari Portfolyo
              </h1>

              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-muted">
                Bahçelievler Belediyesi onaylı dört uygulama projesi, 3D görselleştirme
                çalışmaları, 1/10 – 1/20 sistem detayları ve şantiye koordinasyonu özeti.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => jumpToPage(1)}
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-ink px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Portfolyoyu İncele</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex h-11 items-center gap-2 rounded-md border border-rule-strong bg-sheet px-4 text-sm font-medium text-ink transition-colors hover:bg-canvas cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Link Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Linki Kopyala</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Quiet direct contact details at bottom of left hero column */}
            <div className="mt-8 border-t border-rule pt-5 text-sm text-ink-muted lg:mt-10">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <a
                  href={PORTFOLIO_CONTACT.phoneHref}
                  className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums text-ink hover:underline"
                >
                  <Phone className="h-3.5 w-3.5 text-ink-subtle" />
                  <span>{PORTFOLIO_CONTACT.phoneDisplay}</span>
                </a>
                <a
                  href={`mailto:${PORTFOLIO_CONTACT.email}`}
                  className="inline-flex items-center gap-1.5 text-xs text-ink hover:underline"
                >
                  <Mail className="h-3.5 w-3.5 text-ink-subtle" />
                  <span>{PORTFOLIO_CONTACT.email}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right column: Actual live Cover Sheet of the PDF */}
          <div className="flex lg:col-span-7">
            <button
              type="button"
              onClick={() => setLightboxPage(1)}
              className="group relative block w-full overflow-hidden border border-rule bg-sheet text-left shadow-sm transition-shadow hover:shadow-md cursor-zoom-in"
              aria-label="Portfolyo kapağını tam ekran aç"
            >
              <PdfPageCanvas
                pdfDoc={pdfDoc}
                pageNumber={1}
                targetWidth={960}
                label="Efe Yaşar Mimari Portfolyo Kapak Sayfası"
              />
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded bg-ink/85 px-2.5 py-1.5 text-xs font-medium text-white opacity-95 transition-opacity group-hover:opacity-100">
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Tam Ekran</span>
              </span>
            </button>
          </div>
        </section>

        {/* Full-width 4-column Project Index Strip (zero pill clutter, tabular numerals) */}
        <section
          aria-label="Proje özeti"
          className="border-y border-rule py-6 sm:py-7"
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-rule">
            {PROJECT_SUMMARIES.map((project, idx) => (
              <button
                key={project.index}
                type="button"
                onClick={() => jumpToPage(project.targetPage)}
                className={`group flex flex-col items-start text-left transition-colors cursor-pointer ${
                  idx === 0 ? 'lg:pr-6' : idx === 3 ? 'lg:pl-6' : 'lg:px-6'
                }`}
              >
                <div className="flex w-full items-baseline justify-between gap-2">
                  <span className="font-mono text-xs tabular-nums text-ink-subtle">
                    {project.index}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-ink-muted">
                    {project.area}
                  </span>
                </div>
                <span className="mt-1.5 text-base font-semibold tracking-tight text-ink group-hover:underline">
                  {project.name}
                </span>
                <span className="mt-1 text-xs text-ink-muted">
                  {project.location}
                </span>
                <span className="mt-1 text-xs text-ink-subtle">
                  {project.floors} · {project.usage}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Main Interactive PDF Viewer */}
        <section
          id="portfolyo"
          ref={viewerRef}
          className="scroll-mt-20 py-10 sm:py-14"
        >
          {/* Toolbar row */}
          <div className="flex flex-col gap-4 border-b border-rule pb-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-baseline gap-3">
              <h2 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                Portfolyo Sayfaları
              </h2>
              <span className="font-mono text-xs tabular-nums text-ink-subtle whitespace-nowrap">
                {String(activePage).padStart(2, '0')} / {PORTFOLIO_PAGES.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Functional segmented view mode control */}
              <div
                role="tablist"
                aria-label="Görünüm modu"
                className="inline-flex items-center rounded-md border border-rule bg-sheet p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'deck'}
                  onClick={() => setViewMode('deck')}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    viewMode === 'deck'
                      ? 'bg-ink text-white'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Sayfa Sayfa
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'scroll'}
                  onClick={() => setViewMode('scroll')}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    viewMode === 'scroll'
                      ? 'bg-ink text-white'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Tüm Sayfalar
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'pdf'}
                  onClick={() => setViewMode('pdf')}
                  className={`rounded px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    viewMode === 'pdf'
                      ? 'bg-ink text-white'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  Orijinal PDF
                </button>
              </div>

              <a
                href={PORTFOLIO_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-rule bg-sheet px-3 text-xs font-medium text-ink-muted transition-colors hover:border-rule-strong hover:text-ink whitespace-nowrap shrink-0"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Yeni Sekmede Aç</span>
              </a>
            </div>
          </div>

          {/* Error state */}
          {pdfError && viewMode !== 'pdf' && (
            <div className="mt-8 border border-rule bg-sheet p-8 text-center">
              <p className="text-sm font-medium text-ink">{pdfError}</p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <a
                  href={PORTFOLIO_PDF_URL}
                  download={PORTFOLIO_DOWNLOAD_NAME}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-xs font-medium text-white hover:bg-accent-hover"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>PDF İndir</span>
                </a>
                <a
                  href={PORTFOLIO_PDF_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-rule-strong bg-sheet px-4 text-xs font-medium text-ink hover:bg-canvas"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Tarayıcıda Aç</span>
                </a>
              </div>
            </div>
          )}

          {/* Loading indicator before PDF proxy resolves */}
          {isLoading && viewMode !== 'pdf' && !pdfError && (
            <div className="mt-6 flex aspect-[297/210] w-full flex-col items-center justify-center border border-rule bg-sheet text-ink-muted">
              <p className="text-sm">Portfolyo yükleniyor…</p>
            </div>
          )}

          {/* MODE 1: Interactive Single-Page Deck */}
          {viewMode === 'deck' && !pdfError && (
            <div className="mt-6">
              {/* Active sheet frame */}
              <div className="relative overflow-hidden border border-rule bg-sheet shadow-sm">
                <button
                  type="button"
                  onClick={() => setLightboxPage(activePage)}
                  aria-label={`${currentInfo.title} sayfasını yakınlaştır`}
                  className="block w-full cursor-zoom-in text-left"
                >
                  <PdfPageCanvas
                    pdfDoc={pdfDoc}
                    pageNumber={activePage}
                    targetWidth={1280}
                    label={`${currentInfo.title} — Sayfa ${activePage}`}
                  />
                </button>
              </div>

              {/* Deck caption + controls bar */}
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <h3 className="text-base font-semibold tracking-tight text-ink">
                      {currentInfo.title}
                    </h3>
                    <span className="text-xs text-ink-subtle">·</span>
                    <span className="text-xs text-ink-muted">{currentInfo.meta}</span>
                  </div>
                  <p className="mt-1 text-sm text-ink-muted">{currentInfo.subtitle}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setLightboxPage(activePage)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-md border border-rule bg-sheet px-3 text-xs font-medium text-ink transition-colors hover:border-rule-strong cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Yakınlaştır</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActivePage((p) => Math.max(p - 1, 1))}
                    disabled={activePage === 1}
                    aria-label="Önceki sayfa"
                    className="flex h-10 w-10 items-center justify-center rounded-md border border-rule bg-sheet text-ink transition-colors hover:border-rule-strong disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setActivePage((p) => Math.min(p + 1, PORTFOLIO_PAGES.length))
                    }
                    disabled={activePage === PORTFOLIO_PAGES.length}
                    aria-label="Sonraki sayfa"
                    className="flex h-10 w-10 items-center justify-center rounded-md border border-rule bg-sheet text-ink transition-colors hover:border-rule-strong disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* 10-page thumbnail rail */}
              <div
                ref={thumbRailRef}
                className="no-scrollbar mt-6 flex gap-3 overflow-x-auto pb-2"
              >
                {PORTFOLIO_PAGES.map((page) => {
                  const isActive = page.pageNumber === activePage;
                  return (
                    <button
                      key={page.pageNumber}
                      type="button"
                      data-thumb-page={page.pageNumber}
                      onClick={() => setActivePage(page.pageNumber)}
                      className={`group flex w-36 shrink-0 flex-col text-left transition-opacity cursor-pointer sm:w-40 ${
                        isActive ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      <div
                        className={`w-full overflow-hidden border bg-sheet transition-colors ${
                          isActive
                            ? 'border-ink ring-1 ring-ink'
                            : 'border-rule group-hover:border-rule-strong'
                        }`}
                      >
                        <PdfPageCanvas
                          pdfDoc={pdfDoc}
                          pageNumber={page.pageNumber}
                          targetWidth={220}
                          label={`Küçük önizleme: ${page.title}`}
                        />
                      </div>
                      <div className="mt-1.5 flex items-baseline justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-ink">
                          {page.shortLabel}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-ink-subtle shrink-0">
                          {page.code}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* MODE 2: Continuous Vertical Monograph Scroll */}
          {viewMode === 'scroll' && !pdfError && (
            <div className="mt-8 space-y-12">
              {PORTFOLIO_PAGES.map((page) => (
                <figure
                  key={page.pageNumber}
                  id={`portfolio-page-${page.pageNumber}`}
                  className="scroll-mt-24"
                >
                  <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="font-mono text-xs tabular-nums text-ink-subtle">
                        {page.code}
                      </span>
                      <span className="text-sm font-semibold text-ink">
                        {page.title}
                      </span>
                      <span className="hidden text-xs text-ink-muted sm:inline">
                        · {page.meta}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLightboxPage(page.pageNumber)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-ink cursor-pointer"
                    >
                      <Maximize2 className="h-3 w-3" />
                      <span>Yakınlaştır</span>
                    </button>
                  </figcaption>

                  <button
                    type="button"
                    onClick={() => setLightboxPage(page.pageNumber)}
                    className="block w-full overflow-hidden border border-rule bg-sheet text-left shadow-sm transition-shadow hover:shadow-md cursor-zoom-in"
                    aria-label={`${page.title} sayfasını tam ekran incele`}
                  >
                    <PdfPageCanvas
                      pdfDoc={pdfDoc}
                      pageNumber={page.pageNumber}
                      targetWidth={1280}
                      lazy={page.pageNumber > 2}
                      label={`${page.title} — Sayfa ${page.pageNumber}`}
                    />
                  </button>
                </figure>
              ))}
            </div>
          )}

          {/* MODE 3: Native Browser PDF Embed */}
          {viewMode === 'pdf' && (
            <div className="mt-6">
              <div className="overflow-hidden border border-rule bg-sheet">
                <object
                  data={`${PORTFOLIO_PDF_URL}#view=FitH`}
                  type="application/pdf"
                  aria-label="Efe Yaşar Mimari Portfolyo Orijinal PDF"
                  className="h-[75vh] min-h-[520px] w-full"
                >
                  <div className="flex flex-col items-center justify-center p-12 text-center">
                    <p className="text-sm font-medium text-ink">
                      Bu tarayıcı gömülü PDF önizlemesini desteklemiyor.
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Dosyayı yeni sekmede açabilir veya cihazınıza indirebilirsiniz.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                      <a
                        href={PORTFOLIO_PDF_URL}
                        download={PORTFOLIO_DOWNLOAD_NAME}
                        className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-xs font-medium text-white hover:bg-accent-hover"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>PDF İndir</span>
                      </a>
                      <a
                        href={PORTFOLIO_PDF_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-2 rounded-md border border-rule-strong bg-sheet px-4 text-xs font-medium text-ink hover:bg-canvas"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Yeni Sekmede Aç</span>
                      </a>
                    </div>
                  </div>
                </object>
              </div>
            </div>
          )}
        </section>

        {/* Quiet Capabilities & Contact Footer */}
        <footer
          id="iletisim"
          className="scroll-mt-20 border-t border-rule py-12 sm:py-16"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="text-lg font-semibold tracking-tight text-ink">
                Yetkinlikler ve Yazılımlar
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                {SOFTWARE_SKILLS.join(' · ')}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-subtle">
                {TECHNICAL_SKILLS.join(' · ')}
              </p>
            </div>

            <div className="lg:col-span-6 lg:text-right">
              <h2 className="text-lg font-semibold tracking-tight text-ink">
                İletişim
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                {PORTFOLIO_CONTACT.name} · {PORTFOLIO_CONTACT.role}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 lg:justify-end">
                <a
                  href={PORTFOLIO_CONTACT.phoneHref}
                  className="font-mono text-sm tabular-nums text-ink hover:underline"
                >
                  {PORTFOLIO_CONTACT.phoneDisplay}
                </a>
                <a
                  href={`mailto:${PORTFOLIO_CONTACT.email}`}
                  className="text-sm text-ink hover:underline"
                >
                  {PORTFOLIO_CONTACT.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-colors hover:text-ink cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>E-postayı Kopyala</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-rule pt-6 text-xs text-ink-subtle sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} {PORTFOLIO_CONTACT.name} — Mimari Portfolyo</p>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={handleCopyLink}
                className="transition-colors hover:text-ink cursor-pointer"
              >
                {copiedLink ? 'Link Kopyalandı' : 'Portfolyo Linkini Kopyala'}
              </button>
              <a
                href={PORTFOLIO_PDF_URL}
                download={PORTFOLIO_DOWNLOAD_NAME}
                className="transition-colors hover:text-ink"
              >
                PDF Olarak İndir
              </a>
            </div>
          </div>
        </footer>
      </main>

      <LightboxModal
        pdfDoc={pdfDoc}
        pageNumber={lightboxPage}
        onClose={() => setLightboxPage(null)}
        onChangePage={(next) => {
          setLightboxPage(next);
          setActivePage(next);
        }}
      />
    </div>
  );
}
