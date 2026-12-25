import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { BELDENT_INFO } from '../config/brand';
import { BrandMark } from './BrandMark';
import { SCROLL_SPRING, SPRING_SNAPPY, SPRING_SOFT } from './ui/motion';

export const Navbar: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, SCROLL_SPRING);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const scrollToSection = (id: string) => {
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Barra fija de progreso de scroll arriba */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 z-50 h-[2.5px] bg-[#0891B2] pointer-events-none"
      />

      {/* Navbar flotante en píldora */}
      <div className="sticky top-3 z-40 px-3 sm:px-6 pointer-events-none">
        <header className="pointer-events-auto mx-auto flex w-full max-w-[1260px] items-center justify-between gap-4 rounded-full border border-[#DCE8EE] bg-white/75 backdrop-blur-xl py-2 pl-4 pr-2 sm:pl-6 sm:pr-2.5 shadow-[0_10px_28px_-16px_rgba(11,31,46,0.16)]">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label={`${BELDENT_INFO.name}, inicio`}
            className="inline-flex items-center shrink-0"
          >
            <BrandMark className="h-8 sm:h-10" />
          </a>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 ml-auto"
          >
            <button
              type="button"
              onClick={() => scrollToSection('servicios')}
              className="text-[14px] font-medium text-[#475B6B] hover:text-[#0B1F2E] transition-colors whitespace-nowrap"
            >
              Especialidades
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('clinica')}
              className="text-[14px] font-medium text-[#475B6B] hover:text-[#0B1F2E] transition-colors whitespace-nowrap"
            >
              Clínica
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('clara')}
              className="text-[14px] font-medium text-[#475B6B] hover:text-[#0B1F2E] transition-colors whitespace-nowrap"
            >
              Clara 24/7
            </button>
            <Link
              to="/login"
              className="text-[14px] font-semibold text-[#0B1F2E] hover:text-[#0891B2] transition-colors whitespace-nowrap"
            >
              Panel CRM
            </Link>
          </nav>

          <div className="hidden md:flex items-center shrink-0">
            <motion.a
              href={BELDENT_INFO.whatsappClaraUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SNAPPY}
              className="btn-sheen min-h-[42px] px-5 text-[14px]"
            >
              Hablar con Clara
            </motion.a>
          </div>

          <div className="md:hidden flex items-center gap-2 shrink-0">
            <Link
              to="/crm"
              className="inline-flex items-center justify-center min-h-[38px] px-3.5 rounded-full border border-[#DCE8EE] bg-[#EAF4F7] text-[12.5px] font-bold text-[#0B1F2E] hover:border-[#0891B2] transition-colors whitespace-nowrap"
            >
              Panel CRM
            </Link>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              transition={SPRING_SNAPPY}
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={drawerOpen}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#DCE8EE] bg-white text-[#0B1F2E]"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </motion.button>
          </div>
        </header>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Menú móvil"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={SPRING_SOFT}
            className="fixed inset-0 z-50 bg-[#F6F9FA]/90 backdrop-blur-xl p-4 flex flex-col justify-between md:hidden"
          >
            <div className="rounded-[24px] bg-white border border-[#DCE8EE] p-5 flex-1 flex flex-col justify-between shadow-lg">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#DCE8EE]">
                  <BrandMark />
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    transition={SPRING_SNAPPY}
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Cerrar menú"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#DCE8EE] text-[#0B1F2E]"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </motion.button>
                </div>

                <nav aria-label="Navegación móvil" className="mt-4 flex flex-col">
                  <button
                    type="button"
                    onClick={() => scrollToSection('servicios')}
                    className="text-left py-4 font-display text-[22px] font-bold text-[#0B1F2E] border-b border-[#DCE8EE]"
                  >
                    Especialidades
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('clinica')}
                    className="text-left py-4 font-display text-[22px] font-bold text-[#0B1F2E] border-b border-[#DCE8EE]"
                  >
                    Clínica y reseñas
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('clara')}
                    className="text-left py-4 font-display text-[22px] font-bold text-[#0B1F2E] border-b border-[#DCE8EE]"
                  >
                    Clara 24/7
                  </button>
                  <Link
                    to="/login"
                    onClick={() => setDrawerOpen(false)}
                    className="py-4 font-display text-[22px] font-bold text-[#0891B2] border-b border-[#DCE8EE]"
                  >
                    Panel CRM Demo
                  </Link>
                </nav>
              </div>

              <div className="flex flex-col gap-2.5 pt-4">
                <a
                  href={BELDENT_INFO.whatsappClaraUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen w-full"
                >
                  Hablar con Clara
                </a>
                <a
                  href={BELDENT_INFO.phoneHref}
                  className="btn-secondary-clean w-full font-mono-num text-[14px]"
                >
                  {BELDENT_INFO.phoneDisplay}
                </a>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};
