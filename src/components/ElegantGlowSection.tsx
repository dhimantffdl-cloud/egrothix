import React, { useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';

interface InteractiveGlowSectionProps {
  children: React.ReactNode;
  className?: string;
  orbVariant?: 'default' | 'maroon';
}

/**
 * Interactive section wrapper featuring a soft pointer-tracked `.glow-orb`
 * that glides smoothly behind content and pulses gently on pointer press.
 */
export function InteractiveGlowSection({
  children,
  className = '',
  orbVariant = 'default',
}: InteractiveGlowSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const orbRef = useRef<HTMLDivElement | null>(null);

  const moveGlow = useCallback((clientX: number, clientY: number) => {
    const section = sectionRef.current;
    const orb = orbRef.current;
    if (!section || !orb) return;

    const rect = section.getBoundingClientRect();
    orb.style.left = `${clientX - rect.left}px`;
    orb.style.top = `${clientY - rect.top}px`;
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      moveGlow(e.clientX, e.clientY);
    },
    [moveGlow]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      moveGlow(e.clientX, e.clientY);
      if (orbRef.current) {
        orbRef.current.style.transform = 'translate(-50%, -50%) scale(1.3)';
      }
    },
    [moveGlow]
  );

  const resetScale = useCallback(() => {
    if (orbRef.current) {
      orbRef.current.style.transform = 'translate(-50%, -50%) scale(1)';
    }
  }, []);

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={resetScale}
      onPointerLeave={resetScale}
      className={`relative overflow-hidden isolate ${className}`}
    >
      <div
        ref={orbRef}
        aria-hidden="true"
        className={`glow-orb ${orbVariant === 'maroon' ? 'glow-orb--maroon' : ''}`}
      />
      <div className="relative z-10 w-full">{children}</div>
    </section>
  );
}

/**
 * Standalone "EXPERIENCE ELEGANCE / Beauty in Every Detail." editorial centerpiece
 * with soft interactive glow orb, fade-up entrance, and tactile pill CTA.
 */
export function ElegantShowcaseBand() {
  return (
    <InteractiveGlowSection className="elegant-section border-b border-[#E6DFD3] dark:border-[#26211D]">
      <div className="elegant-content max-w-2xl mx-auto">
        <span className="elegant-eyebrow">EXPERIENCE ELEGANCE</span>
        <h2
          className="font-editorial text-[#2A0202] dark:text-[#F4EFE6] font-normal mt-5 mb-5 leading-[1.08]"
          style={{ fontSize: 'clamp(36px, 5.5vw, 68px)', letterSpacing: '-0.03em', textWrap: 'balance' }}
        >
          Beauty in Every Detail.
        </h2>
        <p className="text-[#77716a] dark:text-[#B8AFA3] text-base sm:text-lg leading-[1.8] max-w-md mx-auto">
          Discover a smoother, softer and more beautiful digital experience.
        </p>
        <Link to="/portfolio" className="elegant-btn">
          <span>Explore More</span>
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </InteractiveGlowSection>
  );
}
