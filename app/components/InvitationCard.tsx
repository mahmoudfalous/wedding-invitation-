'use client';

import React, { forwardRef } from 'react';
import { WEDDING_THEMES, ThemeConfig } from '@/app/constants/themes';
import {
  CardLanguageMode,
  CardStyleKey,
  NameFontStyle,
  PortraitShape,
  ResolvedCardLanguage,
  TRANSLATIONS,
  detectCardLanguage,
  formatEventTime,
  formatLocalizedDate,
  getFieldTypography,
  getMonogram,
} from '@/app/lib/i18n';

export type CardHighlightField = 'names' | 'date' | 'location' | 'quote' | null;

export interface InvitationCardProps {
  partnerOne: string;
  partnerTwo: string;
  weddingDate: string;
  location: string;
  locationDetails?: string;
  type?: 'wedding' | 'engagement' | string;
  imageOneUrl?: string | null;
  imageTwoUrl?: string | null;
  themeKey?: string;
  lang?: CardLanguageMode;
  cardStyle?: CardStyleKey;
  portraitShape?: PortraitShape;
  nameStyle?: NameFontStyle;
  eventTime?: string;
  customQuote?: string;
  showOrnaments?: boolean;
  highlightField?: CardHighlightField;
  isExport?: boolean;
  className?: string;
}

export const InvitationCard = React.memo(
  forwardRef<HTMLDivElement, InvitationCardProps>(
    (
      {
        partnerOne,
        partnerTwo,
        weddingDate,
        location,
        locationDetails,
        type = 'wedding',
        imageOneUrl,
        imageTwoUrl,
        themeKey = 'champagne',
        lang = 'auto',
        cardStyle = 'arch',
        portraitShape = 'circle',
        nameStyle = 'classic',
        eventTime = '20:00',
        customQuote = '',
        showOrnaments = true,
        highlightField = null,
        isExport = false,
        className = '',
      },
      ref
    ) => {
      const cleanThemeKey = (themeKey || 'champagne').split(':')[0];
      const theme: ThemeConfig = WEDDING_THEMES[cleanThemeKey] || WEDDING_THEMES.champagne;

      const resolvedLang: ResolvedCardLanguage =
        !lang || lang === 'auto'
          ? detectCardLanguage(partnerOne, partnerTwo, location)
          : lang;

      const isAr = resolvedLang === 'ar';
      const isMixed = resolvedLang === 'mixed';
      const dir: 'ltr' | 'rtl' = isAr ? 'rtl' : 'ltr';
      const isEngagement = type === 'engagement';
      const hasImages = Boolean(imageOneUrl || imageTwoUrl);

      const isPlaceholderP1 = !partnerOne?.trim() || partnerOne === 'Bride';
      const isPlaceholderP2 = !partnerTwo?.trim() || partnerTwo === 'Groom';
      const isPlaceholderLoc = !location?.trim() || location === 'Venue / Location';
      const isPlaceholderDate = !weddingDate?.trim();

      const displayPartnerOne = !isPlaceholderP1
        ? partnerOne
        : isAr || isMixed
        ? 'سارة'
        : 'Sara';
      const displayPartnerTwo = !isPlaceholderP2
        ? partnerTwo
        : isAr
        ? 'عمر'
        : 'Omar';
      const displayLocation = !isPlaceholderLoc
        ? location
        : isAr
        ? 'قصر النيل، القاهرة'
        : isMixed
        ? 'The White Garden • القاهرة'
        : 'The White Garden, Cairo';
      const effectiveDate = !isPlaceholderDate ? weddingDate : '2026-10-24';

      const latinNameClass =
        nameStyle === 'script'
          ? 'font-script font-normal'
          : nameStyle === 'grand'
          ? `${theme.fontTitle} uppercase tracking-[0.08em] font-bold`
          : cardStyle === 'editorial'
          ? `${theme.fontTitle} font-bold tracking-tight`
          : `${theme.fontTitle} font-semibold`;

      const arabicNameClass =
        nameStyle === 'script'
          ? 'font-ruqaa font-bold'
          : 'font-amiri font-bold';

      const p1Typo = getFieldTypography(displayPartnerOne, latinNameClass, arabicNameClass);
      const p2Typo = getFieldTypography(displayPartnerTwo, latinNameClass, arabicNameClass);
      const locTypo = getFieldTypography(
        displayLocation,
        `${theme.fontBody} font-medium`,
        'font-tajawal font-bold'
      );
      const locDetailsTypo = getFieldTypography(locationDetails, `${theme.fontBody}`, 'font-tajawal');
      const quoteTypo = getFieldTypography(customQuote, 'font-serif italic', 'font-amiri arabic-text');

      const tEn = TRANSLATIONS.en;
      const tAr = TRANSLATIONS.ar;
      const formattedEnDate = formatLocalizedDate(effectiveDate, 'en');
      const formattedArDate = formatLocalizedDate(effectiveDate, 'ar');
      const formattedTime = formatEventTime(eventTime, resolvedLang);
      const monogram = getMonogram(displayPartnerOne, displayPartnerTwo);
      const connector = isAr ? 'و' : isMixed ? '♥' : '&';

      const activeHighlight = !isExport ? highlightField : null;
      const highlightBoxStyle = (field: CardHighlightField) =>
        activeHighlight === field
          ? {
              boxShadow: `0 0 0 2px ${theme.accentHex}, 0 0 18px ${theme.glowHex}55`,
              backgroundColor: `${theme.accentHex}12`,
              borderRadius: '1rem',
            }
          : undefined;

      const renderFrameDecoration = () => {
        if (cardStyle === 'minimalLuxe') {
          return (
            <div
              className="absolute inset-4 rounded-[1.25rem] border pointer-events-none"
              style={{ borderColor: `${theme.accentHex}30` }}
            />
          );
        }

        if (cardStyle === 'editorial') {
          return (
            <>
              <div
                className="absolute inset-3 border pointer-events-none"
                style={{ borderColor: `${theme.accentHex}40` }}
              />
              <div
                className="absolute top-3 inset-x-3 h-1 pointer-events-none"
                style={{ backgroundColor: `${theme.accentHex}55` }}
              />
            </>
          );
        }

        if (cardStyle === 'royal') {
          return (
            <>
              <div
                className="absolute inset-3 rounded-2xl border-2 pointer-events-none"
                style={{ borderColor: `${theme.accentHex}55` }}
              />
              <div
                className="absolute inset-[18px] rounded-xl border pointer-events-none"
                style={{ borderColor: `${theme.accentHex}30` }}
              />
              {showOrnaments && (
                <>
                  <div className="absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 pointer-events-none" style={{ borderColor: theme.accentHex }} />
                  <div className="absolute top-4 right-4 w-5 h-5 border-t-2 border-r-2 pointer-events-none" style={{ borderColor: theme.accentHex }} />
                  <div className="absolute bottom-4 left-4 w-5 h-5 border-b-2 border-l-2 pointer-events-none" style={{ borderColor: theme.accentHex }} />
                  <div className="absolute bottom-4 right-4 w-5 h-5 border-b-2 border-r-2 pointer-events-none" style={{ borderColor: theme.accentHex }} />
                </>
              )}
            </>
          );
        }

        if (cardStyle === 'floral') {
          return (
            <>
              <div
                className="absolute inset-3.5 rounded-[1.5rem] border pointer-events-none"
                style={{ borderColor: `${theme.accentHex}35` }}
              />
              {showOrnaments && (
                <>
                  <svg viewBox="0 0 80 80" className="absolute top-3 left-3 w-16 h-16 pointer-events-none opacity-45" style={{ color: theme.accentHex }} fill="none">
                    <path d="M8 70 C10 35 30 12 70 8" stroke="currentColor" strokeWidth="1.2" />
                    <path d="M22 36 C12 28 16 18 28 24" stroke="currentColor" strokeWidth="1" />
                    <path d="M40 20 C34 10 46 6 50 16" stroke="currentColor" strokeWidth="1" />
                    <circle cx="14" cy="52" r="2.2" fill="currentColor" />
                    <circle cx="56" cy="12" r="2.2" fill="currentColor" />
                  </svg>
                  <svg viewBox="0 0 80 80" className="absolute bottom-3 right-3 w-16 h-16 pointer-events-none opacity-45 rotate-180" style={{ color: theme.accentHex }} fill="none">
                    <path d="M8 70 C10 35 30 12 70 8" stroke="currentColor" strokeWidth="1.2" />
                    <path d="M22 36 C12 28 16 18 28 24" stroke="currentColor" strokeWidth="1" />
                    <path d="M40 20 C34 10 46 6 50 16" stroke="currentColor" strokeWidth="1" />
                    <circle cx="14" cy="52" r="2.2" fill="currentColor" />
                    <circle cx="56" cy="12" r="2.2" fill="currentColor" />
                  </svg>
                </>
              )}
            </>
          );
        }

        if (cardStyle === 'polaroid') {
          return (
            <div
              className="absolute inset-3 rounded-[1.5rem] border border-dashed pointer-events-none"
              style={{ borderColor: `${theme.accentHex}40` }}
            />
          );
        }

        if (cardStyle === 'arabesque') {
          return (
            <>
              <div
                className="absolute inset-3 rounded-[1.5rem] border pointer-events-none"
                style={{ borderColor: `${theme.accentHex}45` }}
              />
              {showOrnaments && (
                <svg
                  viewBox="0 0 400 520"
                  preserveAspectRatio="none"
                  className="absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] pointer-events-none opacity-35"
                  style={{ color: theme.accentHex }}
                  fill="none"
                >
                  <path
                    d="M20 500 L20 155 Q20 75 110 48 Q165 32 200 14 Q235 32 290 48 Q380 75 380 155 L380 500 Z"
                    stroke="currentColor"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M32 490 L32 162 Q32 88 115 62 Q168 46 200 28 Q232 46 285 62 Q368 88 368 162 L368 490"
                    stroke="currentColor"
                    strokeWidth="0.6"
                    strokeDasharray="3 3"
                  />
                </svg>
              )}
            </>
          );
        }

        if (cardStyle === 'celestial') {
          return (
            <>
              <div
                className="absolute inset-3 rounded-[1.5rem] border pointer-events-none"
                style={{ borderColor: `${theme.accentHex}35` }}
              />
              {showOrnaments && (
                <svg
                  viewBox="0 0 400 520"
                  preserveAspectRatio="none"
                  className="absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] pointer-events-none opacity-40"
                  style={{ color: theme.accentHex }}
                  fill="none"
                >
                  <circle cx="200" cy="260" r="175" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 5" />
                  <circle cx="72" cy="86" r="1.8" fill="currentColor" />
                  <circle cx="328" cy="86" r="1.8" fill="currentColor" />
                  <circle cx="64" cy="430" r="1.5" fill="currentColor" />
                  <circle cx="336" cy="430" r="1.5" fill="currentColor" />
                </svg>
              )}
            </>
          );
        }

        if (cardStyle === 'glassCard') {
          return (
            <div
              className="absolute inset-4 rounded-[1.5rem] border backdrop-blur-md pointer-events-none shadow-inner"
              style={{
                backgroundColor: theme.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.48)',
                borderColor: `${theme.accentHex}45`,
              }}
            />
          );
        }

        if (cardStyle === 'vintageStamp') {
          return (
            <>
              <div
                className="absolute inset-3 rounded-lg border-2 border-dashed pointer-events-none"
                style={{ borderColor: `${theme.accentHex}55` }}
              />
              <div
                className="absolute inset-[18px] rounded-md border pointer-events-none"
                style={{ borderColor: `${theme.accentHex}28` }}
              />
            </>
          );
        }

        if (cardStyle === 'splitFrame') {
          return (
            <>
              <div
                className="absolute inset-x-0 top-0 h-[34%] pointer-events-none"
                style={{ backgroundColor: theme.sectionHighlightBg, opacity: 0.65 }}
              />
              <div
                className="absolute inset-3 rounded-[1.5rem] border pointer-events-none"
                style={{ borderColor: `${theme.accentHex}38` }}
              />
            </>
          );
        }

        if (cardStyle === 'ribbonFrame') {
          return (
            <>
              <div
                className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-12 pointer-events-none opacity-12"
                style={{ backgroundColor: theme.accentHex }}
              />
              <div
                className="absolute inset-3 rounded-[1.5rem] border pointer-events-none"
                style={{ borderColor: `${theme.accentHex}40` }}
              />
            </>
          );
        }

        // Default: 'arch'
        return (
          <>
            <div
              className="absolute inset-3 rounded-[1.5rem] border pointer-events-none"
              style={{ borderColor: `${theme.accentHex}38` }}
            />
            <div
              className="absolute inset-[18px] rounded-[1.25rem] border pointer-events-none"
              style={{ borderColor: `${theme.accentHex}1c` }}
            />
            {showOrnaments && (
              <svg
                viewBox="0 0 400 520"
                preserveAspectRatio="none"
                className="absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] pointer-events-none opacity-28"
                style={{ color: theme.accentHex }}
                fill="none"
              >
                <path
                  d="M24 500 L24 140 C24 62 96 20 200 20 C304 20 376 62 376 140 L376 500"
                  stroke="currentColor"
                  strokeWidth="0.9"
                />
                <circle cx="200" cy="20" r="3" fill="currentColor" />
              </svg>
            )}
          </>
        );
      };

      const renderPortraits = () => {
        if (!hasImages) return null;

        if (cardStyle === 'polaroid') {
          return (
            <div className="mt-6 flex justify-center items-center gap-4 z-10">
              {imageOneUrl && (
                <div className="bg-white p-1.5 pb-4 rounded-sm shadow-xl -rotate-3 border border-black/10 w-20 sm:w-24">
                  <img
                    src={imageOneUrl}
                    alt={displayPartnerOne}
                    className="w-full aspect-square object-cover"
                    crossOrigin={imageOneUrl.startsWith('http') ? 'anonymous' : undefined}
                  />
                </div>
              )}
              {imageTwoUrl && (
                <div className="bg-white p-1.5 pb-4 rounded-sm shadow-xl rotate-3 border border-black/10 w-20 sm:w-24">
                  <img
                    src={imageTwoUrl}
                    alt={displayPartnerTwo}
                    className="w-full aspect-square object-cover"
                    crossOrigin={imageTwoUrl.startsWith('http') ? 'anonymous' : undefined}
                  />
                </div>
              )}
            </div>
          );
        }

        const effectiveShape =
          portraitShape !== 'circle'
            ? portraitShape
            : cardStyle === 'editorial' || cardStyle === 'arabesque'
            ? 'arch'
            : 'circle';

        const frameShapeClass =
          effectiveShape === 'arch'
            ? 'w-20 h-24 sm:w-24 sm:h-28 rounded-t-full rounded-b-lg'
            : effectiveShape === 'square'
            ? 'w-20 h-20 sm:w-24 sm:h-24 rounded-2xl'
            : 'w-20 h-20 sm:w-24 sm:h-24 rounded-full';

        const imgShapeClass =
          effectiveShape === 'arch'
            ? 'rounded-t-full rounded-b-md'
            : effectiveShape === 'square'
            ? 'rounded-xl'
            : 'rounded-full';

        const overlapClass = effectiveShape === 'circle' ? '-ms-3' : 'ms-3';

        return (
          <div className="mt-6 flex justify-center items-center z-10">
            {imageOneUrl && (
              <div
                className={`relative overflow-hidden border-2 shadow-xl p-0.5 ${frameShapeClass} ${theme.cardBg}`}
                style={{ borderColor: theme.accentHex }}
              >
                <img
                  src={imageOneUrl}
                  alt={displayPartnerOne}
                  className={`w-full h-full object-cover ${imgShapeClass}`}
                  crossOrigin={imageOneUrl.startsWith('http') ? 'anonymous' : undefined}
                />
              </div>
            )}
            {imageTwoUrl && (
              <div
                className={`relative overflow-hidden border-2 shadow-xl p-0.5 ${frameShapeClass} ${
                  imageOneUrl ? overlapClass : ''
                } ${theme.cardBg}`}
                style={{ borderColor: theme.accentHex }}
              >
                <img
                  src={imageTwoUrl}
                  alt={displayPartnerTwo}
                  className={`w-full h-full object-cover ${imgShapeClass}`}
                  crossOrigin={imageTwoUrl.startsWith('http') ? 'anonymous' : undefined}
                />
              </div>
            )}
          </div>
        );
      };

      const showTopCrest =
        cardStyle === 'royal' ||
        cardStyle === 'minimalLuxe' ||
        cardStyle === 'ribbonFrame' ||
        cardStyle === 'vintageStamp';

      return (
        <div
          ref={ref}
          id="invitation-card-export"
          dir={dir}
          className={`relative w-full max-w-full sm:max-w-[480px] mx-auto overflow-hidden transition-all duration-300 ${
            cardStyle === 'editorial' || cardStyle === 'vintageStamp' ? 'rounded-xl' : 'rounded-[2rem]'
          } border shadow-2xl px-6 py-8 sm:px-9 sm:py-10 flex flex-col justify-between items-center text-center ${
            theme.bg
          } ${theme.text} ${theme.border} ${className}`}
          style={{
            minHeight: hasImages ? '620px' : '500px',
            backgroundImage: theme.gradientCss,
          }}
        >
          {renderFrameDecoration()}

          {showOrnaments && cardStyle !== 'floral' && cardStyle !== 'minimalLuxe' && (
            <>
              <span className="absolute top-6 left-6 text-[10px] opacity-60 pointer-events-none select-none" style={{ color: theme.accentHex }}>
                ✦
              </span>
              <span className="absolute top-6 right-6 text-[10px] opacity-60 pointer-events-none select-none" style={{ color: theme.accentHex }}>
                ✦
              </span>
              <span className="absolute bottom-6 left-6 text-[10px] opacity-60 pointer-events-none select-none" style={{ color: theme.accentHex }}>
                ✦
              </span>
              <span className="absolute bottom-6 right-6 text-[10px] opacity-60 pointer-events-none select-none" style={{ color: theme.accentHex }}>
                ✦
              </span>
            </>
          )}

          {/* Header Section */}
          <div className="relative z-10 mt-2 flex flex-col items-center gap-1.5 w-full">
            {showTopCrest && (
              <div
                className="w-11 h-11 rounded-full border flex items-center justify-center mb-1.5 text-xs font-bold shadow-xs"
                style={{ borderColor: `${theme.accentHex}66`, color: theme.accentHex }}
              >
                <span className={monogram.hasAnyArabic ? 'font-amiri arabic-text' : 'font-serif italic'}>
                  {monogram.first}
                  <span className="mx-0.5 opacity-70">{monogram.connector}</span>
                  {monogram.second}
                </span>
              </div>
            )}

            {isMixed ? (
              <>
                <span dir="rtl" className="font-tajawal arabic-text text-[11px] font-semibold opacity-90" style={{ color: theme.accentHex }}>
                  {isEngagement ? tAr.cardHeaderEngagement : tAr.cardHeaderWedding}
                </span>
                <span dir="ltr" className={`text-[10px] tracking-[0.26em] uppercase opacity-80 ${theme.fontBody}`} style={{ color: theme.accentHex }}>
                  {isEngagement ? tEn.cardHeaderEngagement : tEn.cardHeaderWedding}
                </span>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <span dir="rtl" className="font-amiri arabic-text text-sm font-bold opacity-95">
                    {isEngagement ? tAr.cardTitleEngagement : tAr.cardTitleWedding}
                  </span>
                  <span className="opacity-40 text-xs">•</span>
                  <span dir="ltr" className={`text-[11px] tracking-[0.22em] uppercase opacity-80 ${theme.fontBody}`}>
                    {isEngagement ? tEn.cardTitleEngagement : tEn.cardTitleWedding}
                  </span>
                </div>
              </>
            ) : isAr ? (
              <>
                <span className="font-tajawal arabic-text text-xs font-semibold" style={{ color: theme.accentHex }}>
                  {isEngagement ? tAr.cardHeaderEngagement : tAr.cardHeaderWedding}
                </span>
                <h3 className="font-amiri arabic-text text-base sm:text-lg font-bold opacity-90">
                  {isEngagement ? tAr.cardTitleEngagement : tAr.cardTitleWedding}
                </h3>
              </>
            ) : (
              <>
                <span className={`text-[10px] sm:text-[11px] tracking-[0.3em] uppercase ${theme.fontBody}`} style={{ color: theme.accentHex }}>
                  {isEngagement ? tEn.cardHeaderEngagement : tEn.cardHeaderWedding}
                </span>
                <h3 className={`text-xs sm:text-sm tracking-[0.25em] uppercase font-light opacity-90 ${theme.fontBody}`}>
                  {isEngagement ? tEn.cardTitleEngagement : tEn.cardTitleWedding}
                </h3>
              </>
            )}

            <div className="flex items-center gap-2.5 my-1 opacity-55">
              <span className="w-10 h-px" style={{ backgroundColor: theme.accentHex }} />
              <span className="text-[10px]" style={{ color: theme.accentHex }}>
                {cardStyle === 'celestial' ? '☽' : cardStyle === 'royal' || cardStyle === 'arabesque' ? '❖' : '❦'}
              </span>
              <span className="w-10 h-px" style={{ backgroundColor: theme.accentHex }} />
            </div>
          </div>

          {/* Couple Names & Portraits Section */}
          <div className="relative z-10 my-auto flex flex-col items-center justify-center w-full px-2 py-3">
            <div
              className="flex flex-col items-center w-full px-3 py-1.5 transition-all duration-300"
              style={highlightBoxStyle('names')}
            >
              <h1
                className={`${
                  nameStyle === 'script'
                    ? 'text-4xl sm:text-5xl'
                    : cardStyle === 'editorial' || nameStyle === 'grand'
                    ? 'text-4xl sm:text-5xl'
                    : 'text-3xl sm:text-4xl md:text-[2.75rem]'
                } leading-[1.25] py-0.5 bidi-isolate ${isPlaceholderP1 ? 'opacity-55' : ''} ${p1Typo.className}`}
              >
                <bdi dir={p1Typo.dir}>{displayPartnerOne}</bdi>
              </h1>

              <div className="my-2 flex items-center justify-center gap-4 w-full">
                <span className="w-12 h-px opacity-35" style={{ backgroundColor: theme.accentHex }} />
                <span
                  className={`text-xl sm:text-2xl ${
                    connector === 'و' ? 'font-amiri arabic-text font-bold' : 'font-script'
                  }`}
                  style={{ color: theme.accentHex }}
                >
                  {connector}
                </span>
                <span className="w-12 h-px opacity-35" style={{ backgroundColor: theme.accentHex }} />
              </div>

              <h1
                className={`${
                  nameStyle === 'script'
                    ? 'text-4xl sm:text-5xl'
                    : cardStyle === 'editorial' || nameStyle === 'grand'
                    ? 'text-4xl sm:text-5xl'
                    : 'text-3xl sm:text-4xl md:text-[2.75rem]'
                } leading-[1.25] py-0.5 bidi-isolate ${isPlaceholderP2 ? 'opacity-55' : ''} ${p2Typo.className}`}
              >
                <bdi dir={p2Typo.dir}>{displayPartnerTwo}</bdi>
              </h1>
            </div>

            {customQuote && (
              <p
                className={`mt-3 text-xs sm:text-sm opacity-85 max-w-[330px] leading-relaxed line-clamp-3 px-3 py-1 transition-all duration-300 bidi-isolate ${quoteTypo.className}`}
                style={{ color: theme.accentHex, ...highlightBoxStyle('quote') }}
              >
                <bdi dir={quoteTypo.dir}>{customQuote}</bdi>
              </p>
            )}

            {renderPortraits()}
          </div>

          {/* Date, Time & Venue Footer */}
          <div
            className="relative z-10 mb-1 w-full pt-5 border-t flex flex-col items-center gap-2.5"
            style={{ borderColor: `${theme.accentHex}30` }}
          >
            <div
              className={`flex flex-col items-center gap-2 px-3 py-1.5 transition-all duration-300 ${
                isPlaceholderDate ? 'opacity-60' : ''
              }`}
              style={highlightBoxStyle('date')}
            >
              {isMixed ? (
                <div className="flex flex-col items-center gap-1">
                  <div dir="rtl" className="font-tajawal arabic-text text-sm sm:text-base font-bold">
                    {formattedArDate}
                  </div>
                  <div dir="ltr" className={`text-xs sm:text-sm tracking-[0.14em] uppercase opacity-80 ${theme.fontBody}`}>
                    {formattedEnDate}
                  </div>
                </div>
              ) : (
                <div
                  className={
                    isAr
                      ? 'font-tajawal arabic-text text-sm sm:text-base font-bold'
                      : `text-xs sm:text-sm tracking-[0.18em] uppercase font-medium ${theme.fontBody}`
                  }
                >
                  {isAr ? formattedArDate : formattedEnDate}
                </div>
              )}

              {/* Time Pill */}
              <div className="flex items-center justify-center">
                <span
                  className={`px-4 py-1 rounded-full border text-xs font-semibold shadow-sm ${theme.cardBg} ${
                    isAr ? 'font-tajawal arabic-text' : isMixed ? 'font-tajawal' : theme.fontBody
                  }`}
                  style={{
                    borderColor: `${theme.accentHex}55`,
                    color: theme.accentHex,
                  }}
                >
                  {formattedTime}
                </span>
              </div>
            </div>

            {/* Venue / Location */}
            {displayLocation && (
              <div
                className={`mt-1 flex flex-col items-center gap-0.5 max-w-[92%] px-3 py-1 transition-all duration-300 ${
                  isPlaceholderLoc ? 'opacity-55' : ''
                }`}
                style={highlightBoxStyle('location')}
              >
                {isMixed ? (
                  <span className="text-[10px] opacity-80 font-tajawal arabic-text" style={{ color: theme.accentHex }}>
                    {tAr.cardVenueLabel} • {tEn.cardVenueLabel}
                  </span>
                ) : (
                  <span
                    className={
                      isAr
                        ? 'text-[11px] font-tajawal arabic-text font-bold opacity-85'
                        : `text-[10px] uppercase tracking-[0.28em] opacity-80 ${theme.fontBody}`
                    }
                    style={{ color: theme.accentHex }}
                  >
                    {isAr ? tAr.cardVenueLabel : tEn.cardVenueLabel}
                  </span>
                )}

                <span className={`text-sm sm:text-base bidi-isolate ${locTypo.className}`}>
                  <bdi dir={locTypo.dir}>{displayLocation}</bdi>
                </span>

                {locationDetails && (
                  <span className={`text-xs opacity-75 max-w-[300px] line-clamp-1 bidi-isolate ${locDetailsTypo.className}`}>
                    <bdi dir={locDetailsTypo.dir}>{locationDetails}</bdi>
                  </span>
                )}
              </div>
            )}

            <div
              className={`text-[9px] opacity-45 mt-3 ${
                isAr ? 'font-tajawal arabic-text font-medium' : `tracking-[0.28em] uppercase ${theme.fontBody}`
              }`}
            >
              {isAr ? tAr.cardFooter : tEn.cardFooter}
            </div>
          </div>
        </div>
      );
    }
  )
);

InvitationCard.displayName = 'InvitationCard';

export default InvitationCard;
