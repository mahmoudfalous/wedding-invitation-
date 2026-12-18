// app/page.tsx
'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const currentYear = new Date().getFullYear();
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mainRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.home-hero-stagger', {
        opacity: 0,
        y: 34,
        duration: 1.0,
        stagger: 0.14,
        ease: 'power3.out',
      });

      gsap.to('.home-blob-1', {
        x: 30,
        y: -24,
        scale: 1.12,
        duration: 7,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.home-blob-2', {
        x: -36,
        y: 26,
        scale: 1.1,
        duration: 8.5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.home-float-card-1', {
        y: -14,
        duration: 3.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.home-float-card-2', {
        y: 14,
        duration: 4.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.5,
      });

      gsap.utils.toArray<HTMLElement>('.home-scroll-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={mainRef} className="bg-[#faf6f0] text-[#35261d] overflow-x-hidden paper-grain">
      {/* HERO SECTION */}
      <section className="min-h-screen flex flex-col items-center justify-center relative px-6 text-center">
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="home-blob-1 absolute top-20 left-[10%] w-80 h-80 bg-[#e8b4ae]/25 rounded-full blur-3xl" />
          <div className="home-blob-2 absolute bottom-20 right-[10%] w-96 h-96 bg-[#b89158]/15 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          <span className="home-hero-stagger uppercase tracking-[0.42em] text-[10px] sm:text-xs font-semibold text-[#8c6e58] mb-6 block">
            Bespoke Digital Stationery • English & العربية
          </span>

          <h1 className="home-hero-stagger text-6xl sm:text-8xl md:text-9xl font-serif leading-[0.95] mb-8 font-light">
            Tell Your <br />
            <span className="italic text-[#b8736a]">Love Story</span>
          </h1>

          <p className="home-hero-stagger max-w-xl mx-auto text-lg sm:text-xl font-serif italic text-[#6e5647] leading-relaxed mb-10">
            “Your wedding invitation is the very first whisper of your forever.” Craft a cinematic,
            bilingual keepsake in seconds — no sign-up required.
          </p>

          <div className="home-hero-stagger flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/create"
              className="group relative inline-flex items-center justify-center bg-[#4a2b23] text-[#faf6f0] px-11 py-4 rounded-full text-sm font-medium tracking-wider uppercase transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 duration-300"
            >
              Start Designing — Free
            </Link>
          </div>
        </div>

        <div className="home-hero-stagger absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-45">
          <span className="text-[10px] tracking-[0.3em] uppercase font-semibold">Scroll</span>
          <div className="w-px h-10 bg-[#4a2b23]" />
        </div>
      </section>

      {/* EDITORIAL GALLERY */}
      <section className="py-24 px-6 bg-white/60">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 items-center">
          <div className="home-scroll-reveal space-y-6">
            <span className="text-[11px] uppercase tracking-[0.3em] text-[#b89158] font-semibold block">
              Signature Collection
            </span>
            <h2 className="text-4xl sm:text-5xl font-serif italic leading-tight">
              Every detail, <span className="text-[#b8736a]">crafted</span> with devotion.
            </h2>
            <p className="text-[#6e5647] text-base sm:text-lg leading-relaxed font-light">
              From Champagne Silk and Velvet Wine to seamless Arabic & English typography, every
              invitation opens with cinema-grade motion and exports as a crisp keepsake card.
            </p>
          </div>

          <div className="home-scroll-reveal">
            <div className="home-float-card-1 relative group overflow-hidden rounded-t-[999px] rounded-b-3xl shadow-2xl aspect-[3/4] border border-[#e8dac3]">
              <img
                src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?q=80&w=2069&auto=format&fit=crop"
                alt="Wedding Detail"
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-1000"
              />
            </div>
          </div>

          <div className="home-scroll-reveal md:-mt-10">
            <div className="home-float-card-2 relative group overflow-hidden rounded-t-[999px] rounded-b-3xl shadow-2xl aspect-[3/4] border border-[#e8dac3]">
              <img
                src="https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop"
                alt="Couple"
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-1000"
              />
            </div>
          </div>
        </div>
      </section>

      {/* THREE SIMPLE STEPS */}
      <section className="py-28 px-6 text-center">
        <div className="home-scroll-reveal">
          <h2 className="text-4xl md:text-6xl font-serif mb-16 font-light">
            Your Journey in <span className="italic text-[#b8736a]">Three Moments</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-5xl mx-auto">
          {[
            {
              step: '01',
              title: 'Compose Your Details',
              desc: 'Write in English, Arabic, or both seamlessly — with automatic script-aware luxury typography.',
            },
            {
              step: '02',
              title: 'Select Theme & Reveal',
              desc: 'Pair 26 curated palettes with 14 signature 3D opening reveals.',
            },
            {
              step: '03',
              title: 'Share & Track RSVPs',
              desc: 'Send your bespoke link and download a high-resolution keepsake card in one tap.',
            },
          ].map((item, idx) => (
            <div key={idx} className="home-scroll-reveal flex flex-col items-center p-6 rounded-3xl bg-white/50 border border-[#e8dac3]/70">
              <span className="text-6xl font-serif italic text-[#b89158]/35 mb-4">{item.step}</span>
              <h3 className="text-lg font-semibold mb-3 uppercase tracking-widest">{item.title}</h3>
              <p className="text-[#6e5647] leading-relaxed font-light text-base">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ROMANTIC CTA */}
      <section className="py-32 bg-[#2b0b14] text-[#fbf4f1] text-center px-6 relative overflow-hidden">
        <div className="home-scroll-reveal max-w-3xl mx-auto relative z-10">
          <p className="font-script text-3xl text-[#e3b974] mb-4">Forever Begins Today</p>
          <h2 className="text-5xl md:text-7xl font-serif mb-6 italic leading-tight font-light">
            Ready to announce your forever?
          </h2>
          <p className="text-lg sm:text-xl opacity-80 mb-10 font-light">
            No accounts, no subscriptions — just timeless romance.
          </p>
          <Link
            href="/create"
            className="inline-block bg-[#e3b974] text-[#2b0b14] px-12 py-4 rounded-full text-sm font-bold uppercase tracking-widest hover:bg-[#f0ca8a] transition-all shadow-2xl hover:-translate-y-1 duration-300"
          >
            Create Free Invitation
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-14 border-t border-[#e8dac3] text-center bg-[#faf6f0]">
        <p className="text-xs uppercase tracking-[0.3em] text-[#8c6e58] font-semibold">
          © {currentYear} ForeverInvites • Handcrafted by MaNo
        </p>
      </footer>
    </main>
  );
}
