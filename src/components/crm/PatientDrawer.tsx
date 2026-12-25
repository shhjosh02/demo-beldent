import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircle, X } from 'lucide-react';
import { buildClaraWhatsAppUrl } from '../../config/brand';
import { PatientRecord, PIPELINE_STAGES, ServiceItem } from '../../data/clinicData';
import { SPRING_SNAPPY, SPRING_SOFT } from '../ui/motion';

interface PatientDrawerProps {
  patient: PatientRecord | null;
  service: ServiceItem | null;
  onClose: () => void;
  onChangeStage: (patient: PatientRecord, nextStageIndex: number) => void;
  onUpdateNotes: (patientId: string, nota: string) => void;
}

export const PatientDrawer: React.FC<PatientDrawerProps> = ({
  patient,
  service,
  onClose,
  onChangeStage,
  onUpdateNotes,
}) => {
  useEffect(() => {
    if (!patient) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [patient, onClose]);

  return (
    <AnimatePresence>
      {patient && (
        <>
          {/* Backdrop z-40 */}
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#0B141D]/45"
          />

          {/* Slide-over lateral derecho z-50 (x: 100% -> 0%) */}
          <motion.aside
            key="drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`Ficha de ${patient.nombre}`}
            initial={{ x: '100%' }}
            animate={{ x: '0%' }}
            exit={{ x: '100%' }}
            transition={SPRING_SOFT}
            className="fixed top-0 right-0 bottom-0 z-50 w-[min(440px,100vw)] bg-[var(--surf)] text-[var(--ink)] border-l border-[var(--line)] shadow-2xl flex flex-col"
          >
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[var(--line)]">
              <div className="min-w-0">
                <span className="font-mono-num text-[11px] uppercase tracking-wider text-[var(--acc)] font-semibold">
                  Ficha del paciente · {patient.origin}
                </span>
                <h2 className="mt-0.5 font-display text-[20px] font-extrabold text-[var(--ink)] leading-snug">
                  {patient.nombre}
                </h2>
                <p className="mt-0.5 font-mono-num text-[12.5px] text-[var(--mut)]">
                  {patient.tel}
                  {patient.hora ? ` · Hoy ${patient.hora}` : ''}
                </p>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
                onClick={onClose}
                aria-label="Cerrar ficha"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--band)] shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </div>

            <div className="thin-scroll flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-5">
              {/* Especialidad */}
              <div className="pb-4 border-b border-[var(--line)] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="block text-[11.5px] text-[var(--mut)]">Especialidad</span>
                  <strong className="font-display text-[14.5px] font-bold text-[var(--ink)]">
                    {service?.name ?? 'Evaluación clínica'}
                  </strong>
                </div>
                {service?.tag && (
                  <span className="inline-flex items-center rounded-full bg-[#4F2D9E] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    {service.tag}
                  </span>
                )}
              </div>

              {/* Tracker horizontal de etapas clicable */}
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-2.5">
                  <span className="text-[12.5px] font-bold text-[var(--ink)]">
                    Etapa en el embudo
                  </span>
                  <span className="font-mono-num text-[11.5px] text-[var(--acc)] font-semibold">
                    {patient.stageIndex + 1}/{PIPELINE_STAGES.length}
                  </span>
                </div>

                {/* Barra de progreso horizontal */}
                <div className="grid grid-cols-6 gap-1 mb-3">
                  {PIPELINE_STAGES.map((stage, idx) => (
                    <button
                      key={stage}
                      type="button"
                      title={stage}
                      onClick={() => onChangeStage(patient, idx)}
                      className={`h-2 rounded-full transition-colors ${
                        idx <= patient.stageIndex ? 'bg-[var(--acc)]' : 'bg-[var(--line)]'
                      }`}
                    />
                  ))}
                </div>

                <div
                  role="group"
                  aria-label="Cambiar etapa del paciente"
                  className="flex flex-wrap gap-1.5"
                >
                  {PIPELINE_STAGES.map((stage, idx) => {
                    const active = idx === patient.stageIndex;
                    return (
                      <motion.button
                        key={stage}
                        type="button"
                        aria-pressed={active}
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => onChangeStage(patient, idx)}
                        className={`min-h-[34px] px-3 rounded-full border text-[12px] font-semibold transition-colors ${
                          active
                            ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--on)]'
                            : 'bg-transparent border-[var(--line)] text-[var(--mut)] hover:border-[var(--acc)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {stage}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Notas clínicas editables */}
              <div>
                <label
                  htmlFor="drawer-notes"
                  className="block text-[12.5px] font-bold text-[var(--ink)] mb-1.5"
                >
                  Notas de atención
                </label>
                <textarea
                  id="drawer-notes"
                  value={patient.nota}
                  onChange={(e) => onUpdateNotes(patient.id, e.target.value)}
                  rows={3}
                  placeholder="Agregar observación clínica o preferencia de horario..."
                  className="w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] p-3 text-[13.5px] text-[var(--ink)] placeholder:text-[var(--mut)] focus:border-[var(--acc)] focus:outline-none"
                />
              </div>

              {/* Últimas burbujas del chat con Clara */}
              <div>
                <span className="block text-[12.5px] font-bold text-[var(--ink)] mb-2">
                  Últimos mensajes con Clara
                </span>
                <div className="flex flex-col gap-2 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] p-3.5">
                  {patient.claraChat.map((bubble, i) => (
                    <div
                      key={i}
                      className={`max-w-[88%] rounded-[12px] px-3 py-2 text-[13px] leading-snug ${
                        bubble.sender === 'paciente'
                          ? 'self-end bg-[var(--ink)] text-[var(--on)] rounded-br-[3px]'
                          : 'self-start bg-[var(--band)] text-[var(--ink)] border border-[var(--line)] rounded-bl-[3px]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 text-[10.5px] opacity-75 mb-0.5 font-mono-num">
                        <span>{bubble.sender === 'paciente' ? patient.nombre.split(' ')[0] : 'Clara'}</span>
                        <span>{bubble.time}</span>
                      </div>
                      <p>{bubble.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer WhatsApp */}
            <div className="px-5 py-4 border-t border-[var(--line)] bg-[var(--surf)]">
              <motion.a
                href={buildClaraWhatsAppUrl(
                  `Hola ${patient.nombre}, te escribimos de Centro Odontológico BelDent para coordinar tu atención de ${service?.name ?? 'odontología'}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SNAPPY}
                className="btn-sheen w-full min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Escribir por WhatsApp</span>
              </motion.a>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
