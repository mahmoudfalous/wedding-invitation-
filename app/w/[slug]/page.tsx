// app/w/[slug]/page.tsx
import { notFound } from 'next/navigation';
import AnimatedInvitation from './AnimatedInvitation';
import { supabase } from "@/app/lib/supabase";
import { WEDDING_THEMES } from "@/app/constants/themes";
import { formatLocalizedDate, hasArabic } from "@/app/lib/i18n";
import { Metadata } from 'next';

export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ anim?: string }>;
}

// 🌟 NEW: This generates a beautiful preview card when shared on WhatsApp!
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;

  const { data: wedding } = await supabase
    .from('weddings')
    .select('partner_one, partner_two, wedding_date, location, type')
    .eq('slug', resolvedParams.slug)
    .single();

  if (!wedding) return { title: 'Invitation' };

  const isAr = hasArabic(`${wedding.partner_one || ''} ${wedding.partner_two || ''} ${wedding.location || ''}`);
  const formattedDate = formatLocalizedDate(wedding.wedding_date, isAr ? 'ar' : 'en');
  const isEngagement = wedding.type === 'engagement';

  const title = isAr
    ? `${wedding.partner_one} و ${wedding.partner_two} — ${isEngagement ? 'دعوة خطوبة' : 'دعوة زفاف'}`
    : `${wedding.partner_one} & ${wedding.partner_two} — ${isEngagement ? 'Engagement' : 'Wedding'} Invitation`;

  const description = isAr
    ? `يسعدنا دعوتكم لمشاركتنا فرحتنا يوم ${formattedDate} في ${wedding.location}.`
    : `Join us on ${formattedDate} in ${wedding.location} to celebrate our special day.`;

  const ogTitle = isAr
    ? `${wedding.partner_one} و ${wedding.partner_two} يدعونكم للاحتفال معاً`
    : `${wedding.partner_one} & ${wedding.partner_two} — ${isEngagement ? 'Engagement' : 'Wedding'} Celebration`;

  return {
    title,
    description,
    keywords: ['wedding', 'engagement', 'invitation', wedding.partner_one, wedding.partner_two, wedding.location, 'digital invitation'],
    openGraph: {
      title: ogTitle,
      description,
      type: 'website',
      siteName: 'ForeverInvites',
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description,
    },
    alternates: {
      canonical: `https://foreverinvites.com/w/${resolvedParams.slug}`,
    }
  };
}

async function resolveShortenedUrl(url: string | null): Promise<string | null> {
  if (!url) return null;
  if (!url.includes('maps.app.goo.gl') && !url.includes('goo.gl/maps')) {
    return url;
  }
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
    });
    if (response.url) {
      return response.url;
    }
  } catch (error) {
    console.error('Failed to resolve shortened map URL:', error);
  }
  return url;
}

// Your exact page component below!
export default async function WeddingInvitationPage({ params, searchParams }: Props) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const { data: wedding, error } = await supabase
    .from('weddings')
    .select('*')
    .eq('slug', resolvedParams.slug)
    .single();

  if (error || !wedding) {
    notFound();
  }

  // Resolve shortened map URL on the server-side
  const resolvedLocationUrl = await resolveShortenedUrl(wedding.location_url);

  // Allow dynamic query parameter override for easy live previewing
  const themeField = resolvedSearchParams?.anim 
    ? `${(wedding.theme || '').split(':')[0]}:${resolvedSearchParams.anim}` 
    : wedding.theme;

  const weddingWithResolvedUrl = {
    ...wedding,
    theme: themeField,
    resolved_location_url: resolvedLocationUrl
  };

  const [themeKey] = (themeField || '').split(':');
  const theme = WEDDING_THEMES[themeKey] || WEDDING_THEMES.minimal;

  // Render our highly-animated client component
  return <AnimatedInvitation wedding={weddingWithResolvedUrl} theme={theme} />;
}