import React from 'react';
import { Link } from 'react-router-dom';
import { BELDENT_INFO } from '../config/brand';
import { BrandMark } from './BrandMark';

export const ClinicFooter: React.FC = () => {
  return (
    <footer className="bg-[#F6F9FA] border-t border-[#DCE8EE] pt-14 pb-8">
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1.3fr)_repeat(3,minmax(0,1fr))] gap-8 pb-10 border-b border-[#DCE8EE]">
          <div className="min-w-0">
            <BrandMark />
            <p className="mt-3 text-[14px] leading-[1.58] text-[#475B6B] max-w-[32ch]">
              {BELDENT_INFO.tagline}. Atención dirigida por la {BELDENT_INFO.doctor} en{' '}
              {BELDENT_INFO.city}.
            </p>
          </div>

          <div className="min-w-0">
            <h3 className="font-display text-[14px] font-bold text-[#0B1F2E] mb-2.5">Ubicación</h3>
            <p className="text-[14px] text-[#475B6B]">{BELDENT_INFO.addressShort}</p>
            <p className="text-[14px] text-[#475B6B]">{BELDENT_INFO.addressReference}</p>
            <p className="text-[14px] text-[#475B6B]">{BELDENT_INFO.district}</p>
          </div>

          <div className="min-w-0">
            <h3 className="font-display text-[14px] font-bold text-[#0B1F2E] mb-2.5">Horario</h3>
            <p className="text-[14px] text-[#475B6B]">Lunes a domingo</p>
            <p className="font-mono-num text-[13.5px] text-[#475B6B]">9:00 a.m. – 8:00 p.m.</p>
            <a
              href={BELDENT_INFO.phoneHref}
              className="mt-1 inline-block font-mono-num text-[13.5px] font-semibold text-[#0891B2] hover:underline"
            >
              {BELDENT_INFO.phoneDisplay}
            </a>
          </div>

          <div className="min-w-0">
            <h3 className="font-display text-[14px] font-bold text-[#0B1F2E] mb-2.5">Accesos</h3>
            <div className="flex flex-col gap-1.5 text-[14px] text-[#475B6B]">
              <a
                href={BELDENT_INFO.whatsappClaraUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0B1F2E] w-fit"
              >
                WhatsApp Clara
              </a>
              <Link to="/login" className="hover:text-[#0B1F2E] w-fit">
                Panel CRM Demo
              </Link>
              <span className="text-[13px] text-[#475B6B]">{BELDENT_INFO.instagramHandle}</span>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#475B6B]">
          <span>{BELDENT_INFO.name} · Huancayo, Perú.</span>
          <span>Demo personalizada por JC Labs.</span>
        </div>
      </div>
    </footer>
  );
};
