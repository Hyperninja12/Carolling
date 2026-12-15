import { memo, useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const FIREWORK_COLORS = [
  '#FFD700', // Gold
  '#FFF8E7', // Warm Cream
  '#FF5252', // Festive Red
  '#FFB74D', // Warm Amber
  '#4ADE80', // Emerald Sparkle
];

const STATIC_STARBURSTS = [
  { x: 0.18, y: 0.22, color: '#FFD700' },
  { x: 0.82, y: 0.2, color: '#FF5252' },
  { x: 0.5, y: 0.14, color: '#FFF8E7' },
  { x: 0.28, y: 0.38, color: '#FFB74D' },
  { x: 0.74, y: 0.36, color: '#4ADE80' },
];

function Fireworks({ isActive = true }) {
  const shouldReduceMotion = useReducedMotion();
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isActive) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 640;
    let animationId = null;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 640;
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (shouldReduceMotion) {
        ctx.clearRect(0, 0, width, height);
        STATIC_STARBURSTS.forEach((burst) => {
          const cx = burst.x * width;
          const cy = burst.y * height;
          for (let i = 0; i < 16; i += 1) {
            const angle = (i / 16) * Math.PI * 2;
            const r = 18 + (i % 3) * 12;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r, 2, 0, Math.PI * 2);
            ctx.fillStyle = burst.color;
            ctx.globalAlpha = 0.65;
            ctx.fill();
          }
        });
        ctx.globalAlpha = 1;
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (shouldReduceMotion) {
      return () => window.removeEventListener('resize', resize);
    }

    const rockets = [];
    const particles = [];

    const spawnBurst = (x, y, color) => {
      const count = isMobile ? 22 : 42;
      const secondaryColor =
        FIREWORK_COLORS[(FIREWORK_COLORS.indexOf(color) + 1) % FIREWORK_COLORS.length];

      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 1.6 + Math.random() * 4.0;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: isMobile ? 0.018 + Math.random() * 0.014 : 0.013 + Math.random() * 0.012,
          radius: 1.5 + Math.random() * 2.0,
          color: i % 4 === 0 ? secondaryColor : color,
          twinkle: Math.random() > 0.5,
        });
      }
    };

    const launchRocket = () => {
      const startX = width * (0.14 + Math.random() * 0.72);
      const targetY = height * (0.12 + Math.random() * 0.34);
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      rockets.push({
        x: startX,
        y: height * 0.92,
        vx: (Math.random() - 0.5) * 1.3,
        vy: -(7.2 + Math.random() * 3.0),
        targetY,
        color,
      });
    };

    launchRocket();
    const initialBurstTimer = setTimeout(launchRocket, 360);

    let lastLaunchAt = performance.now();
    let lastFrameAt = performance.now();
    let nextInterval = isMobile ? 1650 + Math.random() * 650 : 1150 + Math.random() * 650;

    const tick = (now) => {
      animationId = window.requestAnimationFrame(tick);

      // Cap mobile canvas fireworks to ~30fps to save phone GPU/battery
      if (isMobile && now - lastFrameAt < 32) {
        return;
      }
      lastFrameAt = now;

      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = isMobile ? 'rgba(0, 0, 0, 0.25)' : 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      if (now - lastLaunchAt >= nextInterval) {
        launchRocket();
        lastLaunchAt = now;
        nextInterval = isMobile ? 1550 + Math.random() * 750 : 1100 + Math.random() * 700;
      }

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.06;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF8E7';
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          spawnBurst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.vx *= 0.97;
        p.vy = p.vy * 0.97 + 0.045;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle && Math.random() > 0.6 ? 0.55 : 1;
        ctx.globalAlpha = Math.max(0, p.alpha * flicker);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    animationId = window.requestAnimationFrame(tick);

    return () => {
      clearTimeout(initialBurstTimer);
      window.removeEventListener('resize', resize);
      if (animationId !== null) window.cancelAnimationFrame(animationId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [isActive, shouldReduceMotion]);

  if (!isActive) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[12]"
    />
  );
}

export default memo(Fireworks);
