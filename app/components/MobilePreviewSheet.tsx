'use client';

import React, { useEffect, useRef, useState } from 'react';
import InvitationCard, { CardHighlightField } from '@/app/components/InvitationCard';
import { ThemeConfig, WEDDING_THEMES } from '@/app/constants/themes';
import {
  CARD_STYLES,
  CardLanguageMode,
  CardStyleKey,
  NameFontStyle,
  PortraitShape,
} from '@/app/lib/i18n';

export type SheetDetent = 'peek' | 'half' | 'full' | 'minimized';
export type StageBackdrop = 'auto' | 'light' | 'dark';

interface MobilePreviewSheetProps {
  partnerOne: string;
  partnerTwo: string;
  weddingDate: string;
  location: string;
  type: string;
  imageOneUrl: string | null;
  imageTwoUrl: string | null;
  themeKey: string;
  onThemeChange: (key: string) => void;
  cardLang: CardLanguageMode;
  onCardLangChange: (lang: CardLanguageMode) => void;
  cardStyle: CardStyleKey;
  onCardStyleChange: (style: CardStyleKey) => void;
  portraitShape: PortraitShape;
  nameStyle: NameFontStyle;
  eventTime: string;
  customQuote: string;
  showOrnaments: boolean;
  highlightField: CardHighlightField;
  isKeyboardOpen: boolean;
  isDownloadingPng: boolean;
  isSharingPng: boolean;
  onDownloadPng: () => void;
  onSharePng: () => void;
  onShuffle: () => void;
  backdrop: StageBackdrop;
  onToggleBackdrop: () => void;
  isUiAr: boolean;
  activeTheme: ThemeConfig;
}

const DETENT_VH: Record<Exclude<SheetDetent, 'minimized'>, number> = {
  peek: 28,
  half: 58,
  full: 91,
};

const LANG_CHIPS: { key: CardLanguageMode; label: string }[] = [
  { key: 'auto', label: 'Auto' },
  { key: 'en', label: 'EN' },
  { key: 'ar', label: 'AR' },
  { key: 'mixed', label: 'Bilingual' },
];

export default function MobilePreviewSheet({
  partnerOne,
  partnerTwo,
  weddingDate,
  location,
  type,
  imageOneUrl,
  imageTwoUrl,
  themeKey,
  onThemeChange,
  cardLang,
  onCardLangChange,
  cardStyle,
  onCardStyleChange,
  portraitShape,
  nameStyle,
  eventTime,
  customQuote,
  showOrnaments,
  highlightField,
  isKeyboardOpen,
  isDownloadingPng,
  isSharingPng,
  onDownloadPng,
  onSharePng,
  onShuffle,
  backdrop,
  onToggleBackdrop,
  isUiAr,
  activeTheme,
}: MobilePreviewSheetProps) {
  const [detent, setDetent] = useState<SheetDetent>('peek');
  const [dragHeightVh, setDragHeightVh] = useState<number | null>(null);
  const [quickTab, setQuickTab] = useState<'none' | 'styles' | 'themes'>('none');
  const [zoom, setZoom] = useState(1);
  const [isFading, setIsFading] = useState(false);

  const dragStartY = useRef(0);
  const dragStartVh = useRef(28);
  const didDrag = useRef(false);
  const pinchStartDist = useRef<number | null>(null);
  const pinchStartZoom = useRef(1);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const lastTapTime = useRef(0);

  useEffect(() => {
    setIsFading(true);
    const t = setTimeout(() => setIsFading(false), 180);
    return () => clearTimeout(t);
  }, [themeKey, cardStyle, cardLang]);

  useEffect(() => {
    if (detent !== 'full') setZoom(1);
  }, [detent]);

  const currentStyleIndex = Math.max(
    0,
    CARD_STYLES.findIndex((s) => s.key === cardStyle)
  );
  const currentStyleObj = CARD_STYLES[currentStyleIndex] || CARD_STYLES[0];

  const stepStyle = (delta: number) => {
    const nextIdx = (currentStyleIndex + delta + CARD_STYLES.length) % CARD_STYLES.length;
    onCardStyleChange(CARD_STYLES[nextIdx].key);
  };

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartY.current = e.clientY;
    dragStartVh.current = detent === 'minimized' ? 14 : DETENT_VH[detent];
    didDrag.current = false;
    setDragHeightVh(dragStartVh.current);
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragHeightVh === null) return;
    const deltaY = dragStartY.current - e.clientY;
    if (Math.abs(deltaY) > 6) didDrag.current = true;
    const deltaVh = (deltaY / window.innerHeight) * 100;
    const nextVh = Math.max(8, Math.min(94, dragStartVh.current + deltaVh));
    setDragHeightVh(nextVh);
  };

  const handleDragEnd = () => {
    if (dragHeightVh === null) return;
    const h = dragHeightVh;
    setDragHeightVh(null);

    if (!didDrag.current) {
      setDetent((prev) =>
        prev === 'peek' ? 'half' : prev === 'half' ? 'full' : 'peek'
      );
      return;
    }

    if (h < 16) {
      setDetent('minimized');
    } else if (h < 42) {
      setDetent('peek');
    } else if (h < 74) {
      setDetent('half');
    } else {
      setDetent('full');
    }
  };

  const handleCardTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && detent === 'full') {
      swipeStart.current = null;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist.current = Math.hypot(dx, dy);
      pinchStartZoom.current = zoom;
    } else if (e.touches.length === 1) {
      if (zoom === 1) {
        swipeStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
      if (detent === 'full') {
        const now = Date.now();
        if (now - lastTapTime.current < 280) {
          setZoom((z) => (z > 1.05 ? 1 : 1.75));
        }
        lastTapTime.current = now;
      }
    }
  };

  const handleCardTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (detent === 'full' && e.touches.length === 2 && pinchStartDist.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const nextZoom = Math.max(1, Math.min(2.5, (dist / pinchStartDist.current) * pinchStartZoom.current));
      setZoom(Number(nextZoom.toFixed(2)));
    }
  };

  const handleCardTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    pinchStartDist.current = null;
    if (swipeStart.current && zoom === 1 && e.changedTouches.length === 1) {
      const dx = e.changedTouches[0].clientX - swipeStart.current.x;
      const dy = e.changedTouches[0].clientY - swipeStart.current.y;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        stepStyle(dx < 0 ? 1 : -1);
      }
    }
    swipeStart.current = null;
  };

  const highlightBadgeText =
    highlightField === 'names'
      ? isUiAr
        ? 'تعديل الأسماء'
        : 'Editing Names'
      : highlightField === 'date'
      ? isUiAr
        ? 'تعديل التاريخ والوقت'
        : 'Editing Date'
      : highlightField === 'location'
      ? isUiAr
        ? 'تعديل المكان'
        : 'Editing Venue'
      : highlightField === 'quote'
      ? isUiAr
        ? 'تعديل الرسالة'
        : 'Editing Note'
      : isUiAr
      ? 'معاينة مباشرة'
      : 'Live Preview';

  const canvasBackdropClass =
    backdrop === 'light'
      ? 'bg-[#f6f3ee]'
      : backdrop === 'dark'
      ? 'bg-[#100e12]'
      : '';

  if (isKeyboardOpen) {
    return (
      <div
        dir={isUiAr ? 'rtl' : 'ltr'}
        className={`lg:hidden fixed top-2 inset-x-3 z-50 rounded-2xl border ${activeTheme.border} ${activeTheme.cardBg} backdrop-blur-xl shadow-2xl px-3 py-2 flex items-center justify-between gap-3 transition-all duration-300`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-9 h-12 rounded-lg overflow-hidden border border-black/10 shrink-0">
            <div className="absolute top-0 left-0 w-[480px] origin-top-left scale-[0.075] pointer-events-none">
              <InvitationCard
                partnerOne={partnerOne}
                partnerTwo={partnerTwo}
                weddingDate={weddingDate}
                location={location}
                type={type}
                imageOneUrl={imageOneUrl}
                imageTwoUrl={imageTwoUrl}
                themeKey={themeKey}
                lang={cardLang}
                cardStyle={cardStyle}
                portraitShape={portraitShape}
                nameStyle={nameStyle}
                eventTime={eventTime}
                customQuote={customQuote}
                showOrnaments={showOrnaments}
                highlightField={highlightField}
              />
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate" style={{ color: activeTheme.accentHex }}>
              {highlightBadgeText}
            </p>
            <p className="text-[11px] opacity-70 truncate" dir="auto">
              {partnerOne || (isUiAr ? 'سارة' : 'Sara')} & {partnerTwo || (isUiAr ? 'عمر' : 'Omar')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (document.activeElement instanceof HTMLElement) {
              document.activeElement.blur();
            }
            setDetent('half');
          }}
          className={`px-3 py-1.5 rounded-full text-[11px] font-semibold shrink-0 cursor-pointer ${activeTheme.buttonBg} ${activeTheme.buttonText}`}
        >
          {isUiAr ? 'عرض الكارت' : 'Expand'}
        </button>
      </div>
    );
  }

  if (detent === 'minimized' && dragHeightVh === null) {
    return (
      <button
        type="button"
        dir={isUiAr ? 'rtl' : 'ltr'}
        onClick={() => setDetent('half')}
        className={`lg:hidden fixed bottom-5 ${
          isUiAr ? 'left-4' : 'right-4'
        } z-50 flex items-center gap-2.5 p-2 pe-4 rounded-full border ${activeTheme.border} ${activeTheme.cardBg} backdrop-blur-xl shadow-2xl transition-transform active:scale-95 cursor-pointer`}
      >
        <div className="relative w-8 h-10 rounded-full overflow-hidden border border-black/15 shrink-0">
          <div className="absolute top-0 left-0 w-[480px] origin-top-left scale-[0.068] pointer-events-none">
            <InvitationCard
              partnerOne={partnerOne}
              partnerTwo={partnerTwo}
              weddingDate={weddingDate}
              location={location}
              type={type}
              imageOneUrl={imageOneUrl}
              imageTwoUrl={imageTwoUrl}
              themeKey={themeKey}
              lang={cardLang}
              cardStyle={cardStyle}
              portraitShape={portraitShape}
              nameStyle={nameStyle}
              eventTime={eventTime}
              customQuote={customQuote}
              showOrnaments={showOrnaments}
            />
          </div>
        </div>
        <span className="text-xs font-semibold" style={{ color: activeTheme.accentHex }}>
          {isUiAr ? 'معاينة الكارت' : 'Preview'}
        </span>
      </button>
    );
  }

  const currentHeightVh =
    dragHeightVh !== null ? dragHeightVh : DETENT_VH[detent as Exclude<SheetDetent, 'minimized'>];

  return (
    <div
      dir={isUiAr ? 'rtl' : 'ltr'}
      style={{ height: `${currentHeightVh}vh` }}
      className={`lg:hidden fixed bottom-0 inset-x-0 z-50 rounded-t-[1.75rem] border-t ${activeTheme.border} ${activeTheme.cardBg} backdrop-blur-2xl shadow-[0_-12px_40px_rgba(0,0,0,0.22)] flex flex-col ${
        dragHeightVh === null ? 'transition-[height] duration-300 ease-out' : ''
      }`}
    >
      {/* Drag Handle & Header */}
      <div
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onPointerCancel={handleDragEnd}
        className="touch-none select-none pt-2.5 pb-2 px-4 flex flex-col items-center gap-2 shrink-0 cursor-grab active:cursor-grabbing"
      >
        <div className="w-10 h-1 rounded-full opacity-35" style={{ backgroundColor: activeTheme.accentHex }} />

        <div className="w-full flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`font-serif italic text-sm font-semibold truncate ${activeTheme.accent}`}>
              {isUiAr ? 'معاينة الكارت' : 'Card Preview'}
            </span>
            <span className="text-[10px] opacity-60 shrink-0">
              {detent === 'peek' ? '28%' : detent === 'half' ? '58%' : 'Full'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={onShuffle}
              className={`w-7 h-7 rounded-full border ${activeTheme.border} flex items-center justify-center text-xs cursor-pointer hover:opacity-80`}
              title={isUiAr ? 'تشكيلة عشوائية' : 'Surprise Me'}
            >
              ✨
            </button>

            <button
              type="button"
              onClick={onToggleBackdrop}
              className={`w-7 h-7 rounded-full border ${activeTheme.border} flex items-center justify-center text-xs cursor-pointer hover:opacity-80`}
              title={isUiAr ? 'تبديل خلفية المعاينة' : 'Toggle Backdrop'}
            >
              {backdrop === 'dark' ? '🌙' : backdrop === 'light' ? '☀️' : '◐'}
            </button>

            <button
              type="button"
              disabled={isSharingPng}
              onClick={onSharePng}
              className={`w-7 h-7 rounded-full border ${activeTheme.border} flex items-center justify-center text-xs cursor-pointer disabled:opacity-50`}
              title={isUiAr ? 'مشاركة الكارت' : 'Share Card'}
            >
              {isSharingPng ? '…' : '↗'}
            </button>

            <button
              type="button"
              disabled={isDownloadingPng}
              onClick={onDownloadPng}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 shadow-sm cursor-pointer disabled:opacity-60 ${activeTheme.buttonBg} ${activeTheme.buttonText}`}
            >
              {isDownloadingPng ? (
                <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>📥</span>
              )}
              <span>PNG</span>
            </button>

            <button
              type="button"
              onClick={() => setDetent('minimized')}
              className={`w-7 h-7 rounded-full border ${activeTheme.border} flex items-center justify-center text-xs opacity-75 cursor-pointer`}
              title={isUiAr ? 'تصغير' : 'Minimize'}
            >
              ⌄
            </button>
          </div>
        </div>
      </div>

      {/* Quick Switchers Bar */}
      <div className={`px-3 pb-2 border-b ${activeTheme.border} shrink-0 space-y-2`}>
        <div className="flex items-center gap-1.5 overflow-x-auto studio-scroll pb-0.5">
          {LANG_CHIPS.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => onCardLangChange(chip.key)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border whitespace-nowrap transition-all cursor-pointer ${
                cardLang === chip.key
                  ? `${activeTheme.buttonBg} ${activeTheme.buttonText} border-transparent`
                  : `${activeTheme.border} opacity-75`
              }`}
            >
              {chip.label}
            </button>
          ))}

          <span className="opacity-25 text-xs px-0.5">|</span>

          <button
            type="button"
            onClick={() => {
              setQuickTab((t) => (t === 'styles' ? 'none' : 'styles'));
              if (detent === 'peek') setDetent('half');
            }}
            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border whitespace-nowrap cursor-pointer ${
              quickTab === 'styles'
                ? `${activeTheme.buttonBg} ${activeTheme.buttonText} border-transparent`
                : `${activeTheme.border} opacity-80`
            }`}
          >
            {isUiAr ? 'التصميم' : 'Style'} ▾
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickTab((t) => (t === 'themes' ? 'none' : 'themes'));
              if (detent === 'peek') setDetent('half');
            }}
            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border whitespace-nowrap cursor-pointer ${
              quickTab === 'themes'
                ? `${activeTheme.buttonBg} ${activeTheme.buttonText} border-transparent`
                : `${activeTheme.border} opacity-80`
            }`}
          >
            {isUiAr ? 'الثيم' : 'Theme'} ▾
          </button>
        </div>

        {/* Quick Styles Carousel */}
        {quickTab === 'styles' && (
          <div className="flex gap-2 overflow-x-auto studio-scroll py-1">
            {CARD_STYLES.map((st) => (
              <button
                key={st.key}
                type="button"
                onClick={() => onCardStyleChange(st.key)}
                className={`shrink-0 flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-all cursor-pointer ${
                  cardStyle === st.key ? 'shadow-md' : `${activeTheme.border} opacity-75`
                }`}
                style={cardStyle === st.key ? { borderColor: activeTheme.accentHex } : undefined}
              >
                <div className="relative w-[68px] h-[90px] rounded-lg overflow-hidden border border-black/10 pointer-events-none">
                  <div className="absolute top-0 left-0 w-[480px] origin-top-left scale-[0.142]">
                    <InvitationCard
                      partnerOne={partnerOne}
                      partnerTwo={partnerTwo}
                      weddingDate={weddingDate}
                      location={location}
                      type={type}
                      themeKey={themeKey}
                      lang={cardLang}
                      cardStyle={st.key}
                      portraitShape={portraitShape}
                      nameStyle={nameStyle}
                      eventTime={eventTime}
                      showOrnaments={showOrnaments}
                    />
                  </div>
                </div>
                <span className="text-[9px] font-semibold truncate max-w-[70px]">
                  {isUiAr ? st.labelAr : st.label}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Quick Themes Strip */}
        {quickTab === 'themes' && (
          <div className="flex gap-2 overflow-x-auto studio-scroll py-1">
            {Object.entries(WEDDING_THEMES).map(([k, t]) => (
              <button
                key={k}
                type="button"
                onClick={() => onThemeChange(k)}
                className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[10px] font-semibold cursor-pointer ${
                  themeKey === k ? 'shadow-sm' : `${activeTheme.border} opacity-80`
                }`}
                style={themeKey === k ? { borderColor: activeTheme.accentHex } : undefined}
              >
                <span className="w-3 h-3 rounded-full border border-black/15" style={{ backgroundColor: t.swatch[0] }} />
                <span className="w-3 h-3 rounded-full border border-black/15" style={{ backgroundColor: t.swatch[2] }} />
                <span>{isUiAr ? t.nameAr : t.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable + Swipeable + Pinch-to-Zoom Card Canvas */}
      <div
        onTouchStart={handleCardTouchStart}
        onTouchMove={handleCardTouchMove}
        onTouchEnd={handleCardTouchEnd}
        className={`flex-1 overflow-y-auto studio-scroll p-3 flex flex-col items-center relative transition-colors duration-300 ${canvasBackdropClass}`}
      >
        {/* Style Counter & Stepper Pill */}
        <div className="flex items-center gap-2 mb-2.5">
          <button
            type="button"
            onClick={() => stepStyle(-1)}
            className={`w-6 h-6 rounded-full border ${activeTheme.border} ${activeTheme.cardBg} flex items-center justify-center text-xs cursor-pointer`}
            aria-label="Previous style"
          >
            {isUiAr ? '›' : '‹'}
          </button>
          <span className={`px-3 py-0.5 rounded-full border ${activeTheme.border} ${activeTheme.cardBg} text-[10px] font-semibold`}>
            {isUiAr ? currentStyleObj.labelAr : currentStyleObj.label} • {currentStyleIndex + 1}/{CARD_STYLES.length}
          </span>
          <button
            type="button"
            onClick={() => stepStyle(1)}
            className={`w-6 h-6 rounded-full border ${activeTheme.border} ${activeTheme.cardBg} flex items-center justify-center text-xs cursor-pointer`}
            aria-label="Next style"
          >
            {isUiAr ? '‹' : '›'}
          </button>
        </div>

        {detent === 'full' && zoom > 1 && (
          <div className="sticky top-1 z-20 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-black/60 text-white mb-2">
            {zoom.toFixed(1)}x • Double-tap to reset
          </div>
        )}

        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
          }}
          className={`w-full max-w-[380px] transition-all duration-200 ${
            isFading ? 'opacity-65 scale-[0.985]' : 'opacity-100 scale-100'
          }`}
        >
          <InvitationCard
            partnerOne={partnerOne}
            partnerTwo={partnerTwo}
            weddingDate={weddingDate}
            location={location}
            type={type}
            imageOneUrl={imageOneUrl}
            imageTwoUrl={imageTwoUrl}
            themeKey={themeKey}
            lang={cardLang}
            cardStyle={cardStyle}
            portraitShape={portraitShape}
            nameStyle={nameStyle}
            eventTime={eventTime}
            customQuote={customQuote}
            showOrnaments={showOrnaments}
            highlightField={highlightField}
          />
        </div>
      </div>
    </div>
  );
}
