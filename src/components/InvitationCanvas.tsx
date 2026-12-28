import React, { useMemo } from 'react';
import type {
  BorderStyleId,
  HostTier,
  InvitationData,
  PaperConfig,
  ThemeId,
  ThemeOption,
} from '../types/print';
import { buildLoopedRibbonPath, buildScallopedFramePath } from '../utils/borderGeometry';
import { InvitationArtwork } from './InvitationArtwork';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white line art for low-ink home printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#18181B]', 'bg-[#71717A]'],
  },
  {
    id: 'berry-terracotta',
    name: 'Berry Terracotta',
    description: 'Warm archival cream stock with brick terracotta ink',
    isPro: true,
    swatchClasses: ['bg-[#FBF9F4]', 'bg-[#A1443A]', 'bg-[#7A4640]'],
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    description: 'Soft linen background with eucalyptus & moss linework',
    isPro: true,
    swatchClasses: ['bg-[#F7F9F5]', 'bg-[#2E5341]', 'bg-[#6F8F7D]'],
  },
  {
    id: 'midnight-gold',
    name: 'Midnight Gold',
    description: 'Pearl white paper with deep navy type & warm gold frame',
    isPro: true,
    swatchClasses: ['bg-[#FCFBF8]', 'bg-[#1C2B4A]', 'bg-[#A67C37]'],
  },
];

export const BORDER_OPTIONS: { id: BorderStyleId; label: string; caption: string }[] = [
  { id: 'looped', label: 'Looped Ribbon', caption: 'Hand-drawn curlicue frame' },
  { id: 'scalloped', label: 'Scalloped', caption: 'Bakery arch & inner rule' },
  { id: 'minimal', label: 'Minimalist', caption: 'Clean double hairline' },
];

interface InvitationPalette {
  pageFill: string;
  borderStroke: string;
  innerBorderStroke: string;
  primaryInk: string;
  secondaryInk: string;
  accentInk: string;
  mutedInk: string;
  trimMarkStroke: string;
  serifFont: string;
  sansFont: string;
}

const THEME_PALETTES: Record<ThemeId, InvitationPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    borderStroke: '#18181B',
    innerBorderStroke: '#71717A',
    primaryInk: '#18181B',
    secondaryInk: '#27272A',
    accentInk: '#3F3F46',
    mutedInk: '#52525B',
    trimMarkStroke: '#94A3B8',
    serifFont: '"Times", Georgia, serif',
    sansFont: '"Helvetica", Arial, sans-serif',
  },
  'berry-terracotta': {
    pageFill: '#FBF9F4',
    borderStroke: '#A1443A',
    innerBorderStroke: '#C57B72',
    primaryInk: '#A1443A',
    secondaryInk: '#923B32',
    accentInk: '#B6594E',
    mutedInk: '#8A5049',
    trimMarkStroke: '#C7A39E',
    serifFont: '"Times", Georgia, serif',
    sansFont: '"Helvetica", Arial, sans-serif',
  },
  'botanical-sage': {
    pageFill: '#F7F9F5',
    borderStroke: '#2E5341',
    innerBorderStroke: '#7B9B89',
    primaryInk: '#2E5341',
    secondaryInk: '#254435',
    accentInk: '#5B7F6C',
    mutedInk: '#506B5D',
    trimMarkStroke: '#9EB3A7',
    serifFont: '"Times", Georgia, serif',
    sansFont: '"Helvetica", Arial, sans-serif',
  },
  'midnight-gold': {
    pageFill: '#FCFBF8',
    borderStroke: '#A67C37',
    innerBorderStroke: '#C8AE7B',
    primaryInk: '#1C2B4A',
    secondaryInk: '#24365C',
    accentInk: '#A67C37',
    mutedInk: '#52627E',
    trimMarkStroke: '#B8A98F',
    serifFont: '"Times", Georgia, serif',
    sansFont: '"Helvetica", Arial, sans-serif',
  },
};

function fitTextMetrics(
  text: string,
  baseSize: number,
  minSize: number,
  maxWidth: number,
  charWidthRatio: number,
  baseTracking: number
): { fontSize: number; letterSpacing: number } {
  const len = text.length;
  if (len === 0) {
    return { fontSize: baseSize, letterSpacing: baseTracking };
  }
  const estimated = len * baseSize * charWidthRatio + Math.max(0, len - 1) * baseTracking;
  if (estimated <= maxWidth) {
    return { fontSize: baseSize, letterSpacing: baseTracking };
  }
  const ratio = maxWidth / estimated;
  return {
    fontSize: Math.max(minSize, Number((baseSize * ratio).toFixed(2))),
    letterSpacing: Math.max(0.4, Number((baseTracking * ratio).toFixed(2))),
  };
}

interface CardBorderProps {
  borderStyle: BorderStyleId;
  x: number;
  y: number;
  width: number;
  height: number;
  compact: boolean;
  palette: InvitationPalette;
}

function CardBorder({
  borderStyle,
  x,
  y,
  width,
  height,
  compact,
  palette,
}: CardBorderProps) {
  const loopedPath = useMemo(() => {
    if (borderStyle !== 'looped') {
      return '';
    }
    return buildLoopedRibbonPath(x, y, width, height, {
      targetPitch: compact ? 40 : 54,
      cornerRadius: compact ? 18 : 26,
      organicJitter: 0.055,
    });
  }, [borderStyle, x, y, width, height, compact]);

  const scalloped = useMemo(() => {
    if (borderStyle !== 'scalloped') {
      return null;
    }
    return buildScallopedFramePath(x, y, width, height, {
      targetScallopWidth: compact ? 22 : 30,
      archHeight: compact ? 7.5 : 10.5,
    });
  }, [borderStyle, x, y, width, height, compact]);

  if (borderStyle === 'looped') {
    return (
      <path
        d={loopedPath}
        fill="none"
        stroke={palette.borderStroke}
        strokeWidth={compact ? 1.55 : 2.1}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }

  if (borderStyle === 'scalloped' && scalloped) {
    return (
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d={scalloped.outerPath}
          stroke={palette.borderStroke}
          strokeWidth={compact ? 1.45 : 1.9}
        />
        <rect
          x={scalloped.innerRect.x}
          y={scalloped.innerRect.y}
          width={scalloped.innerRect.width}
          height={scalloped.innerRect.height}
          stroke={palette.innerBorderStroke}
          strokeWidth={compact ? 0.65 : 0.8}
        />
      </g>
    );
  }

  // Minimalist Double Hairline Frame with Subtle Corner Dots
  const outerInset = compact ? 5 : 8;
  const innerGap = compact ? 4.5 : 6;
  const ox = x + outerInset;
  const oy = y + outerInset;
  const ow = width - outerInset * 2;
  const oh = height - outerInset * 2;
  const dotR = compact ? 1.5 : 2;

  return (
    <g fill="none">
      <rect
        x={ox}
        y={oy}
        width={ow}
        height={oh}
        stroke={palette.borderStroke}
        strokeWidth={compact ? 1.1 : 1.35}
      />
      <rect
        x={ox + innerGap}
        y={oy + innerGap}
        width={ow - innerGap * 2}
        height={oh - innerGap * 2}
        stroke={palette.innerBorderStroke}
        strokeWidth={compact ? 0.55 : 0.65}
      />
      <circle cx={ox + innerGap} cy={oy + innerGap} r={dotR} fill={palette.borderStroke} />
      <circle cx={ox + ow - innerGap} cy={oy + innerGap} r={dotR} fill={palette.borderStroke} />
      <circle cx={ox + innerGap} cy={oy + oh - innerGap} r={dotR} fill={palette.borderStroke} />
      <circle cx={ox + ow - innerGap} cy={oy + oh - innerGap} r={dotR} fill={palette.borderStroke} />
    </g>
  );
}

interface InvitationCanvasProps {
  data: InvitationData;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function InvitationCanvas({
  data,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: InvitationCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const centerX = widthPt / 2;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  const introText = data.introLine.trim();
  const honoreeText = data.honoreeName.trim().toUpperCase();
  const eventText = data.eventTitle.trim().toUpperCase();
  const dateTimeText = data.dateTime.trim().toUpperCase();
  const addr1Text = data.addressLine1.trim();
  const addr2Text = data.addressLine2.trim();
  const rsvpText = data.rsvpLine.trim().toUpperCase();
  const noteText = data.footerNote.trim();

  const ariaLabel = `${data.honoreeName.trim() || 'Birthday'} ${data.eventTitle.trim() || 'Party Invitation'} (${paper.shortLabel})`;

  // Render helper for 1-Up Full Portrait Flyer
  const renderFullFlyer = () => {
    const borderX = marginPt;
    const borderY = marginPt;
    const borderW = innerW;
    const borderH = innerH;

    const maxTextWidth = borderW - 108;
    const hasRsvp = rsvpText.length > 0;
    const hasNote = noteText.length > 0;
    const extraCount = (hasRsvp ? 1 : 0) + (hasNote ? 1 : 0);

    const artScale = extraCount === 0 ? 1.18 : extraCount === 1 ? 1.08 : 1.0;
    const artW = 220 * artScale;
    const artH = 190 * artScale;

    const introMetrics = fitTextMetrics(introText, 38, 22, maxTextWidth, 0.44, 0.8);
    const honoreeMetrics = fitTextMetrics(honoreeText, 24.5, 14.5, maxTextWidth, 0.72, 5.5);
    const eventMetrics = fitTextMetrics(eventText, 24.5, 14.5, maxTextWidth, 0.72, 5.2);
    const dateMetrics = fitTextMetrics(dateTimeText, 12.2, 8.8, maxTextWidth, 0.62, 1.8);
    const addr1Metrics = fitTextMetrics(addr1Text, 14.5, 10.5, maxTextWidth, 0.52, 1.1);
    const addr2Metrics = fitTextMetrics(addr2Text, 14.5, 10.5, maxTextWidth, 0.52, 1.1);
    const rsvpMetrics = fitTextMetrics(rsvpText, 10.2, 8, maxTextWidth, 0.6, 1.5);
    const noteMetrics = fitTextMetrics(noteText, 12, 9, maxTextWidth, 0.46, 0.4);

    // Measure vertical layout blocks to center cleanly inside border safe interior
    const gapArtToIntro = extraCount === 0 ? 40 : 30;
    const gapIntroToHonoree = extraCount === 0 ? 50 : 42;
    const gapHonoreeToEvent = 34;
    const gapEventToDate = extraCount === 0 ? 48 : 38;
    const gapDateToAddr = extraCount === 0 ? 38 : 30;
    const gapAddr1ToAddr2 = 22;
    const gapBeforeRsvp = 30;
    const gapBeforeNote = hasRsvp ? 21 : 28;

    let totalBlockH = artH;
    if (introText) totalBlockH += gapArtToIntro;
    if (honoreeText) totalBlockH += gapIntroToHonoree;
    if (eventText) totalBlockH += gapHonoreeToEvent;
    if (dateTimeText) totalBlockH += gapEventToDate;
    if (addr1Text) totalBlockH += gapDateToAddr;
    if (addr2Text) totalBlockH += gapAddr1ToAddr2;
    if (hasRsvp) totalBlockH += gapBeforeRsvp;
    if (hasNote) totalBlockH += gapBeforeNote;

    const interiorTop = borderY + 34;
    const interiorH = borderH - 68;
    const startY = interiorTop + Math.max(8, (interiorH - totalBlockH) * 0.47);

    let cursorY = startY;
    const artX = centerX - artW / 2;
    const artY = cursorY;
    cursorY += artH;

    let introY = 0;
    if (introText) {
      cursorY += gapArtToIntro;
      introY = cursorY;
    }

    let honoreeY = 0;
    if (honoreeText) {
      cursorY += gapIntroToHonoree;
      honoreeY = cursorY;
    }

    let eventY = 0;
    if (eventText) {
      cursorY += honoreeText ? gapHonoreeToEvent : gapIntroToHonoree;
      eventY = cursorY;
    }

    let dateY = 0;
    if (dateTimeText) {
      cursorY += gapEventToDate;
      dateY = cursorY;
    }

    let addr1Y = 0;
    if (addr1Text) {
      cursorY += gapDateToAddr;
      addr1Y = cursorY;
    }

    let addr2Y = 0;
    if (addr2Text) {
      cursorY += addr1Text ? gapAddr1ToAddr2 : gapDateToAddr;
      addr2Y = cursorY;
    }

    let rsvpY = 0;
    if (hasRsvp) {
      cursorY += gapBeforeRsvp;
      rsvpY = cursorY;
    }

    let noteY = 0;
    if (hasNote) {
      cursorY += gapBeforeNote;
      noteY = cursorY;
    }

    return (
      <g>
        <CardBorder
          borderStyle={data.borderStyle}
          x={borderX}
          y={borderY}
          width={borderW}
          height={borderH}
          compact={false}
          palette={palette}
        />

        <InvitationArtwork
          illustrationId={data.illustrationId}
          x={artX}
          y={artY}
          scale={artScale}
          primaryInk={palette.primaryInk}
          accentInk={palette.accentInk}
          pageFill={palette.pageFill}
        />

        {introText ? (
          <text
            x={centerX}
            y={introY}
            fill={palette.primaryInk}
            fontFamily={palette.serifFont}
            fontSize={introMetrics.fontSize}
            fontStyle="italic"
            fontWeight={400}
            letterSpacing={introMetrics.letterSpacing}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {introText}
          </text>
        ) : null}

        {honoreeText ? (
          <text
            x={centerX}
            y={honoreeY}
            fill={palette.primaryInk}
            fontFamily={palette.serifFont}
            fontSize={honoreeMetrics.fontSize}
            fontWeight={400}
            letterSpacing={honoreeMetrics.letterSpacing}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {honoreeText}
          </text>
        ) : null}

        {eventText ? (
          <text
            x={centerX}
            y={eventY}
            fill={palette.primaryInk}
            fontFamily={palette.serifFont}
            fontSize={eventMetrics.fontSize}
            fontWeight={400}
            letterSpacing={eventMetrics.letterSpacing}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {eventText}
          </text>
        ) : null}

        {dateTimeText ? (
          <text
            x={centerX}
            y={dateY}
            fill={palette.secondaryInk}
            fontFamily={palette.sansFont}
            fontSize={dateMetrics.fontSize}
            fontWeight={400}
            letterSpacing={dateMetrics.letterSpacing}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {dateTimeText}
          </text>
        ) : null}

        {addr1Text ? (
          <text
            x={centerX}
            y={addr1Y}
            fill={palette.secondaryInk}
            fontFamily={palette.serifFont}
            fontSize={addr1Metrics.fontSize}
            fontWeight={400}
            letterSpacing={addr1Metrics.letterSpacing}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {addr1Text}
          </text>
        ) : null}

        {addr2Text ? (
          <text
            x={centerX}
            y={addr2Y}
            fill={palette.secondaryInk}
            fontFamily={palette.serifFont}
            fontSize={addr2Metrics.fontSize}
            fontWeight={400}
            letterSpacing={addr2Metrics.letterSpacing}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {addr2Text}
          </text>
        ) : null}

        {hasRsvp ? (
          <text
            x={centerX}
            y={rsvpY}
            fill={palette.mutedInk}
            fontFamily={palette.sansFont}
            fontSize={rsvpMetrics.fontSize}
            fontWeight={400}
            letterSpacing={rsvpMetrics.letterSpacing}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {rsvpText}
          </text>
        ) : null}

        {hasNote ? (
          <text
            x={centerX}
            y={noteY}
            fill={palette.mutedInk}
            fontFamily={palette.serifFont}
            fontSize={noteMetrics.fontSize}
            fontStyle="italic"
            fontWeight={400}
            letterSpacing={noteMetrics.letterSpacing}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {noteText}
          </text>
        ) : null}
      </g>
    );
  };

  // Render helper for 2-Up Stacked Cut-Out Invitation Cards
  const renderTwoUpCards = () => {
    const midY = heightPt / 2;
    const cardW = innerW;
    const cardH = innerH / 2;
    const cardPad = 12;
    const borderW = cardW - cardPad * 2;
    const borderH = cardH - cardPad * 2;

    const slots = [marginPt, midY];
    const hasRsvp = rsvpText.length > 0;
    const hasNote = noteText.length > 0;
    const extraCount = (hasRsvp ? 1 : 0) + (hasNote ? 1 : 0);

    const artScale = paper.id === 'a4' ? 0.86 : 0.84;
    const artW = 220 * artScale;
    const artH = 190 * artScale;

    const textColCenterX = marginPt + cardPad + borderW * 0.66;
    const maxTextWidth = borderW * 0.56;

    const introMetrics = fitTextMetrics(introText, 27, 17, maxTextWidth, 0.44, 0.6);
    const honoreeMetrics = fitTextMetrics(honoreeText, 18.5, 11.5, maxTextWidth, 0.72, 3.8);
    const eventMetrics = fitTextMetrics(eventText, 18.5, 11.5, maxTextWidth, 0.72, 3.6);
    const dateMetrics = fitTextMetrics(dateTimeText, 9.6, 7.5, maxTextWidth, 0.62, 1.3);
    const addr1Metrics = fitTextMetrics(addr1Text, 11.5, 8.8, maxTextWidth, 0.52, 0.8);
    const addr2Metrics = fitTextMetrics(addr2Text, 11.5, 8.8, maxTextWidth, 0.52, 0.8);
    const rsvpMetrics = fitTextMetrics(rsvpText, 8.4, 7, maxTextWidth, 0.6, 1.1);
    const noteMetrics = fitTextMetrics(noteText, 9.8, 7.8, maxTextWidth, 0.46, 0.3);

    const tick = 8;

    return (
      <g>
        {/* Outer Corner Trim Marks & Center Cut Guide */}
        <g stroke={palette.trimMarkStroke} strokeWidth={0.75} fill="none">
          {/* Dashed Center Horizontal Cut Line */}
          <line
            x1={marginPt - 10}
            y1={midY}
            x2={widthPt - marginPt + 10}
            y2={midY}
            strokeDasharray="5 4"
          />
          {/* Top-Left & Top-Right Trim Ticks */}
          <path d={`M ${marginPt - tick} ${marginPt} L ${marginPt} ${marginPt} L ${marginPt} ${marginPt - tick}`} />
          <path
            d={`M ${widthPt - marginPt + tick} ${marginPt} L ${widthPt - marginPt} ${marginPt} L ${widthPt - marginPt} ${marginPt - tick}`}
          />
          {/* Bottom-Left & Bottom-Right Trim Ticks */}
          <path
            d={`M ${marginPt - tick} ${heightPt - marginPt} L ${marginPt} ${heightPt - marginPt} L ${marginPt} ${heightPt - marginPt + tick}`}
          />
          <path
            d={`M ${widthPt - marginPt + tick} ${heightPt - marginPt} L ${widthPt - marginPt} ${heightPt - marginPt} L ${widthPt - marginPt} ${heightPt - marginPt + tick}`}
          />
        </g>

        {slots.map((slotTop, idx) => {
          const bx = marginPt + cardPad;
          const by = slotTop + cardPad;
          const artCenterX = bx + borderW * 0.235;
          const artX = artCenterX - artW / 2;
          const artY = by + (borderH - artH) / 2;

          // Vertically balance right typography column inside card border
          const gapIntroToHonoree = extraCount === 0 ? 34 : 29;
          const gapHonoreeToEvent = 24;
          const gapEventToDate = extraCount === 0 ? 32 : 25;
          const gapDateToAddr = extraCount === 0 ? 26 : 21;
          const gapAddr1ToAddr2 = 16;
          const gapBeforeRsvp = 22;
          const gapBeforeNote = hasRsvp ? 15 : 20;

          let stackH = 0;
          if (introText) stackH += introMetrics.fontSize * 0.85;
          if (honoreeText) stackH += gapIntroToHonoree;
          if (eventText) stackH += gapHonoreeToEvent;
          if (dateTimeText) stackH += gapEventToDate;
          if (addr1Text) stackH += gapDateToAddr;
          if (addr2Text) stackH += gapAddr1ToAddr2;
          if (hasRsvp) stackH += gapBeforeRsvp;
          if (hasNote) stackH += gapBeforeNote;

          let cursorY = by + (borderH - stackH) / 2 + introMetrics.fontSize * 0.72;

          const introY = cursorY;
          let honoreeY = 0;
          if (honoreeText) {
            cursorY += introText ? gapIntroToHonoree : 0;
            honoreeY = cursorY;
          }
          let eventY = 0;
          if (eventText) {
            cursorY += honoreeText ? gapHonoreeToEvent : introText ? gapIntroToHonoree : 0;
            eventY = cursorY;
          }
          let dateY = 0;
          if (dateTimeText) {
            cursorY += gapEventToDate;
            dateY = cursorY;
          }
          let addr1Y = 0;
          if (addr1Text) {
            cursorY += gapDateToAddr;
            addr1Y = cursorY;
          }
          let addr2Y = 0;
          if (addr2Text) {
            cursorY += addr1Text ? gapAddr1ToAddr2 : gapDateToAddr;
            addr2Y = cursorY;
          }
          let rsvpY = 0;
          if (hasRsvp) {
            cursorY += gapBeforeRsvp;
            rsvpY = cursorY;
          }
          let noteY = 0;
          if (hasNote) {
            cursorY += gapBeforeNote;
            noteY = cursorY;
          }

          return (
            <g key={idx}>
              <CardBorder
                borderStyle={data.borderStyle}
                x={bx}
                y={by}
                width={borderW}
                height={borderH}
                compact={true}
                palette={palette}
              />

              <InvitationArtwork
                illustrationId={data.illustrationId}
                x={artX}
                y={artY}
                scale={artScale}
                primaryInk={palette.primaryInk}
                accentInk={palette.accentInk}
                pageFill={palette.pageFill}
              />

              {introText ? (
                <text
                  x={textColCenterX}
                  y={introY}
                  fill={palette.primaryInk}
                  fontFamily={palette.serifFont}
                  fontSize={introMetrics.fontSize}
                  fontStyle="italic"
                  fontWeight={400}
                  letterSpacing={introMetrics.letterSpacing}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {introText}
                </text>
              ) : null}

              {honoreeText ? (
                <text
                  x={textColCenterX}
                  y={honoreeY}
                  fill={palette.primaryInk}
                  fontFamily={palette.serifFont}
                  fontSize={honoreeMetrics.fontSize}
                  fontWeight={400}
                  letterSpacing={honoreeMetrics.letterSpacing}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {honoreeText}
                </text>
              ) : null}

              {eventText ? (
                <text
                  x={textColCenterX}
                  y={eventY}
                  fill={palette.primaryInk}
                  fontFamily={palette.serifFont}
                  fontSize={eventMetrics.fontSize}
                  fontWeight={400}
                  letterSpacing={eventMetrics.letterSpacing}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {eventText}
                </text>
              ) : null}

              {dateTimeText ? (
                <text
                  x={textColCenterX}
                  y={dateY}
                  fill={palette.secondaryInk}
                  fontFamily={palette.sansFont}
                  fontSize={dateMetrics.fontSize}
                  fontWeight={400}
                  letterSpacing={dateMetrics.letterSpacing}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {dateTimeText}
                </text>
              ) : null}

              {addr1Text ? (
                <text
                  x={textColCenterX}
                  y={addr1Y}
                  fill={palette.secondaryInk}
                  fontFamily={palette.serifFont}
                  fontSize={addr1Metrics.fontSize}
                  fontWeight={400}
                  letterSpacing={addr1Metrics.letterSpacing}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {addr1Text}
                </text>
              ) : null}

              {addr2Text ? (
                <text
                  x={textColCenterX}
                  y={addr2Y}
                  fill={palette.secondaryInk}
                  fontFamily={palette.serifFont}
                  fontSize={addr2Metrics.fontSize}
                  fontWeight={400}
                  letterSpacing={addr2Metrics.letterSpacing}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {addr2Text}
                </text>
              ) : null}

              {hasRsvp ? (
                <text
                  x={textColCenterX}
                  y={rsvpY}
                  fill={palette.mutedInk}
                  fontFamily={palette.sansFont}
                  fontSize={rsvpMetrics.fontSize}
                  fontWeight={400}
                  letterSpacing={rsvpMetrics.letterSpacing}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {rsvpText}
                </text>
              ) : null}

              {hasNote ? (
                <text
                  x={textColCenterX}
                  y={noteY}
                  fill={palette.mutedInk}
                  fontFamily={palette.serifFont}
                  fontSize={noteMetrics.fontSize}
                  fontStyle="italic"
                  fontWeight={400}
                  letterSpacing={noteMetrics.letterSpacing}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {noteText}
                </text>
              ) : null}
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={ariaLabel}
      >
        {/* Full-bleed flat paper background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* Active Sheet Layout: 1-Up Full Flyer or 2-Up Cut-Out Cards */}
        {data.layoutMode === 'two-up' ? renderTwoUpCards() : renderFullFlyer()}

        {/* Conditional Free-Tier Footer Credit (ONLY on Free theme when host tier !== 'pro') */}
        {showFreeWatermark ? (
          <text
            x={centerX}
            y={heightPt - 16}
            fill="#94A3B8"
            fontFamily={palette.sansFont}
            fontSize={7.5}
            fontWeight={400}
            letterSpacing={0.5}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}
