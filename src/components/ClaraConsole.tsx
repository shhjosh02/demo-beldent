import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BELDENT_INFO } from '../config/brand';
import { CLARA_SCENARIOS, ClaraScenario } from '../data/clinicData';
import { useClinicStore } from '../context/ClinicStoreContext';
import {
  REVEAL_INITIAL,
  REVEAL_VISIBLE,
  revealTransition,
  SPRING_SNAPPY,
  SPRING_SOFT,
  VIEWPORT_REVEAL,
} from './ui/motion';

export const ClaraConsole: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { syncClaraUrgencyDemo } = useClinicStore();

  const sectionRef = useRef<HTMLElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const hasStartedRef = useRef(false);

  const [activeId, setActiveId] = useState<ClaraScenario['id']>('emergencia');
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [isTyping, setIsTyping] = useState(false);

  const activeScenario =
    CLARA_SCENARIOS.find((s) => s.id === activeId) ?? CLARA_SCENARIOS[1];

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const runScenario = useCallback(
    (id: ClaraScenario['id']) => {
      clearTimers();
      const sc = CLARA_SCENARIOS.find((s) => s.id === id) ?? CLARA_SCENARIOS[1];

      if (prefersReduced) {
        setIsTyping(false);
        setVisibleCount(sc.messages.length);
        if (sc.isUrgency) syncClaraUrgencyDemo();
        return;
      }

      setVisibleCount(1);
      setIsTyping(true);

      const t1 = window.setTimeout(() => {
        setVisibleCount(2);

        const t2 = window.setTimeout(() => {
          setIsTyping(false);
          setVisibleCount(sc.messages.length);
          if (sc.isUrgency) syncClaraUrgencyDemo();
        }, 620);
        timersRef.current.push(t2);
      }, 680);

      timersRef.current.push(t1);
    },
    [clearTimers, prefersReduced, syncClaraUrgencyDemo]
  );

  useEffect(() => {
    const startIfNeeded = () => {
      if (hasStartedRef.current) return;
      hasStartedRef.current = true;
      runScenario('emergencia');
    };

    const node = sectionRef.current;
    let observer: IntersectionObserver | null = null;

    if (node && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            startIfNeeded();
            observer?.disconnect();
          }
        },
        { threshold: 0.12 }
      );
      observer.observe(node);
    }

    const fallback = window.setTimeout(() => {
      if (!node) {
        startIfNeeded();
        return;
      }
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
        startIfNeeded();
      }
    }, 700);

    return () => {
      observer?.disconnect();
      window.clearTimeout(fallback);
      clearTimers();
    };
  }, [clearTimers, runScenario]);

  const handleSelectChip = (id: ClaraScenario['id']) => {
    hasStartedRef.current = true;
    setActiveId(id);
    runScenario(id);
  };

  const messagesToShow = activeScenario.messages.slice(0, visibleCount);

  return (
    <section
      ref={sectionRef}
      id="clara"
      aria-label="Consola interactiva de Clara 24/7"
      className="bg-white py-16 sm:py-20 lg:py-28"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] gap-10 lg:gap-16 items-start">
          {/* Izquierda: titular + 3 chips reales + WhatsApp */}
          <motion.div
            initial={REVEAL_INITIAL}
            whileInView={REVEAL_VISIBLE}
            viewport={VIEWPORT_REVEAL}
            transition={revealTransition(0)}
            className="min-w-0"
          >
            <h2 className="font-display font-extrabold text-[#0B1F2E] text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.1]">
              Clara responde por WhatsApp, las 24 horas.
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.6] text-[#475B6B] max-w-[44ch]">
              Resuelve dudas de horarios, dirección en Chilca, Odonto KID&apos;S y urgencias en
              menos de 5 segundos mientras la doctora atiende en sillón.
            </p>

            <div
              role="group"
              aria-label="Consultas de prueba con Clara"
              className="mt-6 flex flex-wrap gap-2"
            >
              {CLARA_SCENARIOS.map((sc) => {
                const active = sc.id === activeId;
                return (
                  <motion.button
                    key={sc.id}
                    type="button"
                    aria-pressed={active}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => handleSelectChip(sc.id)}
                    className={`min-h-[40px] px-4 rounded-full border text-[13.5px] font-semibold transition-colors ${
                      active
                        ? 'bg-[#0B1F2E] border-[#0B1F2E] text-white'
                        : 'bg-white border-[#DCE8EE] text-[#0B1F2E] hover:border-[#0891B2] hover:bg-[#EAF4F7]'
                    }`}
                  >
                    {sc.label}
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <motion.a
                href={BELDENT_INFO.whatsappClaraUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SNAPPY}
                className="btn-sheen"
              >
                Hablar con Clara
              </motion.a>
              <Link to="/login" className="btn-secondary-clean">
                Ver Panel CRM
              </Link>
            </div>
            <p className="mt-3 text-[12.5px] text-[#475B6B]">{BELDENT_INFO.whatsappNote}</p>
          </motion.div>

          {/* Derecha: Hilo de conversación sin recorte vertical en móvil */}
          <motion.div
            initial={REVEAL_INITIAL}
            whileInView={REVEAL_VISIBLE}
            viewport={VIEWPORT_REVEAL}
            transition={revealTransition(1)}
            className="min-w-0 rounded-[22px] border border-[#DCE8EE] bg-[#F6F9FA] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 bg-white border-b border-[#DCE8EE]">
              <div className="min-w-0">
                <strong className="block font-display text-[15px] font-bold text-[#0B1F2E]">
                  Clara · Asistente BelDent
                </strong>
                <span className="block font-mono-num text-[12px] text-[#475B6B]">
                  {BELDENT_INFO.whatsappClaraDisplay}
                </span>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-[11.5px] font-semibold ${
                  activeScenario.isUrgency || activeScenario.id === 'kids'
                    ? 'bg-[#4F2D9E] text-white'
                    : 'bg-[#EAF4F7] text-[#0891B2]'
                }`}
              >
                {activeScenario.tag}
              </span>
            </div>

            <div aria-live="polite" className="p-4 sm:p-5 flex flex-col gap-3 min-h-[250px]">
              <AnimatePresence initial={false}>
                {messagesToShow.map((msg, idx) => (
                  <motion.div
                    key={`${activeId}-${idx}`}
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={SPRING_SOFT}
                    className={`max-w-[92%] sm:max-w-[85%] rounded-[16px] px-4 py-3 text-[14px] leading-[1.52] ${
                      msg.role === 'user'
                        ? 'self-end rounded-br-[4px] bg-[#0B1F2E] text-white'
                        : 'self-start rounded-bl-[4px] bg-[#EAF4F7] text-[#0B1F2E] border border-[#DCE8EE]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1 text-[11px] font-semibold opacity-75">
                      <span>{msg.role === 'user' ? 'Paciente' : 'Clara'}</span>
                      <span className="font-mono-num">{msg.time}</span>
                    </div>
                    <p>{msg.text}</p>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isTyping && (
                <motion.div
                  key="clara-typing"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  aria-label="Clara escribiendo"
                  className="self-start inline-flex items-center gap-1.5 rounded-[16px] rounded-bl-[4px] bg-[#EAF4F7] border border-[#DCE8EE] px-4 py-3 text-[#0B1F2E]"
                >
                  <span className="typing-dot w-1.5 h-1.5 rounded-full bg-[#0B1F2E]" />
                  <span
                    className="typing-dot w-1.5 h-1.5 rounded-full bg-[#0B1F2E]"
                    style={{ animationDelay: '150ms' }}
                  />
                  <span
                    className="typing-dot w-1.5 h-1.5 rounded-full bg-[#0B1F2E]"
                    style={{ animationDelay: '300ms' }}
                  />
                </motion.div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 bg-white border-t border-[#DCE8EE] text-[12.5px] text-[#475B6B]">
              <span>{activeScenario.statusText}</span>
              <Link to="/crm" className="font-semibold text-[#0891B2] hover:underline">
                Revisar en el CRM
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
