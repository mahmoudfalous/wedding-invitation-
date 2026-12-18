'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ThemeConfig } from '@/app/constants/themes';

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

export default function DressCodeSection({ wedding, theme, langConfig }: Props) {
  const { isAr, dir, fontTitle, fontBody, t } = langConfig;
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wrapperRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.dc-reveal',
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.dc-reveal',
            start: 'top 84%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.dc-swatch',
        { opacity: 0, scale: 0.5, y: 16 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'back.out(1.8)',
          scrollTrigger: {
            trigger: '.dc-swatches',
            start: 'top 86%',
            once: true,
          },
        }
      );

      gsap.to('.dc-swatch-circle', {
        y: -5,
        duration: 2.2,
        stagger: { each: 0.16, repeat: -1, yoyo: true },
        ease: 'sine.inOut',
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  if (!wedding.dress_code || wedding.dress_code.length === 0) return null;

  return (
    <div id="section-dresscode" ref={wrapperRef}>
      <section dir={dir} className="py-20 px-6 max-w-3xl mx-auto text-center relative">
        <div className="dc-reveal">
          <div className="text-lg opacity-50 mb-5" style={{ color: theme.accentHex }}>
            ✦
          </div>

          <h2 className={`text-3xl sm:text-5xl mb-5 font-light ${fontTitle}`} style={{ color: theme.accentHex }}>
            {t.dressCode}
          </h2>
          <p className={`text-base sm:text-lg leading-relaxed opacity-85 px-4 mb-8 ${fontBody}`}>
            {t.dressCodeDesc}
          </p>

          <div className="dc-swatches flex justify-center gap-5 sm:gap-7 flex-wrap mt-6">
            {wedding.dress_code.map((color: string, i: number) => (
              <div key={i} className="dc-swatch flex flex-col items-center gap-2.5 group">
                <div
                  className="dc-swatch-circle p-1 rounded-full border shadow-lg transition-transform duration-300 group-hover:scale-115"
                  style={{ borderColor: `${theme.accentHex}55` }}
                >
                  <div
                    className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border"
                    style={{ backgroundColor: color, borderColor: theme.surfaceHex }}
                  />
                </div>
                <span className="text-[10px] uppercase opacity-65 tracking-wider font-mono font-semibold">
                  {color}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section dir={dir} className="pb-12 pt-2 px-6 max-w-xl mx-auto text-center pointer-events-none">
        <div className="dc-reveal flex flex-col items-center gap-3 opacity-75">
          <p className={`text-base sm:text-xl ${isAr ? 'font-amiri arabic-text' : 'font-serif italic'} ${theme.mutedText}`}>
            {t.quote4}
          </p>
          <div className="w-1.5 h-1.5 rounded-full opacity-60" style={{ backgroundColor: theme.accentHex }} />
        </div>
      </section>
    </div>
  );
}
