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

export default function LocationSection({ wedding, theme, langConfig }: Props) {
  const { isAr, dir, fontTitle, fontBody, t } = langConfig;
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapperRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to('.loc-pin-float', {
        y: -6,
        duration: 1.8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.fromTo(
        '.loc-reveal',
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 1.0,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.loc-reveal',
            start: 'top 84%',
            once: true,
          },
        }
      );

      const mapBox = wrapperRef.current?.querySelector('.loc-map-frame');
      if (mapBox) {
        gsap.fromTo(
          mapBox,
          { clipPath: 'inset(12% 0% 12% 0% round 2rem)', opacity: 0.4, scale: 1.04 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 2rem)',
            opacity: 1,
            scale: 1,
            duration: 1.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: mapBox,
              start: 'top 86%',
              once: true,
            },
          }
        );
      }
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const locTypo = getFieldTypography(wedding.location, `${theme.fontTitle} italic`, 'font-amiri font-bold');

  return (
    <div id="section-location" ref={wrapperRef}>
      <section dir={dir} className="py-20 px-6 max-w-3xl mx-auto text-center relative">
        <div className="loc-reveal">
          <div className="loc-pin-float inline-flex items-center justify-center w-11 h-11 rounded-full border mb-5 shadow-sm" style={{ borderColor: `${theme.accentHex}55`, color: theme.accentHex }}>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>

          <h2 className={`text-3xl sm:text-5xl mb-4 font-light ${fontTitle}`} style={{ color: theme.accentHex }}>
            {t.location}
          </h2>

          <p className={`text-2xl sm:text-3xl mb-5 bidi-isolate ${locTypo.className}`}>
            <bdi dir={locTypo.dir}>{wedding.location}</bdi>
          </p>

          <p className={`text-base sm:text-lg leading-relaxed opacity-80 px-4 mb-8 ${fontBody}`}>
            {t.venueDesc}
          </p>

          {wedding.location_url && (
            <div className="mb-10">
              <a
                href={wedding.location_url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-8 py-3.5 rounded-full ${theme.buttonBg} ${theme.buttonText} transition-all hover:scale-105 hover:-translate-y-0.5 text-xs sm:text-sm shadow-xl font-semibold ${
                  isAr ? 'font-tajawal arabic-text' : 'tracking-[0.14em] uppercase'
                }`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                {t.viewOnMap}
              </a>
            </div>
          )}

          {wedding.location_url && (
            <div
              className={`loc-map-frame w-full aspect-[4/3] sm:aspect-video rounded-[2rem] overflow-hidden shadow-2xl relative border-2 ${theme.border}`}
            >
              <iframe
                src={(() => {
                  let q = wedding.location;
                  let ftid = '';
                  const resolvedUrl = wedding.resolved_location_url || wedding.location_url;

                  if (resolvedUrl) {
                    const ftidMatch = resolvedUrl.match(/[?&]ftid=([^&]+)/);
                    if (ftidMatch && ftidMatch[1]) {
                      try {
                        ftid = decodeURIComponent(ftidMatch[1]);
                      } catch {
                        ftid = ftidMatch[1];
                      }
                    }

                    if (resolvedUrl.includes('query=')) {
                      const m = resolvedUrl.match(/query=([^&]+)/);
                      if (m && m[1]) {
                        try {
                          q = decodeURIComponent(m[1]);
                        } catch {
                          q = m[1];
                        }
                      }
                    } else if (resolvedUrl.includes('q=')) {
                      const m = resolvedUrl.match(/q=([^&]+)/);
                      if (m && m[1]) {
                        try {
                          q = decodeURIComponent(m[1]);
                        } catch {
                          q = m[1];
                        }
                      }
                    } else {
                      const atCoordMatch = resolvedUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
                      if (atCoordMatch) {
                        q = `${atCoordMatch[1]},${atCoordMatch[2]}`;
                      } else {
                        q = wedding.location;
                      }
                    }
                  }

                  let embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
                    q
                  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
                  if (ftid) {
                    embedUrl += `&ftid=${ftid}`;
                  }
                  return embedUrl;
                })()}
                className="w-full h-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </section>

      <section dir={dir} className="pb-12 pt-2 px-6 max-w-xl mx-auto text-center pointer-events-none">
        <div className="loc-reveal flex flex-col items-center gap-3 opacity-75">
          <p className={`text-base sm:text-xl ${isAr ? 'font-amiri arabic-text' : 'font-serif italic'} ${theme.mutedText}`}>
            {t.quote3}
          </p>
          <div className="w-1.5 h-1.5 rounded-full opacity-60" style={{ backgroundColor: theme.accentHex }} />
        </div>
      </section>
    </div>
  );
}
