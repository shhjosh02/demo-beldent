import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BELDENT_INFO } from '../config/brand';
import { PIPELINE_STAGES } from '../data/clinicData';
import { BrandMark } from '../components/BrandMark';
import { useClinicStore } from '../context/ClinicStoreContext';
import { EASE_EDITORIAL, SPRING_SNAPPY } from '../components/ui/motion';

const STAGE_BAR_COLORS = [
  '#8FA6B6',
  '#22D3EE',
  '#0891B2',
  '#38BDF8',
  '#4F2D9E',
  '#A5F3FC',
];

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { patients } = useClinicStore();
  const [leaving, setLeaving] = useState(false);

  const metrics = useMemo(() => {
    const claraHandled = patients.filter((p) => p.stageIndex > 0).length;
    const scheduled = patients.filter((p) => Boolean(p.hora)).length;
    const total = Math.max(patients.length, 1);
    const stageShares = PIPELINE_STAGES.map((label, idx) => {
      const count = patients.filter((p) => p.stageIndex === idx).length;
      return {
        label,
        count,
        pct: Math.round((count / total) * 100),
        color: STAGE_BAR_COLORS[idx % STAGE_BAR_COLORS.length],
      };
    });
    return { claraHandled, scheduled, stageShares };
  }, [patients]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(() => {
      navigate('/crm');
    }, 280);
  };

  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={leaving ? { opacity: 0, y: -24 } : { opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
      className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white text-[#0B1F2E]"
    >
      {/* Izquierda: acceso limpio de 1 clic sin fricción */}
      <section
        aria-label="Acceso al CRM de BelDent"
        className="flex flex-col justify-between gap-8 px-6 py-7 sm:px-12 lg:px-16 lg:py-12 border-b lg:border-b-0 lg:border-r border-[#DCE8EE]"
      >
        <header className="flex items-center justify-between gap-4">
          <Link to="/" aria-label={BELDENT_INFO.name}>
            <BrandMark />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center min-h-[38px] px-4 rounded-full border border-[#DCE8EE] text-[13px] font-semibold text-[#475B6B] hover:text-[#0B1F2E] hover:bg-[#EAF4F7] transition-colors"
          >
            Volver al sitio
          </Link>
        </header>

        <form onSubmit={handleSubmit} className="w-full max-w-[420px] my-auto flex flex-col gap-5">
          <div>
            <p className="font-mono-num text-[12px] font-semibold text-[#0891B2]">
              DEMO INTERACTIVA · 1 CLIC
            </p>
            <h1 className="mt-2 font-display font-extrabold text-[clamp(2rem,3.8vw,3.1rem)] leading-[1.08] text-[#0B1F2E]">
              Acceso al CRM
            </h1>
            <p className="mt-2.5 text-[15px] leading-[1.58] text-[#475B6B]">
              Panel clínico de {BELDENT_INFO.name} conectado a la web. Ingresa directamente para
              explorar la agenda, el embudo y el tarifario en vivo.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-mono-num text-[11.5px] text-[#475B6B]">Cuenta demo</span>
              <input
                type="email"
                readOnly
                value="dra.massiel@beldent.pe"
                aria-label="Correo de cuenta demo"
                className="w-full py-2.5 border-b border-[#DCE8EE] bg-transparent text-[14.5px] font-medium text-[#0B1F2E] focus:outline-none focus:border-[#0891B2]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono-num text-[11.5px] text-[#475B6B]">Acceso</span>
              <input
                type="password"
                readOnly
                value="beldent-demo"
                aria-label="Clave demo precargada"
                className="w-full py-2.5 border-b border-[#DCE8EE] bg-transparent text-[14.5px] text-[#0B1F2E] focus:outline-none focus:border-[#0891B2]"
              />
            </label>
          </div>

          <motion.button
            type="submit"
            disabled={leaving}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            className="btn-sheen w-full min-h-[48px] mt-1"
          >
            {leaving ? 'Abriendo panel...' : 'Entrar al CRM'}
          </motion.button>

          <p className="font-mono-num text-[12px] text-[#475B6B]">
            Sin registro requerido · {BELDENT_INFO.doctor}
          </p>
        </form>

        <footer className="pt-4 border-t border-[#DCE8EE] flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#475B6B]">
          <span>
            {BELDENT_INFO.addressShort}, {BELDENT_INFO.district}
          </span>
          <span>JC Labs</span>
        </footer>
      </section>

      {/* Derecha oscura sobre beldent-consulta.jpg con 2 paneles glass */}
      <aside
        aria-label="Resumen operativo de Clara y embudo"
        className="relative min-h-[420px] lg:min-h-screen flex flex-col justify-end p-6 sm:p-10 lg:p-12 bg-[#0B141D] overflow-hidden text-white"
      >
        <img
          src={BELDENT_INFO.assets.consulta}
          alt={`Consulta clínica con la ${BELDENT_INFO.doctor}`}
          style={{ objectPosition: 'center 20%' }}
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0B141D]/30 via-[#0B141D]/55 to-[#0B141D]/92"
        />

        <div className="relative z-10 flex flex-col gap-3.5 max-w-[520px]">
          {/* Panel glass 1: Conversaciones atendidas por Clara */}
          <div className="rounded-[18px] border border-white/20 bg-white/10 backdrop-blur-xl p-5 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.45)]">
            <span className="text-[13px] font-medium text-white/80">
              Conversaciones atendidas por Clara
            </span>
            <div className="mt-1.5 flex items-baseline gap-3">
              <strong className="font-mono-num text-[40px] font-bold leading-none text-white">
                {metrics.claraHandled}
              </strong>
              <span className="text-[13px] text-[#22D3EE] font-semibold">
                WhatsApp 24/7 activo
              </span>
            </div>
          </div>

          {/* Panel glass 2: Embudo automatizado con mini barra proporcional por etapa */}
          <div className="rounded-[18px] border border-white/20 bg-white/10 backdrop-blur-xl p-5 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.45)]">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[13px] font-medium text-white/80">Embudo automatizado</span>
              <span className="font-mono-num text-[12px] text-white/75">
                {metrics.scheduled} citas hoy
              </span>
            </div>

            <div className="mt-2 flex items-baseline gap-3">
              <strong className="font-mono-num text-[38px] font-bold leading-none text-white">
                {patients.length}
              </strong>
              <span className="text-[13px] text-white/75">pacientes en seguimiento</span>
            </div>

            {/* Mini barra proporcional por etapa */}
            <div
              aria-label="Distribución proporcional del embudo por etapa"
              className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-white/15 gap-[2px]"
            >
              {metrics.stageShares
                .filter((st) => st.count > 0)
                .map((st) => (
                  <div
                    key={st.label}
                    title={`${st.label}: ${st.count}`}
                    style={{ width: `${Math.max(6, st.pct)}%`, backgroundColor: st.color }}
                    className="h-full first:rounded-l-full last:rounded-r-full"
                  />
                ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11.5px] text-white/80">
              {metrics.stageShares
                .filter((st) => st.count > 0)
                .map((st) => (
                  <span key={st.label} className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: st.color }}
                    />
                    <span>{st.label}</span>
                    <strong className="font-mono-num text-white">{st.count}</strong>
                  </span>
                ))}
            </div>
          </div>
        </div>
      </aside>
    </motion.main>
  );
};
