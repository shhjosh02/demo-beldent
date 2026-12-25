import React from 'react';
import { motion } from 'motion/react';
import { EASE_EDITORIAL } from '../ui/motion';

interface ConversionRadialGaugeProps {
  ratePercent: number; // 0..100
  convertedCount: number;
  totalLeads: number;
  isDark: boolean;
}

const TOTAL_TICKS = 44;

export const ConversionRadialGauge: React.FC<ConversionRadialGaugeProps> = ({
  ratePercent,
  convertedCount,
  totalLeads,
  isDark,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(ratePercent)));
  const litTicks = Math.round((clamped / 100) * TOTAL_TICKS);

  // Arco radial de 240° (-210° a +30° en coordenadas matemáticas con -90° = 12h)
  const startDeg = -120;
  const sweepDeg = 240;

  const ticks = Array.from({ length: TOTAL_TICKS }, (_, i) => {
    const angleDeg = startDeg + (i / (TOTAL_TICKS - 1)) * sweepDeg;
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    const cx = 120;
    const cy = 112;
    const rInner = i % 4 === 0 ? 74 : 78;
    const rOuter = 94;
    return {
      index: i,
      x1: cx + rInner * Math.cos(rad),
      y1: cy + rInner * Math.sin(rad),
      x2: cx + rOuter * Math.cos(rad),
      y2: cy + rOuter * Math.sin(rad),
      lit: i < litTicks,
    };
  });

  const activeColor = isDark ? '#22D3EE' : '#0891B2';
  const inactiveColor = isDark ? '#223547' : '#DCE8EE';

  return (
    <div className="min-w-0 pt-6 mt-6 border-t border-[var(--line)]">
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <div>
          <h3 className="font-display text-[16px] font-bold text-[var(--ink)]">
            Conversión Clara → Agenda
          </h3>
          <p className="text-[12.5px] text-[var(--mut)]">
            Medidor radial de 44 segmentos en vivo.
          </p>
        </div>
        <span className="font-mono-num text-[12px] font-semibold text-[var(--acc)]">
          {convertedCount}/{totalLeads}
        </span>
      </div>

      <div className="relative w-full max-w-[250px] mx-auto">
        <svg
          viewBox="0 0 240 162"
          role="img"
          aria-label={`Tasa de conversión ${clamped}% (${convertedCount} de ${totalLeads})`}
          className="w-full h-auto overflow-visible"
        >
          {ticks.map((t) => (
            <motion.line
              key={t.index}
              x1={t.x1.toFixed(2)}
              y1={t.y1.toFixed(2)}
              x2={t.x2.toFixed(2)}
              y2={t.y2.toFixed(2)}
              stroke={t.lit ? activeColor : inactiveColor}
              strokeWidth={t.index % 4 === 0 ? 3 : 2.2}
              strokeLinecap="round"
              initial={{ opacity: 0.15 }}
              animate={{ opacity: t.lit ? 1 : 0.45 }}
              transition={{
                duration: 0.24,
                delay: t.index * 0.012,
                ease: EASE_EDITORIAL,
              }}
            />
          ))}
        </svg>

        {/* Solo el porcentaje grande centrado limpio dentro del arco */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-5">
          <strong className="font-mono-num text-[38px] font-bold leading-none text-[var(--ink)]">
            {clamped}%
          </strong>
        </div>
      </div>

      {/* Subtítulo debajo del SVG sin encimarse con los ticks */}
      <p className="mt-2 text-center text-[12px] font-medium text-[var(--mut)]">
        De consulta a cita / tratamiento
      </p>
    </div>
  );
};
