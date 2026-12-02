import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import type { SuccessConfettiStyle } from '@/src/types/booking';

interface SuccessConfettiProps {
  enabled: boolean;
  style: SuccessConfettiStyle;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function fireFireworks() {
  const duration = 3000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 60 };

  const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

  const interval = window.setInterval(() => {
    const timeLeft = animationEnd - Date.now();
    if (timeLeft <= 0) {
      window.clearInterval(interval);
      return;
    }
    const particleCount = 50 * (timeLeft / duration);
    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
  }, 250);

  return () => window.clearInterval(interval);
}

function fireCannon() {
  const end = Date.now() + 1200;
  const frame = () => {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.7 },
      zIndex: 60
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.7 },
      zIndex: 60
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
  return () => {};
}

function fireSide() {
  const defaults = { spread: 70, ticks: 90, gravity: 0.9, decay: 0.92, startVelocity: 35, zIndex: 60 };
  confetti({ ...defaults, particleCount: 90, angle: 60, origin: { x: 0, y: 0.65 } });
  confetti({ ...defaults, particleCount: 90, angle: 120, origin: { x: 1, y: 0.65 } });
  return () => {};
}

export const SuccessConfetti: React.FC<SuccessConfettiProps> = ({ enabled, style }) => {
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return;
    const cleanup = style === 'cannon' ? fireCannon() : style === 'side' ? fireSide() : fireFireworks();
    return cleanup;
  }, [enabled, style]);

  return null;
};
