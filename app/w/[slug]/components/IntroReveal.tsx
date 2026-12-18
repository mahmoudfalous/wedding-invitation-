'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ThemeConfig } from '@/app/constants/themes';
import { getFieldTypography, getMonogram, hasArabic } from '@/app/lib/i18n';

interface IntroRevealProps {
  wedding: any;
  theme: ThemeConfig;
  activeAnimation: string;
  isAr: boolean;
  tapToOpenLabel: string;
  onOpenComplete: () => void;
  isPreview?: boolean;
}

const PARTICLE_COUNT = 26;
const SPARK_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

const REVEAL_LOADING_LABELS: Record<string, { en: string; ar: string }> = {
  envelope: { en: 'Unsealing the silk envelope...', ar: 'جاري فتح المظروف الحريري...' },
  waxSeal: { en: 'Breaking the royal wax seal...', ar: 'جاري فضّ الختم الشمعي...' },
  ribbon: { en: 'Untying the satin ribbon...', ar: 'جاري حلّ الشريط الحريري...' },
  glass: { en: 'Parting the frosted glass veil...', ar: 'جاري إزاحة الستار الزجاجي...' },
  gate: { en: 'Opening the garden gates...', ar: 'جاري فتح بوابات الحديقة...' },
  locket: { en: 'Unlocking the heirloom locket...', ar: 'جاري فتح القلادة الذهبية...' },
  book: { en: 'Turning the first chapter...', ar: 'جاري فتح كتاب الحكاية...' },
  curtain: { en: 'Drawing back the velvet curtains...', ar: 'جاري إزاحة الستائر المخملية...' },
  scroll: { en: 'Unfurling the royal scroll...', ar: 'جاري بسط المخطوطة الملكية...' },
  rose: { en: 'Blooming the velvet rose...', ar: 'جاري تفتّح الوردة المخملية...' },
  butterfly: { en: 'Releasing the gilded butterflies...', ar: 'جاري إطلاق الفراشات الذهبية...' },
  archway: { en: 'Opening the candlelit archway...', ar: 'جاري فتح القوس المضيء...' },
  prism: { en: 'Refracting the crystal prism...', ar: 'جاري إشراق المنشور البلوري...' },
  origami: { en: 'Unfolding the keepsake paper...', ar: 'جاري طيّ وفتح الدعوة الورقية...' },
};

export default function IntroReveal({
  wedding,
  theme,
  activeAnimation,
  isAr,
  tapToOpenLabel,
  onOpenComplete,
  isPreview = false,
}: IntroRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const letterContentRef = useRef<HTMLDivElement>(null);
  const shimmerRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const topFlapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLDivElement>(null);
  const ribbonHRef = useRef<HTMLDivElement>(null);
  const ribbonVRef = useRef<HTMLDivElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const roseGroupRef = useRef<HTMLDivElement>(null);
  const origamiTopRef = useRef<HTMLDivElement>(null);
  const origamiBottomRef = useRef<HTMLDivElement>(null);
  const origamiLeftRef = useRef<HTMLDivElement>(null);
  const origamiRightRef = useRef<HTMLDivElement>(null);
  const sparkBurstRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLParagraphElement>(null);
  const loaderHudRef = useRef<HTMLDivElement>(null);
  const loaderBarRef = useRef<HTMLDivElement>(null);
  const traceOverlayRef = useRef<SVGSVGElement>(null);
  const tracePerimeterRef = useRef<SVGGeometryElement>(null);
  const traceSeamRef = useRef<SVGLineElement>(null);

  const rotateXTo = useRef<((v: number) => void) | null>(null);
  const rotateYTo = useRef<((v: number) => void) | null>(null);

  const [isOpening, setIsOpening] = useState(false);
  const [openProgress, setOpenProgress] = useState(0);
  const [particles, setParticles] = useState<
    { left: number; size: number; isSparkle: boolean; duration: number; delay: number; drift: number }[]
  >([]);

  useEffect(() => {
    setParticles(
      Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        left: Math.random() * 100,
        size: Math.random() * 9 + 5,
        isSparkle: i % 3 === 0,
        duration: Math.random() * 7 + 7,
        delay: Math.random() * 5,
        drift: (Math.random() - 0.5) * 90,
      }))
    );

    // Preload couple portraits in background while guest views the cover
    if (typeof window !== 'undefined') {
      [wedding.image_one_url, wedding.image_two_url].forEach((url) => {
        if (url) {
          const img = new window.Image();
          img.src = url;
        }
      });
    }
  }, [wedding.image_one_url, wedding.image_two_url]);

  const monogram = getMonogram(wedding.partner_one, wedding.partner_two);
  const p1Typo = getFieldTypography(wedding.partner_one, `${theme.fontTitle} italic`, 'font-amiri font-bold');
  const p2Typo = getFieldTypography(wedding.partner_two, `${theme.fontTitle} italic`, 'font-amiri font-bold');

  // Entrance, idle float, and 3D hover tilt via GSAP
  useEffect(() => {
    if (!rootRef.current) return;
    const ctx = gsap.context(() => {
      if (stageRef.current) {
        gsap.fromTo(
          stageRef.current,
          { opacity: 0, y: 40, scale: 0.9 },
          { opacity: 1, y: 0, scale: 1, duration: 1.15, ease: 'power3.out' }
        );
        gsap.to(stageRef.current, {
          y: -8,
          duration: 3.0,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 1.15,
        });

        rotateXTo.current = gsap.quickTo(stageRef.current, 'rotateX', {
          duration: 0.45,
          ease: 'power2.out',
        });
        rotateYTo.current = gsap.quickTo(stageRef.current, 'rotateY', {
          duration: 0.45,
          ease: 'power2.out',
        });
      }

      if (sealRef.current) {
        gsap.to(sealRef.current, {
          scale: 1.06,
          duration: 1.7,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      // Continuous looping perimeter & center-seam light trace over all 14 covers
      if (tracePerimeterRef.current) {
        gsap.fromTo(
          tracePerimeterRef.current,
          { strokeDashoffset: 0 },
          { strokeDashoffset: -100, duration: 3.2, repeat: -1, ease: 'none' }
        );
      }

      if (traceSeamRef.current) {
        gsap.fromTo(
          traceSeamRef.current,
          { strokeDashoffset: 28 },
          { strokeDashoffset: -100, duration: 2.2, repeat: -1, ease: 'sine.inOut' }
        );
      }

      const particleEls = rootRef.current?.querySelectorAll('.gsap-particle');
      particleEls?.forEach((el, idx) => {
        const p = particles[idx];
        if (!p) return;
        gsap.fromTo(
          el,
          { y: '105vh', x: 0, opacity: 0, rotation: 0 },
          {
            y: '-15vh',
            x: p.drift,
            opacity: p.isSparkle ? 0.85 : 0.45,
            rotation: p.isSparkle ? 180 : 360,
            duration: p.duration,
            delay: p.delay,
            repeat: -1,
            ease: 'none',
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, [particles]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOpening || !stageRef.current || e.pointerType === 'touch') return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rotateXTo.current?.(-ny * 10);
    rotateYTo.current?.(nx * 12);
  };

  const handlePointerLeave = () => {
    if (isOpening) return;
    rotateXTo.current?.(0);
    rotateYTo.current?.(0);
  };

  const handleOpen = () => {
    if (isOpening) return;
    setIsOpening(true);
    rotateXTo.current?.(0);
    rotateYTo.current?.(0);

    const ctx = gsap.context(() => {
      gsap.killTweensOf(stageRef.current);
      if (sealRef.current) gsap.killTweensOf(sealRef.current);

      const tl = gsap.timeline({
        onComplete: () => {
          onOpenComplete();
        },
      });

      if (promptRef.current) {
        tl.to(promptRef.current, { opacity: 0, y: 8, duration: 0.25, ease: 'power2.in' }, 0);
      }

      if (traceOverlayRef.current) {
        tl.to(traceOverlayRef.current, { opacity: 1, duration: 0.15, ease: 'power2.out' }, 0).to(
          traceOverlayRef.current,
          { opacity: 0, duration: 0.45, ease: 'power2.in' },
          0.35
        );
      }

      if (loaderHudRef.current) {
        tl.fromTo(
          loaderHudRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' },
          0.12
        );
      }

      if (loaderBarRef.current) {
        tl.fromTo(
          loaderBarRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 1.85, ease: 'power2.inOut' },
          0.15
        );
      }

      const progressProxy = { val: 0 };
      tl.to(
        progressProxy,
        {
          val: 100,
          duration: 1.85,
          ease: 'power2.inOut',
          onUpdate: () => setOpenProgress(Math.round(progressProxy.val)),
        },
        0.15
      );

      // Stage 1: Seal anticipation + golden stardust burst
      const sparks = sparkBurstRef.current?.querySelectorAll('.spark-dot');
      if (sparks && sparks.length) {
        tl.fromTo(
          sparks,
          { scale: 0, opacity: 1, x: 0, y: 0 },
          {
            scale: 1.2,
            opacity: 0,
            x: (i: number) => Math.cos((SPARK_ANGLES[i % SPARK_ANGLES.length] * Math.PI) / 180) * 110,
            y: (i: number) => Math.sin((SPARK_ANGLES[i % SPARK_ANGLES.length] * Math.PI) / 180) * 110,
            duration: 0.85,
            ease: 'power3.out',
            stagger: 0.015,
          },
          0.05
        );
      }

      if (auraRef.current) {
        tl.to(auraRef.current, { scale: 1.6, opacity: 0.95, duration: 1.1, ease: 'power2.out' }, 0.1);
      }

      if (sealRef.current) {
        tl.to(sealRef.current, { scale: 1.18, duration: 0.18, ease: 'power2.out' }, 0).to(
          sealRef.current,
          { scale: 2.1, opacity: 0, filter: 'blur(6px)', duration: 0.5, ease: 'power2.in' },
          0.18
        );
      }

      // Stage 2: 3D cover opening
      if (activeAnimation === 'envelope') {
        if (topFlapRef.current) {
          tl.to(topFlapRef.current, { rotateX: 178, opacity: 0, duration: 0.85, ease: 'power3.inOut' }, 0.2);
        }
        if (leftPanelRef.current && rightPanelRef.current) {
          tl.to(leftPanelRef.current, { rotateY: -140, opacity: 0, duration: 0.95, ease: 'power3.inOut' }, 0.3);
          tl.to(rightPanelRef.current, { rotateY: 140, opacity: 0, duration: 0.95, ease: 'power3.inOut' }, 0.3);
        }
      } else if (activeAnimation === 'waxSeal') {
        if (topFlapRef.current) {
          tl.to(topFlapRef.current, { rotateX: 165, y: -24, opacity: 0, duration: 1.0, ease: 'power3.inOut' }, 0.2);
        }
      } else if (activeAnimation === 'ribbon') {
        if (ribbonHRef.current) {
          tl.to(ribbonHRef.current, { scaleX: 0, opacity: 0, duration: 0.7, ease: 'power3.inOut' }, 0.2);
        }
        if (ribbonVRef.current) {
          tl.to(ribbonVRef.current, { scaleY: 0, opacity: 0, duration: 0.7, ease: 'power3.inOut' }, 0.25);
        }
        if (leftPanelRef.current && rightPanelRef.current) {
          tl.to(leftPanelRef.current, { x: '-75%', opacity: 0, duration: 0.9, ease: 'power3.inOut' }, 0.5);
          tl.to(rightPanelRef.current, { x: '75%', opacity: 0, duration: 0.9, ease: 'power3.inOut' }, 0.5);
        }
      } else if (activeAnimation === 'glass') {
        if (leftPanelRef.current && rightPanelRef.current) {
          tl.to(leftPanelRef.current, { x: '-115%', opacity: 0, rotateY: -22, duration: 1.05, ease: 'power4.inOut' }, 0.2);
          tl.to(rightPanelRef.current, { x: '115%', opacity: 0, rotateY: 22, duration: 1.05, ease: 'power4.inOut' }, 0.2);
        }
      } else if (activeAnimation === 'gate' || activeAnimation === 'locket') {
        if (leftPanelRef.current && rightPanelRef.current) {
          tl.to(leftPanelRef.current, { rotateY: -135, x: -48, opacity: 0, duration: 1.15, ease: 'power3.inOut' }, 0.22);
          tl.to(rightPanelRef.current, { rotateY: 135, x: 48, opacity: 0, duration: 1.15, ease: 'power3.inOut' }, 0.22);
        }
      } else if (activeAnimation === 'book') {
        if (leftPanelRef.current && rightPanelRef.current) {
          tl.to(leftPanelRef.current, { rotateY: -160, x: -32, opacity: 0, duration: 1.2, ease: 'power3.inOut' }, 0.22);
          tl.to(rightPanelRef.current, { rotateY: 45, x: 38, opacity: 0, duration: 1.2, ease: 'power3.inOut' }, 0.22);
        }
      } else if (activeAnimation === 'curtain') {
        if (leftPanelRef.current && rightPanelRef.current) {
          tl.to(leftPanelRef.current, { x: '-108%', scaleX: 0.7, opacity: 0, duration: 1.15, ease: 'power4.inOut' }, 0.18);
          tl.to(rightPanelRef.current, { x: '108%', scaleX: 0.7, opacity: 0, duration: 1.15, ease: 'power4.inOut' }, 0.18);
        }
      } else if (activeAnimation === 'scroll') {
        if (scrollBodyRef.current) {
          tl.to(scrollBodyRef.current, { scaleY: 0.06, opacity: 0, duration: 0.9, ease: 'power3.inOut' }, 0.22);
        }
      } else if (activeAnimation === 'rose') {
        const petals = roseGroupRef.current?.querySelectorAll('.rose-petal');
        if (petals && petals.length) {
          tl.to(
            petals,
            {
              scale: 1.5,
              opacity: 0,
              rotation: (i: number) => (i % 2 === 0 ? -130 : 130),
              x: (i: number) => (i % 2 === 0 ? -75 : 75),
              y: (i: number) => (i < 4 ? 30 : -60),
              stagger: 0.06,
              duration: 1.05,
              ease: 'power3.inOut',
            },
            0.12
          );
        }
        if (scrollBodyRef.current) {
          tl.to(scrollBodyRef.current, { opacity: 0, scale: 1.06, duration: 0.85 }, 0.45);
        }
      } else if (activeAnimation === 'butterfly') {
        if (leftPanelRef.current && rightPanelRef.current) {
          tl.to(
            leftPanelRef.current,
            { x: '-120%', y: -65, rotation: -28, scale: 0.85, opacity: 0, duration: 1.15, ease: 'power3.inOut' },
            0.18
          );
          tl.to(
            rightPanelRef.current,
            { x: '120%', y: -65, rotation: 28, scale: 0.85, opacity: 0, duration: 1.15, ease: 'power3.inOut' },
            0.18
          );
        }
      } else if (activeAnimation === 'archway') {
        if (leftPanelRef.current && rightPanelRef.current) {
          tl.to(leftPanelRef.current, { rotateY: -145, x: -30, opacity: 0, duration: 1.2, ease: 'power3.inOut' }, 0.22);
          tl.to(rightPanelRef.current, { rotateY: 145, x: 30, opacity: 0, duration: 1.2, ease: 'power3.inOut' }, 0.22);
        }
      } else if (activeAnimation === 'prism') {
        if (leftPanelRef.current && rightPanelRef.current) {
          tl.to(leftPanelRef.current, { x: '-105%', y: '-35%', rotation: -12, opacity: 0, duration: 1.05, ease: 'power4.inOut' }, 0.2);
          tl.to(rightPanelRef.current, { x: '105%', y: '35%', rotation: 12, opacity: 0, duration: 1.05, ease: 'power4.inOut' }, 0.2);
        }
      } else if (activeAnimation === 'origami') {
        if (origamiTopRef.current) {
          tl.to(origamiTopRef.current, { rotateX: 165, opacity: 0, duration: 0.75, ease: 'power3.inOut' }, 0.16);
        }
        if (origamiBottomRef.current) {
          tl.to(origamiBottomRef.current, { rotateX: -165, opacity: 0, duration: 0.75, ease: 'power3.inOut' }, 0.26);
        }
        if (origamiLeftRef.current) {
          tl.to(origamiLeftRef.current, { rotateY: -165, opacity: 0, duration: 0.75, ease: 'power3.inOut' }, 0.36);
        }
        if (origamiRightRef.current) {
          tl.to(origamiRightRef.current, { rotateY: 165, opacity: 0, duration: 0.75, ease: 'power3.inOut' }, 0.46);
        }
      }

      // Stage 3: Inner card glides forward with shimmer, holds briefly, then transitions smoothly
      if (letterRef.current) {
        tl.to(
          letterRef.current,
          { y: -22, scale: 1.12, zIndex: 45, duration: 0.65, ease: 'power3.out' },
          0.65
        );
      }

      if (shimmerRef.current) {
        tl.fromTo(
          shimmerRef.current,
          { x: '-120%', opacity: 0.7 },
          { x: '140%', opacity: 0, duration: 0.8, ease: 'power2.inOut' },
          0.8
        );
      }

      if (letterRef.current) {
        tl.to(
          letterRef.current,
          { y: -60, scale: 1.24, opacity: 0, duration: 0.65, ease: 'power2.in' },
          1.55
        );
      }

      if (letterContentRef.current) {
        tl.to(letterContentRef.current, { opacity: 0, duration: 0.4, ease: 'power2.in' }, 1.55);
      }

      tl.to(rootRef.current, { opacity: 0, duration: 0.5, ease: 'power2.out' }, 1.75);
    }, rootRef);

    return () => ctx.revert();
  };

  const isPortraitStage = [
    'gate',
    'book',
    'curtain',
    'scroll',
    'rose',
    'glass',
    'waxSeal',
    'butterfly',
    'archway',
    'prism',
    'origami',
  ].includes(activeAnimation);

  const renderMonogram = (textClass = 'text-stone-900') => (
    <span
      className={`font-serif text-base sm:text-lg font-bold flex items-center gap-0.5 ${textClass} ${
        monogram.hasAnyArabic ? 'font-amiri arabic-text not-italic' : 'italic'
      }`}
    >
      <span>{monogram.first}</span>
      <span className="text-xs opacity-70 px-0.5">{monogram.connector}</span>
      <span>{monogram.second}</span>
    </span>
  );

  return (
    <main
      ref={rootRef}
      style={{ backgroundImage: theme.gradientCss }}
      className={`w-full ${
        isPreview ? 'h-full absolute inset-0' : 'min-h-screen fixed inset-0'
      } flex flex-col items-center justify-center ${theme.bg} ${theme.text} z-30 overflow-hidden select-none`}
    >
      {/* Ambient Floating Petals & Golden Stardust */}
      <div
        className={`${
          isPreview ? 'absolute' : 'fixed'
        } inset-0 overflow-hidden pointer-events-none z-10`}
      >
        {particles.map((p, i) => (
          <div
            key={i}
            className={`gsap-particle absolute ${
              p.isSparkle ? 'rounded-full shadow-[0_0_10px_rgba(212,175,55,0.8)]' : 'opacity-45'
            }`}
            style={{
              width: p.isSparkle ? p.size * 0.5 : p.size,
              height: p.isSparkle ? p.size * 0.5 : p.size * 1.35,
              borderRadius: p.isSparkle ? '9999px' : '150px 0 150px 150px',
              left: `${p.left}%`,
              backgroundColor: p.isSparkle ? theme.accentHex : undefined,
              backgroundImage: p.isSparkle
                ? undefined
                : `linear-gradient(135deg, ${theme.accentHex}88, ${theme.glowHex}aa)`,
            }}
          />
        ))}
      </div>

      {/* Main 3D Stage */}
      <div
        ref={stageRef}
        onClick={handleOpen}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ perspective: '1600px', transformStyle: 'preserve-3d' }}
        className={`relative cursor-pointer mt-8 z-20 ${
          activeAnimation === 'locket'
            ? 'w-[280px] h-[280px] sm:w-[350px] sm:h-[350px]'
            : isPortraitStage
            ? 'w-[280px] h-[370px] sm:w-[340px] sm:h-[440px]'
            : 'w-[320px] h-[230px] sm:w-[420px] sm:h-[290px]'
        }`}
      >
        {/* Ambient Glow */}
        <div
          ref={auraRef}
          className="absolute inset-0 blur-3xl rounded-full scale-110 pointer-events-none opacity-45"
          style={{
            background: `radial-gradient(circle, ${theme.glowHex}55 0%, transparent 70%)`,
          }}
        />

        {/* Click Spark Burst */}
        <div
          ref={sparkBurstRef}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
        >
          {SPARK_ANGLES.map((_, idx) => (
            <span
              key={idx}
              className="spark-dot absolute w-2 h-2 rounded-full opacity-0"
              style={{ backgroundColor: theme.accentHex, boxShadow: `0 0 8px ${theme.glowHex}` }}
            />
          ))}
        </div>

        {/* Looping Perimeter & Center-Seam Light Trace Loader */}
        <svg
          ref={traceOverlayRef}
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute -inset-[2px] w-[calc(100%+4px)] h-[calc(100%+4px)] pointer-events-none z-[42] opacity-85"
          style={{ filter: `drop-shadow(0 0 6px ${theme.glowHex})` }}
        >
          {activeAnimation === 'locket' ? (
            <circle
              ref={tracePerimeterRef as React.RefObject<SVGCircleElement>}
              cx="50"
              cy="50"
              r="47"
              fill="none"
              stroke={theme.accentHex}
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              pathLength={100}
              strokeDasharray="24 76"
              strokeLinecap="round"
            />
          ) : (
            <rect
              ref={tracePerimeterRef as React.RefObject<SVGRectElement>}
              x="1.5"
              y="1.5"
              width="97"
              height="97"
              rx="6"
              ry="6"
              fill="none"
              stroke={theme.accentHex}
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              pathLength={100}
              strokeDasharray="24 76"
              strokeLinecap="round"
            />
          )}
          <line
            ref={traceSeamRef}
            x1="50"
            y1="2"
            x2="50"
            y2="98"
            stroke={theme.accentHex}
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            pathLength={100}
            strokeDasharray="26 74"
            strokeLinecap="round"
            opacity="0.8"
          />
        </svg>

        {/* Inner Invitation Letter */}
        <div
          ref={letterRef}
          className={`absolute inset-3 ${theme.cardBg} shadow-2xl flex flex-col items-center justify-center p-6 border ${theme.border} rounded-2xl z-10 overflow-hidden`}
        >
          {/* Gold Shimmer Sweep */}
          <div
            ref={shimmerRef}
            className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12 pointer-events-none opacity-0"
          />

          <div ref={letterContentRef} className="relative z-10 flex flex-col items-center w-full text-center">
            <div className="w-8 h-8 mb-3 opacity-65" style={{ color: theme.accentHex }}>
              {wedding.type === 'engagement' ? (
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.4}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                  />
                </svg>
              ) : (
                <svg fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              )}
            </div>

            <h3 className="text-lg sm:text-2xl leading-snug mb-2">
              <bdi dir={p1Typo.dir} className={p1Typo.className}>
                {wedding.partner_one}
              </bdi>
              <span className="mx-2 text-base opacity-75" style={{ color: theme.accentHex }}>
                {hasArabic(`${wedding.partner_one}${wedding.partner_two}`) ? 'و' : '&'}
              </span>
              <bdi dir={p2Typo.dir} className={p2Typo.className}>
                {wedding.partner_two}
              </bdi>
            </h3>
            <p
              className={`text-[10px] opacity-60 ${
                isAr ? 'font-tajawal arabic-text' : `tracking-[0.2em] uppercase ${theme.fontBody}`
              }`}
            >
              {isAr
                ? wedding.type === 'engagement'
                  ? 'دعوة خطوبة خاصة'
                  : 'دعوة زفاف خاصة'
                : wedding.type === 'engagement'
                ? 'Engagement Invitation'
                : 'Wedding Invitation'}
            </p>
          </div>
        </div>

        {/* 1. Classic Silk Envelope */}
        {activeAnimation === 'envelope' && (
          <>
            <div
              ref={leftPanelRef}
              style={{ transformOrigin: 'left' }}
              className={`absolute inset-y-0 left-0 w-1/2 ${theme.cardBg} shadow-lg rounded-l-2xl border ${theme.border} z-30`}
            >
              <div className="absolute inset-2 border border-current opacity-15 rounded-xl" />
            </div>
            <div
              ref={rightPanelRef}
              style={{ transformOrigin: 'right' }}
              className={`absolute inset-y-0 right-0 w-1/2 ${theme.cardBg} shadow-lg rounded-r-2xl border ${theme.border} z-30`}
            >
              <div className="absolute inset-2 border border-current opacity-15 rounded-xl" />
            </div>
            <div
              ref={topFlapRef}
              style={{
                transformOrigin: 'top',
                clipPath: 'polygon(0 0, 100% 0, 50% 64%)',
              }}
              className={`absolute inset-x-0 top-0 h-3/4 ${theme.cardBg} border-t ${theme.border} z-35 opacity-95 shadow-md`}
            />
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div
                className="w-16 h-16 rounded-full shadow-xl flex items-center justify-center border-2 ring-4 ring-white/15"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #9b2c3b, #611420)',
                  borderColor: theme.accentHex,
                }}
              >
                {renderMonogram('text-amber-100')}
              </div>
            </div>
          </>
        )}

        {/* 2. Royal Wax Seal Letter */}
        {activeAnimation === 'waxSeal' && (
          <>
            <div
              ref={topFlapRef}
              style={{ transformOrigin: 'top center' }}
              className={`absolute inset-0 ${theme.cardBg} rounded-2xl border-2 ${theme.border} shadow-2xl z-30 flex flex-col items-center justify-between p-6 overflow-hidden`}
            >
              <div className="w-full h-1/2 border-b border-dashed opacity-25" style={{ borderColor: theme.accentHex }} />
              <span className={`text-[10px] opacity-60 ${isAr ? 'font-tajawal arabic-text' : 'uppercase tracking-[0.3em]'}`}>
                {isAr ? 'رسالة ممهورة بالشمع' : 'Sealed With Love'}
              </span>
            </div>
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div
                className="w-20 h-20 rounded-full shadow-2xl flex flex-col items-center justify-center border-2 ring-4 ring-amber-200/20"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #b9384a, #691420)',
                  borderColor: theme.accentHex,
                }}
              >
                {renderMonogram('text-amber-100')}
              </div>
            </div>
          </>
        )}

        {/* 3. Satin Ribbon Bow */}
        {activeAnimation === 'ribbon' && (
          <>
            <div ref={leftPanelRef} className={`absolute inset-y-0 left-0 w-1/2 ${theme.cardBg} rounded-l-2xl border ${theme.border} shadow-xl z-25`} />
            <div ref={rightPanelRef} className={`absolute inset-y-0 right-0 w-1/2 ${theme.cardBg} rounded-r-2xl border ${theme.border} shadow-xl z-25`} />
            <div
              ref={ribbonHRef}
              className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-5 z-30 shadow-md"
              style={{ background: `linear-gradient(90deg, ${theme.accentHex}cc, #f6e2b3, ${theme.accentHex}cc)` }}
            />
            <div
              ref={ribbonVRef}
              className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-5 z-30 shadow-md"
              style={{ background: `linear-gradient(180deg, ${theme.accentHex}cc, #f6e2b3, ${theme.accentHex}cc)` }}
            />
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div
                className="w-16 h-16 rounded-full shadow-2xl flex items-center justify-center border-2"
                style={{ background: `linear-gradient(135deg, #f3dcab, ${theme.accentHex})`, borderColor: '#ffffff88' }}
              >
                {renderMonogram('text-stone-900')}
              </div>
            </div>
          </>
        )}

        {/* 4. Frosted Glass Veil */}
        {activeAnimation === 'glass' && (
          <>
            <div
              ref={leftPanelRef}
              className="absolute inset-y-0 left-0 w-1/2 rounded-l-2xl bg-white/15 backdrop-blur-xl border border-white/25 shadow-2xl z-30 flex items-center justify-end pr-3"
            >
              <div className="w-px h-3/4 bg-white/35" />
            </div>
            <div
              ref={rightPanelRef}
              className="absolute inset-y-0 right-0 w-1/2 rounded-r-2xl bg-white/15 backdrop-blur-xl border border-white/25 shadow-2xl z-30 flex items-center justify-start pl-3"
            >
              <div className="w-px h-3/4 bg-white/35" />
            </div>
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div className="w-18 h-18 rounded-full backdrop-blur-md bg-white/25 border border-white/50 shadow-2xl flex items-center justify-center">
                {renderMonogram(theme.isDark ? 'text-white' : 'text-stone-900')}
              </div>
            </div>
          </>
        )}

        {/* 5. Botanical Arch Gates */}
        {activeAnimation === 'gate' && (
          <>
            <div ref={leftPanelRef} style={{ transformOrigin: '0% 50%' }} className="absolute inset-y-0 left-0 w-1/2 z-30">
              <svg viewBox="0 0 100 200" className="w-full h-full drop-shadow-xl" preserveAspectRatio="none">
                <path
                  d="M10,190 L10,30 C10,30 50,10 95,30 L95,190 Z"
                  fill={theme.surfaceHex}
                  fillOpacity="0.94"
                  stroke={theme.accentHex}
                  strokeWidth="2.5"
                />
                <line x1="35" y1="28" x2="35" y2="190" stroke={theme.accentHex} strokeWidth="1" opacity="0.55" />
                <line x1="65" y1="22" x2="65" y2="190" stroke={theme.accentHex} strokeWidth="1" opacity="0.55" />
              </svg>
            </div>
            <div ref={rightPanelRef} style={{ transformOrigin: '100% 50%' }} className="absolute inset-y-0 right-0 w-1/2 z-30">
              <svg viewBox="0 0 100 200" className="w-full h-full drop-shadow-xl" preserveAspectRatio="none">
                <path
                  d="M90,190 L90,30 C90,30 50,10 5,30 L5,190 Z"
                  fill={theme.surfaceHex}
                  fillOpacity="0.94"
                  stroke={theme.accentHex}
                  strokeWidth="2.5"
                />
                <line x1="65" y1="28" x2="65" y2="190" stroke={theme.accentHex} strokeWidth="1" opacity="0.55" />
                <line x1="35" y1="22" x2="35" y2="190" stroke={theme.accentHex} strokeWidth="1" opacity="0.55" />
              </svg>
            </div>
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div
                className="w-16 h-16 rounded-full shadow-2xl flex items-center justify-center border-2"
                style={{ background: `linear-gradient(135deg, #f5e1b0, ${theme.accentHex})`, borderColor: '#fff8e1' }}
              >
                {renderMonogram('text-stone-900')}
              </div>
            </div>
          </>
        )}

        {/* 6. Heirloom Heart Locket */}
        {activeAnimation === 'locket' && (
          <>
            <div ref={leftPanelRef} style={{ transformOrigin: '0% 50%' }} className="absolute inset-y-0 left-0 w-1/2 z-30">
              <svg viewBox="0 0 50 100" className="w-full h-full drop-shadow-xl" preserveAspectRatio="none">
                <path d="M50,15 C30,-5 0,0 0,35 C0,65 50,90 50,90 L50,15 Z" fill="#9C2D3C" stroke={theme.accentHex} strokeWidth="1.5" />
              </svg>
            </div>
            <div ref={rightPanelRef} style={{ transformOrigin: '100% 50%' }} className="absolute inset-y-0 right-0 w-1/2 z-30">
              <svg viewBox="0 0 50 100" className="w-full h-full drop-shadow-xl" preserveAspectRatio="none">
                <path d="M0,15 L0,90 C0,90 50,65 50,35 C50,0 20,-5 0,15 Z" fill="#9C2D3C" stroke={theme.accentHex} strokeWidth="1.5" />
              </svg>
            </div>
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div
                className="w-18 h-18 rounded-full shadow-2xl flex items-center justify-center border-2"
                style={{ background: `linear-gradient(135deg, #f5e1b0, ${theme.accentHex})`, borderColor: '#fff8e1' }}
              >
                {renderMonogram('text-stone-900')}
              </div>
            </div>
          </>
        )}

        {/* 7. Editorial Love Story Book */}
        {activeAnimation === 'book' && (
          <>
            <div
              ref={leftPanelRef}
              style={{ transformOrigin: '0% 50%' }}
              className="absolute inset-y-0 left-0 w-1/2 rounded-l-xl bg-gradient-to-r from-[#4b1620] to-[#6e2230] border border-amber-400/40 shadow-2xl z-30 flex items-center justify-end pr-11"
            >
              <span className="text-amber-200/85 font-serif italic text-xl sm:text-2xl font-bold">OUR</span>
            </div>
            <div
              ref={rightPanelRef}
              style={{ transformOrigin: '100% 50%' }}
              className="absolute inset-y-0 right-0 w-1/2 rounded-r-xl bg-gradient-to-l from-[#4b1620] to-[#6e2230] border border-amber-400/40 shadow-2xl z-30 flex items-center justify-start pl-11"
            >
              <span className="text-amber-200/85 font-serif italic text-xl sm:text-2xl font-bold">STORY</span>
            </div>
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div
                className="w-16 h-16 rounded-full shadow-2xl flex items-center justify-center border-2"
                style={{ background: `linear-gradient(135deg, #f5e1b0, ${theme.accentHex})`, borderColor: '#fff8e1' }}
              >
                {renderMonogram('text-stone-900')}
              </div>
            </div>
          </>
        )}

        {/* 8. Velvet Theatre Curtains */}
        {activeAnimation === 'curtain' && (
          <>
            <div
              ref={leftPanelRef}
              style={{ transformOrigin: 'left center' }}
              className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#3a0f18] via-[#6d1f2d] to-[#521622] border-r border-amber-400/40 rounded-l-2xl shadow-2xl z-30"
            />
            <div
              ref={rightPanelRef}
              style={{ transformOrigin: 'right center' }}
              className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#3a0f18] via-[#6d1f2d] to-[#521622] border-l border-amber-400/40 rounded-r-2xl shadow-2xl z-30"
            />
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div
                className="w-16 h-16 rounded-full shadow-2xl flex items-center justify-center border-2"
                style={{ background: `linear-gradient(135deg, #f5e1b0, ${theme.accentHex})`, borderColor: '#fff8e1' }}
              >
                {renderMonogram('text-stone-900')}
              </div>
            </div>
          </>
        )}

        {/* 9. Calligraphy Parchment Scroll */}
        {activeAnimation === 'scroll' && (
          <div
            ref={scrollBodyRef}
            className="absolute inset-0 bg-[#dfd0b2] border-y-8 border-amber-900/70 rounded-xl shadow-2xl flex flex-col items-center justify-center p-6 z-30"
          >
            <div className="border border-dashed border-amber-900/30 rounded-lg p-6 flex flex-col items-center justify-center">
              <span className="text-3xl mb-2">📜</span>
              <span className={`text-amber-950 font-semibold text-xs ${isAr ? 'font-amiri arabic-text' : 'font-serif italic uppercase tracking-widest'}`}>
                {isAr ? 'ميثاق محبة' : 'Royal Proclamation'}
              </span>
            </div>
            <div ref={sealRef} className="mt-4">
              <div className="w-12 h-12 rounded-full border border-amber-300 shadow-lg flex items-center justify-center" style={{ backgroundColor: theme.accentHex }}>
                {renderMonogram('text-stone-900')}
              </div>
            </div>
          </div>
        )}

        {/* 10. Blooming Velvet Rose (8-Petal Layered) */}
        {activeAnimation === 'rose' && (
          <div
            ref={scrollBodyRef}
            className={`absolute inset-0 ${theme.cardBg} border ${theme.border} rounded-3xl shadow-2xl flex flex-col items-center justify-center overflow-hidden z-30`}
          >
            <div ref={roseGroupRef} className="relative w-36 h-36 flex items-center justify-center">
              <div className="rose-petal w-16 h-24 absolute bg-gradient-to-b from-rose-600 to-rose-900 rounded-full shadow-lg -rotate-45 -translate-x-5" />
              <div className="rose-petal w-16 h-24 absolute bg-gradient-to-b from-rose-600 to-rose-900 rounded-full shadow-lg rotate-45 translate-x-5" />
              <div className="rose-petal w-14 h-22 absolute bg-gradient-to-b from-rose-500 to-rose-800 rounded-full shadow-lg -rotate-20 -translate-x-3" />
              <div className="rose-petal w-14 h-22 absolute bg-gradient-to-b from-rose-500 to-rose-800 rounded-full shadow-lg rotate-20 translate-x-3" />
              <div className="rose-petal w-12 h-20 absolute bg-gradient-to-b from-rose-400 to-rose-700 rounded-full shadow-md -translate-y-2" />
              <div className="rose-petal w-12 h-20 absolute bg-gradient-to-b from-rose-400 to-rose-700 rounded-full shadow-md translate-y-2" />
              <div ref={sealRef} className="w-14 h-14 rounded-full bg-rose-950/70 backdrop-blur-sm border border-rose-200/40 flex items-center justify-center z-10">
                {renderMonogram('text-rose-100')}
              </div>
            </div>
          </div>
        )}

        {/* 11. Gilded Butterflies */}
        {activeAnimation === 'butterfly' && (
          <>
            <div
              ref={leftPanelRef}
              className={`absolute inset-y-0 left-0 w-1/2 ${theme.cardBg} border ${theme.border} rounded-l-3xl shadow-xl z-30 flex items-center justify-end pr-3`}
            >
              <span className="text-4xl sm:text-5xl drop-shadow-md" style={{ color: theme.accentHex }}>
                🦋
              </span>
            </div>
            <div
              ref={rightPanelRef}
              className={`absolute inset-y-0 right-0 w-1/2 ${theme.cardBg} border ${theme.border} rounded-r-3xl shadow-xl z-30 flex items-center justify-start pl-3`}
            >
              <span className="text-4xl sm:text-5xl drop-shadow-md scale-x-[-1]" style={{ color: theme.accentHex }}>
                🦋
              </span>
            </div>
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div
                className="w-16 h-16 rounded-full shadow-2xl flex items-center justify-center border-2"
                style={{ background: `linear-gradient(135deg, #f5e1b0, ${theme.accentHex})`, borderColor: '#fff8e1' }}
              >
                {renderMonogram('text-stone-900')}
              </div>
            </div>
          </>
        )}

        {/* 12. Candlelit Archway */}
        {activeAnimation === 'archway' && (
          <>
            <div
              ref={leftPanelRef}
              style={{ transformOrigin: '0% 50%' }}
              className={`absolute inset-y-0 left-0 w-1/2 ${theme.cardBg} border ${theme.border} rounded-tl-[5rem] rounded-bl-2xl shadow-2xl z-30 flex items-center justify-end pr-4`}
            >
              <div className="w-2 h-10 rounded-full opacity-75" style={{ backgroundColor: theme.accentHex }} />
            </div>
            <div
              ref={rightPanelRef}
              style={{ transformOrigin: '100% 50%' }}
              className={`absolute inset-y-0 right-0 w-1/2 ${theme.cardBg} border ${theme.border} rounded-tr-[5rem] rounded-br-2xl shadow-2xl z-30 flex items-center justify-start pl-4`}
            >
              <div className="w-2 h-10 rounded-full opacity-75" style={{ backgroundColor: theme.accentHex }} />
            </div>
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div
                className="w-16 h-16 rounded-full shadow-2xl flex items-center justify-center border-2"
                style={{ background: `linear-gradient(135deg, #f5e1b0, ${theme.accentHex})`, borderColor: '#fff8e1' }}
              >
                {renderMonogram('text-stone-900')}
              </div>
            </div>
          </>
        )}

        {/* 13. Crystal Prism */}
        {activeAnimation === 'prism' && (
          <>
            <div
              ref={leftPanelRef}
              style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
              className="absolute inset-0 bg-white/20 backdrop-blur-xl border border-white/40 rounded-2xl shadow-2xl z-30"
            />
            <div
              ref={rightPanelRef}
              style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
              className="absolute inset-0 bg-white/15 backdrop-blur-xl border border-white/30 rounded-2xl shadow-2xl z-30"
            />
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div className="w-16 h-16 rotate-45 backdrop-blur-md bg-white/30 border border-white/60 shadow-2xl flex items-center justify-center">
                <div className="-rotate-45">{renderMonogram(theme.isDark ? 'text-white' : 'text-stone-900')}</div>
              </div>
            </div>
          </>
        )}

        {/* 14. Origami Fold */}
        {activeAnimation === 'origami' && (
          <>
            <div
              ref={origamiTopRef}
              style={{ transformOrigin: 'top center', clipPath: 'polygon(0 0, 100% 0, 50% 52%)' }}
              className={`absolute inset-0 ${theme.cardBg} border ${theme.border} shadow-lg z-35`}
            />
            <div
              ref={origamiBottomRef}
              style={{ transformOrigin: 'bottom center', clipPath: 'polygon(0 100%, 100% 100%, 50% 48%)' }}
              className={`absolute inset-0 ${theme.cardBg} border ${theme.border} shadow-lg z-34`}
            />
            <div
              ref={origamiLeftRef}
              style={{ transformOrigin: 'left center', clipPath: 'polygon(0 0, 52% 50%, 0 100%)' }}
              className={`absolute inset-0 ${theme.cardBg} border ${theme.border} shadow-lg z-32`}
            />
            <div
              ref={origamiRightRef}
              style={{ transformOrigin: 'right center', clipPath: 'polygon(100% 0, 48% 50%, 100% 100%)' }}
              className={`absolute inset-0 ${theme.cardBg} border ${theme.border} shadow-lg z-32`}
            />
            <div ref={sealRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40">
              <div
                className="w-16 h-16 rounded-full shadow-2xl flex items-center justify-center border-2"
                style={{ background: `linear-gradient(135deg, #f5e1b0, ${theme.accentHex})`, borderColor: '#fff8e1' }}
              >
                {renderMonogram('text-stone-900')}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="mt-10 h-14 flex flex-col items-center justify-center z-20 relative w-full max-w-xs px-4">
        <p
          ref={promptRef}
          className={`text-xs sm:text-sm opacity-65 ${
            isAr ? 'font-tajawal arabic-text' : `tracking-[0.28em] uppercase ${theme.fontBody}`
          }`}
        >
          {tapToOpenLabel}
        </p>

        <div
          ref={loaderHudRef}
          className="absolute inset-x-4 top-0 flex flex-col items-center gap-2 opacity-0 pointer-events-none"
        >
          <div className="flex items-center justify-between w-full text-[11px]">
            <span
              className={`opacity-80 ${
                isAr ? 'font-tajawal arabic-text' : `${theme.fontBody} tracking-wide`
              }`}
            >
              {(REVEAL_LOADING_LABELS[activeAnimation] || REVEAL_LOADING_LABELS.envelope)[
                isAr ? 'ar' : 'en'
              ]}
            </span>
            <span className="font-mono font-semibold tabular-nums" style={{ color: theme.accentHex }}>
              {openProgress}%
            </span>
          </div>
          <div className={`w-full h-1.5 rounded-full overflow-hidden border ${theme.border} ${theme.cardBg}`}>
            <div
              ref={loaderBarRef}
              className="w-full h-full origin-left rounded-full"
              style={{
                transform: 'scaleX(0)',
                backgroundColor: theme.accentHex,
                boxShadow: `0 0 10px ${theme.glowHex}`,
              }}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
