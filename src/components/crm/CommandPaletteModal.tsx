import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CalendarDays,
  LayoutDashboard,
  ListOrdered,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { PatientRecord, PIPELINE_STAGES, ServiceItem } from '../../data/clinicData';
import { SPRING_SNAPPY, SPRING_SOFT } from '../ui/motion';

export type CrmViewId = 'resumen' | 'embudo' | 'pacientes' | 'tarifario';

interface CommandPaletteModalProps {
  open: boolean;
  isDark: boolean;
  patients: PatientRecord[];
  services: ServiceItem[];
  onClose: () => void;
  onNavigateView: (view: CrmViewId) => void;
  onOpenPatient: (patientId: string) => void;
  onOpenNewAppointment: () => void;
  onToggleTheme: () => void;
  onResetDemo: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  meta: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  isDark,
  patients,
  services,
  onClose,
  onNavigateView,
  onOpenPatient,
  onOpenNewAppointment,
  onToggleTheme,
  onResetDemo,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIdx(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase();

    const actions: CommandItem[] = [
      {
        id: 'new',
        label: 'Nueva cita para hoy',
        meta: 'Agenda',
        icon: <Plus className="w-4 h-4 text-[var(--acc)]" />,
        onSelect: () => {
          onClose();
          onOpenNewAppointment();
        },
      },
      {
        id: 'theme',
        label: isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro',
        meta: 'Tema',
        icon: isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
        onSelect: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'v-resumen',
        label: 'Ir a Resumen',
        meta: 'Vista 1',
        icon: <LayoutDashboard className="w-4 h-4" />,
        onSelect: () => {
          onNavigateView('resumen');
          onClose();
        },
      },
      {
        id: 'v-embudo',
        label: 'Ir a Agenda y Embudo',
        meta: 'Vista 2',
        icon: <CalendarDays className="w-4 h-4" />,
        onSelect: () => {
          onNavigateView('embudo');
          onClose();
        },
      },
      {
        id: 'v-pacientes',
        label: 'Ir a Pacientes',
        meta: `${patients.length} registros`,
        icon: <Users className="w-4 h-4" />,
        onSelect: () => {
          onNavigateView('pacientes');
          onClose();
        },
      },
      {
        id: 'v-tarifario',
        label: 'Ir a Tarifario',
        meta: `${services.length} especialidades`,
        icon: <ListOrdered className="w-4 h-4" />,
        onSelect: () => {
          onNavigateView('tarifario');
          onClose();
        },
      },
      {
        id: 'reset',
        label: 'Restablecer demo BelDent',
        meta: 'Datos base',
        icon: <RotateCcw className="w-4 h-4" />,
        onSelect: () => {
          onResetDemo();
          onClose();
        },
      },
    ];

    const patientItems: CommandItem[] = patients.map((p) => {
      const srv = services.find((s) => s.id === p.serviceId);
      return {
        id: `p-${p.id}`,
        label: p.nombre,
        meta: `${PIPELINE_STAGES[p.stageIndex]} · ${srv?.name ?? ''}`,
        icon: <Users className="w-4 h-4 text-[var(--acc)]" />,
        onSelect: () => {
          onClose();
          onOpenPatient(p.id);
        },
      };
    });

    const pool = q ? [...patientItems, ...actions] : [...actions, ...patientItems.slice(0, 4)];
    if (!q) return pool;
    return pool.filter(
      (i) => i.label.toLowerCase().includes(q) || i.meta.toLowerCase().includes(q)
    );
  }, [
    query,
    isDark,
    patients,
    services,
    onClose,
    onNavigateView,
    onOpenPatient,
    onOpenNewAppointment,
    onToggleTheme,
    onResetDemo,
  ]);

  useEffect(() => setSelectedIdx(0), [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[selectedIdx]) {
        e.preventDefault();
        items[selectedIdx].onSelect();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, items, selectedIdx, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Buscador rápido del CRM"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#0B141D]/55 backdrop-blur-sm p-4 pt-[12vh]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={SPRING_SOFT}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] rounded-[18px] border border-[var(--line)] bg-[var(--surf)] text-[var(--ink)] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--line)]">
              <Search className="w-4 h-4 text-[var(--mut)] shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar paciente o acción rápida..."
                className="flex-1 bg-transparent text-[14px] text-[var(--ink)] placeholder:text-[var(--mut)] focus:outline-none min-w-0"
              />
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                transition={SPRING_SNAPPY}
                onClick={onClose}
                aria-label="Cerrar"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[var(--line)] text-[var(--mut)] hover:text-[var(--ink)]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </div>

            <div className="thin-scroll max-h-[340px] overflow-y-auto divide-y divide-[var(--line)]">
              {items.length === 0 ? (
                <div className="px-5 py-8 text-center text-[13.5px] text-[var(--mut)]">
                  Sin coincidencias para “{query}”.
                </div>
              ) : (
                items.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onClick={item.onSelect}
                    className={`w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors ${
                      idx === selectedIdx ? 'bg-[var(--band)]' : 'bg-transparent'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <span className="shrink-0 text-[var(--mut)]">{item.icon}</span>
                      <span className="text-[13.5px] font-semibold text-[var(--ink)] truncate">
                        {item.label}
                      </span>
                    </span>
                    <span className="font-mono-num text-[11.5px] text-[var(--mut)] truncate max-w-[180px]">
                      {item.meta}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
