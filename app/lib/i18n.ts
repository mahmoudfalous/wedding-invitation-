// app/lib/i18n.ts

export type CardLanguageMode = 'auto' | 'en' | 'ar' | 'mixed';
export type ResolvedCardLanguage = 'en' | 'ar' | 'mixed';
export type PortraitShape = 'circle' | 'arch' | 'square';
export type NameFontStyle = 'classic' | 'script' | 'grand';
export type CardStyleKey =
  | 'arch'
  | 'floral'
  | 'editorial'
  | 'royal'
  | 'polaroid'
  | 'minimalLuxe'
  | 'arabesque'
  | 'celestial'
  | 'glassCard'
  | 'vintageStamp'
  | 'splitFrame'
  | 'ribbonFrame';

export const CARD_STYLES: {
  key: CardStyleKey;
  label: string;
  labelAr: string;
  description: string;
  icon: string;
}[] = [
  {
    key: 'arch',
    label: 'Botanical Arch',
    labelAr: 'قوس نباتي',
    description: 'Curved arch frame & double hairline',
    icon: '🏛️',
  },
  {
    key: 'floral',
    label: 'Garden Floral',
    labelAr: 'حديقة الزهور',
    description: 'Delicate botanical corner vines',
    icon: '🌿',
  },
  {
    key: 'editorial',
    label: 'Vogue Editorial',
    labelAr: 'تصميم تحريري',
    description: 'High-fashion rules & oversized serif',
    icon: '✨',
  },
  {
    key: 'royal',
    label: 'Royal Crest',
    labelAr: 'شعار ملكي',
    description: 'Double gilded border & top crest',
    icon: '👑',
  },
  {
    key: 'polaroid',
    label: 'Keepsake Polaroid',
    labelAr: 'بطاقة ذكريات',
    description: 'Soft layered photo frames & seal',
    icon: '📸',
  },
  {
    key: 'minimalLuxe',
    label: 'Quiet Luxury',
    labelAr: 'فخامة هادئة',
    description: 'Pure negative space & monogram',
    icon: '🤍',
  },
  {
    key: 'arabesque',
    label: 'Andalusian Arch',
    labelAr: 'قوس أندلسي',
    description: 'Pointed Moorish arch & star motifs',
    icon: '🕌',
  },
  {
    key: 'celestial',
    label: 'Starlight Arc',
    labelAr: 'قوس النجوم',
    description: 'Crescent moon & constellation arc',
    icon: '🌙',
  },
  {
    key: 'glassCard',
    label: 'Frosted Silk',
    labelAr: 'حرير زجاجي',
    description: 'Translucent inner glass layer',
    icon: '🪞',
  },
  {
    key: 'vintageStamp',
    label: 'Postage Keepsake',
    labelAr: 'طابع بريد فاخر',
    description: 'Perforated stamp frame & seal',
    icon: '💌',
  },
  {
    key: 'splitFrame',
    label: 'Split Editorial',
    labelAr: 'تصميم مقسوم',
    description: 'Two-tone layered luxury bands',
    icon: '🎞️',
  },
  {
    key: 'ribbonFrame',
    label: 'Gilded Ribbon',
    labelAr: 'شريط ذهبي',
    description: 'Vertical silk sash & top crest',
    icon: '🎀',
  },
];

export const ROMANTIC_CARD_QUOTES: {
  id: string;
  label: string;
  text: string;
}[] = [
  { id: 'none', label: 'No Quote', text: '' },
  {
    id: 'en1',
    label: 'EN • Forever Entwined',
    text: '“Two souls, one heart — forever entwined.”',
  },
  {
    id: 'en2',
    label: 'EN • Favorite Story',
    text: '“Every love story is beautiful, but ours is our favorite.”',
  },
  {
    id: 'ar1',
    label: 'AR • تلاقت أرواحنا',
    text: '«تلاقت أرواحنا قبل الأيادي، فكان الحب أجمل الحكايات»',
  },
  {
    id: 'ar2',
    label: 'AR • بارك الله لكما',
    text: '«بارك الله لكما وبارك عليكما وجمع بينكما في خير»',
  },
  {
    id: 'mix1',
    label: 'Bilingual • Forever / للأبد',
    text: 'معاً إلى الأبد • Forever Begins Here',
  },
];

export function formatEventTime(
  time24: string | undefined | null,
  lang: ResolvedCardLanguage
): string {
  const raw = (time24 || '20:00').trim();
  const match = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) {
    return lang === 'ar' ? '8:00 مساءً' : lang === 'mixed' ? '8:00 PM • 8:00 مساءً' : '8:00 PM';
  }
  const h = Math.min(23, Math.max(0, Number(match[1])));
  const m = match[2];
  const isPm = h >= 12;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const enStr = `${h12}:${m} ${isPm ? 'PM' : 'AM'}`;
  const arStr = `${h12}:${m} ${isPm ? 'مساءً' : 'صباحاً'}`;

  if (lang === 'ar') return arStr;
  if (lang === 'mixed') return `${enStr}  •  ${arStr}`;
  return enStr;
}

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const LATIN_CHAR_REGEX = /[A-Za-z]/;

export function hasArabic(text?: string | null): boolean {
  return Boolean(text && ARABIC_CHAR_REGEX.test(text));
}

export function hasLatin(text?: string | null): boolean {
  return Boolean(text && LATIN_CHAR_REGEX.test(text));
}

/**
 * Detects whether a wedding card's couple/location fields are English-only,
 * Arabic-only, or mixed (both Arabic and Latin scripts present).
 */
export function detectCardLanguage(
  partnerOne?: string | null,
  partnerTwo?: string | null,
  location?: string | null
): ResolvedCardLanguage {
  const combined = [partnerOne, partnerTwo, location]
    .filter((v) => v && v !== 'Bride' && v !== 'Groom' && v !== 'Venue / Location')
    .join(' ');

  const ar = hasArabic(combined);
  const en = hasLatin(combined);

  if (ar && en) return 'mixed';
  if (ar) return 'ar';
  return 'en';
}

/**
 * Per-field script typography helper so Arabic text never receives
 * positive letter-spacing or italic Latin styling, even inside EN or mixed cards.
 */
export function getFieldTypography(
  text: string | undefined | null,
  latinClass: string,
  arabicClass: string
): { dir: 'rtl' | 'ltr'; className: string; isArabicField: boolean } {
  const isAr = hasArabic(text);
  return {
    dir: isAr ? 'rtl' : 'ltr',
    className: isAr ? `${arabicClass} arabic-text tracking-normal not-italic` : latinClass,
    isArabicField: isAr,
  };
}

/**
 * Safe monogram helper for wax seals, lockets, and crests.
 * Handles English initials, Arabic initials (without italic/tracking), and mixed pairs.
 */
export function getMonogram(
  partnerOne?: string | null,
  partnerTwo?: string | null
): {
  first: string;
  second: string;
  connector: string;
  isArabicFirst: boolean;
  isArabicSecond: boolean;
  hasAnyArabic: boolean;
} {
  const p1 = (partnerOne || 'A').trim();
  const p2 = (partnerTwo || 'B').trim();
  const first = Array.from(p1)[0] || 'A';
  const second = Array.from(p2)[0] || 'B';
  const isArabicFirst = hasArabic(first);
  const isArabicSecond = hasArabic(second);
  const hasAnyArabic = isArabicFirst || isArabicSecond;

  return {
    first: isArabicFirst ? first : first.toUpperCase(),
    second: isArabicSecond ? second : second.toUpperCase(),
    connector: isArabicFirst && isArabicSecond ? 'و' : '&',
    isArabicFirst,
    isArabicSecond,
    hasAnyArabic,
  };
}

const ARABIC_TRANSLIT_MAP: Record<string, string> = {
  أ: 'a',
  إ: 'e',
  آ: 'a',
  ا: 'a',
  ب: 'b',
  ت: 't',
  ث: 'th',
  ج: 'j',
  ح: 'h',
  خ: 'kh',
  د: 'd',
  ذ: 'dh',
  ر: 'r',
  ز: 'z',
  س: 's',
  ش: 'sh',
  ص: 's',
  ض: 'd',
  ط: 't',
  ظ: 'z',
  ع: 'a',
  غ: 'gh',
  ف: 'f',
  ق: 'q',
  ك: 'k',
  ل: 'l',
  م: 'm',
  ن: 'n',
  ه: 'h',
  ة: 'a',
  و: 'w',
  ي: 'y',
  ى: 'a',
  ئ: 'y',
  ؤ: 'w',
  ء: '',
  // Ignore Arabic diacritics
  '\u064B': '',
  '\u064C': '',
  '\u064D': '',
  '\u064E': '',
  '\u064F': '',
  '\u0650': '',
  '\u0651': '',
  '\u0652': '',
};

function transliterateText(input: string): string {
  return Array.from(input.toLowerCase())
    .map((ch) => (ch in ARABIC_TRANSLIT_MAP ? ARABIC_TRANSLIT_MAP[ch] : ch))
    .join('');
}

/**
 * Generates a clean, URL-safe, collision-resistant slug even when names or locations are in Arabic.
 */
export function arabicToLatinSlug(
  bride: string,
  groom: string,
  date: string,
  location: string
): string {
  const datePart = date ? date.split('-').reverse().join('-') : '';
  const locPart = transliterateText(location.split(',')[0].trim());
  const bridePart = transliterateText(bride.trim());
  const groomPart = transliterateText(groom.trim());
  const randomSuffix = Math.random().toString(36).substring(2, 6);

  const rawSlug = [bridePart, groomPart, datePart, locPart, randomSuffix]
    .filter(Boolean)
    .join('-');

  const cleaned = rawSlug
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return cleaned || `wedding-${Date.now().toString(36)}-${randomSuffix}`;
}

export function formatLocalizedDate(
  dateInput: string | Date,
  lang: 'en' | 'ar',
  options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }
): string {
  if (!dateInput) {
    return lang === 'ar' ? 'يومنا المميز' : 'Our Special Day';
  }
  try {
    const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(date.getTime())) return String(dateInput);
    const locale = lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US';
    return date.toLocaleDateString(locale, options);
  } catch {
    return String(dateInput);
  }
}

export const TRANSLATIONS = {
  en: {
    // Hero
    typeWedding: 'A Celebration of Eternal Love',
    typeEngagement: 'A Promise of Forever',
    letsGetMarried: 'Forever Begins Here',
    letsGetEngaged: 'Two Hearts, One Promise',
    days: 'Days',
    hours: 'Hours',
    mins: 'Mins',
    // Welcome
    dearGuests: 'Dearest Family & Friends',
    defaultWeddingMsg:
      'Every love story is beautiful, but ours is our favorite. With full hearts and endless gratitude, we invite you to witness the moment we say "I do" and begin our forever together.',
    defaultEngagementMsg:
      'A quiet promise, a lifetime of dreams. With joy in our hearts, we invite you to celebrate our engagement — an evening of warmth, laughter, and the first chapter of our forever.',
    quote1: '“In all the world, there is no heart for me like yours.”',
    // Calendar
    saveTheDate: 'Save The Date',
    quote2: '“Whatever our souls are made of, his and mine are the same.”',
    // Location
    location: 'The Venue',
    venueDesc:
      'An enchanting evening framed by warm candlelight, soft melodies, and the company of everyone we hold dear.',
    viewOnMap: 'Open in Maps',
    quote3: '“And suddenly, all the love songs were about you.”',
    // Dress Code
    dressCode: 'Evening Attire',
    dressCodeDesc:
      'We would be honored to see you dressed in these timeless hues as we celebrate under the stars.',
    quote4: '“Two souls with but a single thought, two hearts that beat as one.”',
    // RSVP
    rsvp: 'Kindly Reply',
    kindlyReply: 'Please RSVP by',
    willYouAttend: 'Will you grace us with your presence?',
    happilyAttend: 'Joyfully Accepts',
    regretfullyDecline: 'Regretfully Declines',
    yourName: 'Full Name',
    guestFullName: 'Enter your full name',
    guestsCount: 'Number of Guests',
    guest: 'Guest',
    guests: 'Guests',
    messageToCouple: 'A Wish for the Couple',
    messagePlaceholder: 'Leave a heartfelt blessing, note, or dietary request...',
    submitRsvp: 'Confirm Attendance',
    thankYou: 'With All Our Love, Thank You!',
    rsvpReceived:
      'Your response has been tenderly received. Counting down the days until we celebrate together.',
    editResponse: 'Update Response',
    // Creator Dashboard
    creatorAccess: 'Host Studio',
    rsvpDashboard: 'Guest List & RSVPs',
    realtimeStats: 'Live guest responses',
    refreshList: 'Refresh',
    responses: 'Responses',
    attending: 'Attending',
    declined: 'Declined',
    totalGuests: 'Total Guests',
    guestName: 'Guest Name',
    status: 'Status',
    count: 'Guests',
    messageNotes: 'Blessing / Note',
    rsvpDate: 'Date',
    loadingGuests: 'Loading guest responses...',
    noResponses: 'No responses yet. Share your invitation link with your loved ones!',
    // Outro & Card
    withLove: 'Forever & Always',
    shareInvitation: 'Share This Moment',
    copied: 'Link Copied!',
    wantInvitation: 'Dreaming of an invitation like this?',
    createYourOwn: 'Craft Your Story',
    tapToOpen: 'Tap gently to open',
    cardHeaderWedding: 'With Joy & Gratitude, We Invite You To',
    cardHeaderEngagement: 'Together With Their Families, Celebrate',
    cardTitleWedding: 'The Wedding Celebration Of',
    cardTitleEngagement: 'The Engagement Celebration Of',
    cardVenueLabel: 'Ceremony & Reception',
    cardTime: '8:00 PM',
    cardFooter: 'ForeverInvites • Save The Date',
    officialCardTitle: 'Your Keepsake Invitation Card',
    officialCardSubtitle: 'Save or share this bespoke stationery card with family & friends.',
    downloadCard: 'Download Keepsake Card',
  },
  ar: {
    // Hero
    typeWedding: 'ليلةٌ يزهرُ فيها الحبُّ للأبد',
    typeEngagement: 'بدايةُ حكايةٍ مكتوبةٍ بالودّ',
    letsGetMarried: 'معاً إلى الأبد',
    letsGetEngaged: 'عهدُ حبٍّ ولقاء',
    days: 'يوم',
    hours: 'ساعة',
    mins: 'دقيقة',
    // Welcome
    dearGuests: 'أحبّتنا وأهلنا الكرام',
    defaultWeddingMsg:
      'لأنّ الفرح لا يكتمل إلا بوجود من نحب، نفتح قلوبنا لدعوتكم إلى أجمل ليالي العمر؛ حيث تجتمع القلوب على المودّة وتبدأ رحلتنا معاً نحو غدٍ يفيض بالحب والسكينة.',
    defaultEngagementMsg:
      'بقلوبٍ يغمرها الامتنان والفرح، يسعدنا أن تشاركونا فرحة خطوبتنا؛ أمسيةٌ دافئة تزداد بهاءً بحضوركم ودعواتكم الصادقة لبداية حكايتنا.',
    quote1: '«تَلاقَتْ أرواحُنا قبلَ الأيادي، فكانَ الحُبُّ أجملَ ما في الوجود»',
    // Calendar
    saveTheDate: 'احفظوا هذا الموعد في قلوبكم',
    quote2: '«وفي عينيكِ وطنٌ لا يغادره السلام، وفي قربكِ تكتمل الحكاية»',
    // Location
    location: 'مكان اللقاء',
    venueDesc:
      'أمسيةٌ حالمة تحت أضواءٍ دافئةٍ وأجواءٍ آسرة، تزداد سحراً وبهجةً بحضوركم الكريم.',
    viewOnMap: 'افتح الموقع على الخريطة',
    quote3: '«كلُّ الدروبِ التي تقودني إليكِ... تزهرُ ورداً»',
    // Dress Code
    dressCode: 'إطلالة الأمسية',
    dressCodeDesc:
      'يسعدنا أن تتألّقوا بهذه التدرّجات الهادئة لتكتمل لوحةُ الفرح في يومنا المميّز.',
    quote4: '«روحانِ في جسدٍ، وقلبٌ واحدٌ ينبضُ بالوفاء»',
    // RSVP
    rsvp: 'تأكيد الحضور',
    kindlyReply: 'يُرجى التكرم بالرد قبل',
    willYouAttend: 'هل تشرّفوننا بحضوركم البهي؟',
    happilyAttend: 'بكلّ سرور، سنحضر',
    regretfullyDecline: 'نعتذر مع خالص المحبة',
    yourName: 'الاسم الكريم',
    guestFullName: 'اكتب اسمك الكامل هنا',
    guestsCount: 'عدد الضيوف',
    guest: 'ضيف',
    guests: 'ضيوف',
    messageToCouple: 'كلمة محبّة للعروسين',
    messagePlaceholder: 'اترك لنا دعوةً جميلة أو تهنئةً من القلب...',
    submitRsvp: 'تأكيد الرد',
    thankYou: 'شكراً من القلب!',
    rsvpReceived:
      'وصلتنا رسالتكم بكلّ محبة. نعدّ الأيام شوقاً للقائكم والاحتفال معكم.',
    editResponse: 'تعديل الرد',
    // Creator Dashboard
    creatorAccess: 'استوديو الدعوة',
    rsvpDashboard: 'سجلّ الضيوف والردود',
    realtimeStats: 'تحديث مباشر لتأكيدات الحضور',
    refreshList: 'تحديث',
    responses: 'إجمالي الردود',
    attending: 'حاضرون',
    declined: 'معتذرون',
    totalGuests: 'إجمالي الضيوف',
    guestName: 'اسم الضيف',
    status: 'الحالة',
    count: 'العدد',
    messageNotes: 'التهنئة / الملاحظات',
    rsvpDate: 'التاريخ',
    loadingGuests: 'جاري تحميل قائمة الضيوف...',
    noResponses: 'لا توجد ردود بعد. شاركوا رابط الدعوة مع أحبّتكم!',
    // Outro & Card
    withLove: 'بكلّ الحبّ والامتنان',
    shareInvitation: 'مشاركة الدعوة',
    copied: 'تم نسخ الرابط!',
    wantInvitation: 'هل تحلم بدعوةٍ مماثلة؟',
    createYourOwn: 'صمّم دعوتك الآن',
    tapToOpen: 'انقر بلطف لفتح الدعوة',
    cardHeaderWedding: 'بكلّ الحبّ والسرور، يتشرّفون بدعوتكم لحضور',
    cardHeaderEngagement: 'تتشرّف عائلتانا بدعوتكم لمشاركتنا فرحة',
    cardTitleWedding: 'حفل زفاف',
    cardTitleEngagement: 'حفل خطوبة',
    cardVenueLabel: 'المكان والاحتفال',
    cardTime: '8:00 مساءً',
    cardFooter: 'فورايفر إنفايتس • احفظوا الموعد',
    officialCardTitle: 'بطاقة الدعوة التذكارية',
    officialCardSubtitle: 'احفظوا بطاقة الدعوة الرسمية أو شاركوها مع الأهل والأحبة.',
    downloadCard: 'تحميل بطاقة الدعوة',
  },
} as const;
