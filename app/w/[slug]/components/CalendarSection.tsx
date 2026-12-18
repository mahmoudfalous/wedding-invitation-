'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ThemeConfig } from '@/app/constants/themes';
import { formatLocalizedDate } from '@/app/lib/i18n';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  theme: ThemeConfig;
  monthName: string;
  yearText: string;
  daysAround: { dayNum: number; isTarget: boolean }[];
  dayName: string;
  weddingDate: Date;
  langConfig: {
    lang: 'en' | 'ar';
    isAr: boolean;
    dir: 'ltr' | 'rtl';
    fontTitle: string;
    fontBody: string;
    t: Record<string, string>;
  };
}

export default function CalendarSection({
  theme,
  monthName,
  yearText,
  daysAround,
  weddingDate,
  langConfig,
}: Props) {
  const { lang, isAr, dir, fontTitle, fontBody, t } = langConfig;
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapperRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.cal-reveal',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.cal-reveal',
            start: 'top 84%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.cal-day-item',
        { opacity: 0, rotateY: 75, y: 14 },
        {
          opacity: 1,
          rotateY: 0,
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'back.out(1.4)',
          scrollTrigger: {
            trigger: '.cal-days-row',
            start: 'top 86%',
            once: true,
          },
        }
      );

      gsap.to('.cal-heart', {
        scale: 1.09,
        duration: 1.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.fromTo(
        '.cal-ripple',
        { scale: 0.9, opacity: 0.7 },
        {
          scale: 1.75,
          opacity: 0,
          duration: 2.2,
          stagger: 0.65,
          repeat: -1,
          ease: 'power2.out',
        }
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const formattedFullDate = formatLocalizedDate(weddingDate, lang);

  // Google Calendar link
  const y = weddingDate.getFullYear();
  const m = String(weddingDate.getMonth() + 1).padStart(2, '0');
  const d = String(weddingDate.getDate()).padStart(2, '0');
  const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    t.saveTheDate
  )}&dates=${y}${m}${d}T170000Z/${y}${m}${d}T220000Z`;

  return (
    <div id="section-calendar" ref={wrapperRef}>
      <section dir={dir} className="py-20 px-6 relative max-w-2xl mx-auto text-center">
        <div className={`cal-reveal rounded-[2rem] border ${theme.border} ${theme.cardBg} shadow-xl py-12 px-6 sm:px-10`}>
          <div className="text-lg opacity-55 mb-4" style={{ color: theme.accentHex }}>
            ✦
          </div>

          <h2
            className={`text-4xl sm:text-6xl font-semibold ${
              isAr ? 'font-amiri arabic-text' : `${fontTitle} uppercase tracking-[0.14em]`
            }`}
          >
            {monthName}
          </h2>
          <p className={`text-xl sm:text-2xl mt-2 opacity-75 ${theme.fontTitle}`}>{yearText}</p>

          <div className="flex justify-center items-center gap-3 my-8 opacity-80">
            <div className="w-12 h-px" style={{ backgroundColor: theme.accentHex }} />
            <span
              className={`text-xs ${
                isAr ? 'font-tajawal arabic-text font-semibold' : `tracking-[0.25em] uppercase ${fontBody}`
              }`}
              style={{ color: theme.accentHex }}
            >
              {t.saveTheDate}
            </span>
            <div className="w-12 h-px" style={{ backgroundColor: theme.accentHex }} />
          </div>

          <div
            dir="ltr"
            style={{ perspective: '900px' }}
            className="cal-days-row flex justify-center items-center gap-4 sm:gap-8 my-10 text-3xl sm:text-5xl font-light"
          >
            {daysAround.map((day, index) => (
              <div
                key={index}
                className={`cal-day-item ${
                  day.isTarget ? 'relative flex items-center justify-center scale-125 mx-2' : 'opacity-65'
                }`}
              >
                {day.isTarget ? (
                  <div className="cal-heart relative flex items-center justify-center">
                    <span
                      className="cal-ripple absolute inset-0 rounded-full border pointer-events-none"
                      style={{ borderColor: theme.accentHex }}
                    />
                    <span
                      className="cal-ripple absolute inset-0 rounded-full border pointer-events-none"
                      style={{ borderColor: theme.accentHex }}
                    />
                    <svg
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-md"
                      style={{ color: theme.accentHex }}
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    <span className="absolute text-white text-xl sm:text-2xl z-10 font-bold">
                      {day.dayNum}
                    </span>
                  </div>
                ) : (
                  <span className={theme.fontTitle}>{day.dayNum}</span>
                )}
              </div>
            ))}
          </div>

          <p className={`text-xl sm:text-3xl mb-7 ${isAr ? 'font-amiri arabic-text font-bold' : `${fontTitle} italic`}`}>
            {formattedFullDate}
          </p>

          <a
            href={gcalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full border ${theme.border} text-xs font-semibold hover:scale-105 transition-transform ${
              isAr ? 'font-tajawal arabic-text' : 'uppercase tracking-wider'
            }`}
            style={{ color: theme.accentHex }}
          >
            <span>📅</span>
            <span>{isAr ? 'أضف إلى التقويم' : 'Add to Calendar'}</span>
          </a>
        </div>
      </section>

      <section dir={dir} className="pb-12 pt-2 px-6 max-w-xl mx-auto text-center pointer-events-none">
        <div className="cal-reveal flex flex-col items-center gap-3 opacity-75">
          <p className={`text-base sm:text-xl ${isAr ? 'font-amiri arabic-text' : 'font-serif italic'} ${theme.mutedText}`}>
            {t.quote2}
          </p>
          <div className="w-1.5 h-1.5 rounded-full opacity-60" style={{ backgroundColor: theme.accentHex }} />
        </div>
      </section>
    </div>
  );
}
