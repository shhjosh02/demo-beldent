import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, X } from 'lucide-react';
import { SCHEDULE_HOURS, ServiceItem } from '../../data/clinicData';
import { SPRING_SNAPPY, SPRING_SOFT } from '../ui/motion';

interface NewAppointmentModalProps {
  open: boolean;
  services: ServiceItem[];
  onClose: () => void;
  onSubmit: (payload: {
    nombre: string;
    tel: string;
    serviceId: string;
    hora: string;
  }) => void;
}

export const NewAppointmentModal: React.FC<NewAppointmentModalProps> = ({
  open,
  services,
  onClose,
  onSubmit,
}) => {
  const [nombre, setNombre] = useState('');
  const [tel, setTel] = useState('');
  const [serviceId, setServiceId] = useState(services[0]?.id ?? 'estetica');
  const [hora, setHora] = useState(SCHEDULE_HOURS[3]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState('');

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);

  const selectedService = services.find((s) => s.id === serviceId) ?? services[0];

  useEffect(() => {
    if (!open) return;
    setError('');
    setMenuOpen(false);
    const t = window.setTimeout(() => nameRef.current?.focus(), 50);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (menuOpen) setMenuOpen(false);
        else onClose();
      }
    };
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onOutside);
    };
  }, [open, menuOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nombre.trim().length < 2) {
      setError('Ingresa el nombre del paciente.');
      nameRef.current?.focus();
      return;
    }
    onSubmit({
      nombre: nombre.trim(),
      tel: tel.trim() || '+51 981 757 576',
      serviceId,
      hora,
    });
    setNombre('');
    setTel('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-appt-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B141D]/55 backdrop-blur-sm p-4"
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={SPRING_SOFT}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[500px] rounded-[20px] border border-[var(--line)] bg-[var(--surf)] text-[var(--ink)] shadow-2xl overflow-visible"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--line)]">
              <h2 id="new-appt-heading" className="font-display text-[17.5px] font-bold">
                Nueva cita para hoy
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--line)] text-[var(--mut)] hover:text-[var(--ink)]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="m-nombre" className="text-[12px] font-semibold text-[var(--mut)]">
                  Paciente
                </label>
                <input
                  ref={nameRef}
                  id="m-nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => {
                    setNombre(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Ej. Andrea Salazar"
                  className="min-h-[42px] rounded-[10px] border border-[var(--line)] bg-[var(--bg)] px-3 text-[14px] text-[var(--ink)] focus:border-[var(--acc)] focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="m-tel" className="text-[12px] font-semibold text-[var(--mut)]">
                  Teléfono / WhatsApp
                </label>
                <input
                  id="m-tel"
                  type="tel"
                  value={tel}
                  onChange={(e) => setTel(e.target.value)}
                  placeholder="+51 981 000 000"
                  className="font-mono-num min-h-[42px] rounded-[10px] border border-[var(--line)] bg-[var(--bg)] px-3 text-[13.5px] text-[var(--ink)] focus:border-[var(--acc)] focus:outline-none"
                />
              </div>

              {/* Selector custom de especialidad */}
              <div ref={dropdownRef} className="sm:col-span-2 relative flex flex-col gap-1.5">
                <span id="m-srv-lbl" className="text-[12px] font-semibold text-[var(--mut)]">
                  Especialidad
                </span>
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={menuOpen}
                  aria-labelledby="m-srv-lbl"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="w-full min-h-[42px] px-3 rounded-[10px] border border-[var(--line)] bg-[var(--bg)] text-[14px] text-[var(--ink)] flex items-center justify-between gap-2 text-left hover:border-[var(--acc)]"
                >
                  <span className="truncate">{selectedService?.name}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[var(--mut)] transition-transform ${
                      menuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      role="listbox"
                      aria-labelledby="m-srv-lbl"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={SPRING_SNAPPY}
                      className="thin-scroll absolute left-0 right-0 top-[calc(100%+4px)] z-30 max-h-[200px] overflow-y-auto rounded-[12px] border border-[var(--line)] bg-[var(--surf)] p-1 shadow-xl"
                    >
                      {services.map((srv) => (
                        <button
                          key={srv.id}
                          type="button"
                          role="option"
                          aria-selected={srv.id === serviceId}
                          onClick={() => {
                            setServiceId(srv.id);
                            setMenuOpen(false);
                          }}
                          className={`w-full min-h-[38px] px-3 py-1.5 rounded-[8px] text-left text-[13.5px] transition-colors ${
                            srv.id === serviceId
                              ? 'bg-[var(--band)] font-semibold text-[var(--ink)]'
                              : 'text-[var(--mut)] hover:bg-[var(--band)]/60 hover:text-[var(--ink)]'
                          }`}
                        >
                          {srv.name}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Chips táctiles de hora (sin <input type="time">) */}
              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-[var(--mut)]">
                  Hora hoy (9:00 a.m. – 8:00 p.m.)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SCHEDULE_HOURS.map((h) => {
                    const active = h === hora;
                    return (
                      <motion.button
                        key={h}
                        type="button"
                        aria-pressed={active}
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        onClick={() => setHora(h)}
                        className={`font-mono-num min-h-[38px] px-3 rounded-[9px] border text-[12.5px] font-semibold transition-colors ${
                          active
                            ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--on)]'
                            : 'bg-[var(--bg)] border-[var(--line)] text-[var(--ink)] hover:border-[var(--acc)]'
                        }`}
                      >
                        {h}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <p role="alert" className="sm:col-span-2 text-[13px] font-medium text-[#DC2626]">
                  {error}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-[var(--line)]">
              <button type="button" onClick={onClose} className="btn-crm-ghost min-h-[40px] px-4">
                Cancelar
              </button>
              <motion.button
                type="submit"
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SNAPPY}
                className="btn-sheen min-h-[40px] px-5 text-[13.5px]"
              >
                Crear cita
              </motion.button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
