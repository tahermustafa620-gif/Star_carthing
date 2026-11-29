import React, { useMemo } from 'react';
import { GraphicsQuality } from '../game/types';

interface AtmosphericParticlesProps {
  quality?: GraphicsQuality;
  variant?: 'title' | 'gameplay';
}

interface MoteSpec {
  id: number;
  left: string;
  bottom: string;
  sizePx: number;
  duration: string;
  delay: string;
  kind: 'spray' | 'magic';
  colorClass: string;
}

export const AtmosphericParticles: React.FC<AtmosphericParticlesProps> = ({
  quality = 'high',
  variant = 'gameplay',
}) => {
  const motes = useMemo<MoteSpec[]>(() => {
    const count = quality === 'low' ? 0 : quality === 'medium' ? 16 : 30;
    const list: MoteSpec[] = [];
    for (let i = 0; i < count; i++) {
      const isSpray = i % 2 === 0;
      const seed = (i * 37 + 13) % 100;
      const seed2 = (i * 53 + 7) % 100;
      list.push({
        id: i,
        left: `${(seed * 0.96 + 2).toFixed(1)}%`,
        bottom: isSpray ? `${(seed2 % 26) + 2}%` : `${(seed2 % 65) + 10}%`,
        sizePx: isSpray ? (i % 4 === 0 ? 3 : 2) : i % 3 === 0 ? 4 : 3,
        duration: isSpray
          ? `${(4.2 + (i % 5) * 0.9).toFixed(1)}s`
          : `${(6.5 + (i % 6) * 1.1).toFixed(1)}s`,
        delay: `${-((i * 0.73) % 7).toFixed(2)}s`,
        kind: isSpray ? 'spray' : 'magic',
        colorClass: isSpray
          ? i % 4 === 0
            ? 'bg-[#A3F0E7]/70'
            : 'bg-[#C9C3D8]/55'
          : i % 3 === 0
          ? 'bg-[#C7385B]/75 shadow-[0_0_6px_rgba(199,56,91,0.7)]'
          : 'bg-[#9A78F5]/75 shadow-[0_0_6px_rgba(154,120,245,0.7)]',
      });
    }
    return list;
  }, [quality]);

  if (quality === 'low') return null;

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
    >
      {/* Drifting CSS Fog Bands near the horizon / shore */}
      <div
        className="animate-pr-fog absolute -bottom-6 -left-[10%] w-[120%] h-28 sm:h-36 rounded-full bg-gradient-to-t from-[#493477]/28 via-[#171321]/14 to-transparent blur-xl"
        style={{ animationDuration: variant === 'title' ? '14s' : '18s' }}
      />
      {quality === 'high' && (
        <div
          className="animate-pr-fog absolute bottom-8 -left-[15%] w-[130%] h-20 rounded-full bg-gradient-to-r from-transparent via-[#711E36]/14 to-transparent blur-2xl"
          style={{ animationDuration: '22s', animationDelay: '-7s' }}
        />
      )}

      {/* Sea Spray & Arcane Dust Motes */}
      {motes.map((m) => (
        <span
          key={m.id}
          className={`absolute rounded-xs will-change-transform ${m.colorClass} ${
            m.kind === 'spray' ? 'animate-pr-spray' : 'animate-pr-magic'
          }`}
          style={{
            left: m.left,
            bottom: m.bottom,
            width: `${m.sizePx}px`,
            height: `${m.sizePx}px`,
            animationDuration: m.duration,
            animationDelay: m.delay,
          }}
        />
      ))}
    </div>
  );
};
