import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext.tsx';

interface KineticNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  label: string;
  pulsePhase: number;
}

export function KineticGrowthBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { resolvedTheme } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Smooth physical momentum tracking
    let targetMouseX = width * 0.5;
    let targetMouseY = height * 0.4;
    let currentMouseX = targetMouseX;
    let currentMouseY = targetMouseY;

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let targetScrollVelocity = 0;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = e.clientX;
      targetMouseY = e.clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        targetMouseX = e.touches[0].clientX;
        targetMouseY = e.touches[0].clientY;
      }
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;
      targetScrollVelocity = delta * 0.2;
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Subtle Brand Growth Nodes (Gold & Bronze Tones)
    const nodeLabels = ['01 // SCALE', 'VECTOR', 'TRAJECTORY', 'MOMENTUM', 'EXPAND'];
    const nodes: KineticNode[] = [];
    const nodeCount = isMobile ? 3 : 6;

    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (isMobile ? 0.25 : 0.4),
        vy: (Math.random() - 0.5) * (isMobile ? 0.25 : 0.4),
        radius: isMobile ? 2 : 2.5,
        label: nodeLabels[i % nodeLabels.length],
        pulsePhase: Math.random() * Math.PI * 2,
      });
    }

    let time = 0;

    const render = () => {
      // Damped physical lerping for silky smooth movement
      const mouseLerp = isMobile ? 0.03 : 0.05;
      currentMouseX += (targetMouseX - currentMouseX) * mouseLerp;
      currentMouseY += (targetMouseY - currentMouseY) * mouseLerp;

      scrollVelocity += (targetScrollVelocity - scrollVelocity) * 0.1;
      targetScrollVelocity *= 0.9;

      const isDarkMode = resolvedTheme === 'dark';

      // Clear Canvas
      ctx.clearRect(0, 0, width, height);

      // 1. Minimal Architectural Crosshair Grid (Quiet & Subtle)
      const gridSize = isMobile ? 120 : 160;
      const crossSize = 3;
      ctx.lineWidth = 1;
      ctx.strokeStyle = isDarkMode ? 'rgba(212, 171, 110, 0.035)' : 'rgba(42, 2, 2, 0.025)';

      const offsetX = (currentMouseX * 0.02) % gridSize;
      const offsetY = (currentMouseY * 0.02 + window.scrollY * 0.04) % gridSize;

      for (let x = -gridSize + offsetX; x < width + gridSize; x += gridSize) {
        for (let y = -gridSize + offsetY; y < height + gridSize; y += gridSize) {
          ctx.beginPath();
          ctx.moveTo(x - crossSize, y);
          ctx.lineTo(x + crossSize, y);
          ctx.moveTo(x, y - crossSize);
          ctx.lineTo(x, y + crossSize);
          ctx.stroke();
        }
      }

      // 2. Soft Ambient Brand Blooms (Subtle Warm Champagne & Deep Burgundy Glows)
      const bloom1X = width * 0.25 + (currentMouseX - width * 0.5) * 0.05;
      const bloom1Y = height * 0.35 + (currentMouseY - height * 0.5) * 0.05;
      const bloomGrad1 = ctx.createRadialGradient(bloom1X, bloom1Y, 10, bloom1X, bloom1Y, width * 0.4);
      bloomGrad1.addColorStop(0, isDarkMode ? 'rgba(212, 171, 110, 0.05)' : 'rgba(212, 171, 110, 0.035)');
      bloomGrad1.addColorStop(0.5, isDarkMode ? 'rgba(42, 2, 2, 0.03)' : 'rgba(182, 139, 76, 0.02)');
      bloomGrad1.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = bloomGrad1;
      ctx.beginPath();
      ctx.arc(bloom1X, bloom1Y, width * 0.4, 0, Math.PI * 2);
      ctx.fill();

      const bloom2X = width * 0.75 - (currentMouseX - width * 0.5) * 0.04;
      const bloom2Y = height * 0.65 - (currentMouseY - height * 0.5) * 0.04;
      const bloomGrad2 = ctx.createRadialGradient(bloom2X, bloom2Y, 10, bloom2X, bloom2Y, width * 0.35);
      bloomGrad2.addColorStop(0, isDarkMode ? 'rgba(42, 2, 2, 0.045)' : 'rgba(42, 2, 2, 0.025)');
      bloomGrad2.addColorStop(0.6, isDarkMode ? 'rgba(212, 171, 110, 0.02)' : 'rgba(212, 171, 110, 0.015)');
      bloomGrad2.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = bloomGrad2;
      ctx.beginPath();
      ctx.arc(bloom2X, bloom2Y, width * 0.35, 0, Math.PI * 2);
      ctx.fill();

      // 3. Fluid Brand Vector Morphs (Organic Silk Waves in Gold & Bronze)
      if (!prefersReducedMotion) {
        time += isMobile ? 0.007 : 0.011;
      }

      const curves = [
        {
          // Wave 1: Soft Champagne Gold (#D4AB6E)
          baseY: height * 0.35,
          amplitude: isMobile ? 40 : 70,
          frequency: 0.0014,
          strokeColor: isDarkMode ? 'rgba(212, 171, 110, 0.28)' : 'rgba(182, 139, 76, 0.22)',
          fillColor: isDarkMode ? 'rgba(212, 171, 110, 0.02)' : 'rgba(212, 171, 110, 0.015)',
          lineWidth: isMobile ? 1.2 : 1.5,
          speed: 1.0,
          phase: 0,
        },
        {
          // Wave 2: Warm Antique Bronze (#B68B4C)
          baseY: height * 0.56,
          amplitude: isMobile ? 48 : 82,
          frequency: 0.0011,
          strokeColor: isDarkMode ? 'rgba(182, 139, 76, 0.22)' : 'rgba(182, 139, 76, 0.18)',
          fillColor: isDarkMode ? 'rgba(42, 2, 2, 0.018)' : 'rgba(42, 2, 2, 0.012)',
          lineWidth: isMobile ? 1.1 : 1.3,
          speed: 0.8,
          phase: Math.PI * 0.55,
        },
        {
          // Wave 3: Deep Burgundy Accent (#2A0202)
          baseY: height * 0.76,
          amplitude: isMobile ? 35 : 60,
          frequency: 0.0017,
          strokeColor: isDarkMode ? 'rgba(212, 171, 110, 0.18)' : 'rgba(42, 2, 2, 0.14)',
          fillColor: isDarkMode ? 'rgba(212, 171, 110, 0.015)' : 'rgba(212, 171, 110, 0.01)',
          lineWidth: isMobile ? 1 : 1.2,
          speed: 1.15,
          phase: Math.PI * 1.05,
        },
      ];

      curves.forEach((c) => {
        const points: Array<{ x: number; y: number }> = [];
        const segments = isMobile ? 14 : 26;
        const step = width / segments;

        for (let i = 0; i <= segments; i++) {
          const px = i * step;

          // Gentle mouse deflection
          const distToMouse = Math.hypot(px - currentMouseX, c.baseY - currentMouseY);
          const mouseField = Math.max(0, 1 - distToMouse / (width * 0.45));
          const mouseDeflection = Math.sin(mouseField * Math.PI) * (isMobile ? 22 : 40);

          // Subtle scroll vertical wave
          const scrollDeflection = Math.sin(px * 0.01 + time * 2.5) * scrollVelocity * 1.2;

          const py =
            c.baseY +
            Math.sin(px * c.frequency + time * c.speed + c.phase) * c.amplitude +
            Math.cos(px * c.frequency * 0.55 + time * 0.6) * (c.amplitude * 0.35) +
            mouseDeflection +
            scrollDeflection;

          points.push({ x: px, y: py });
        }

        if (points.length > 0) {
          // Subtle gradient wash
          ctx.beginPath();
          ctx.moveTo(points[0].x, points[0].y);
          for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[i];
            const p1 = points[i + 1];
            const midX = (p0.x + p1.x) / 2;
            const midY = (p0.y + p1.y) / 2;
            ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
          }
          ctx.lineTo(width, height);
          ctx.lineTo(0, height);
          ctx.closePath();
          ctx.fillStyle = c.fillColor;
          ctx.fill();

          // Stroke
          ctx.beginPath();
          ctx.lineWidth = c.lineWidth;
          ctx.strokeStyle = c.strokeColor;
          ctx.moveTo(points[0].x, points[0].y);
          for (let i = 0; i < points.length - 1; i++) {
            const p0 = points[i];
            const p1 = points[i + 1];
            const midX = (p0.x + p1.x) / 2;
            const midY = (p0.y + p1.y) / 2;
            ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
          }
          ctx.stroke();
        }
      });

      // 4. Subtle Interconnecting Laser Lines Between Close Nodes
      const maxDist = isMobile ? 90 : 130;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxDist) {
            const lineAlpha = (1 - dist / maxDist) * (isDarkMode ? 0.12 : 0.08);
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.strokeStyle = isDarkMode
              ? `rgba(212, 171, 110, ${lineAlpha})`
              : `rgba(182, 139, 76, ${lineAlpha})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }

      // 5. Minimal Kinetic Nodes & Soft Monospace Tags
      nodes.forEach((node) => {
        if (!prefersReducedMotion) {
          node.x += node.vx;
          node.y += node.vy;

          if (node.x < -20) node.x = width + 20;
          if (node.x > width + 20) node.x = -20;
          if (node.y < -20) node.y = height + 20;
          if (node.y > height + 20) node.y = -20;
        }

        const pulse = 1 + Math.sin(time * 2 + node.pulsePhase) * 0.2;

        // Core
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * pulse, 0, Math.PI * 2);
        ctx.fillStyle = isDarkMode ? 'rgba(212, 171, 110, 0.65)' : 'rgba(182, 139, 76, 0.55)';
        ctx.fill();

        // Soft Halo Ring
        ctx.beginPath();
        ctx.arc(node.x, node.y, (node.radius + 4) * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = isDarkMode ? 'rgba(212, 171, 110, 0.14)' : 'rgba(182, 139, 76, 0.12)';
        ctx.lineWidth = 0.75;
        ctx.stroke();

        // Technical Label
        if (!isMobile) {
          ctx.font = '8px "JetBrains Mono", monospace';
          ctx.fillStyle = isDarkMode ? 'rgba(212, 171, 110, 0.35)' : 'rgba(92, 83, 74, 0.4)';
          ctx.fillText(node.label, node.x + 8, node.y + 3);
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [resolvedTheme]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
}
