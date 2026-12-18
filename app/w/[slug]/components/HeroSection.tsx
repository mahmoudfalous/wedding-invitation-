'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ThemeConfig } from '@/app/constants/themes';
import { getFieldTypography, getMonogram, hasArabic } from '@/app/lib/i18n';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  wedding: any;
  theme: ThemeConfig;
  timeLeft: { days: number; hours: number; minutes: number };
  brideImg: string | null;
  groomImg: string | null;
  langConfig: {
    lang: 'en' | 'ar';
    isAr: boolean;
    dir: 'ltr' | 'rtl';
    fontTitle: string;
    fontBody: string;
    t: Record<string, string>;
  };
}

export default function HeroSection({
  wedding,
  theme,
  timeLeft,
  brideImg,
  groomImg,
  langConfig,
}: Props) {
  const { isAr, dir, fontTitle, fontBody, t } = langConfig;
  const sectionRef = useRef<HTMLElement>(null);
  const [displayCounts, setDisplayCounts] = useState({
    days: timeLeft.days,
    hours: timeLeft.hours,
    minutes: timeLeft.minutes,
  });

  const hasBothPhotos = Boolean(brideImg && groomImg);
  const hasAnyPhoto = Boolean(brideImg || groomImg);
  const singlePhoto = brideImg || groomImg;

  useEffect(() => {
    setDisplayCounts(timeLeft);
  }, [timeLeft.days, timeLeft.hours, timeLeft.minutes]);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('.hero-stagger', {
        opacity: 0,
        y: 30,
        duration: 0.9,
        stagger: 0.12,
      });

      if (hasAnyPhoto) {
        tl.fromTo(
          '.hero-portrait-frame',
          { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 1rem 1rem)', opacity: 0.2 },
          {
            clipPath: 'inset(0% 0% 0% 0% round 999px 999px 1rem 1rem)',
            opacity: 1,
            duration: 1.25,
            stagger: 0.18,
            ease: 'power3.out',
          },
          0.25
        );

        tl.fromTo(
          '.hero-portrait-img',
          { scale: 1.18 },
          { scale: 1, duration: 1.4, stagger: 0.18, ease: 'power3.out' },
          0.25
        );

        gsap.to('.hero-float-1', {
          y: -10,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        gsap.to('.hero-float-2', {
          y: 10,
          duration: 3.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 0.4,
        });

        gsap.to('.hero-parallax-1', {
          y: -26,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.2,
          },
        });

        gsap.to('.hero-parallax-2', {
          y: 22,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      } else {
        // Photo-free Couture Monogram Crest animations
        gsap.to('.hero-crest-float', {
          y: -8,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        gsap.to('.hero-crest-halo', {
          rotation: 360,
          duration: 28,
          repeat: -1,
          ease: 'none',
        });
      }

      // Numeric count-up animation on entrance
      const proxy = { days: 0, hours: 0, minutes: 0 };
      gsap.to(proxy, {
        days: timeLeft.days,
        hours: timeLeft.hours,
        minutes: timeLeft.minutes,
        duration: 1.4,
        delay: 0.45,
        ease: 'power2.out',
        onUpdate: () => {
          setDisplayCounts({
            days: Math.round(proxy.days),
            hours: Math.round(proxy.hours),
            minutes: Math.round(proxy.minutes),
          });
        },
      });

      // Scroll indicator pulse & fade-out on scroll
      gsap.to('.hero-scroll-line', {
        scaleY: 1.25,
        opacity: 0.85,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.hero-scroll-indicator', {
        opacity: 0,
        y: -12,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '25% top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [hasAnyPhoto]);

  const p1Typo = getFieldTypography(wedding.partner_one, `${theme.fontTitle}`, 'font-amiri font-bold');
  const p2Typo = getFieldTypography(wedding.partner_two, `${theme.fontTitle}`, 'font-amiri font-bold');
  const hasAnyArabicNames = hasArabic(`${wedding.partner_one || ''}${wedding.partner_two || ''}`);
  const monogram = getMonogram(wedding.partner_one, wedding.partner_two);

  return (
    <section
      id="section-hero"
      ref={sectionRef}
      dir={dir}
      className="min-h-screen flex flex-col items-center justify-center text-center px-4 relative pt-16 pb-20 sm:pt-24"
    >
      <p
        className={`hero-stagger text-xs mb-4 opacity-85 ${
          isAr ? 'font-tajawal arabic-text font-semibold' : `uppercase tracking-[0.28em] ${fontBody}`
        }`}
        style={{ color: theme.accentHex }}
      >
        {wedding.type === 'engagement' ? t.typeEngagement : t.typeWedding}
      </p>

      <h1
        className={`hero-stagger text-4xl sm:text-6xl md:text-7xl leading-tight mb-10 ${
          isAr ? 'font-amiri arabic-text font-bold' : `${fontTitle} font-light`
        }`}
      >
        {wedding.type === 'engagement' ? t.letsGetEngaged : t.letsGetMarried}
      </h1>

      {hasBothPhotos && brideImg && groomImg ? (
        <>
          {/* Dual Arched Editorial Portrait Frames */}
          <div className="hero-stagger flex justify-center items-start gap-5 sm:gap-12 w-full mt-2">
            <div className="hero-parallax-1 hero-float-1 flex flex-col items-center">
              <p className={`text-xl sm:text-3xl mb-3 bidi-isolate ${p1Typo.className}`}>
                <bdi dir={p1Typo.dir}>{wedding.partner_one}</bdi>
              </p>
              <div
                className={`hero-portrait-frame p-2 sm:p-2.5 shadow-2xl rounded-t-[999px] rounded-b-2xl border ${theme.border} ${theme.cardBg} w-36 sm:w-56 aspect-[3/4] overflow-hidden`}
              >
                <img
                  src={brideImg}
                  alt={wedding.partner_one}
                  className="hero-portrait-img w-full h-full object-cover rounded-t-[999px] rounded-b-xl"
                />
              </div>
            </div>

            <div className="hero-parallax-2 hero-float-2 flex flex-col items-center mt-8 sm:mt-14">
              <p className={`text-xl sm:text-3xl mb-3 bidi-isolate ${p2Typo.className}`}>
                <bdi dir={p2Typo.dir}>{wedding.partner_two}</bdi>
              </p>
              <div
                className={`hero-portrait-frame p-2 sm:p-2.5 shadow-2xl rounded-t-[999px] rounded-b-2xl border ${theme.border} ${theme.cardBg} w-36 sm:w-56 aspect-[3/4] overflow-hidden`}
              >
                <img
                  src={groomImg}
                  alt={wedding.partner_two}
                  className="hero-portrait-img w-full h-full object-cover rounded-t-[999px] rounded-b-xl"
                />
              </div>
            </div>
          </div>

          <p className="hero-stagger mt-14 text-3xl sm:text-5xl leading-snug">
            <bdi dir={p1Typo.dir} className={p1Typo.className}>
              {wedding.partner_one}
            </bdi>
            <span
              className={`px-3 ${hasAnyArabicNames ? 'font-amiri arabic-text' : 'font-script'}`}
              style={{ color: theme.accentHex }}
            >
              {hasAnyArabicNames ? 'و' : '&'}
            </span>
            <bdi dir={p2Typo.dir} className={p2Typo.className}>
              {wedding.partner_two}
            </bdi>
          </p>
        </>
      ) : hasAnyPhoto && singlePhoto ? (
        <>
          {/* Single Centered Arched Portrait Frame */}
          <div className="hero-stagger hero-float-1 flex flex-col items-center mt-2">
            <div
              className={`hero-portrait-frame p-2.5 sm:p-3 shadow-2xl rounded-t-[999px] rounded-b-2xl border ${theme.border} ${theme.cardBg} w-44 sm:w-64 aspect-[3/4] overflow-hidden`}
            >
              <img
                src={singlePhoto}
                alt={`${wedding.partner_one} & ${wedding.partner_two}`}
                className="hero-portrait-img w-full h-full object-cover rounded-t-[999px] rounded-b-xl"
              />
            </div>
          </div>

          <p className="hero-stagger mt-12 text-3xl sm:text-5xl leading-snug">
            <bdi dir={p1Typo.dir} className={p1Typo.className}>
              {wedding.partner_one}
            </bdi>
            <span
              className={`px-3 ${hasAnyArabicNames ? 'font-amiri arabic-text' : 'font-script'}`}
              style={{ color: theme.accentHex }}
            >
              {hasAnyArabicNames ? 'و' : '&'}
            </span>
            <bdi dir={p2Typo.dir} className={p2Typo.className}>
              {wedding.partner_two}
            </bdi>
          </p>
        </>
      ) : (
        /* Photo-Free Couture Monogram & Typographic Hero */
        <div className="hero-stagger flex flex-col items-center justify-center my-4 max-w-2xl mx-auto">
          <div className="hero-crest-float relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center mb-10">
            <div
              className="hero-crest-halo absolute inset-0 rounded-full border border-dashed opacity-55"
              style={{ borderColor: theme.accentHex }}
            />
            <div
              className={`w-26 h-26 sm:w-32 sm:h-32 rounded-full border ${theme.border} ${theme.cardBg} shadow-2xl flex flex-col items-center justify-center relative`}
            >
              <svg
                width="28"
                height="16"
                viewBox="0 0 64 40"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="mb-1 opacity-75"
                style={{ color: theme.accentHex }}
              >
                <circle cx="24" cy="20" r="14" />
                <circle cx="40" cy="20" r="14" />
              </svg>
              <span
                className={`text-xl sm:text-2xl font-bold ${
                  monogram.hasAnyArabic ? 'font-amiri arabic-text' : 'font-serif italic'
                }`}
                style={{ color: theme.accentHex }}
              >
                {monogram.first}
                <span className="mx-1 text-sm opacity-70">{monogram.connector}</span>
                {monogram.second}
              </span>
            </div>
          </div>

          <h2 className="text-5xl sm:text-7xl md:text-8xl leading-[1.15] tracking-tight">
            <bdi dir={p1Typo.dir} className={p1Typo.className}>
              {wedding.partner_one}
            </bdi>
          </h2>

          <div className="my-4 flex items-center justify-center gap-4 w-full">
            <span className="w-16 h-px opacity-40" style={{ backgroundColor: theme.accentHex }} />
            <span
              className={`text-3xl sm:text-4xl ${
                hasAnyArabicNames ? 'font-amiri arabic-text font-bold' : 'font-script'
              }`}
              style={{ color: theme.accentHex }}
            >
              {hasAnyArabicNames ? 'و' : '&'}
            </span>
            <span className="w-16 h-px opacity-40" style={{ backgroundColor: theme.accentHex }} />
          </div>

          <h2 className="text-5xl sm:text-7xl md:text-8xl leading-[1.15] tracking-tight">
            <bdi dir={p2Typo.dir} className={p2Typo.className}>
              {wedding.partner_two}
            </bdi>
          </h2>
        </div>
      )}

      {/* Countdown Timer */}
      <div
        className={`hero-stagger flex justify-center gap-6 sm:gap-12 text-center mt-12 border-y py-6 max-w-xl mx-auto w-full ${theme.border}`}
      >
        {[
          { label: t.days, val: displayCounts.days },
          { label: t.hours, val: displayCounts.hours },
          { label: t.mins, val: displayCounts.minutes },
        ].map((unit, i) => (
          <div key={i} className="flex-1">
            <p className={`text-3xl sm:text-5xl font-light ${theme.fontTitle}`}>{unit.val}</p>
            <p
              className={`text-xs opacity-65 mt-2 ${
                isAr ? 'font-tajawal arabic-text' : `uppercase tracking-widest ${fontBody}`
              }`}
            >
              {unit.label}
            </p>
          </div>
        ))}
      </div>

      {/* Animated Scroll Indicator */}
      <div className="hero-scroll-indicator absolute bottom-5 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50 pointer-events-none">
        <span
          className={`text-[10px] ${
            isAr ? 'font-tajawal arabic-text' : 'uppercase tracking-[0.28em]'
          }`}
        >
          {isAr ? 'تصفّح للأسفل' : 'Scroll'}
        </span>
        <div
          className="hero-scroll-line w-px h-7 origin-top"
          style={{ backgroundColor: theme.accentHex }}
        />
      </div>
    </section>
  );
}
