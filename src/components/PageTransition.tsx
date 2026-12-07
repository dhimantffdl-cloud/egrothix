import { motion, useReducedMotion } from 'motion/react';
import React, { useEffect, useState } from 'react';

interface PageTransitionProps {
  children: React.ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile, { passive: true });
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (shouldReduceMotion) {
    return <>{children}</>;
  }

  // Physical tactile easing curve (Apple momentum / iOS deceleration curve)
  const physicalEase = [0.16, 1, 0.3, 1] as const;

  return (
    <motion.div
      initial={{ opacity: 0, y: isMobile ? 6 : 14 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: {
          duration: isMobile ? 0.24 : 0.38,
          ease: physicalEase,
        },
      }}
      exit={{
        opacity: 0,
        y: isMobile ? -4 : -8,
        transition: {
          duration: isMobile ? 0.14 : 0.18,
          ease: physicalEase,
        },
      }}
      className="w-full flex-1 flex flex-col"
    >
      {children}
    </motion.div>
  );
}

