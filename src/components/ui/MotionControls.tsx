import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { SPRING_SNAPPY, SPRING_SOFT } from './motion';

export interface ControlOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  options: ControlOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  ariaLabel: string;
  tone?: 'light' | 'darkSurface';
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  tone = 'light',
  className = '',
}: SegmentedControlProps<T>) {
  const isDarkSurface = tone === 'darkSurface';

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex flex-wrap items-center gap-1 rounded-[12px] p-1 ${
        isDarkSurface
          ? 'bg-white/[0.06] border border-white/15'
          : 'bg-[var(--bg-canvas)] border border-[var(--line)]'
      } ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <motion.button
            key={opt.value}
            type="button"
            aria-pressed={active}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            onClick={() => onChange(opt.value)}
            className={`relative min-h-[40px] rounded-[9px] px-3.5 text-[13.5px] font-semibold transition-colors duration-200 whitespace-nowrap ${
              active
                ? isDarkSurface
                  ? 'text-white'
                  : 'text-[var(--bg-surface)]'
                : isDarkSurface
                  ? 'text-white/80 hover:text-white'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_SNAPPY}
                className={`absolute inset-0 rounded-[9px] ${
                  isDarkSurface
                    ? 'bg-gradient-to-b from-[#0EA5C6] to-[#0891B2] shadow-[inset_0_1px_0_rgba(255,255,255,0.24)]'
                    : 'bg-[var(--ink)]'
                }`}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <span>{opt.label}</span>
              {typeof opt.count === 'number' && (
                <span
                  className={`tabular-nums text-[12px] ${
                    active ? 'opacity-85' : 'opacity-65'
                  }`}
                >
                  {opt.count}
                </span>
              )}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

interface FilterChipsProps<T extends string> {
  options: ControlOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  ariaLabel: string;
  className?: string;
}

export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  className = '',
}: FilterChipsProps<T>) {
  return (
    <SegmentedControl
      options={options}
      value={value}
      onChange={onChange}
      layoutId={layoutId}
      ariaLabel={ariaLabel}
      className={className}
    />
  );
}

interface AnimatedNumberProps {
  value: number;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({ value, className = '' }) => {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const startVal = prevRef.current;
    prevRef.current = value;

    if (prefersReduced || startVal === value) {
      setDisplay(value);
      return;
    }

    const duration = 340;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (value - startVal) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, prefersReduced]);

  return <span className={`tabular-nums ${className}`}>{display}</span>;
};

export interface ToastData {
  id: number;
  message: string;
  durationMs: number;
  onUndo?: () => void;
}

interface UndoToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

export const UndoToast: React.FC<UndoToastProps> = ({ toast, onDismiss }) => {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, toast.durationMs);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 px-4 w-full max-w-md flex justify-center pointer-events-none"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={SPRING_SOFT}
            className="pointer-events-auto relative overflow-hidden rounded-[12px] border border-[var(--inv-line)] bg-[var(--inv-bg)] text-[var(--inv-ink)] shadow-[0_14px_34px_rgba(11,20,29,0.28)] pl-4 pr-2.5 py-2.5 flex items-center gap-3 max-w-full"
          >
            <span className="text-[13.5px] font-semibold leading-snug min-w-0">
              {toast.message}
            </span>

            {toast.onUndo && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                transition={SPRING_SNAPPY}
                onClick={() => {
                  toast.onUndo?.();
                  onDismiss();
                }}
                className="shrink-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-[8px] text-[12px] font-semibold bg-[#0891B2] text-white hover:bg-[#0E7490] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Deshacer</span>
              </motion.button>
            )}

            {/* Barra de tiempo */}
            {!prefersReduced && (
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: toast.durationMs / 1000, ease: 'linear' }}
                style={{ transformOrigin: 'left center' }}
                className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#0EA5C6]"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
