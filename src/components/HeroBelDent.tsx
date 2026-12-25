import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BELDENT_INFO, buildClaraWhatsAppUrl } from '../config/brand';
import { HERO_SCENES } from '../data/clinicData';
import { EASE_EDITORIAL, SPRING_SNAPPY, VIEWPORT_REVEAL } from './ui/motion';

const HERO_KPIS = [
  { value: BELDENT_INFO.googleRating, sub: `en Google · ${BELDENT_INFO.googleReviewsCount} reseñas`, mono: true },
  { value: 'L–D', sub: '9am – 8pm', mono: true },
  { value: '< 5 s', sub: 'con Clara', mono: true },
  { value: BELDENT_INFO.addressShort, sub: 'Chilca, Huancayo', mono: false },
];

export const HeroBelDent: React.FC = () => {
  const [activeSceneId, setActiveSceneId] = useState(HERO_SCENES[0].id);
  const activeScene = HERO_SCENES.find((s) => s.id === activeSceneId) ?? HERO_SCENES[0];

  // Precarga inmediata 0ms de las 4 escenas reales
  useEffect(() => {
    HERO_SCENES.forEach((scene) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = scene.image;
    });
  }, []);

  return (
    <section
      id="inicio"
      aria-label="Presentación de Centro Odontológico BelDent"
      className="bg-white pt-8 sm:pt-12 lg:pt-16"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14">
        {/* Hero coreografiado 2 columnas */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.06fr)] gap-10 lg:gap-16 items-center pb-12 sm:pb-16">
          {/* Izquierda: entrada escalonada y: 28 -> 0, stagger 0.09s */}
          <div className="min-w-0">
            <motion.p
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0, ease: EASE_EDITORIAL }}
              className="text-[14.5px] font-semibold text-[#0891B2]"
            >
              {BELDENT_INFO.doctor} · {BELDENT_INFO.city}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.09, ease: EASE_EDITORIAL }}
              className="mt-3 font-display font-extrabold text-[#0B1F2E] text-[clamp(2.55rem,5.2vw,4.75rem)] leading-[1.06] tracking-[-0.03em]"
            >
              Tu sonrisa, con calma y sin dolor.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.18, ease: EASE_EDITORIAL }}
              className="mt-5 text-[16.5px] sm:text-[18px] leading-[1.58] text-[#475B6B] max-w-[44ch]"
            >
              Alta estética dental, endodoncia rotatoria, Odonto KID&apos;S y urgencias de lunes a
              domingo en Chilca, Huancayo.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0.27, ease: EASE_EDITORIAL }}
              className="mt-7 flex flex-wrap items-center gap-4"
            >
              <motion.a
                href={buildClaraWhatsAppUrl('Hola Clara, quiero reservar una cita en BelDent.')}
                target="_blank"
                rel="noopener noreferrer"
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SNAPPY}
                className="btn-sheen px-7"
              >
                Reservar cita
              </motion.a>
              <a
                href={BELDENT_INFO.phoneHref}
                className="font-mono-num inline-flex items-center min-h-[44px] px-2 text-[14.5px] font-semibold text-[#0B1F2E] hover:text-[#0891B2] transition-colors"
              >
                {BELDENT_INFO.phoneDisplay}
              </a>
            </motion.div>
          </div>

          {/* Derecha: Foto real 4 escenas + tarjeta flotante "¿Cuándo te acomoda?" */}
          <div className="relative min-w-0">
            <div className="relative h-[370px] sm:h-[460px] lg:h-[550px] rounded-[26px] overflow-hidden border border-[#DCE8EE] bg-[#EAF4F7]">
              {/* Capas precargadas + transición opacity 0.2->1 y scale 1.03->1 */}
              {HERO_SCENES.map((scene, idx) => {
                const isActive = scene.id === activeScene.id;
                return (
                  <motion.img
                    key={scene.id}
                    src={scene.image}
                    alt={scene.alt}
                    decoding="async"
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      scale: isActive ? 1 : 1.03,
                    }}
                    transition={{ duration: 0.38, ease: EASE_EDITORIAL }}
                    style={{ objectPosition: scene.objectPosition }}
                    className={`absolute inset-0 h-full w-full object-cover ${
                      isActive ? 'z-[1]' : 'z-0 pointer-events-none'
                    }`}
                  />
                );
              })}

              {/* Scrim suave superior e inferior para legibilidad */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-[#0B1F2E]/35 via-transparent to-[#0B1F2E]/55"
              />

              {/* Título de escena arriba */}
              <motion.div
                key={activeScene.id}
                initial={{ opacity: 0.2, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                className="absolute top-5 left-5 right-5 z-[3] text-white"
              >
                <p className="font-display text-[22px] sm:text-[26px] font-bold leading-tight drop-shadow-sm">
                  {activeScene.title}
                </p>
                <p className="mt-0.5 text-[13px] text-white/85">{activeScene.subtitle}</p>
              </motion.div>

              {/* Selector de 4 escenas abajo */}
              <div
                role="tablist"
                aria-label="Escenas de BelDent"
                className="absolute inset-x-0 bottom-0 z-[3] flex flex-wrap justify-end gap-1.5 bg-[#0B1F2E]/70 backdrop-blur-md p-2.5 sm:p-3"
              >
                {HERO_SCENES.map((scene) => {
                  const selected = scene.id === activeScene.id;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveSceneId(scene.id)}
                      onClick={() => setActiveSceneId(scene.id)}
                      className={`min-h-[34px] px-3 rounded-full text-[12.5px] font-semibold transition-colors ${
                        selected
                          ? 'bg-white text-[#0B1F2E]'
                          : 'text-white/90 hover:bg-white/15'
                      }`}
                    >
                      {scene.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tarjeta flotante "¿Cuándo te acomoda?" */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.56, delay: 0.32, ease: EASE_EDITORIAL }}
              className="mt-3 lg:mt-0 lg:absolute lg:-left-10 lg:bottom-16 z-[4] w-full lg:w-[286px] rounded-[18px] bg-white/95 backdrop-blur-xl border border-[#DCE8EE] p-4 shadow-[0_18px_38px_-14px_rgba(11,31,46,0.22)] flex flex-col gap-2.5"
            >
              <strong className="font-display text-[15px] font-bold text-[#0B1F2E]">
                ¿Cuándo te acomoda?
              </strong>
              <div className="grid grid-cols-3 gap-1.5">
                <a
                  href={buildClaraWhatsAppUrl('Hola Clara, quiero una cita en la mañana en BelDent.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center py-2 rounded-[9px] bg-[#EAF4F7] text-[12.5px] font-semibold text-[#0B1F2E] hover:bg-[#0891B2] hover:text-white transition-colors"
                >
                  Mañana
                </a>
                <a
                  href={buildClaraWhatsAppUrl('Hola Clara, quiero una cita en la tarde en BelDent.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center py-2 rounded-[9px] bg-[#EAF4F7] text-[12.5px] font-semibold text-[#0B1F2E] hover:bg-[#0891B2] hover:text-white transition-colors"
                >
                  Tarde
                </a>
                <a
                  href={buildClaraWhatsAppUrl('Hola Clara, tengo una urgencia dental en Huancayo.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-center py-2 rounded-[9px] bg-[#4F2D9E]/12 text-[12.5px] font-semibold text-[#4F2D9E] hover:bg-[#4F2D9E] hover:text-white transition-colors"
                >
                  Urgencia
                </a>
              </div>
              <motion.a
                href={buildClaraWhatsAppUrl('Hola Clara, quiero agendar una evaluación en BelDent.')}
                target="_blank"
                rel="noopener noreferrer"
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SNAPPY}
                className="btn-sheen w-full min-h-[42px] text-[13.5px]"
              >
                Agendar evaluación
              </motion.a>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Tira de 4 KPIs reales entrando con stagger y: 40 -> 0 */}
      <div
        aria-label="Datos verificados de BelDent"
        className="border-y border-[#DCE8EE] bg-white"
      >
        <div className="mx-auto w-full max-w-[1320px] grid grid-cols-2 lg:grid-cols-4">
          {HERO_KPIS.map((kpi, idx) => (
            <motion.div
              key={kpi.value}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_REVEAL}
              transition={{ duration: 0.52, delay: idx * 0.08, ease: EASE_EDITORIAL }}
              className={`min-w-0 px-5 sm:px-7 py-5 ${
                idx > 0 ? 'border-l border-[#DCE8EE]' : ''
              } ${idx >= 2 ? 'border-t lg:border-t-0' : ''} ${
                idx === 2 ? 'border-l-0 lg:border-l' : ''
              }`}
            >
              <strong
                className={`block font-bold text-[22px] sm:text-[26px] leading-tight text-[#0B1F2E] ${
                  kpi.mono ? 'font-mono-num' : 'font-display'
                }`}
              >
                {kpi.value}
              </strong>
              <small className="mt-1 block font-mono-num text-[12px] text-[#475B6B]">
                {kpi.sub}
              </small>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
