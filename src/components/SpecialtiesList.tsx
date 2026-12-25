import React from 'react';
import { motion } from 'motion/react';
import { BELDENT_INFO, buildClaraWhatsAppUrl } from '../config/brand';
import { useClinicStore } from '../context/ClinicStoreContext';
import {
  REVEAL_INITIAL,
  REVEAL_VISIBLE,
  revealTransition,
  VIEWPORT_REVEAL,
} from './ui/motion';

export const SpecialtiesList: React.FC = () => {
  const { services } = useClinicStore();
  const visibleServices = services.filter((s) => s.visible);

  return (
    <section
      id="servicios"
      aria-label="Especialidades de Centro Odontológico BelDent"
      className="bg-white py-16 sm:py-20 lg:py-24 border-t border-[#DCE8EE]"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(250px,0.68fr)_minmax(0,1.55fr)] gap-10 lg:gap-16 items-start">
          <motion.div
            initial={REVEAL_INITIAL}
            whileInView={REVEAL_VISIBLE}
            viewport={VIEWPORT_REVEAL}
            transition={revealTransition(0)}
            className="min-w-0 lg:sticky lg:top-24 flex flex-col gap-3.5"
          >
            <h2 className="font-display font-extrabold text-[#0B1F2E] text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.1]">
              Especialidades
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#475B6B] max-w-[40ch]">
              Evaluación clínica directa con la {BELDENT_INFO.doctor}. Este listado refleja en vivo
              los precios y visibilidad configurados en el Tarifario del CRM.
            </p>
            <div className="pt-4 mt-1 border-t border-[#DCE8EE] text-[13.5px] text-[#475B6B]">
              <strong className="block text-[#0B1F2E] font-semibold">Recepción Huancayo</strong>
              <a
                href={BELDENT_INFO.phoneHref}
                className="font-mono-num font-semibold text-[#0891B2] hover:underline"
              >
                {BELDENT_INFO.phoneDisplay}
              </a>
            </div>
          </motion.div>

          {/* Lista arquitectónica 1px */}
          <div className="min-w-0 border-t border-[#0B1F2E] border-b border-b-[#DCE8EE]">
            {visibleServices.map((srv, idx) => (
              <motion.a
                key={srv.id}
                href={buildClaraWhatsAppUrl(`Hola Clara, quiero información sobre ${srv.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                initial={REVEAL_INITIAL}
                whileInView={REVEAL_VISIBLE}
                viewport={VIEWPORT_REVEAL}
                transition={revealTransition(idx)}
                className={`specialty-row flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-6 py-4 px-2 sm:px-3 ${
                  idx > 0 ? 'border-t border-[#DCE8EE]' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="font-display text-[17.5px] sm:text-[19px] font-bold text-[#0B1F2E]">
                      {srv.name}
                    </strong>
                    {srv.tag && (
                      <span className="inline-flex items-center rounded-full bg-[#4F2D9E] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        {srv.tag}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13.5px] text-[#475B6B] max-w-[54ch]">{srv.description}</p>
                </div>

                <span className="shrink-0 font-mono-num text-[13px] font-semibold text-[#0891B2] whitespace-nowrap">
                  {srv.precio.trim() ? `Desde S/ ${srv.precio.trim()}` : 'Consultar con Clara'}
                </span>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
