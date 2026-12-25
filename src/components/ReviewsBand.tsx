import React from 'react';
import { motion } from 'motion/react';
import { BELDENT_INFO } from '../config/brand';
import { GOOGLE_REVIEWS } from '../data/clinicData';
import {
  REVEAL_INITIAL,
  REVEAL_VISIBLE,
  revealTransition,
  SPRING_SNAPPY,
  VIEWPORT_REVEAL,
} from './ui/motion';

export const ReviewsBand: React.FC = () => {
  const featured = GOOGLE_REVIEWS.find((r) => r.featured) ?? GOOGLE_REVIEWS[0];
  const secondary = GOOGLE_REVIEWS.filter((r) => r.id !== featured.id);

  return (
    <section
      aria-label="Reseñas verificadas en Google"
      className="bg-[#EAF4F7] border-y border-[#DCE8EE] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 lg:gap-16 items-start">
          {/* Bloque izquierdo: 4.8 gigante + reseñas verificadas */}
          <motion.div
            initial={REVEAL_INITIAL}
            whileInView={REVEAL_VISIBLE}
            viewport={VIEWPORT_REVEAL}
            transition={revealTransition(0)}
            className="min-w-0 flex flex-col items-start gap-4"
          >
            <div className="font-display font-extrabold text-[#0B1F2E] text-[clamp(5.75rem,15vw,13.5rem)] leading-[0.88] tracking-[-0.05em] tabular-nums">
              {BELDENT_INFO.googleRating}
            </div>
            <div>
              <h2 className="font-display text-[22px] sm:text-[26px] font-extrabold text-[#0B1F2E]">
                ★★★★★ en Google
              </h2>
              <p className="mt-1 text-[15px] text-[#475B6B]">
                {BELDENT_INFO.googleReviewsCount} reseñas verificadas de pacientes en Huancayo.
              </p>
            </div>
            <motion.a
              href={BELDENT_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SNAPPY}
              className="btn-sheen mt-1"
            >
              Ver reseñas en Google
            </motion.a>
          </motion.div>

          {/* Bloque derecho: reseña destacada + 3 reseñas reales */}
          <div className="min-w-0 flex flex-col">
            <motion.blockquote
              initial={REVEAL_INITIAL}
              whileInView={REVEAL_VISIBLE}
              viewport={VIEWPORT_REVEAL}
              transition={revealTransition(1)}
              className="pb-6 border-b border-[#0B1F2E]/20"
            >
              <p className="font-display font-bold text-[#0B1F2E] text-[clamp(1.2rem,2vw,1.6rem)] leading-[1.35]">
                “{featured.quote}”
              </p>
              <footer className="mt-3 text-[13.5px] text-[#475B6B]">
                <strong className="font-semibold text-[#0B1F2E]">{featured.author}</strong> · Google
              </footer>
            </motion.blockquote>

            <div className="divide-y divide-[#DCE8EE]">
              {secondary.map((review, idx) => (
                <motion.article
                  key={review.id}
                  initial={REVEAL_INITIAL}
                  whileInView={REVEAL_VISIBLE}
                  viewport={VIEWPORT_REVEAL}
                  transition={revealTransition(idx + 2)}
                  className="py-4 flex flex-col gap-1.5"
                >
                  <p className="text-[15px] text-[#0B1F2E]">“{review.quote}”</p>
                  <div className="flex items-center justify-between gap-2 text-[12.5px] text-[#475B6B]">
                    <strong className="font-semibold text-[#0B1F2E]">{review.author}</strong>
                    <span>Google</span>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
