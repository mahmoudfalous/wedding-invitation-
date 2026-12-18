'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ThemeConfig } from '@/app/constants/themes';
import { getFieldTypography } from '@/app/lib/i18n';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  wedding: any;
  theme: ThemeConfig;
  langConfig: {
    lang: 'en' | 'ar';
    isAr: boolean;
    dir: 'ltr' | 'rtl';
    fontTitle: string;
    fontBody: string;
    t: Record<string, string>;
  };
}

export default function WelcomeSection({ wedding, theme, langConfig }: Props) {
  const { isAr, dir, fontTitle, t } = langConfig;
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapperRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.welcome-rule',
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.welcome-rule',
            start: 'top 86%',
            once: true,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>('.welcome-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 34 },
          {
            opacity: 1,
            y: 0,
            duration: 1.0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });

      gsap.fromTo(
        '.welcome-quote-drift',
        { y: 14 },
        {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: '.welcome-quote-drift',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.1,
          },
        }
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const messageText = wedding.message
    ? wedding.message
    : wedding.type === 'engagement'
    ? t.defaultEngagementMsg
    : t.defaultWeddingMsg;

  const msgTypo = getFieldTypography(
    messageText,
    `${theme.fontTitle} italic`,
    'font-amiri arabic-text'
  );

  return (
    <div id="section-welcome" ref={wrapperRef}>
      <section dir={dir} className="py-20 px-6 max-w-2xl mx-auto text-center relative">
        <div className={`welcome-reveal relative p-8 sm:p-12 rounded-[2rem] border ${theme.border} ${theme.cardBg} shadow-lg`}>
          <span className="absolute top-5 left-5 text-[10px] opacity-45" style={{ color: theme.accentHex }}>✦</span>
          <span className="absolute top-5 right-5 text-[10px] opacity-45" style={{ color: theme.accentHex }}>✦</span>
          <span className="absolute bottom-5 left-5 text-[10px] opacity-45" style={{ color: theme.accentHex }}>✦</span>
          <span className="absolute bottom-5 right-5 text-[10px] opacity-45" style={{ color: theme.accentHex }}>✦</span>

          <div className="flex justify-center items-center gap-4 mb-7 opacity-65">
            <div className="welcome-rule w-16 h-px origin-right" style={{ backgroundColor: theme.accentHex }} />
            <span className="text-lg" style={{ color: theme.accentHex }}>
              ❦
            </span>
            <div className="welcome-rule w-16 h-px origin-left" style={{ backgroundColor: theme.accentHex }} />
          </div>

          <h2 className={`text-3xl sm:text-5xl mb-7 font-light ${fontTitle}`} style={{ color: theme.accentHex }}>
            {t.dearGuests}
          </h2>

          <p className={`text-lg sm:text-2xl leading-relaxed opacity-90 px-1 sm:px-4 whitespace-pre-wrap bidi-isolate ${msgTypo.className}`}>
            <bdi dir={msgTypo.dir}>{messageText}</bdi>
          </p>
        </div>
      </section>

      <section dir={dir} className="pb-12 pt-2 px-6 max-w-xl mx-auto text-center pointer-events-none">
        <div className="welcome-quote-drift flex flex-col items-center gap-3 opacity-75">
          <p className={`text-base sm:text-xl ${isAr ? 'font-amiri arabic-text' : 'font-serif italic'} ${theme.mutedText}`}>
            {t.quote1}
          </p>
          <div className="w-1.5 h-1.5 rounded-full opacity-60" style={{ backgroundColor: theme.accentHex }} />
        </div>
      </section>
    </div>
  );
}
