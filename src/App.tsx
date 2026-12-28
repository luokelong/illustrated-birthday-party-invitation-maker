import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  BORDER_OPTIONS,
  InvitationCanvas,
  THEME_OPTIONS,
} from './components/InvitationCanvas';
import { ILLUSTRATION_OPTIONS } from './components/InvitationArtwork';
import type {
  BorderStyleId,
  HostContext,
  HostTier,
  IllustrationId,
  InvitationData,
  LayoutMode,
  PaperSize,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

interface InvitationFormState extends InvitationData, Record<string, unknown> {
  paperSize: PaperSize;
  themeId: ThemeId;
}

const TOOL_SLUG = 'illustrated-birthday-party-invitation-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

const DEFAULT_FORM_STATE: InvitationFormState = {
  introLine: "you're invited to",
  honoreeName: "Olivia's",
  eventTitle: 'Birthday Party',
  dateTime: 'Saturday, September 16 at 7:00 PM',
  addressLine1: '123 Anywhere St.,',
  addressLine2: 'Any City, ST 12345',
  rsvpLine: '',
  footerNote: '',
  layoutMode: 'full-flyer',
  illustrationId: 'cake',
  borderStyle: 'looped',
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_ILLUSTRATION_IDS = new Set<IllustrationId>(
  ILLUSTRATION_OPTIONS.map((option) => option.id)
);
const VALID_BORDER_STYLES = new Set<BorderStyleId>(
  BORDER_OPTIONS.map((option) => option.id)
);

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: InvitationFormState
): InvitationFormState {
  const introLine =
    typeof raw.introLine === 'string' ? raw.introLine.slice(0, 40) : defaults.introLine;
  const honoreeName =
    typeof raw.honoreeName === 'string'
      ? raw.honoreeName.slice(0, 36)
      : defaults.honoreeName;
  const eventTitle =
    typeof raw.eventTitle === 'string'
      ? raw.eventTitle.slice(0, 40)
      : defaults.eventTitle;
  const dateTime =
    typeof raw.dateTime === 'string' ? raw.dateTime.slice(0, 56) : defaults.dateTime;
  const addressLine1 =
    typeof raw.addressLine1 === 'string'
      ? raw.addressLine1.slice(0, 60)
      : defaults.addressLine1;
  const addressLine2 =
    typeof raw.addressLine2 === 'string'
      ? raw.addressLine2.slice(0, 60)
      : defaults.addressLine2;
  const rsvpLine =
    typeof raw.rsvpLine === 'string' ? raw.rsvpLine.slice(0, 64) : defaults.rsvpLine;
  const footerNote =
    typeof raw.footerNote === 'string'
      ? raw.footerNote.slice(0, 72)
      : defaults.footerNote;
  const layoutMode: LayoutMode =
    raw.layoutMode === 'full-flyer' || raw.layoutMode === 'two-up'
      ? raw.layoutMode
      : defaults.layoutMode;
  const illustrationId: IllustrationId =
    typeof raw.illustrationId === 'string' &&
    VALID_ILLUSTRATION_IDS.has(raw.illustrationId as IllustrationId)
      ? (raw.illustrationId as IllustrationId)
      : defaults.illustrationId;
  const borderStyle: BorderStyleId =
    typeof raw.borderStyle === 'string' &&
    VALID_BORDER_STYLES.has(raw.borderStyle as BorderStyleId)
      ? (raw.borderStyle as BorderStyleId)
      : defaults.borderStyle;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    introLine,
    honoreeName,
    eventTitle,
    dateTime,
    addressLine1,
    addressLine2,
    rsvpLine,
    footerNote,
    layoutMode,
    illustrationId,
    borderStyle,
    paperSize,
    themeId,
  };
}

function toSafeFilename(honoreeName: string, eventTitle: string): string {
  const combined = `${honoreeName} ${eventTitle}`.trim();
  const slug = combined
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

function MotifPreviewGlyph({ id }: { id: IllustrationId }) {
  if (id === 'cake') {
    return (
      <svg
        viewBox="0 0 32 32"
        className="w-6 h-6 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="13" cy="9" r="2.2" />
        <circle cx="19" cy="9" r="2.2" />
        <path d="M13 6.8 L13 4.2 M19 6.8 L20.5 4" />
        <path d="M8 13 L8.5 19.5 C11 21.5 21 21.5 23.5 19.5 L24 13" />
        <ellipse cx="16" cy="13" rx="8" ry="2.3" />
        <path d="M5.5 20 C8 22.5 24 22.5 26.5 20" />
        <path d="M14.5 22 L15 27 M17.5 22 L17 27 M11.5 28.5 C13.5 27.2 18.5 27.2 20.5 28.5" />
      </svg>
    );
  }
  if (id === 'balloons') {
    return (
      <svg
        viewBox="0 0 32 32"
        className="w-6 h-6 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <ellipse cx="16" cy="10.5" rx="4.5" ry="5.5" />
        <ellipse cx="10.5" cy="13.5" rx="3.8" ry="4.6" />
        <ellipse cx="21.5" cy="13.5" rx="3.8" ry="4.6" />
        <path d="M16 16 L16 27 M10.5 18.2 C12 21.5 14 23.5 16 25 M21.5 18.2 C20 21.5 18 23.5 16 25" />
      </svg>
    );
  }
  if (id === 'glasses') {
    return (
      <svg
        viewBox="0 0 32 32"
        className="w-6 h-6 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M7.5 8 L13.5 9.5 L12 16.5 C11.4 18.8 8 18 8.3 15.6 Z" />
        <path d="M10.2 18.2 L8.8 26.5 M6.2 26.2 L11.5 27.2" />
        <path d="M24.5 8 L18.5 9.5 L20 16.5 C20.6 18.8 24 18 23.7 15.6 Z" />
        <path d="M21.8 18.2 L23.2 26.5 M25.8 26.2 L20.5 27.2" />
        <path d="M16 5.5 L16 3.2" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 32 32"
      className="w-6 h-6 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="7" y="13" width="18" height="13.5" rx="1" />
      <rect x="6" y="10.5" width="20" height="3.5" rx="0.8" />
      <path d="M16 10.5 L16 26.5 M7 19.5 L25 19.5" />
      <path d="M16 10.5 C12.5 9.5 10.5 6.8 12.2 5.3 C13.6 4.1 15.4 6.5 16 10.5 C16.6 6.5 18.4 4.1 19.8 5.3 C21.5 6.8 19.5 9.5 16 10.5 Z" />
    </svg>
  );
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    introLine,
    honoreeName,
    eventTitle,
    dateTime,
    addressLine1,
    addressLine2,
    rsvpLine,
    footerNote,
    layoutMode,
    illustrationId,
    borderStyle,
    paperSize,
    themeId,
  } = formState;
  const pageCount = SHEET_PAGE_COUNT;

  const updateFormField = useCallback(
    <K extends keyof InvitationFormState>(field: K, value: InvitationFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Invitation reset',
      detail: 'Restored default party copy, birthday cake motif, looped border, and US Letter.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(honoreeName, eventTitle);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const inputClass =
    'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

  const controls = (
    <>
      {/* 1. Party Details */}
      <section aria-labelledby="section-details" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-details" className="text-xs font-semibold text-slate-900">
            1. Party Details
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="intro-line" className="text-xs font-medium text-slate-700">
              Intro Line
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {introLine.length}/40
            </span>
          </div>
          <input
            id="intro-line"
            type="text"
            value={introLine}
            maxLength={40}
            onChange={(e) => updateFormField('introLine', e.target.value)}
            placeholder="you're invited to"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="honoree-name" className="text-xs font-medium text-slate-700">
                Honoree Name
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {honoreeName.length}/36
              </span>
            </div>
            <input
              id="honoree-name"
              type="text"
              value={honoreeName}
              maxLength={36}
              onChange={(e) => updateFormField('honoreeName', e.target.value)}
              placeholder="Olivia's"
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="event-title" className="text-xs font-medium text-slate-700">
                Event Title
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {eventTitle.length}/40
              </span>
            </div>
            <input
              id="event-title"
              type="text"
              value={eventTitle}
              maxLength={40}
              onChange={(e) => updateFormField('eventTitle', e.target.value)}
              placeholder="Birthday Party"
              className={inputClass}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="date-time" className="text-xs font-medium text-slate-700">
              Date &amp; Time
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {dateTime.length}/56
            </span>
          </div>
          <input
            id="date-time"
            type="text"
            value={dateTime}
            maxLength={56}
            onChange={(e) => updateFormField('dateTime', e.target.value)}
            placeholder="Saturday, September 16 at 7:00 PM"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="address-line-1" className="text-xs font-medium text-slate-700">
              Venue / Street Address
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {addressLine1.length}/60
            </span>
          </div>
          <input
            id="address-line-1"
            type="text"
            value={addressLine1}
            maxLength={60}
            onChange={(e) => updateFormField('addressLine1', e.target.value)}
            placeholder="123 Anywhere St.,"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="address-line-2" className="text-xs font-medium text-slate-700">
              City, State &amp; ZIP
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {addressLine2.length}/60
            </span>
          </div>
          <input
            id="address-line-2"
            type="text"
            value={addressLine2}
            maxLength={60}
            onChange={(e) => updateFormField('addressLine2', e.target.value)}
            placeholder="Any City, ST 12345"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="rsvp-line" className="text-xs font-medium text-slate-700">
              RSVP Line <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {rsvpLine.length}/64
            </span>
          </div>
          <input
            id="rsvp-line"
            type="text"
            value={rsvpLine}
            maxLength={64}
            onChange={(e) => updateFormField('rsvpLine', e.target.value)}
            placeholder="RSVP to Sarah by Sept 10 · (555) 234-5678"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="footer-note" className="text-xs font-medium text-slate-700">
              Host Note or Dress Code{' '}
              <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {footerNote.length}/72
            </span>
          </div>
          <input
            id="footer-note"
            type="text"
            value={footerNote}
            maxLength={72}
            onChange={(e) => updateFormField('footerNote', e.target.value)}
            placeholder="Casual attire · Cake & refreshments served"
            className={inputClass}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Sheet Layout & Illustration */}
      <section aria-labelledby="section-layout" className="space-y-3.5">
        <h2 id="section-layout" className="text-xs font-semibold text-slate-900">
          2. Sheet Layout &amp; Illustration
        </h2>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Sheet Format</span>
          <div
            role="radiogroup"
            aria-label="Sheet format"
            className="grid grid-cols-2 gap-2"
          >
            {(
              [
                { id: 'full-flyer', label: '1-Up Full Flyer', sub: 'Full-page poster' },
                { id: 'two-up', label: '2-Up Cards', sub: '2 cut-outs per sheet' },
              ] as const
            ).map((opt) => {
              const isSelected = layoutMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => updateFormField('layoutMode', opt.id)}
                  className={`p-2.5 rounded-xl border-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <span className="text-xs font-semibold text-slate-900 block whitespace-nowrap">
                    {opt.label}
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-0.5 truncate">
                    {opt.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Centerpiece Vector Motif
          </span>
          <div
            role="radiogroup"
            aria-label="Centerpiece vector motif"
            className="grid grid-cols-2 gap-2"
          >
            {ILLUSTRATION_OPTIONS.map((item) => {
              const isSelected = illustrationId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => updateFormField('illustrationId', item.id)}
                  className={`p-2.5 rounded-xl border-2 text-left transition-colors flex items-center gap-2.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)] text-slate-900'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50 text-slate-600'
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0">
                    <MotifPreviewGlyph id={item.id} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-slate-900 block truncate">
                      {item.label}
                    </span>
                    <span className="text-[11px] text-slate-500 block truncate">
                      {item.caption}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Decorative Border */}
      <section aria-labelledby="section-border" className="space-y-2.5">
        <h2 id="section-border" className="text-xs font-semibold text-slate-900">
          3. Decorative Border
        </h2>

        <div
          role="radiogroup"
          aria-label="Decorative border style"
          className="grid grid-cols-3 gap-2"
        >
          {BORDER_OPTIONS.map((opt) => {
            const isSelected = borderStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('borderStyle', opt.id)}
                className={`px-2.5 py-2.5 rounded-xl border-2 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <span className="text-xs font-semibold text-slate-900 block whitespace-nowrap truncate">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–110 lb (176–300 gsm) matte cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; or &ldquo;Shrink to Fit&rdquo; in your PDF viewer so
          decorative borders, margins, and 2-up card proportions print accurately.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Easy 2-Up Card Trimming
          </strong>
          In 2-Up Cards mode, slice straight across the center dashed cut line and align with the
          outer corner trim marks for two matched half-sheet invitations.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Crisp Hand-Drawn Vectors
          </strong>
          Every illustration, looped border, and line of typography exports as scalable vector
          paths for letterpress-sharp lines on home inkjet or copy-shop printers.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Illustrated Birthday Party Invitation Maker"
      toolSubtitle="Customize guest text, cake motifs, borders, layout & themes"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <InvitationCanvas
          data={{
            introLine,
            honoreeName,
            eventTitle,
            dateTime,
            addressLine1,
            addressLine2,
            rsvpLine,
            footerNote,
            layoutMode,
            illustrationId,
            borderStyle,
          }}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
