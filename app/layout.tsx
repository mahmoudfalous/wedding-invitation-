import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Great_Vibes,
  Amiri,
  Aref_Ruqaa,
  Tajawal,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-body",
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
});

const greatVibes = Great_Vibes({
  variable: "--font-script",
  weight: "400",
  subsets: ["latin"],
});

const amiri = Amiri({
  variable: "--font-arabic-serif",
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["arabic", "latin"],
});

const arefRuqaa = Aref_Ruqaa({
  variable: "--font-arabic-script",
  weight: ["400", "700"],
  subsets: ["arabic", "latin"],
});

const tajawal = Tajawal({
  variable: "--font-arabic-body",
  weight: ["300", "400", "500", "700"],
  subsets: ["arabic", "latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "ForeverInvites | Romantic Digital Wedding Invitations",
  description:
    "Craft an unforgettable, poetic digital wedding or engagement invitation with luxury bilingual typography and bespoke opening reveals.",
  openGraph: {
    url: "/",
    title: "ForeverInvites | Romantic Digital Wedding Invitations",
    description:
      "Craft an unforgettable, poetic digital wedding or engagement invitation with luxury bilingual typography and bespoke opening reveals.",
    siteName: "ForeverInvites",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ForeverInvites | Romantic Digital Wedding Invitations",
    description:
      "Craft an unforgettable, poetic digital wedding or engagement invitation with luxury bilingual typography and bespoke opening reveals.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${jakarta.variable} ${greatVibes.variable} ${amiri.variable} ${arefRuqaa.variable} ${tajawal.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full font-body selection:bg-rose-200/40 selection:text-current"
      >
        {children}
      </body>
    </html>
  );
}
