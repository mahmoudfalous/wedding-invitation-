// app/w/[slug]/AnimatedInvitation.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ThemeConfig } from '@/app/constants/themes';
import { toPng } from 'html-to-image';
import {
  TRANSLATIONS,
  formatLocalizedDate,
  getFieldTypography,
  hasArabic,
} from '@/app/lib/i18n';

import IntroReveal from './components/IntroReveal';
import HeroSection from './components/HeroSection';
import WelcomeSection from './components/WelcomeSection';
import CalendarSection from './components/CalendarSection';
import LocationSection from './components/LocationSection';
import DressCodeSection from './components/DressCodeSection';
import RsvpSection from './components/RsvpSection';
import CreatorDashboard from './components/CreatorDashboard';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  wedding: any;
  theme: ThemeConfig;
  isPreview?: boolean;
}

export default function AnimatedInvitation({ wedding, theme, isPreview = false }: Props) {
  const initialLang: 'en' | 'ar' = hasArabic(
    `${wedding.partner_one || ''} ${wedding.partner_two || ''} ${wedding.location || ''}`
  )
    ? 'ar'
    : 'en';

  const [lang, setLang] = useState<'en' | 'ar'>(initialLang);
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const keepsakeRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const ringsRef = useRef<SVGSVGElement>(null);

  const isAr = lang === 'ar';
  const dir: 'ltr' | 'rtl' = isAr ? 'rtl' : 'ltr';
  const fontTitle = isAr ? 'font-amiri arabic-text' : theme.fontTitle;
  const fontBody = isAr ? 'font-tajawal arabic-text' : theme.fontBody;
  const t = TRANSLATIONS[lang];

  const langConfig = {
    lang,
    isAr,
    dir,
    fontTitle,
    fontBody,
    t,
  };

  const [, animationStyle] = (wedding.theme || '').split(':');
  const activeAnimation = animationStyle || 'envelope';

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 });
  const [showContent, setShowContent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState('section-hero');

  const keepsakeImgRef = useRef<HTMLImageElement>(null);
  const cardTiltX = useRef<((v: number) => void) | null>(null);
  const cardTiltY = useRef<((v: number) => void) | null>(null);

  const weddingDate = new Date(wedding.wedding_date);
  const monthName = formatLocalizedDate(weddingDate, lang, { month: 'long' });
  const dayName = formatLocalizedDate(weddingDate, lang, { weekday: 'long' });
  const yearText = String(weddingDate.getFullYear());

  const brideImg: string | null = wedding.image_one_url || null;
  const groomImg: string | null = wedding.image_two_url || null;

  useEffect(() => {
    const targetDate = new Date(wedding.wedding_date).getTime();
    const updateCountdown = () => {
      const now = Date.now();
      const difference = targetDate - now;
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        });
      }
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 60000);
    return () => clearInterval(interval);
  }, [wedding.wedding_date]);

  const daysAround = [-2, -1, 0, 1, 2].map((offset) => {
    const d = new Date(weddingDate);
    d.setDate(d.getDate() + offset);
    return { dayNum: d.getDate(), isTarget: offset === 0 };
  });

  // GSAP Scroll Progress, Ambient Bokeh, Keepsake Card & Outro Ring Stroke-Draw
  useEffect(() => {
    if (!showContent || !contentRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(contentRef.current, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: 'power2.out' });

      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: contentRef.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.3,
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>('.ambient-bokeh').forEach((el, i) => {
        gsap.to(el, {
          y: i % 2 === 0 ? -32 : 32,
          x: i % 2 === 0 ? 18 : -18,
          duration: 6 + i * 1.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      if (keepsakeRef.current) {
        gsap.fromTo(
          keepsakeRef.current,
          { opacity: 0, y: 36, scale: 0.94 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: keepsakeRef.current,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }

      if (keepsakeImgRef.current) {
        cardTiltX.current = gsap.quickTo(keepsakeImgRef.current, 'rotateX', { duration: 0.4, ease: 'power2.out' });
        cardTiltY.current = gsap.quickTo(keepsakeImgRef.current, 'rotateY', { duration: 0.4, ease: 'power2.out' });
      }

      if (!isPreview) {
        const navIds = [
          'section-hero',
          'section-welcome',
          'section-calendar',
          'section-location',
          'section-dresscode',
          'section-rsvp',
        ];
        navIds.forEach((id) => {
          const el = document.getElementById(id);
          if (!el) return;
          ScrollTrigger.create({
            trigger: el,
            start: 'top 45%',
            end: 'bottom 45%',
            onEnter: () => setActiveSection(id),
            onEnterBack: () => setActiveSection(id),
          });
        });
      }

      if (outroRef.current) {
        gsap.fromTo(
          outroRef.current,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 1.0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: outroRef.current,
              start: 'top 85%',
              once: true,
            },
          }
        );
      }

      if (ringsRef.current) {
        const circles = ringsRef.current.querySelectorAll('circle');
        gsap.fromTo(
          circles,
          { strokeDasharray: 100, strokeDashoffset: 100 },
          {
            strokeDashoffset: 0,
            duration: 1.3,
            stagger: 0.25,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: ringsRef.current,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    }, contentRef);

    return () => ctx.revert();
  }, [showContent]);

  // RSVP & Creator state management
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpAttending, setRsvpAttending] = useState<boolean | null>(null);
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpGuestsCount, setRsvpGuestsCount] = useState(1);
  const [rsvpNotes, setRsvpNotes] = useState('');
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [rsvpError, setRsvpError] = useState('');

  const [isCreator, setIsCreator] = useState(false);
  const [rsvps, setRsvps] = useState<any[]>([]);
  const [rsvpsLoading, setRsvpsLoading] = useState(false);

  const handleDownloadCard = async () => {
    const safeSlug = (wedding.slug || 'wedding-invitation').replace(/[^a-zA-Z0-9-_]/g, '');
    const filename = `${safeSlug}-card.png`;

    if (wedding.card_image_url) {
      window.location.href = `/api/download?url=${encodeURIComponent(
        wedding.card_image_url
      )}&filename=${encodeURIComponent(filename)}`;
      return;
    }

    if (cardRef.current) {
      try {
        if (typeof document !== 'undefined' && document.fonts?.ready) {
          await document.fonts.ready;
        }
        const dataUrl = await toPng(cardRef.current, { quality: 0.95, pixelRatio: 2 });
        const link = document.createElement('a');
        link.download = filename;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error('Card export failed:', err);
      }
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const editToken = localStorage.getItem(`wedding_edit_${wedding.slug}`);
      if (editToken) {
        setIsCreator(true);
      }
    }
  }, [wedding.slug]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`rsvp_submitted_${wedding.slug}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setRsvpSubmitted(true);
          setRsvpName(parsed.name || '');
          setRsvpAttending(parsed.attending ?? null);
          setRsvpGuestsCount(parsed.guests_count || 1);
          setRsvpNotes(parsed.notes || '');
        } catch {
          setRsvpSubmitted(true);
        }
      }
    }
  }, [wedding.slug]);

  useEffect(() => {
    if (isCreator) {
      fetchRsvps();
    }
  }, [isCreator]);

  const fetchRsvps = async () => {
    setRsvpsLoading(true);
    try {
      const res = await fetch(`/api/rsvp?slug=${wedding.slug}`);
      if (res.ok) {
        const data = await res.json();
        setRsvps(data.rsvps || []);
      }
    } catch (err) {
      console.error('Failed to fetch RSVPs:', err);
    } finally {
      setRsvpsLoading(false);
    }
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpAttending === null) {
      setRsvpError(
        lang === 'en' ? 'Please select if you are attending or not' : 'يرجى تحديد ما إذا كنت ستحضر أم لا'
      );
      return;
    }
    if (!rsvpName.trim()) {
      setRsvpError(lang === 'en' ? 'Please enter your name' : 'يرجى إدخال اسمك');
      return;
    }

    setRsvpLoading(true);
    setRsvpError('');

    try {
      const res = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wedding_slug: wedding.slug,
          name: rsvpName,
          attending: rsvpAttending,
          guests_count: rsvpAttending ? rsvpGuestsCount : 0,
          notes: rsvpNotes,
        }),
      });

      if (res.ok) {
        setRsvpSubmitted(true);
        localStorage.setItem(
          `rsvp_submitted_${wedding.slug}`,
          JSON.stringify({
            name: rsvpName,
            attending: rsvpAttending,
            guests_count: rsvpAttending ? rsvpGuestsCount : 0,
            notes: rsvpNotes,
          })
        );
        if (isCreator) {
          fetchRsvps();
        }
      } else {
        const data = await res.json();
        setRsvpError(
          data.error || (lang === 'en' ? 'Failed to submit RSVP' : 'فشل في إرسال تأكيد الحضور')
        );
      }
    } catch {
      setRsvpError(
        lang === 'en' ? 'An error occurred. Please try again.' : 'حدث خطأ. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setRsvpLoading(false);
    }
  };

  const p1Typo = getFieldTypography(wedding.partner_one, `${theme.fontTitle}`, 'font-amiri font-bold');
  const p2Typo = getFieldTypography(wedding.partner_two, `${theme.fontTitle}`, 'font-amiri font-bold');
  const locTypo = getFieldTypography(wedding.location, `${theme.fontBody}`, 'font-tajawal font-medium');

  if (!showContent) {
    return (
      <IntroReveal
        wedding={wedding}
        theme={theme}
        activeAnimation={activeAnimation}
        isAr={isAr}
        tapToOpenLabel={t.tapToOpen}
        onOpenComplete={() => setShowContent(true)}
        isPreview={isPreview}
      />
    );
  }

  return (
    <main
      ref={contentRef}
      style={{ backgroundImage: theme.gradientCss }}
      className={`w-full min-h-screen ${theme.bg} ${theme.text} overflow-x-hidden transition-colors duration-500 relative`}
    >
      {/* GSAP Scroll Reading Progress Bar */}
      {!isPreview && (
        <div
          ref={progressBarRef}
          className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[70] pointer-events-none"
          style={{ backgroundColor: theme.accentHex }}
        />
      )}

      {/* Ambient Floating Bokeh Layer */}
      <div className={`${isPreview ? 'absolute' : 'fixed'} inset-0 pointer-events-none overflow-hidden z-0`}>
        <div
          className="ambient-bokeh absolute top-24 left-[8%] w-64 h-64 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: theme.glowHex }}
        />
        <div
          className="ambient-bokeh absolute bottom-32 right-[10%] w-80 h-80 rounded-full blur-3xl opacity-15"
          style={{ backgroundColor: theme.accentHex }}
        />
      </div>

      {/* Floating Section Navigation Dot Rail (Desktop, non-preview) */}
      {!isPreview && (
        <nav
          aria-label="Invitation sections"
          className="hidden lg:flex fixed left-6 top-1/2 -translate-y-1/2 z-50 flex-col gap-3.5"
        >
          {[
            { id: 'section-hero', label: isAr ? 'البداية' : 'Top' },
            { id: 'section-welcome', label: isAr ? 'الترحيب' : 'Welcome' },
            { id: 'section-calendar', label: isAr ? 'الموعد' : 'Date' },
            { id: 'section-location', label: isAr ? 'المكان' : 'Venue' },
            ...(wedding.dress_code?.length ? [{ id: 'section-dresscode', label: isAr ? 'الألوان' : 'Attire' }] : []),
            ...(!isCreator ? [{ id: 'section-rsvp', label: isAr ? 'التأكيد' : 'RSVP' }] : []),
          ].map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="group flex items-center gap-2.5 cursor-pointer"
                title={item.label}
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive ? 'w-3 h-3 scale-110' : 'w-2 h-2 opacity-45 group-hover:opacity-90'
                  }`}
                  style={{
                    backgroundColor: theme.accentHex,
                    boxShadow: isActive ? `0 0 10px ${theme.glowHex}` : undefined,
                  }}
                />
                <span
                  className={`text-[10px] font-semibold opacity-0 group-hover:opacity-90 transition-opacity px-2 py-0.5 rounded-full backdrop-blur-md border ${theme.cardBg} ${theme.border} ${
                    isAr ? 'font-tajawal arabic-text' : 'uppercase tracking-wider'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Floating Action Bar */}
      <div
        className={`${
          isPreview ? 'absolute top-4 right-4 z-40' : 'fixed top-5 right-5 z-[60]'
        } flex items-center gap-2`}
      >
        {wedding.card_image_url && (
          <button
            type="button"
            onClick={handleDownloadCard}
            title={lang === 'en' ? 'Download Invitation Card' : 'تحميل بطاقة الدعوة'}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold shadow-lg border backdrop-blur-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer ${theme.cardBg} ${theme.border} ${theme.text} hover:opacity-90`}
          >
            <span>📥</span>
            <span className={isAr ? 'font-tajawal arabic-text hidden sm:inline' : 'hidden sm:inline tracking-wider uppercase'}>
              {lang === 'en' ? 'Card' : 'البطاقة'}
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
          className={`px-4 py-2 rounded-full backdrop-blur-md border shadow-lg transition-all duration-300 hover:scale-105 active:scale-95 text-xs font-semibold cursor-pointer ${theme.cardBg} ${theme.border} ${theme.text}`}
        >
          {lang === 'en' ? 'العربية' : 'English'}
        </button>
      </div>

      <div className="relative z-10">
        {/* Band 1: Hero (Primary Theme Background) */}
        <div style={{ backgroundImage: theme.gradientCss }}>
          <HeroSection
            wedding={wedding}
            theme={theme}
            timeLeft={timeLeft}
            brideImg={brideImg}
            groomImg={groomImg}
            langConfig={langConfig}
          />
        </div>

        {/* Band 2: Welcome (Harmonious Alternate Tinted Band) */}
        <div
          className="border-y"
          style={{
            backgroundColor: theme.sectionAltBg,
            borderColor: `${theme.accentHex}24`,
          }}
        >
          <WelcomeSection wedding={wedding} theme={theme} langConfig={langConfig} />
        </div>

        {/* Band 3: Calendar / Save The Date (Elevated Centerpiece Band) */}
        <div
          style={{
            backgroundColor: theme.sectionHighlightBg,
            backgroundImage: `radial-gradient(circle at 50% 50%, ${theme.glowHex}22 0%, transparent 65%)`,
          }}
        >
          <CalendarSection
            theme={theme}
            monthName={monthName}
            yearText={yearText}
            daysAround={daysAround}
            dayName={dayName}
            weddingDate={weddingDate}
            langConfig={langConfig}
          />
        </div>

        {/* Band 4: Location (Primary Theme Background) */}
        <div
          className="border-t"
          style={{
            backgroundColor: theme.bgHex,
            borderColor: `${theme.accentHex}24`,
          }}
        >
          <LocationSection wedding={wedding} theme={theme} langConfig={langConfig} />
        </div>

        {/* Band 5: Dress Code (Harmonious Alternate Tinted Band) */}
        <div
          className="border-t"
          style={{
            backgroundColor: theme.sectionAltBg,
            borderColor: `${theme.accentHex}24`,
          }}
        >
          <DressCodeSection wedding={wedding} theme={theme} langConfig={langConfig} />
        </div>

        {/* Band 6: Keepsake Card, RSVP & Creator Studio (Elevated Band) */}
        <div
          className="border-t"
          style={{
            backgroundColor: theme.sectionHighlightBg,
            borderColor: `${theme.accentHex}24`,
          }}
        >
          {/* Keepsake Invitation Card & Download Section */}
          {Boolean(wedding.card_image_url) && (
            <section dir={dir} className="py-16 px-4 max-w-lg mx-auto text-center flex flex-col items-center">
              <div
                ref={keepsakeRef}
                className={`p-6 sm:p-8 rounded-[2rem] border shadow-2xl ${theme.cardBg} ${theme.border} w-full flex flex-col items-center gap-6`}
              >
                <div className="space-y-1.5">
                  <h3 className={`text-2xl sm:text-3xl ${fontTitle}`}>{t.officialCardTitle}</h3>
                  <p className={`text-xs sm:text-sm opacity-75 ${fontBody}`}>{t.officialCardSubtitle}</p>
                </div>

                <div
                  style={{ perspective: '1000px' }}
                  onPointerMove={(e) => {
                    if (!keepsakeImgRef.current || e.pointerType === 'touch') return;
                    const rect = keepsakeImgRef.current.getBoundingClientRect();
                    const nx = (e.clientX - rect.left) / rect.width - 0.5;
                    const ny = (e.clientY - rect.top) / rect.height - 0.5;
                    cardTiltX.current?.(-ny * 8);
                    cardTiltY.current?.(nx * 10);
                  }}
                  onPointerLeave={() => {
                    cardTiltX.current?.(0);
                    cardTiltY.current?.(0);
                  }}
                  className="w-full max-w-full flex justify-center overflow-hidden py-2"
                >
                  <img
                    ref={keepsakeImgRef}
                    src={wedding.card_image_url}
                    alt={`${wedding.partner_one} & ${wedding.partner_two} Invitation Card`}
                    className="w-full max-w-full sm:max-w-[460px] h-auto rounded-3xl border shadow-xl object-contain"
                    style={{ borderColor: theme.borderHex, transformStyle: 'preserve-3d' }}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleDownloadCard}
                  className={`px-8 py-3.5 rounded-full font-semibold text-xs sm:text-sm shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer ${theme.buttonBg} ${theme.buttonText} ${
                    isAr ? 'font-tajawal arabic-text' : 'tracking-wider uppercase'
                  }`}
                >
                  <span>📥</span>
                  <span>{t.downloadCard}</span>
                </button>
              </div>
            </section>
          )}

          {!isCreator && (
            <RsvpSection
              wedding={wedding}
              theme={theme}
              rsvpSubmitted={rsvpSubmitted}
              setRsvpSubmitted={setRsvpSubmitted}
              rsvpAttending={rsvpAttending}
              setRsvpAttending={setRsvpAttending}
              rsvpName={rsvpName}
              setRsvpName={setRsvpName}
              rsvpGuestsCount={rsvpGuestsCount}
              setRsvpGuestsCount={setRsvpGuestsCount}
              rsvpNotes={rsvpNotes}
              setRsvpNotes={setRsvpNotes}
              rsvpLoading={rsvpLoading}
              rsvpError={rsvpError}
              handleRsvpSubmit={handleRsvpSubmit}
              langConfig={langConfig}
            />
          )}

          <CreatorDashboard
            isCreator={isCreator}
            theme={theme}
            rsvps={rsvps}
            rsvpsLoading={rsvpsLoading}
            fetchRsvps={fetchRsvps}
            langConfig={langConfig}
          />
        </div>

        {/* Band 7: OUTRO (Contrasting Grand Finale Band) */}
        <section
          dir={dir}
          className="py-24 px-6 w-full text-center relative overflow-hidden"
          style={{
            backgroundColor: theme.sectionFooterBg,
            color: theme.sectionFooterText,
          }}
        >
          <div ref={outroRef} className="max-w-xl mx-auto relative z-10">
            <div className="flex justify-center mb-6 opacity-90" style={{ color: theme.accentHex }}>
              <svg ref={ringsRef} width="52" height="30" viewBox="0 0 64 40" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="24" cy="20" r="15" />
                <circle cx="40" cy="20" r="15" />
              </svg>
            </div>

            <p
              className={`text-2xl sm:text-3xl mb-5 ${isAr ? 'font-amiri arabic-text' : 'font-script'}`}
              style={{ color: theme.accentHex }}
            >
              {t.withLove}
            </p>

            <h2 className="text-4xl sm:text-6xl leading-tight mb-8">
              <bdi dir={p1Typo.dir} className={p1Typo.className}>
                {wedding.partner_one}
              </bdi>
              <span className="mx-3 text-3xl sm:text-4xl" style={{ color: theme.accentHex }}>
                {hasArabic(`${wedding.partner_one}${wedding.partner_two}`) ? 'و' : '&'}
              </span>
              <bdi dir={p2Typo.dir} className={p2Typo.className}>
                {wedding.partner_two}
              </bdi>
            </h2>

            <p className={`text-sm opacity-75 mb-10 ${fontBody}`}>
              {formatLocalizedDate(weddingDate, lang)} —{' '}
              <bdi dir={locTypo.dir} className={locTypo.className}>
                {wedding.location}
              </bdi>
            </p>

            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className={`px-8 py-3.5 rounded-full border border-current/30 hover:bg-white/10 transition-all text-xs sm:text-sm shadow-sm flex items-center justify-center gap-2 mx-auto cursor-pointer ${
                isAr ? 'font-tajawal arabic-text font-semibold' : 'tracking-[0.14em] uppercase font-medium'
              }`}
            >
              {copied ? t.copied : t.shareInvitation}
            </button>

            <div className="mt-16 pt-8 border-t border-current/20 max-w-xs mx-auto">
              <p className={`text-xs opacity-65 mb-4 ${isAr ? 'font-tajawal arabic-text' : 'uppercase tracking-widest'}`}>
                {t.wantInvitation}
              </p>
              <a
                href="/"
                className={`inline-block px-8 py-3 rounded-full border border-current/30 hover:bg-white/10 transition-opacity text-xs sm:text-sm shadow-sm ${
                  isAr ? 'font-tajawal arabic-text font-semibold' : 'tracking-[0.14em] uppercase'
                }`}
              >
                {t.createYourOwn}
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
