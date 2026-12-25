import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { PatientRecord, ServiceItem } from '../../data/clinicData';
import { SPRING_DONUT, SPRING_SNAPPY } from '../ui/motion';

interface DonutSlice {
  serviceId: string;
  label: string;
  count: number;
  pct: number;
  color: string;
  startAngle: number;
  endAngle: number;
  midAngle: number;
}

interface TreatmentDonutProps {
  appointments: PatientRecord[];
  services: ServiceItem[];
  selectedServiceId: string | null;
  onSelectService: (serviceId: string | null) => void;
  isDark: boolean;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArcSlice(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startAngle: number,
  endAngle: number
) {
  const span = endAngle - startAngle;
  const safeEnd = span >= 359.8 ? startAngle + 359.4 : Math.max(startAngle + 1.5, endAngle);
  const p1 = polarToCartesian(cx, cy, rOuter, startAngle);
  const p2 = polarToCartesian(cx, cy, rOuter, safeEnd);
  const p3 = polarToCartesian(cx, cy, rInner, safeEnd);
  const p4 = polarToCartesian(cx, cy, rInner, startAngle);
  const largeArc = safeEnd - startAngle > 180 ? 1 : 0;

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export const TreatmentDonut: React.FC<TreatmentDonutProps> = ({
  appointments,
  services,
  selectedServiceId,
  onSelectService,
  isDark,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const sliceRefs = useRef<Array<SVGPathElement | null>>([]);

  const slices = useMemo<DonutSlice[]>(() => {
    const palette = isDark
      ? ['#22D3EE', '#38BDF8', '#9B7EEB', '#64839B', '#0EA5C6', '#8FA6B6', '#476278']
      : ['#0891B2', '#0B1F2E', '#4F2D9E', '#475B6B', '#0EA5C6', '#67C6DA', '#8FA6B6'];

    const counts = new Map<string, number>();
    appointments.forEach((a) => {
      counts.set(a.serviceId, (counts.get(a.serviceId) ?? 0) + 1);
    });

    const total = appointments.length;
    if (total === 0) return [];

    const activeItems = services
      .map((srv, idx) => ({
        serviceId: srv.id,
        label: srv.name,
        count: counts.get(srv.id) ?? 0,
        color:
          srv.tag === 'Urgencia' || srv.tag === 'Pediátrico'
            ? isDark
              ? '#9B7EEB'
              : '#4F2D9E'
            : palette[idx % palette.length],
      }))
      .filter((item) => item.count > 0);

    const gapDeg = activeItems.length > 1 ? 3 : 0;
    let cursor = 0;

    return activeItems.map((item) => {
      const sliceAngle = (item.count / total) * 360;
      const startAngle = cursor + gapDeg / 2;
      const endAngle = cursor + sliceAngle - gapDeg / 2;
      const midAngle = cursor + sliceAngle / 2;
      cursor += sliceAngle;
      return {
        ...item,
        pct: Math.round((item.count / total) * 100),
        startAngle,
        endAngle,
        midAngle,
      };
    });
  }, [appointments, services, isDark]);

  const activeId = hoveredId ?? selectedServiceId;
  const activeSlice = slices.find((s) => s.serviceId === activeId) ?? null;

  const toggleSelect = (id: string) => {
    onSelectService(selectedServiceId === id ? null : id);
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number, slice: DonutSlice) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleSelect(slice.serviceId);
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      setHoveredId(null);
      onSelectService(null);
      return;
    }
    if (slices.length <= 1) return;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextIdx = (idx + 1) % slices.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
      nextIdx = (idx - 1 + slices.length) % slices.length;
    if (e.key === 'Home') nextIdx = 0;
    if (e.key === 'End') nextIdx = slices.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      sliceRefs.current[nextIdx]?.focus();
      setHoveredId(slices[nextIdx].serviceId);
    }
  };

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div className="min-w-0">
          <h3 className="font-display text-[16px] font-bold text-[var(--ink)]">
            Tratamientos con cita activa
          </h3>
          <p className="text-[12.5px] text-[var(--mut)]">
            Toca una porción para filtrar las citas de hoy.
          </p>
        </div>

        {selectedServiceId && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SNAPPY}
            onClick={() => {
              setHoveredId(null);
              onSelectService(null);
            }}
            className="inline-flex items-center gap-1.5 min-h-[30px] px-2.5 rounded-full border border-[var(--line)] bg-[var(--band)] text-[11.5px] font-semibold text-[var(--ink)] hover:border-[var(--acc)]"
          >
            <span>Limpiar filtro</span>
            <X className="w-3 h-3" aria-hidden="true" />
          </motion.button>
        )}
      </div>

      {slices.length === 0 ? (
        <p className="py-8 text-[13.5px] text-[var(--mut)]">Sin citas programadas hoy.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-[196px_minmax(0,1fr)] gap-5 items-center">
          <div className="relative w-[196px] h-[196px] mx-auto shrink-0">
            <svg
              viewBox="0 0 240 240"
              role="group"
              aria-label="Distribución de citas por tratamiento"
              className="w-full h-full overflow-visible"
            >
              {slices.map((sl, idx) => {
                const isActive = activeId === sl.serviceId;
                const isDimmed = Boolean(activeId) && !isActive;
                const rad = ((sl.midAngle - 90) * Math.PI) / 180;
                const liftX = isActive ? Math.cos(rad) * 7 : 0;
                const liftY = isActive ? Math.sin(rad) * 7 : 0;

                return (
                  <motion.path
                    key={sl.serviceId}
                    ref={(el) => {
                      sliceRefs.current[idx] = el;
                    }}
                    d={describeArcSlice(120, 120, 102, 68, sl.startAngle, sl.endAngle)}
                    fill={sl.color}
                    tabIndex={0}
                    role="button"
                    aria-pressed={selectedServiceId === sl.serviceId}
                    aria-label={`${sl.label}: ${sl.count} citas (${sl.pct}%)`}
                    animate={{
                      x: liftX,
                      y: liftY,
                      scale: isActive ? 1.035 : 1,
                      opacity: isDimmed ? 0.32 : 1,
                    }}
                    transition={SPRING_DONUT}
                    style={{ transformOrigin: '120px 120px' }}
                    onMouseEnter={() => setHoveredId(sl.serviceId)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(sl.serviceId)}
                    onBlur={() => setHoveredId(null)}
                    onClick={() => toggleSelect(sl.serviceId)}
                    onKeyDown={(e) => handleKeyDown(e, idx, sl)}
                    className="cursor-pointer outline-none"
                  />
                );
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-5">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={activeSlice ? activeSlice.serviceId : 'all'}
                  initial={{ opacity: 0, y: 4, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  className="flex flex-col items-center"
                >
                  <strong className="font-mono-num text-[32px] font-bold leading-none text-[var(--ink)]">
                    {activeSlice ? activeSlice.count : appointments.length}
                  </strong>
                  <span className="mt-1 text-[11px] font-semibold text-[var(--mut)] leading-tight max-w-[104px] line-clamp-2">
                    {activeSlice ? activeSlice.label : 'Citas activas'}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="min-w-0 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {slices.map((sl) => {
              const isSelected = selectedServiceId === sl.serviceId;
              const isActive = activeId === sl.serviceId;
              const isDimmed = Boolean(activeId) && !isActive;

              return (
                <button
                  key={sl.serviceId}
                  type="button"
                  aria-pressed={isSelected}
                  onMouseEnter={() => setHoveredId(sl.serviceId)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => toggleSelect(sl.serviceId)}
                  className={`w-full min-h-[38px] px-2 py-1.5 flex items-center justify-between gap-2.5 text-left transition-colors ${
                    isSelected ? 'bg-[var(--band)]' : 'hover:bg-[var(--band)]/60'
                  } ${isDimmed ? 'opacity-45' : 'opacity-100'}`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-[2px] shrink-0"
                      style={{ backgroundColor: sl.color }}
                    />
                    <span className="text-[13px] font-medium text-[var(--ink)] truncate">
                      {sl.label}
                    </span>
                  </span>
                  <span className="font-mono-num text-[12px] text-[var(--mut)] shrink-0">
                    <strong className="text-[var(--ink)]">{sl.count}</strong> · {sl.pct}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
