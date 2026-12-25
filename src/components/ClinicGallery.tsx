import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Expand } from 'lucide-react';
import { BELDENT_INFO } from '../config/brand';
import { GALLERY_ITEMS } from '../data/clinicData';
import {
  REVEAL_INITIAL,
  REVEAL_VISIBLE,
  revealTransition,
  SPRING_SOFT,
  VIEWPORT_REVEAL,
} from './ui/motion';

// Lista duplicada para bucle infinito real (-50% seamless)
const LOOP_ITEMS = [...GALLERY_ITEMS, ...GALLERY_ITEMS];

export const ClinicGallery: React.FC = () => {
  const prefersReduced = useReducedMotion();

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [isHolding, setIsHolding] = useState(false);

  // Garantiza reanudar inmediatamente al soltar fuera del contenedor
  useEffect(() => {
    if (!isHolding) return;
    const release = () => setIsHolding(false);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('touchend', release);
    window.addEventListener('touchcancel', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('touchend', release);
      window.removeEventListener('touchcancel', release);
    };
  }, [isHolding]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % GALLERY_ITEMS.length));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIdx]);

  const activePhoto = lightboxIdx !== null ? GALLERY_ITEMS[lightboxIdx] : null;
  // Pausa ESTRICTA: solo mientras mantiene presionado / toca o con Lightbox abierto (NO al pasar el mouse)
  const isPaused = Boolean(prefersReduced) || isHolding || lightboxIdx !== null;

  return (
    <section
      id="clinica"
      aria-label="Galería clínica de Centro Odontológico BelDent"
      className="bg-[#F6F9FA] py-14 sm:py-20"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14 mb-7">
        <motion.div
          initial={REVEAL_INITIAL}
          whileInView={REVEAL_VISIBLE}
          viewport={VIEWPORT_REVEAL}
          transition={revealTransition(0)}
          className="min-w-0 max-w-[620px]"
        >
          <h2 className="font-display font-extrabold text-[#0B1F2E] text-[clamp(1.7rem,3vw,2.5rem)] leading-[1.12]">
            La clínica en Chilca
          </h2>
          <p className="mt-2 text-[15px] text-[#475B6B]">
            Fotografías reales de {BELDENT_INFO.addressShort} y la atención de la{' '}
            {BELDENT_INFO.doctor}. Mantén presionado para pausar o toca cualquier imagen para
            ampliarla.
          </p>
        </motion.div>
      </div>

      {/* Carrusel en bucle infinito real (-50% CSS keyframes), sin detenerse por hover */}
      <div
        onPointerDown={() => setIsHolding(true)}
        onPointerUp={() => setIsHolding(false)}
        onPointerCancel={() => setIsHolding(false)}
        onTouchStart={() => setIsHolding(true)}
        onTouchEnd={() => setIsHolding(false)}
        onTouchCancel={() => setIsHolding(false)}
        className="w-full overflow-hidden select-none"
      >
        <div className={`marquee-track gap-[3px] ${isPaused ? 'is-paused' : ''}`}>
          {LOOP_ITEMS.map((item, idx) => {
            const realIdx = idx % GALLERY_ITEMS.length;
            const cardKey = `${item.id}-${idx}`;
            const isExpanded = hoveredKey === cardKey;

            return (
              <div
                key={cardKey}
                onMouseEnter={() => setHoveredKey(cardKey)}
                onMouseLeave={() => setHoveredKey(null)}
                className={`group relative shrink-0 h-[350px] sm:h-[400px] lg:h-[440px] overflow-hidden bg-[#0B1F2E] transition-[width] duration-500 ease-editorial ${
                  isExpanded
                    ? 'w-[76vw] sm:w-[46vw] lg:w-[460px]'
                    : 'w-[76vw] sm:w-[44vw] lg:w-[320px]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsHolding(false);
                    setLightboxIdx(realIdx);
                  }}
                  aria-label={`Ampliar fotografía: ${item.title}`}
                  className="relative block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#22D3EE]"
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    decoding="async"
                    draggable={false}
                    style={{ objectPosition: item.objectPosition }}
                    className="h-full w-full object-cover transition-transform duration-500 ease-editorial group-hover:scale-105"
                  />

                  <div
                    className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1F2E]/90 via-[#0B1F2E]/55 to-transparent p-5 text-white transition-opacity duration-300 ${
                      isExpanded
                        ? 'opacity-100'
                        : 'opacity-90 lg:opacity-75 lg:group-hover:opacity-100'
                    }`}
                  >
                    <strong className="block font-display text-[16px] font-bold leading-snug">
                      {item.title}
                    </strong>
                    <span
                      className={`mt-1 block text-[12.5px] leading-snug text-white/85 transition-all duration-300 ${
                        isExpanded
                          ? 'max-h-20 opacity-100'
                          : 'lg:max-h-0 lg:opacity-0 overflow-hidden'
                      }`}
                    >
                      {item.subtitle}
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#22D3EE]">
                      <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ampliar</span>
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Lightbox accesible */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B141D]/82 backdrop-blur-md p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={SPRING_SOFT}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[900px] overflow-hidden rounded-[22px] bg-white border border-[#DCE8EE] shadow-2xl"
            >
              <div className="bg-[#0B141D] flex items-center justify-center max-h-[66svh] overflow-hidden">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  className="w-full max-h-[66svh] object-contain"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 bg-white">
                <div className="min-w-0">
                  <strong
                    id="lightbox-title"
                    className="block font-display text-[16px] font-bold text-[#0B1F2E]"
                  >
                    {activePhoto.title}
                  </strong>
                  <span className="mt-0.5 block text-[13.5px] text-[#475B6B]">
                    {activePhoto.subtitle}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
                      )
                    }
                    className="min-h-[38px] px-3.5 rounded-full border border-[#DCE8EE] text-[13px] font-semibold text-[#0B1F2E] hover:bg-[#EAF4F7] transition-colors"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null ? 0 : (prev + 1) % GALLERY_ITEMS.length
                      )
                    }
                    className="min-h-[38px] px-3.5 rounded-full border border-[#DCE8EE] text-[13px] font-semibold text-[#0B1F2E] hover:bg-[#EAF4F7] transition-colors"
                  >
                    Siguiente
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(null)}
                    className="min-h-[38px] px-4 rounded-full bg-[#0B1F2E] text-[13px] font-semibold text-white hover:bg-[#142F44] transition-colors"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
