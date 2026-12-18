'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ThemeConfig } from '@/app/constants/themes';
import { formatLocalizedDate } from '@/app/lib/i18n';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  wedding: any;
  theme: ThemeConfig;
  rsvpSubmitted: boolean;
  setRsvpSubmitted: (val: boolean) => void;
  rsvpAttending: boolean | null;
  setRsvpAttending: (val: boolean | null) => void;
  rsvpName: string;
  setRsvpName: (val: string) => void;
  rsvpGuestsCount: number;
  setRsvpGuestsCount: (val: number) => void;
  rsvpNotes: string;
  setRsvpNotes: (val: string) => void;
  rsvpLoading: boolean;
  rsvpError: string;
  handleRsvpSubmit: (e: React.FormEvent) => void;
  langConfig: {
    lang: 'en' | 'ar';
    isAr: boolean;
    dir: 'ltr' | 'rtl';
    fontTitle: string;
    fontBody: string;
    t: Record<string, string>;
  };
}

const CELEBRATION_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

export default function RsvpSection({
  wedding,
  theme,
  rsvpSubmitted,
  setRsvpSubmitted,
  rsvpAttending,
  setRsvpAttending,
  rsvpName,
  setRsvpName,
  rsvpGuestsCount,
  setRsvpGuestsCount,
  rsvpNotes,
  setRsvpNotes,
  rsvpLoading,
  rsvpError,
  handleRsvpSubmit,
  langConfig,
}: Props) {
  const { lang, isAr, dir, fontTitle, fontBody, t } = langConfig;
  const cardRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, y: 36, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.95,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 84%',
            once: true,
          },
        }
      );

      gsap.fromTo(
        '.rsvp-field',
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: cardRef.current,
            start: 'top 80%',
            once: true,
          },
        }
      );
    }, cardRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!rsvpSubmitted || !successRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        successRef.current,
        { opacity: 0, scale: 0.92, y: 12 },
        { opacity: 1, scale: 1, y: 0, duration: 0.7, ease: 'back.out(1.6)' }
      );
      gsap.fromTo(
        '.rsvp-sparkle',
        { scale: 0, opacity: 1, x: 0, y: 0 },
        {
          scale: 1.3,
          opacity: 0,
          x: (i: number) => Math.cos((CELEBRATION_ANGLES[i % CELEBRATION_ANGLES.length] * Math.PI) / 180) * 65,
          y: (i: number) => Math.sin((CELEBRATION_ANGLES[i % CELEBRATION_ANGLES.length] * Math.PI) / 180) * 65,
          duration: 1.0,
          stagger: 0.04,
          ease: 'power3.out',
        }
      );
    }, successRef);
    return () => ctx.revert();
  }, [rsvpSubmitted]);

  const targetDate = new Date(wedding.wedding_date);
  const replyDateObj = new Date(targetDate.getTime() - 30 * 24 * 60 * 60 * 1000);
  const replyByDate = formatLocalizedDate(replyDateObj, lang, {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const selectLabel = (num: number) => {
    if (!isAr) return `${num} ${num === 1 ? t.guest : t.guests}`;
    if (num === 1) return `1 ${t.guest}`;
    return `${num} ${t.guests}`;
  };

  return (
    <section id="section-rsvp" className="py-20 px-6 max-w-3xl mx-auto">
      <div
        ref={cardRef}
        dir={dir}
        className={`p-8 sm:p-14 rounded-[2rem] border ${theme.border} ${theme.cardBg} shadow-2xl relative overflow-hidden backdrop-blur-sm`}
      >
        <div className="text-center mb-8">
          <h2 className={`text-3xl sm:text-5xl ${fontTitle}`} style={{ color: theme.accentHex }}>
            {t.rsvp}
          </h2>
          <p
            className={`text-xs opacity-65 mt-3 ${
              isAr ? 'font-tajawal arabic-text' : `uppercase tracking-[0.22em] ${fontBody}`
            }`}
          >
            {t.kindlyReply} {replyByDate}
          </p>
        </div>

        {rsvpSubmitted ? (
          <div ref={successRef} className="text-center py-8 flex flex-col items-center relative">
            <div className="relative text-5xl mb-5 flex items-center justify-center">
              <span>✨</span>
              {CELEBRATION_ANGLES.map((_, idx) => (
                <span
                  key={idx}
                  className="rsvp-sparkle absolute text-sm pointer-events-none"
                  style={{ color: theme.accentHex }}
                >
                  ✦
                </span>
              ))}
            </div>
            <h3 className={`text-2xl font-bold mb-3 ${fontTitle}`}>{t.thankYou}</h3>
            <p className={`text-base leading-relaxed opacity-85 max-w-sm mx-auto mb-8 ${fontBody}`}>
              {t.rsvpReceived}
            </p>
            <button
              type="button"
              onClick={() => {
                setRsvpSubmitted(false);
                if (typeof window !== 'undefined') {
                  localStorage.removeItem(`rsvp_submitted_${wedding.slug}`);
                }
              }}
              className={`px-8 py-3 rounded-full border border-dashed ${theme.border} text-xs hover:opacity-75 transition-opacity font-bold cursor-pointer ${
                isAr ? 'font-tajawal arabic-text' : `uppercase tracking-widest ${fontBody}`
              }`}
            >
              {t.editResponse}
            </button>
          </div>
        ) : (
          <form onSubmit={handleRsvpSubmit} className="space-y-6">
            <div className="rsvp-field space-y-3">
              <label
                className={`block text-xs opacity-70 font-semibold ${fontBody} ${
                  isAr ? 'text-right' : 'text-left uppercase tracking-wider'
                }`}
              >
                {t.willYouAttend}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRsvpAttending(true)}
                  className={`py-4 px-4 rounded-2xl border font-semibold text-sm transition-all cursor-pointer ${
                    rsvpAttending === true
                      ? 'border-transparent bg-emerald-700 text-white shadow-lg'
                      : `${theme.border} hover:opacity-80`
                  } ${fontBody}`}
                >
                  {t.happilyAttend}
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpAttending(false)}
                  className={`py-4 px-4 rounded-2xl border font-semibold text-sm transition-all cursor-pointer ${
                    rsvpAttending === false
                      ? 'border-transparent bg-rose-800 text-white shadow-lg'
                      : `${theme.border} hover:opacity-80`
                  } ${fontBody}`}
                >
                  {t.regretfullyDecline}
                </button>
              </div>
            </div>

            <div className="rsvp-field space-y-2">
              <label
                htmlFor="rsvp-name"
                className={`block text-xs opacity-70 font-semibold ${fontBody} ${
                  isAr ? 'text-right' : 'text-left uppercase tracking-wider'
                }`}
              >
                {t.yourName}
              </label>
              <input
                type="text"
                id="rsvp-name"
                value={rsvpName}
                onChange={(e) => setRsvpName(e.target.value)}
                placeholder={t.guestFullName}
                required
                className={`w-full p-4 rounded-2xl border ${theme.border} bg-transparent outline-none transition-all placeholder:opacity-40 text-sm ${fontBody} ${
                  isAr ? 'text-right' : 'text-left'
                }`}
              />
            </div>

            {rsvpAttending === true && (
              <div className="rsvp-field space-y-2">
                <label
                  htmlFor="rsvp-guests"
                  className={`block text-xs opacity-70 font-semibold ${fontBody} ${
                    isAr ? 'text-right' : 'text-left uppercase tracking-wider'
                  }`}
                >
                  {t.guestsCount}
                </label>
                <select
                  id="rsvp-guests"
                  value={rsvpGuestsCount}
                  onChange={(e) => setRsvpGuestsCount(Number(e.target.value))}
                  className={`w-full p-4 rounded-2xl border ${theme.border} bg-transparent outline-none transition-all text-sm ${fontBody} ${
                    isAr ? 'text-right' : 'text-left'
                  }`}
                >
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <option key={num} value={num} className="bg-stone-900 text-white">
                      {selectLabel(num)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="rsvp-field space-y-2">
              <label
                htmlFor="rsvp-notes"
                className={`block text-xs opacity-70 font-semibold ${fontBody} ${
                  isAr ? 'text-right' : 'text-left uppercase tracking-wider'
                }`}
              >
                {t.messageToCouple}
              </label>
              <textarea
                id="rsvp-notes"
                value={rsvpNotes}
                onChange={(e) => setRsvpNotes(e.target.value)}
                placeholder={t.messagePlaceholder}
                rows={3}
                className={`w-full p-4 rounded-2xl border ${theme.border} bg-transparent outline-none transition-all placeholder:opacity-40 text-sm resize-none ${fontBody} ${
                  isAr ? 'text-right' : 'text-left'
                }`}
              />
            </div>

            {rsvpError && (
              <p className="text-rose-500 text-xs font-semibold text-center">{rsvpError}</p>
            )}

            <button
              type="submit"
              disabled={rsvpLoading || rsvpAttending === null}
              className={`rsvp-field w-full py-4 rounded-full font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-md ${
                rsvpAttending === null
                  ? `border ${theme.border} opacity-40 cursor-not-allowed`
                  : `${theme.buttonBg} ${theme.buttonText} cursor-pointer`
              } ${isAr ? 'font-tajawal arabic-text' : `uppercase tracking-widest ${fontBody}`}`}
            >
              {rsvpLoading ? (
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                t.submitRsvp
              )}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
