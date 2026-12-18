// app/create/page.tsx
'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import {
  THEME_CATEGORIES,
  ThemeCategory,
  WEDDING_THEMES,
} from '@/app/constants/themes';
import { supabase } from '@/app/lib/supabase';
import { toPng } from 'html-to-image';
import InvitationCard, { CardHighlightField } from '@/app/components/InvitationCard';
import MobilePreviewSheet, { StageBackdrop } from '@/app/components/MobilePreviewSheet';
import dynamic from 'next/dynamic';
import AnimatedInvitation from '@/app/w/[slug]/AnimatedInvitation';
import {
  CARD_STYLES,
  CardLanguageMode,
  CardStyleKey,
  NameFontStyle,
  PortraitShape,
  ROMANTIC_CARD_QUOTES,
  arabicToLatinSlug,
  detectCardLanguage,
} from '@/app/lib/i18n';

const MapPicker = dynamic(() => import('@/app/components/MapPicker'), {
  ssr: false,
});

const DRESS_CODES = {
  earthTone: ['#9A6B5B', '#C89F88', '#E6D7C3', '#C79A63', '#DCC696', '#685044'],
  metallic: ['#D4AF37', '#C0C0C0', '#CD7F32', '#B76E79', '#E5E4E2', '#8C92AC'],
  pastel: ['#faedcb', '#c9e4de', '#c6def1', '#dbcdf0', '#f2c6de', '#f7d9c4'],
  jewel: ['#950060', '#24513d', '#671f10', '#401c74', '#4c0043', '#048c8a'],
};

const ANIMATION_STYLES = [
  { key: 'envelope', label: 'Silk Envelope', icon: '✉️' },
  { key: 'glass', label: 'Frosted Glass Veil', icon: '✨' },
  { key: 'waxSeal', label: 'Royal Wax Seal', icon: '🏷️' },
  { key: 'ribbon', label: 'Satin Ribbon Bow', icon: '🎀' },
  { key: 'butterfly', label: 'Gilded Butterflies', icon: '🦋' },
  { key: 'archway', label: 'Candlelit Archway', icon: '🕯️' },
  { key: 'prism', label: 'Crystal Prism', icon: '💎' },
  { key: 'origami', label: 'Origami Fold', icon: '🦢' },
  { key: 'gate', label: 'Botanical Gates', icon: '🌹' },
  { key: 'locket', label: 'Heart Locket', icon: '💖' },
  { key: 'book', label: 'Love Story Book', icon: '📖' },
  { key: 'curtain', label: 'Velvet Curtains', icon: '🎭' },
  { key: 'scroll', label: 'Calligraphy Scroll', icon: '📜' },
  { key: 'rose', label: 'Blooming Rose', icon: '🌸' },
];

const CARD_LANG_OPTIONS: { key: CardLanguageMode; label: string }[] = [
  { key: 'auto', label: 'Auto Detect' },
  { key: 'en', label: 'English' },
  { key: 'ar', label: 'العربية' },
  { key: 'mixed', label: 'Bilingual EN + AR' },
];

export default function CreateWedding() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const studioRef = useRef<HTMLElement>(null);

  const [brideImage, setBrideImage] = useState<File | null>(null);
  const [groomImage, setGroomImage] = useState<File | null>(null);
  const [today, setToday] = useState('');
  const [previewStyle, setPreviewStyle] = useState<string | null>(null);
  const [cardLang, setCardLang] = useState<CardLanguageMode>('auto');
  const [themeCategory, setThemeCategory] = useState<'all' | ThemeCategory>('all');
  const [eventTime, setEventTime] = useState('20:00');
  const [customQuote, setCustomQuote] = useState('');
  const [showOrnaments, setShowOrnaments] = useState(true);
  const [portraitShape, setPortraitShape] = useState<PortraitShape>('circle');
  const [nameStyle, setNameStyle] = useState<NameFontStyle>('classic');
  const [activeField, setActiveField] = useState<CardHighlightField>(null);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [isDownloadingPng, setIsDownloadingPng] = useState(false);
  const [isSharingPng, setIsSharingPng] = useState(false);
  const [desktopFading, setDesktopFading] = useState(false);
  const [stageBackdrop, setStageBackdrop] = useState<StageBackdrop>('auto');
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [sheenPos, setSheenPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const desktopCardTiltRef = useRef<HTMLDivElement>(null);
  const tiltXTo = useRef<((v: number) => void) | null>(null);
  const tiltYTo = useRef<((v: number) => void) | null>(null);

  const DEFAULT_FORM_DATA = {
    brideName: '',
    groomName: '',
    date: '',
    location: '',
    locationUrl: '',
    theme: 'champagne',
    cardStyle: 'arch' as CardStyleKey,
    type: 'wedding',
    message: '',
    dressCodePalette: 'earthTone',
    dressCodeColors: DRESS_CODES.earthTone,
    animationStyle: 'envelope',
  };

  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [savedInvitations, setSavedInvitations] = useState<any[]>([]);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [existingImages, setExistingImages] = useState({ bride: '', groom: '' });

  useEffect(() => {
    if (!studioRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.studio-stagger', {
        opacity: 0,
        y: 20,
        duration: 0.75,
        stagger: 0.07,
        ease: 'power3.out',
      });
    }, studioRef);
    return () => ctx.revert();
  }, []);

  const brideObjectUrl = useMemo(() => (brideImage ? URL.createObjectURL(brideImage) : null), [brideImage]);
  const groomObjectUrl = useMemo(() => (groomImage ? URL.createObjectURL(groomImage) : null), [groomImage]);

  useEffect(() => {
    return () => {
      if (brideObjectUrl) URL.revokeObjectURL(brideObjectUrl);
    };
  }, [brideObjectUrl]);

  useEffect(() => {
    return () => {
      if (groomObjectUrl) URL.revokeObjectURL(groomObjectUrl);
    };
  }, [groomObjectUrl]);

  const bridePreviewUrl = brideObjectUrl || existingImages.bride || null;
  const groomPreviewUrl = groomObjectUrl || existingImages.groom || null;

  const brideCardImageUrl =
    brideObjectUrl ||
    (existingImages.bride ? `/api/download?url=${encodeURIComponent(existingImages.bride)}` : null);
  const groomCardImageUrl =
    groomObjectUrl ||
    (existingImages.groom ? `/api/download?url=${encodeURIComponent(existingImages.groom)}` : null);

  useEffect(() => {
    const currentDate = new Date().toISOString().split('T')[0];
    setToday(currentDate);

    const fetchSavedInvitations = async () => {
      const slugs = Object.keys(localStorage)
        .filter((key) => key.startsWith('wedding_edit_'))
        .map((key) => key.replace('wedding_edit_', ''));

      if (slugs.length === 0) return;

      const { data, error } = await supabase
        .from('weddings')
        .select('slug, partner_one, partner_two, wedding_date, type')
        .in('slug', slugs);

      if (!error && data) {
        setSavedInvitations(data);
      }
    };

    fetchSavedInvitations();
  }, []);

  // Detect mobile virtual keyboard via visualViewport shrink
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const vv = window.visualViewport;
    const initialHeight = window.innerHeight;
    const onResize = () => {
      const ratio = vv.height / initialHeight;
      setIsKeyboardOpen(ratio < 0.78);
    };
    vv.addEventListener('resize', onResize);
    return () => vv.removeEventListener('resize', onResize);
  }, []);

  const handleDownloadCard = async () => {
    if (!cardRef.current || isDownloadingPng) return;
    setIsDownloadingPng(true);
    const safeFilename = `${arabicToLatinSlug(
      formData.brideName || 'wedding',
      formData.groomName || 'invitation',
      formData.date,
      ''
    )}-card.png`;

    try {
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        await document.fonts.ready;
      }
      const dataUrl = await toPng(cardRef.current, { quality: 0.95, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = safeFilename;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.warn('Initial card download failed, trying fallback:', err);
      try {
        const dataUrl = await toPng(cardRef.current, {
          quality: 0.95,
          pixelRatio: 2,
          filter: (node) => {
            if (
              node instanceof HTMLImageElement &&
              node.src &&
              node.src.startsWith('http') &&
              !node.src.includes(window.location.host)
            ) {
              return false;
            }
            return true;
          },
        });
        const link = document.createElement('a');
        link.download = safeFilename;
        link.href = dataUrl;
        link.click();
      } catch (fallbackErr) {
        console.error('Failed to download card:', fallbackErr);
      }
    } finally {
      setIsDownloadingPng(false);
    }
  };

  const loadInvitation = async (slug: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from('weddings')
      .select('*')
      .eq('slug', slug)
      .single();

    if (!error && data) {
      setEditingSlug(slug);
      const [theme = 'champagne', animationStyle = 'envelope', cardStyle = 'arch'] = (
        data.theme || ''
      ).split(':');

      setFormData({
        brideName: data.partner_one,
        groomName: data.partner_two,
        date: data.wedding_date,
        location: data.location,
        locationUrl: data.location_url || '',
        theme: WEDDING_THEMES[theme] ? theme : 'champagne',
        animationStyle,
        cardStyle: (CARD_STYLES.some((s) => s.key === cardStyle) ? cardStyle : 'arch') as CardStyleKey,
        type: data.type || 'wedding',
        message: data.message || '',
        dressCodePalette: 'custom',
        dressCodeColors: data.dress_code || DRESS_CODES.earthTone,
      });

      setExistingImages({
        bride: data.image_one_url || '',
        groom: data.image_two_url || '',
      });
      setBrideImage(null);
      setGroomImage(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      alert('Failed to load invitation.');
    }
    setLoading(false);
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    if (file.size > 5 * 1024 * 1024) {
      alert(`Image ${file.name} is larger than 5 MB.`);
      return null;
    }
    try {
      const body = new FormData();
      body.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Upload failed');
      }

      const data = await response.json();
      return data.url;
    } catch (error) {
      console.error('Image upload failed:', error);
      alert('Failed to upload image. Please try again.');
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.brideName || !formData.groomName || !formData.date || !formData.location) {
      setErrorMsg('Please fill in all required text fields.');
      return;
    }

    setLoading(true);
    try {
      let brideImageUrl = editingSlug ? existingImages.bride : null;
      let groomImageUrl = editingSlug ? existingImages.groom : null;

      if (brideImage) {
        const url = await uploadImage(brideImage);
        if (url) brideImageUrl = url;
      }
      if (groomImage) {
        const url = await uploadImage(groomImage);
        if (url) groomImageUrl = url;
      }

      let cardImageUrl: string | null = null;
      if (cardRef.current) {
        try {
          if (typeof document !== 'undefined' && document.fonts?.ready) {
            await document.fonts.ready;
          }
          const dataUrl = await toPng(cardRef.current, { quality: 0.9, pixelRatio: 2, cacheBust: true });
          const res = await fetch(dataUrl);
          const blob = await res.blob();
          const cardFile = new File([blob], `card-${Date.now()}.png`, { type: 'image/png' });
          cardImageUrl = await uploadImage(cardFile);
        } catch (err) {
          console.warn('Primary card toPng failed, trying fallback:', err);
          try {
            const dataUrl = await toPng(cardRef.current, {
              quality: 0.9,
              pixelRatio: 2,
              filter: (node) => {
                if (
                  node instanceof HTMLImageElement &&
                  node.src &&
                  node.src.startsWith('http') &&
                  !node.src.includes(window.location.host)
                ) {
                  return false;
                }
                return true;
              },
            });
            const res = await fetch(dataUrl);
            const blob = await res.blob();
            const cardFile = new File([blob], `card-${Date.now()}.png`, { type: 'image/png' });
            cardImageUrl = await uploadImage(cardFile);
          } catch (fallbackErr) {
            console.error('Card image generation/upload error:', fallbackErr);
          }
        }
      }

      const serializedTheme = `${formData.theme}:${formData.animationStyle}:${formData.cardStyle}`;

      if (editingSlug) {
        const token = localStorage.getItem(`wedding_edit_${editingSlug}`);
        const { error } = await supabase
          .from('weddings')
          .update({
            partner_one: formData.brideName,
            partner_two: formData.groomName,
            wedding_date: formData.date,
            location: formData.location,
            location_url: formData.locationUrl || null,
            theme: serializedTheme,
            image_one_url: brideImageUrl,
            image_two_url: groomImageUrl,
            card_image_url: cardImageUrl,
            type: formData.type,
            message: formData.message.trim() || null,
            dress_code: formData.dressCodeColors,
          })
          .eq('slug', editingSlug)
          .eq('edit_token', token);

        if (error) throw error;
        router.push(`/w/${editingSlug}`);
      } else {
        const slug = arabicToLatinSlug(
          formData.brideName,
          formData.groomName,
          formData.date,
          formData.location
        );
        const { data, error } = await supabase
          .from('weddings')
          .insert({
            slug,
            partner_one: formData.brideName,
            partner_two: formData.groomName,
            wedding_date: formData.date,
            location: formData.location,
            location_url: formData.locationUrl || null,
            theme: serializedTheme,
            image_one_url: brideImageUrl,
            image_two_url: groomImageUrl,
            card_image_url: cardImageUrl,
            type: formData.type,
            message: formData.message.trim() || null,
            dress_code: formData.dressCodeColors,
          })
          .select('slug, edit_token')
          .single();

        if (error) {
          if (error.code === '23505') alert('This exact invitation already exists!');
          else throw error;
          setLoading(false);
          return;
        }
        localStorage.setItem(`wedding_edit_${data.slug}`, data.edit_token);
        router.push(`/w/${data.slug}`);
      }
    } catch (err) {
      console.error('Submission error:', err);
      alert('Something went wrong.');
      setLoading(false);
    }
  };

  const activeTheme = WEDDING_THEMES[formData.theme] || WEDDING_THEMES.champagne;
  const filteredThemes = Object.entries(WEDDING_THEMES).filter(
    ([, t]) => themeCategory === 'all' || t.category === themeCategory
  );

  const resolvedLang =
    cardLang === 'auto'
      ? detectCardLanguage(formData.brideName, formData.groomName, formData.location)
      : cardLang;
  const isUiAr = resolvedLang === 'ar';

  useEffect(() => {
    setDesktopFading(true);
    const t = setTimeout(() => setDesktopFading(false), 180);
    return () => clearTimeout(t);
  }, [formData.theme, formData.cardStyle, cardLang]);

  useEffect(() => {
    if (!desktopCardTiltRef.current) return;
    tiltXTo.current = gsap.quickTo(desktopCardTiltRef.current, 'rotateX', {
      duration: 0.4,
      ease: 'power2.out',
    });
    tiltYTo.current = gsap.quickTo(desktopCardTiltRef.current, 'rotateY', {
      duration: 0.4,
      ease: 'power2.out',
    });
  }, []);

  const handleShuffleDesign = () => {
    const themeKeys = Object.keys(WEDDING_THEMES);
    const randomTheme = themeKeys[Math.floor(Math.random() * themeKeys.length)];
    const randomStyle = CARD_STYLES[Math.floor(Math.random() * CARD_STYLES.length)].key;
    const nameStyles: NameFontStyle[] = ['classic', 'script', 'grand'];
    const randomNameStyle = nameStyles[Math.floor(Math.random() * nameStyles.length)];
    setFormData((prev) => ({ ...prev, theme: randomTheme, cardStyle: randomStyle }));
    setNameStyle(randomNameStyle);
  };

  const handleToggleBackdrop = () => {
    setStageBackdrop((b) => (b === 'auto' ? 'light' : b === 'light' ? 'dark' : 'auto'));
  };

  const handleSharePng = async () => {
    if (!cardRef.current || isSharingPng) return;
    setIsSharingPng(true);
    try {
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        await document.fonts.ready;
      }
      const dataUrl = await toPng(cardRef.current, { quality: 0.95, pixelRatio: 2 });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], 'wedding-invitation-card.png', { type: 'image/png' });

      if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${formData.brideName || 'Sara'} & ${formData.groomName || 'Omar'}`,
        });
      } else {
        const link = document.createElement('a');
        link.download = 'wedding-invitation-card.png';
        link.href = dataUrl;
        link.click();
      }
    } catch (err) {
      console.warn('Share cancelled or unavailable:', err);
    } finally {
      setIsSharingPng(false);
    }
  };

  const currentStyleIndex = Math.max(
    0,
    CARD_STYLES.findIndex((s) => s.key === formData.cardStyle)
  );
  const currentStyleObj = CARD_STYLES[currentStyleIndex] || CARD_STYLES[0];
  const stepDesktopStyle = (delta: number) => {
    const nextIdx = (currentStyleIndex + delta + CARD_STYLES.length) % CARD_STYLES.length;
    setFormData((prev) => ({ ...prev, cardStyle: CARD_STYLES[nextIdx].key }));
  };

  return (
    <main
      ref={studioRef}
      dir={isUiAr ? 'rtl' : 'ltr'}
      style={{ backgroundImage: activeTheme.gradientCss }}
      className={`min-h-screen ${activeTheme.bg} ${activeTheme.text} pt-8 pb-36 lg:pb-12 px-4 sm:px-8 relative transition-colors duration-700`}
    >
      {/* Offscreen full-resolution card for crisp PNG download & R2 export */}
      <div className="fixed -left-[9999px] top-0 w-[480px] pointer-events-none" aria-hidden="true">
        <InvitationCard
          ref={cardRef}
          isExport
          partnerOne={formData.brideName}
          partnerTwo={formData.groomName}
          weddingDate={formData.date}
          location={formData.location}
          type={formData.type}
          imageOneUrl={brideCardImageUrl}
          imageTwoUrl={groomCardImageUrl}
          themeKey={formData.theme}
          lang={cardLang}
          cardStyle={formData.cardStyle}
          portraitShape={portraitShape}
          nameStyle={nameStyle}
          eventTime={eventTime}
          customQuote={customQuote || formData.message.trim()}
          showOrnaments={showOrnaments}
        />
      </div>
      <div className="max-w-6xl mx-auto">
        <div className="studio-stagger flex items-center justify-between mb-8">
          <button
            type="button"
            onClick={() => router.back()}
            className="group flex items-center gap-2 opacity-75 hover:opacity-100 transition-opacity font-medium text-sm cursor-pointer"
          >
            <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>

          <span className="text-[11px] uppercase tracking-[0.3em] opacity-60 font-semibold">
            Invitation Studio
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* STUDIO FORM (Below preview on mobile, left column on desktop) */}
          <div
            className={`order-2 lg:order-1 lg:col-span-7 ${activeTheme.cardBg} backdrop-blur-lg p-6 sm:p-10 rounded-[2rem] shadow-2xl border ${activeTheme.border} transition-colors duration-700`}
          >
            {savedInvitations.length > 0 && !editingSlug && (
              <div className="studio-stagger mb-8">
                <h3 className={`font-serif text-xl italic mb-3 ${activeTheme.accent}`}>Your Invitations</h3>
                <div className="grid gap-2.5">
                  {savedInvitations.map((inv) => (
                    <div
                      key={inv.slug}
                      className={`p-4 rounded-2xl border ${activeTheme.border} flex items-center justify-between`}
                    >
                      <div>
                        <h4 className="font-medium text-sm" dir="auto">
                          {inv.partner_one} & {inv.partner_two}
                        </h4>
                        <p className="text-xs opacity-60 uppercase tracking-wider mt-0.5">
                          {new Date(inv.wedding_date).toLocaleDateString()} • {inv.type}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => router.push(`/w/${inv.slug}`)}
                          className={`text-xs px-3 py-1.5 rounded-full border ${activeTheme.border} hover:opacity-75 cursor-pointer`}
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => loadInvitation(inv.slug)}
                          className={`text-xs px-3 py-1.5 rounded-full cursor-pointer ${activeTheme.buttonBg} ${activeTheme.buttonText}`}
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="h-px my-7 opacity-30" style={{ backgroundColor: activeTheme.accentHex }} />
              </div>
            )}

            <div className="studio-stagger text-center mb-8">
              {editingSlug && (
                <div className="mb-5 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-sm flex justify-between items-center text-left">
                  <span>
                    Editing: <strong>{formData.brideName} & {formData.groomName}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSlug(null);
                      setFormData(DEFAULT_FORM_DATA);
                      setExistingImages({ bride: '', groom: '' });
                      setBrideImage(null);
                      setGroomImage(null);
                    }}
                    className="underline font-medium ml-4 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
              <p className="uppercase tracking-[0.3em] text-[10px] font-bold mb-2 opacity-75" style={{ color: activeTheme.accentHex }}>
                Couture Stationery
              </p>
              <h1 className="text-3xl sm:text-5xl font-serif font-light italic">
                {editingSlug ? 'Refine Your Story' : 'Craft Your Story'}
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-9">
              {errorMsg && (
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm text-center font-medium">
                  {errorMsg}
                </div>
              )}

              {/* Celebration Type */}
              <div className="studio-stagger space-y-4">
                <h3 className={`font-serif text-lg italic ${activeTheme.accent}`}>The Celebration</h3>
                <div className="grid grid-cols-2 gap-3">
                  {['wedding', 'engagement'].map((celebrationType) => (
                    <button
                      key={celebrationType}
                      type="button"
                      onClick={() => setFormData({ ...formData, type: celebrationType })}
                      className={`py-3 rounded-full border transition-all text-xs tracking-widest uppercase font-bold cursor-pointer ${
                        formData.type === celebrationType
                          ? `${activeTheme.buttonBg} ${activeTheme.buttonText} border-transparent shadow-lg`
                          : `${activeTheme.border} opacity-75 hover:opacity-100`
                      }`}
                    >
                      {celebrationType}
                    </button>
                  ))}
                </div>
              </div>

              {/* Couple Names */}
              <div className="studio-stagger space-y-4">
                <h3 className={`font-serif text-lg italic ${activeTheme.accent}`}>The Happy Couple</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest font-bold opacity-65">
                      Bride / Partner One
                    </label>
                    <input
                      required
                      dir="auto"
                      type="text"
                      value={formData.brideName}
                      placeholder="e.g. سارة or Sara"
                      className={`w-full border-b-2 ${activeTheme.border} bg-transparent p-3 outline-none transition-all font-serif text-lg`}
                      onFocus={() => setActiveField('names')}
                      onBlur={() => setActiveField(null)}
                      onChange={(e) => setFormData({ ...formData, brideName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest font-bold opacity-65">
                      Groom / Partner Two
                    </label>
                    <input
                      required
                      dir="auto"
                      type="text"
                      value={formData.groomName}
                      placeholder="e.g. عمر or Omar"
                      className={`w-full border-b-2 ${activeTheme.border} bg-transparent p-3 outline-none transition-all font-serif text-lg`}
                      onFocus={() => setActiveField('names')}
                      onBlur={() => setActiveField(null)}
                      onChange={(e) => setFormData({ ...formData, groomName: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Date, Time & Location */}
              <div className="studio-stagger space-y-4">
                <h3 className={`font-serif text-lg italic ${activeTheme.accent}`}>Date, Time & Venue</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest font-bold opacity-65">Date</label>
                    <input
                      required
                      type="date"
                      min={today}
                      value={formData.date}
                      className={`w-full border-b-2 ${activeTheme.border} bg-transparent p-3 outline-none transition-all cursor-pointer`}
                      onFocus={() => setActiveField('date')}
                      onBlur={() => setActiveField(null)}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest font-bold opacity-65">Time</label>
                    <input
                      type="time"
                      value={eventTime}
                      className={`w-full border-b-2 ${activeTheme.border} bg-transparent p-3 outline-none transition-all cursor-pointer`}
                      onFocus={() => setActiveField('date')}
                      onBlur={() => setActiveField(null)}
                      onChange={(e) => setEventTime(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase tracking-widest font-bold opacity-65">Location Name</label>
                    <input
                      required
                      dir="auto"
                      type="text"
                      value={formData.location}
                      placeholder="Cairo / قصر النيل"
                      className={`w-full border-b-2 ${activeTheme.border} bg-transparent p-3 outline-none transition-all`}
                      onFocus={() => setActiveField('location')}
                      onBlur={() => setActiveField(null)}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold opacity-65">
                    Location Map Link (Optional)
                  </label>
                  <div className="flex flex-col gap-3">
                    <input
                      type="url"
                      placeholder="Paste Google Maps link here..."
                      className={`w-full border-b-2 ${activeTheme.border} bg-transparent p-3 outline-none transition-all text-sm`}
                      value={formData.locationUrl}
                      onChange={(e) => setFormData({ ...formData, locationUrl: e.target.value })}
                    />
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setIsMapModalOpen(true)}
                        className={`flex-1 py-3 px-4 rounded-xl border-2 border-dashed ${activeTheme.border} hover:opacity-80 transition-opacity flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider cursor-pointer`}
                      >
                        Pin Location on Map
                      </button>
                      {formData.locationUrl && formData.locationUrl.includes('query=') && (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, locationUrl: '' })}
                          className="p-3 rounded-xl border border-rose-400/40 text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="Remove Pin"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal Note */}
              <div className="studio-stagger space-y-3">
                <h3 className={`font-serif text-lg italic ${activeTheme.accent}`}>A Romantic Note</h3>
                <textarea
                  rows={3}
                  dir="auto"
                  value={formData.message}
                  placeholder="Optional poetic message in English or العربية..."
                  className={`w-full border-b-2 ${activeTheme.border} bg-transparent p-3 outline-none transition-all font-serif text-base resize-none`}
                  onFocus={() => setActiveField('quote')}
                  onBlur={() => setActiveField(null)}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                />
              </div>

              {/* Card Design Options */}
              <div className="studio-stagger space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className={`font-serif text-lg italic ${activeTheme.accent}`}>Card Design Options</h3>
                  <label className="flex items-center gap-2 text-xs cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={showOrnaments}
                      onChange={(e) => setShowOrnaments(e.target.checked)}
                      className="accent-current"
                    />
                    <span>Show Ornaments</span>
                  </label>
                </div>

                {/* 12 Card Layout Styles — Horizontal Visual Thumbnail Carousel */}
                <div className="studio-scroll flex gap-3 overflow-x-auto snap-x pb-2">
                  {CARD_STYLES.map((style) => (
                    <button
                      key={style.key}
                      type="button"
                      onClick={() => setFormData({ ...formData, cardStyle: style.key })}
                      className={`snap-start shrink-0 p-2 rounded-2xl border-2 flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        formData.cardStyle === style.key
                          ? 'shadow-lg scale-[1.02]'
                          : `${activeTheme.border} opacity-80 hover:opacity-100`
                      }`}
                      style={
                        formData.cardStyle === style.key
                          ? { borderColor: activeTheme.accentHex }
                          : undefined
                      }
                    >
                      <div className="relative w-[108px] h-[142px] rounded-xl overflow-hidden border border-black/10 pointer-events-none">
                        <div className="absolute top-0 left-0 w-[480px] origin-top-left scale-[0.225]">
                          <InvitationCard
                            partnerOne={formData.brideName}
                            partnerTwo={formData.groomName}
                            weddingDate={formData.date}
                            location={formData.location}
                            type={formData.type}
                            themeKey={formData.theme}
                            lang={cardLang}
                            cardStyle={style.key}
                            portraitShape={portraitShape}
                            nameStyle={nameStyle}
                            eventTime={eventTime}
                            showOrnaments={showOrnaments}
                          />
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold leading-tight max-w-[108px] truncate">
                        {isUiAr ? style.labelAr : style.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Portrait Shape & Name Typography */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold opacity-65 block">
                      Portrait Frame Shape
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { key: 'circle', label: 'Circle' },
                          { key: 'arch', label: 'Arch' },
                          { key: 'square', label: 'Square' },
                        ] as { key: PortraitShape; label: string }[]
                      ).map((shape) => (
                        <button
                          key={shape.key}
                          type="button"
                          onClick={() => setPortraitShape(shape.key)}
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                            portraitShape === shape.key
                              ? `${activeTheme.buttonBg} ${activeTheme.buttonText} border-transparent shadow-sm`
                              : `${activeTheme.border} opacity-75 hover:opacity-100`
                          }`}
                        >
                          {shape.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest font-bold opacity-65 block">
                      Name Typography
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { key: 'classic', label: 'Classic' },
                          { key: 'script', label: 'Script' },
                          { key: 'grand', label: 'Grand' },
                        ] as { key: NameFontStyle; label: string }[]
                      ).map((ns) => (
                        <button
                          key={ns.key}
                          type="button"
                          onClick={() => setNameStyle(ns.key)}
                          className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                            nameStyle === ns.key
                              ? `${activeTheme.buttonBg} ${activeTheme.buttonText} border-transparent shadow-sm`
                              : `${activeTheme.border} opacity-75 hover:opacity-100`
                          }`}
                        >
                          {ns.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Language Mode */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold opacity-65 block">
                    Card Language Mode
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {CARD_LANG_OPTIONS.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setCardLang(opt.key)}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          cardLang === opt.key
                            ? `${activeTheme.buttonBg} ${activeTheme.buttonText} border-transparent shadow-md`
                            : `${activeTheme.border} opacity-75 hover:opacity-100`
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Poetic Quote Preset / Custom */}
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold opacity-65 block">
                    Card Poetic Quote (Optional)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {ROMANTIC_CARD_QUOTES.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCustomQuote(q.text)}
                        className={`px-3 py-1.5 rounded-full border text-[11px] transition-all cursor-pointer ${
                          customQuote === q.text
                            ? `${activeTheme.buttonBg} ${activeTheme.buttonText} border-transparent`
                            : `${activeTheme.border} opacity-75 hover:opacity-100`
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    dir="auto"
                    value={customQuote}
                    onChange={(e) => setCustomQuote(e.target.value)}
                    placeholder="Or type your own romantic verse..."
                    className={`w-full border-b ${activeTheme.border} bg-transparent p-2.5 outline-none text-xs`}
                  />
                </div>
              </div>

              {/* Themes Picker (26 themes with category filter) */}
              <div className="studio-stagger space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className={`font-serif text-lg italic ${activeTheme.accent}`}>
                    Choose Your Theme ({Object.keys(WEDDING_THEMES).length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {THEME_CATEGORIES.map((cat) => (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setThemeCategory(cat.key)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border transition-all cursor-pointer ${
                          themeCategory === cat.key
                            ? `${activeTheme.buttonBg} ${activeTheme.buttonText} border-transparent`
                            : `${activeTheme.border} opacity-70 hover:opacity-100`
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="studio-scroll grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[280px] overflow-y-auto pe-1">
                  {filteredThemes.map(([themeKey, themeStyles]) => (
                    <button
                      key={themeKey}
                      type="button"
                      onClick={() => setFormData({ ...formData, theme: themeKey })}
                      className={`p-3 rounded-2xl border-2 transition-all flex flex-col items-start gap-2 text-start cursor-pointer ${
                        formData.theme === themeKey
                          ? 'shadow-lg scale-[1.01]'
                          : `${activeTheme.border} opacity-85 hover:opacity-100`
                      }`}
                      style={
                        formData.theme === themeKey
                          ? { borderColor: activeTheme.accentHex }
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-1.5">
                        {themeStyles.swatch.map((hex, idx) => (
                          <span
                            key={idx}
                            className="w-4 h-4 rounded-full border border-black/15 shadow-xs"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <span className="text-xs font-semibold leading-tight truncate w-full">
                        {isUiAr ? themeStyles.nameAr : themeStyles.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Opening Reveal Picker (14 reveals) */}
              <div className="studio-stagger space-y-3">
                <h3 className={`font-serif text-lg italic ${activeTheme.accent}`}>
                  Opening Reveal Style ({ANIMATION_STYLES.length})
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {ANIMATION_STYLES.map((anim) => (
                    <div
                      key={anim.key}
                      onClick={() => setFormData({ ...formData, animationStyle: anim.key })}
                      className={`p-3.5 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                        formData.animationStyle === anim.key
                          ? 'shadow-lg scale-[1.02]'
                          : `${activeTheme.border} opacity-80 hover:opacity-100`
                      }`}
                      style={
                        formData.animationStyle === anim.key
                          ? { borderColor: activeTheme.accentHex }
                          : undefined
                      }
                    >
                      <span className="text-xl">{anim.icon}</span>
                      <span className="text-[11px] font-semibold text-center">{anim.label}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPreviewStyle(anim.key);
                        }}
                        className="text-[9px] font-bold tracking-wider px-2.5 py-0.5 rounded-full border mt-1 uppercase cursor-pointer opacity-80 hover:opacity-100"
                        style={{ borderColor: activeTheme.accentHex, color: activeTheme.accentHex }}
                      >
                        Preview
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dress Code */}
              <div className="studio-stagger space-y-3">
                <h3 className={`font-serif text-lg italic ${activeTheme.accent}`}>Evening Dress Code</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Object.entries(DRESS_CODES).map(([key, colors]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, dressCodePalette: key, dressCodeColors: colors })
                      }
                      className={`p-3.5 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 cursor-pointer ${
                        formData.dressCodePalette === key
                          ? 'shadow-md'
                          : `${activeTheme.border} opacity-75 hover:opacity-100`
                      }`}
                      style={
                        formData.dressCodePalette === key
                          ? { borderColor: activeTheme.accentHex }
                          : undefined
                      }
                    >
                      <span className="text-[10px] font-bold uppercase tracking-widest">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <div className="flex gap-1">
                        {colors.map((c, i) => (
                          <div key={i} className="w-4 h-4 rounded-full" style={{ backgroundColor: c }} />
                        ))}
                      </div>
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, dressCodePalette: 'custom' })}
                    className={`p-3.5 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 cursor-pointer ${
                      formData.dressCodePalette === 'custom'
                        ? 'shadow-md'
                        : `${activeTheme.border} opacity-75 hover:opacity-100`
                    }`}
                    style={
                      formData.dressCodePalette === 'custom'
                        ? { borderColor: activeTheme.accentHex }
                        : undefined
                    }
                  >
                    <span className="text-[10px] font-bold uppercase tracking-widest">Custom</span>
                    <div className="flex gap-1">
                      {formData.dressCodeColors.map((c, i) => (
                        <div
                          key={i}
                          className="relative w-4 h-4 rounded-full overflow-hidden border border-black/15"
                        >
                          {formData.dressCodePalette === 'custom' ? (
                            <input
                              type="color"
                              value={c}
                              onChange={(e) => {
                                const newColors = [...formData.dressCodeColors];
                                newColors[i] = e.target.value;
                                setFormData({ ...formData, dressCodeColors: newColors });
                              }}
                              className="absolute inset-[-8px] w-[200%] h-[200%] cursor-pointer border-0 p-0"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-tr from-rose-300 via-amber-200 to-indigo-300" />
                          )}
                        </div>
                      ))}
                    </div>
                  </button>
                </div>
              </div>

              {/* Portraits */}
              <div className="studio-stagger space-y-3">
                <h3 className={`font-serif text-lg italic ${activeTheme.accent}`}>Couple Portraits</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    {
                      label: 'Bride / Partner 1',
                      file: brideImage,
                      existing: existingImages.bride,
                      preview: bridePreviewUrl,
                      onSelect: setBrideImage,
                    },
                    {
                      label: 'Groom / Partner 2',
                      file: groomImage,
                      existing: existingImages.groom,
                      preview: groomPreviewUrl,
                      onSelect: setGroomImage,
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className={`p-4 border-2 border-dashed rounded-3xl text-center ${activeTheme.border}`}
                    >
                      <label className="cursor-pointer block relative">
                        {item.preview && (
                          <div className="w-full aspect-square rounded-2xl overflow-hidden mb-3 shadow-sm">
                            <img src={item.preview} alt={item.label} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <p className="text-[10px] font-bold uppercase mb-1">
                          {item.file ? `✓ ${item.label}` : item.existing ? '✓ Existing Photo' : `Upload ${item.label}`}
                        </p>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onClick={(e: any) => {
                            e.target.value = null;
                          }}
                          onChange={(e) => {
                            const file = e.target.files ? e.target.files[0] : null;
                            if (file && file.size > 5 * 1024 * 1024) {
                              alert('Image size should be max 5 MB');
                              e.target.value = '';
                              return;
                            }
                            item.onSelect(file);
                          }}
                        />
                        <span className="text-xs opacity-55">Max 5MB</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <div className="studio-stagger pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full font-serif text-xl py-4 rounded-full hover:opacity-90 hover:shadow-2xl transition-all disabled:opacity-50 cursor-pointer ${activeTheme.buttonBg} ${activeTheme.buttonText}`}
                >
                  {loading
                    ? 'Crafting Your Invitation...'
                    : editingSlug
                    ? 'Update Invitation'
                    : 'Publish Invitation'}
                </button>
              </div>
            </form>
          </div>

          {/* DESKTOP STICKY LIVE CARD PREVIEW */}
          <div className="hidden lg:block lg:order-2 lg:col-span-5 lg:sticky lg:top-8 z-30 space-y-4">
            <div
              className={`rounded-[2rem] p-6 border ${activeTheme.border} ${
                stageBackdrop === 'light'
                  ? 'bg-[#f6f3ee]'
                  : stageBackdrop === 'dark'
                  ? 'bg-[#100e12]'
                  : activeTheme.cardBg
              } backdrop-blur-xl shadow-2xl transition-colors duration-300`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <h3 className={`font-serif text-lg italic ${activeTheme.accent}`}>
                    {isUiAr ? 'معاينة الكارت المباشرة' : 'Live Card Studio'}
                  </h3>
                  <p className="text-[11px] opacity-65">
                    {isUiAr ? currentStyleObj.labelAr : currentStyleObj.label} • {currentStyleIndex + 1}/{CARD_STYLES.length}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleShuffleDesign}
                    className={`w-8 h-8 rounded-full border ${activeTheme.border} flex items-center justify-center text-xs cursor-pointer hover:opacity-80`}
                    title={isUiAr ? 'تشكيلة عشوائية' : 'Surprise Me'}
                  >
                    ✨
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleBackdrop}
                    className={`w-8 h-8 rounded-full border ${activeTheme.border} flex items-center justify-center text-xs cursor-pointer hover:opacity-80`}
                    title={isUiAr ? 'تبديل خلفية المعاينة' : 'Toggle Stage Backdrop'}
                  >
                    {stageBackdrop === 'dark' ? '🌙' : stageBackdrop === 'light' ? '☀️' : '◐'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsLightboxOpen(true)}
                    className={`w-8 h-8 rounded-full border ${activeTheme.border} flex items-center justify-center text-xs cursor-pointer hover:opacity-80`}
                    title={isUiAr ? 'عرض مكبّر' : 'Expand View'}
                  >
                    ⛶
                  </button>
                  <button
                    type="button"
                    disabled={isSharingPng}
                    onClick={handleSharePng}
                    className={`w-8 h-8 rounded-full border ${activeTheme.border} flex items-center justify-center text-xs cursor-pointer hover:opacity-80 disabled:opacity-50`}
                    title={isUiAr ? 'مشاركة' : 'Share PNG'}
                  >
                    {isSharingPng ? '…' : '↗'}
                  </button>
                  <button
                    type="button"
                    disabled={isDownloadingPng}
                    onClick={handleDownloadCard}
                    className={`px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider rounded-full shadow transition-all hover:opacity-90 cursor-pointer flex items-center gap-1.5 disabled:opacity-60 ${activeTheme.buttonBg} ${activeTheme.buttonText}`}
                  >
                    {isDownloadingPng ? (
                      <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span>📥</span>
                    )}
                    <span>{isDownloadingPng ? 'Saving' : 'PNG'}</span>
                  </button>
                </div>
              </div>

              {/* Desktop Quick Language Switcher + Style Stepper */}
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-1">
                  {CARD_LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setCardLang(opt.key)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-all cursor-pointer ${
                        cardLang === opt.key
                          ? `${activeTheme.buttonBg} ${activeTheme.buttonText} border-transparent`
                          : `${activeTheme.border} opacity-75 hover:opacity-100`
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => stepDesktopStyle(-1)}
                    className={`w-7 h-7 rounded-full border ${activeTheme.border} flex items-center justify-center text-xs cursor-pointer hover:opacity-80`}
                    title="Previous style"
                  >
                    {isUiAr ? '›' : '‹'}
                  </button>
                  <button
                    type="button"
                    onClick={() => stepDesktopStyle(1)}
                    className={`w-7 h-7 rounded-full border ${activeTheme.border} flex items-center justify-center text-xs cursor-pointer hover:opacity-80`}
                    title="Next style"
                  >
                    {isUiAr ? '‹' : '›'}
                  </button>
                </div>
              </div>

              {/* 3D Hover Tilt + Specular Sheen Preview Stage */}
              <div
                style={{ perspective: '1200px' }}
                onPointerMove={(e) => {
                  if (!desktopCardTiltRef.current || e.pointerType === 'touch') return;
                  const rect = desktopCardTiltRef.current.getBoundingClientRect();
                  const nx = (e.clientX - rect.left) / rect.width;
                  const ny = (e.clientY - rect.top) / rect.height;
                  tiltXTo.current?.(-(ny - 0.5) * 8);
                  tiltYTo.current?.((nx - 0.5) * 10);
                  setSheenPos({ x: nx * 100, y: ny * 100, active: true });
                }}
                onPointerLeave={() => {
                  tiltXTo.current?.(0);
                  tiltYTo.current?.(0);
                  setSheenPos((p) => ({ ...p, active: false }));
                }}
              >
                <div
                  ref={desktopCardTiltRef}
                  style={{ transformStyle: 'preserve-3d' }}
                  className={`relative rounded-[2rem] transition-opacity duration-200 ${
                    desktopFading ? 'opacity-65' : 'opacity-100'
                  }`}
                >
                  {/* Specular Light Sheen */}
                  <div
                    className="absolute inset-0 rounded-[2rem] pointer-events-none z-30 transition-opacity duration-300"
                    style={{
                      opacity: sheenPos.active ? 0.35 : 0,
                      background: `radial-gradient(circle at ${sheenPos.x}% ${sheenPos.y}%, rgba(255,255,255,0.45) 0%, transparent 55%)`,
                    }}
                  />
                  <InvitationCard
                    partnerOne={formData.brideName}
                    partnerTwo={formData.groomName}
                    weddingDate={formData.date}
                    location={formData.location}
                    type={formData.type}
                    imageOneUrl={brideCardImageUrl}
                    imageTwoUrl={groomCardImageUrl}
                    themeKey={formData.theme}
                    lang={cardLang}
                    cardStyle={formData.cardStyle}
                    portraitShape={portraitShape}
                    nameStyle={nameStyle}
                    eventTime={eventTime}
                    customQuote={customQuote || formData.message.trim()}
                    showOrnaments={showOrnaments}
                    highlightField={activeField}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE DRAGGABLE 3-DETENT BOTTOM SHEET PREVIEW */}
      <MobilePreviewSheet
        partnerOne={formData.brideName}
        partnerTwo={formData.groomName}
        weddingDate={formData.date}
        location={formData.location}
        type={formData.type}
        imageOneUrl={brideCardImageUrl}
        imageTwoUrl={groomCardImageUrl}
        themeKey={formData.theme}
        onThemeChange={(k) => setFormData({ ...formData, theme: k })}
        cardLang={cardLang}
        onCardLangChange={setCardLang}
        cardStyle={formData.cardStyle}
        onCardStyleChange={(s) => setFormData({ ...formData, cardStyle: s })}
        portraitShape={portraitShape}
        nameStyle={nameStyle}
        eventTime={eventTime}
        customQuote={customQuote || formData.message.trim()}
        showOrnaments={showOrnaments}
        highlightField={activeField}
        isKeyboardOpen={isKeyboardOpen}
        isDownloadingPng={isDownloadingPng}
        isSharingPng={isSharingPng}
        onDownloadPng={handleDownloadCard}
        onSharePng={handleSharePng}
        onShuffle={handleShuffleDesign}
        backdrop={stageBackdrop}
        onToggleBackdrop={handleToggleBackdrop}
        isUiAr={isUiAr}
        activeTheme={activeTheme}
      />

      {/* Fullscreen Card Lightbox Modal */}
      {isLightboxOpen && (
        <div
          onClick={() => setIsLightboxOpen(false)}
          className="fixed inset-0 z-[75] bg-stone-950/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-6 right-6 z-[80] bg-white/15 hover:bg-white/25 border border-white/25 text-white w-11 h-11 rounded-full flex items-center justify-center text-lg cursor-pointer"
          >
            ✕
          </button>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[480px]">
            <InvitationCard
              partnerOne={formData.brideName}
              partnerTwo={formData.groomName}
              weddingDate={formData.date}
              location={formData.location}
              type={formData.type}
              imageOneUrl={brideCardImageUrl}
              imageTwoUrl={groomCardImageUrl}
              themeKey={formData.theme}
              lang={cardLang}
              cardStyle={formData.cardStyle}
              portraitShape={portraitShape}
              nameStyle={nameStyle}
              eventTime={eventTime}
              customQuote={customQuote || formData.message.trim()}
              showOrnaments={showOrnaments}
            />
          </div>
        </div>
      )}

      {isMapModalOpen && (
        <MapPicker
          onClose={() => setIsMapModalOpen(false)}
          onLocationSelect={(lat, lng) => {
            const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
            setFormData({ ...formData, locationUrl: url });
          }}
        />
      )}

      {/* Live Animation Preview Modal */}
      {previewStyle && (
        <div className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setPreviewStyle(null)}
            className="absolute top-6 right-6 z-[80] bg-white/15 hover:bg-white/25 border border-white/25 text-white w-11 h-11 rounded-full flex items-center justify-center text-lg shadow-2xl transition-all cursor-pointer"
          >
            ✕
          </button>

          <div className="mb-4 text-center pointer-events-none px-4">
            <p className="text-[10px] uppercase tracking-[0.25em] text-amber-300 font-bold mb-1">
              Live Opening Preview
            </p>
            <h4 className="text-white text-base sm:text-lg font-serif italic">
              Tap the invitation to experience the reveal
            </h4>
          </div>

          <div className="w-full max-w-lg h-[78vh] sm:h-[82vh] rounded-3xl bg-stone-950 border border-stone-800 shadow-2xl relative overflow-y-auto studio-scroll select-none">
            <AnimatedInvitation
              key={previewStyle}
              isPreview
              wedding={{
                partner_one: formData.brideName || 'Layla',
                partner_two: formData.groomName || 'Omar',
                wedding_date: formData.date || new Date().toISOString().split('T')[0],
                location: formData.location || 'The White Garden, Cairo',
                location_url: formData.locationUrl || null,
                theme: `${formData.theme}:${previewStyle}:${formData.cardStyle}`,
                type: formData.type || 'wedding',
                message: formData.message || '',
                image_one_url: null,
                image_two_url: null,
                resolved_location_url: formData.locationUrl || null,
              }}
              theme={activeTheme}
            />
          </div>
        </div>
      )}
    </main>
  );
}
