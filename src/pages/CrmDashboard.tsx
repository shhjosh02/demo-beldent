import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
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
import { BELDENT_INFO } from '../config/brand';
import {
  PatientRecord,
  PIPELINE_STAGES,
  SpecialtyTag,
} from '../data/clinicData';
import { useClinicStore } from '../context/ClinicStoreContext';
import { BrandMark } from '../components/BrandMark';
import {
  AnimatedNumber,
  ToastData,
  UndoToast,
} from '../components/ui/MotionControls';
import { EASE_EDITORIAL, SPRING_SNAPPY, SPRING_SOFT } from '../components/ui/motion';
import { TreatmentDonut } from '../components/crm/TreatmentDonut';
import { ConversionRadialGauge } from '../components/crm/ConversionRadialGauge';
import { PatientDrawer } from '../components/crm/PatientDrawer';
import { NewAppointmentModal } from '../components/crm/NewAppointmentModal';
import { CommandPaletteModal, CrmViewId } from '../components/crm/CommandPaletteModal';

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour >= 19 || hour < 5) return 'Buenas noches';
  if (hour >= 12) return 'Buenas tardes';
  return 'Buenos días';
}

const VIEW_META: Array<{ id: CrmViewId; label: string; icon: React.ReactNode }> = [
  { id: 'resumen', label: 'Resumen', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'embudo', label: 'Agenda y Embudo', icon: <CalendarDays className="w-4 h-4" /> },
  { id: 'pacientes', label: 'Pacientes', icon: <Users className="w-4 h-4" /> },
  { id: 'tarifario', label: 'Tarifario', icon: <ListOrdered className="w-4 h-4" /> },
];

export const CrmDashboard: React.FC = () => {
  const {
    services,
    patients,
    crmTheme,
    toggleCrmTheme,
    getServiceById,
    addAppointment,
    updatePatientStage,
    updatePatient,
    updateService,
    resetDemoData,
  } = useClinicStore();

  const isDark = crmTheme === 'dark';

  const [view, setView] = useState<CrmViewId>('resumen');
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<number>(-1); // -1 = Todos
  const [embudoMode, setEmbudoMode] = useState<'tabla' | 'tablero'>('tabla');
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [drawerPatientId, setDrawerPatientId] = useState<string | null>(null);

  const [newApptOpen, setNewApptOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);

  const toastIdRef = useRef(1);

  const triggerToast = useCallback((message: string, onUndo?: () => void) => {
    toastIdRef.current += 1;
    setToast({
      id: toastIdRef.current,
      message,
      durationMs: onUndo ? 5000 : 2800,
      onUndo,
    });
  }, []);

  // Atajo global Cmd/Ctrl + K
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const activeAppointments = useMemo(
    () =>
      patients
        .filter((p) => Boolean(p.hora))
        .sort((a, b) => a.hora.localeCompare(b.hora)),
    [patients]
  );

  const filteredTodayAppointments = useMemo(() => {
    return activeAppointments.filter((p) => {
      if (selectedServiceId && p.serviceId !== selectedServiceId) return false;
      if (!normalizedQuery) return true;
      const srv = getServiceById(p.serviceId);
      return (
        p.nombre.toLowerCase().includes(normalizedQuery) ||
        srv.name.toLowerCase().includes(normalizedQuery) ||
        p.hora.includes(normalizedQuery)
      );
    });
  }, [activeAppointments, selectedServiceId, normalizedQuery, getServiceById]);

  const searchedPatients = useMemo(() => {
    if (!normalizedQuery) return patients;
    return patients.filter((p) => {
      const srv = getServiceById(p.serviceId);
      return (
        p.nombre.toLowerCase().includes(normalizedQuery) ||
        p.tel.toLowerCase().includes(normalizedQuery) ||
        srv.name.toLowerCase().includes(normalizedQuery) ||
        PIPELINE_STAGES[p.stageIndex].toLowerCase().includes(normalizedQuery)
      );
    });
  }, [patients, normalizedQuery, getServiceById]);

  const stageFilteredPatients = useMemo(() => {
    if (stageFilter < 0) return searchedPatients;
    return searchedPatients.filter((p) => p.stageIndex === stageFilter);
  }, [searchedPatients, stageFilter]);

  // Métricas en vivo para Vista 1 (Resumen)
  const metrics = useMemo(() => {
    const claraConversations = patients.filter((p) => p.stageIndex > 0).length;
    const citasHoy = activeAppointments.length;
    const urgencias = patients.filter((p) => p.serviceId === 'urgencias').length;
    const converted = patients.filter((p) => p.stageIndex >= 2).length;
    const conversionPct = patients.length ? Math.round((converted / patients.length) * 100) : 0;
    const weeklyGoal = 12;
    const goalPct = Math.min(100, Math.round((patients.length / weeklyGoal) * 100));

    return {
      claraConversations,
      citasHoy,
      urgencias,
      converted,
      conversionPct,
      weeklyGoal,
      goalPct,
    };
  }, [patients, activeAppointments.length]);

  // Palabras del saludo animado palabra por palabra
  const greetingWords = useMemo(() => {
    const sentence = `${getGreetingPrefix()}, Dra. Massiel. Clara atendió ${metrics.claraConversations} conversaciones y dejó ${metrics.citasHoy} citas en agenda.`;
    return sentence.split(' ');
  }, [metrics.claraConversations, metrics.citasHoy]);

  const drawerPatient = useMemo(
    () => patients.find((p) => p.id === drawerPatientId) ?? null,
    [patients, drawerPatientId]
  );

  const handleChangeStageWithUndo = useCallback(
    (patient: PatientRecord, nextStage: number) => {
      if (patient.stageIndex === nextStage) return;
      const prevStage = updatePatientStage(patient.id, nextStage);
      if (prevStage === null) return;

      triggerToast(`${patient.nombre}: ${PIPELINE_STAGES[nextStage]}`, () => {
        updatePatientStage(patient.id, prevStage);
      });
    },
    [updatePatientStage, triggerToast]
  );

  const handleReset = () => {
    resetDemoData();
    setSelectedServiceId(null);
    setStageFilter(-1);
    setSearchQuery('');
    setFlippedCardId(null);
    setDrawerPatientId(null);
    triggerToast('Datos demo restablecidos a BelDent');
  };

  const currentViewLabel = VIEW_META.find((v) => v.id === view)?.label ?? 'Resumen';

  return (
    <div
      className={`min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)] transition-colors duration-200 ${
        isDark ? 'crm-theme-dark' : ''
      }`}
    >
      {/* Desktop: grid 230px 1fr | Móvil (<= 860px): bloque vertical sin drawer que tape la pantalla */}
      <div className="min-h-screen grid grid-cols-1 min-[861px]:grid-cols-[230px_minmax(0,1fr)]">
        {/* SIDEBAR DESKTOP (> 860px) con pastilla deslizante spring layoutId="crm-nav-pill" */}
        <aside
          aria-label="Navegación CRM Desktop"
          className="hidden min-[861px]:flex sticky top-0 h-screen flex-col justify-between bg-[var(--surf)] border-r border-[var(--line)] px-3.5 py-5"
        >
          <div>
            <Link to="/" aria-label={BELDENT_INFO.name} className="inline-flex items-center px-2">
              <BrandMark />
            </Link>

            <nav aria-label="Vistas del CRM" className="mt-7 flex flex-col gap-1">
              {VIEW_META.map((item) => {
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setView(item.id)}
                    className={`relative h-[40px] px-3.5 rounded-[10px] flex items-center gap-2.5 text-[13.5px] font-semibold text-left transition-colors ${
                      active
                        ? 'text-[var(--on)]'
                        : 'text-[var(--mut)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="crm-nav-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-[10px] bg-[var(--ink)]"
                      />
                    )}
                    <span className="relative z-10 shrink-0">{item.icon}</span>
                    <span className="relative z-10 truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-[var(--line)] flex flex-col gap-2 text-[12.5px]">
            <div className="px-2 pb-2 border-b border-[var(--line)]">
              <strong className="block text-[var(--ink)] font-bold">{BELDENT_INFO.doctor}</strong>
              <span className="block text-[var(--mut)] font-mono-num text-[11.5px]">
                {BELDENT_INFO.scheduleShort}
              </span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 px-2 py-1.5 rounded-[8px] text-[var(--mut)] hover:text-[var(--ink)] hover:bg-[var(--band)] transition-colors text-left"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Restablecer demo</span>
            </button>
            <Link
              to="/"
              className="px-2 py-1.5 rounded-[8px] text-[var(--mut)] hover:text-[var(--ink)] hover:bg-[var(--band)] transition-colors"
            >
              Volver al sitio
            </Link>
            <Link
              to="/login"
              className="px-2 py-1.5 rounded-[8px] text-[var(--mut)] hover:text-[var(--ink)] hover:bg-[var(--band)] transition-colors"
            >
              Salir del panel
            </Link>
          </div>
        </aside>

        {/* COLUMNA PRINCIPAL */}
        <div className="min-w-0 flex flex-col">
          {/* TOPBAR DE 1 SOLA FILA COMPACTA (PC y móvil) */}
          <header className="sticky top-0 z-30 bg-[var(--surf)] border-b border-[var(--line)] px-3.5 sm:px-6 py-2.5 flex items-center gap-2 sm:gap-3">
            {/* Logo mini solo en móvil <= 860px */}
            <Link
              to="/"
              aria-label={BELDENT_INFO.name}
              className="min-[861px]:hidden inline-flex items-center shrink-0"
            >
              <BrandMark className="h-7 sm:h-8" />
            </Link>

            <div className="hidden min-[861px]:block mr-auto overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.h2
                  key={view}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-[15.5px] font-bold text-[var(--ink)] whitespace-nowrap"
                >
                  {currentViewLabel}
                </motion.h2>
              </AnimatePresence>
            </div>

            {/* Buscador compacto + ⌘K */}
            <div className="relative flex-1 min-[861px]:flex-none min-[861px]:w-[260px] min-w-0">
              <Search
                className="w-3.5 h-3.5 text-[var(--mut)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value.trim() && view === 'resumen') {
                    setView('embudo');
                  }
                }}
                placeholder="Buscar paciente ⌘K"
                aria-label="Buscar paciente"
                className="w-full h-[36px] pl-8 pr-11 rounded-[10px] border border-[var(--line)] bg-[var(--bg)] text-[13px] text-[var(--ink)] placeholder:text-[var(--mut)] focus:border-[var(--acc)] focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[var(--mut)] hover:text-[var(--ink)]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCommandOpen(true)}
                  aria-label="Abrir buscador rápido Cmd+K"
                  className="hidden sm:inline-flex items-center absolute right-2 top-1/2 -translate-y-1/2 rounded-[5px] border border-[var(--line)] bg-[var(--surf)] px-1.5 py-0.5 font-mono-num text-[10.5px] text-[var(--mut)] hover:text-[var(--ink)]"
                >
                  ⌘K
                </button>
              )}
            </div>

            {/* Switch Claro | Oscuro */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={SPRING_SNAPPY}
              onClick={toggleCrmTheme}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="btn-crm-ghost shrink-0"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Oscuro</span>
                </>
              )}
            </motion.button>

            {/* + Cita */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              transition={SPRING_SNAPPY}
              onClick={() => setNewApptOpen(true)}
              className="btn-sheen min-h-[36px] px-3.5 sm:px-4 text-[13px] shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cita</span>
            </motion.button>
          </header>

          {/* TIRA HORIZONTAL DE 4 TABS EN MÓVIL (<= 860px) — LOS 4 TABS CABEN COMPLETOS EN 375px */}
          <nav
            aria-label="Secciones CRM móvil"
            className="min-[861px]:hidden bg-[var(--surf)] border-b border-[var(--line)] px-2.5 py-2 overflow-x-auto no-scrollbar"
          >
            <div className="flex items-center justify-between sm:justify-start gap-1">
              {VIEW_META.map((item) => {
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setView(item.id)}
                    className={`min-h-[34px] px-3 rounded-full text-[12px] sm:text-[12.5px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[var(--ink)] text-[var(--on)]'
                        : 'text-[var(--mut)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {item.id === 'embudo' ? (
                      <>
                        <span className="sm:hidden">Agenda</span>
                        <span className="hidden sm:inline">Agenda y Embudo</span>
                      </>
                    ) : (
                      item.label
                    )}
                  </button>
                );
              })}
            </div>
          </nav>

          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 min-w-0 flex flex-col"
            >

          {/* ================================================================
              VISTA 1: RESUMEN
             ================================================================ */}
          {view === 'resumen' && (
            <main className="flex-1 min-w-0">
              {/* Banda superior #EAF4F7 / #101D29 con saludo palabra por palabra + 4 KPIs */}
              <section className="bg-[var(--band)] border-b border-[var(--line)]">
                <div className="px-4 sm:px-7 pt-6 pb-5">
                  <h1 className="font-display font-extrabold text-[clamp(1.35rem,2.4vw,1.95rem)] leading-[1.22] text-[var(--ink)] max-w-[30em]">
                    {greetingWords.map((word, idx) => (
                      <motion.span
                        key={`${word}-${idx}`}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.36,
                          delay: idx * 0.04,
                          ease: EASE_EDITORIAL,
                        }}
                        className="inline-block mr-[0.26em]"
                      >
                        {word}
                      </motion.span>
                    ))}
                  </h1>
                </div>

                {/* 4 KPIs con divisores 1px, countUp animado y barra de meta en el 4.º KPI */}
                <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-[var(--line)]">
                  <div className="min-w-0 px-4 sm:px-7 py-4">
                    <small className="block font-mono-num text-[11.5px] text-[var(--mut)]">
                      Citas activas hoy
                    </small>
                    <div className="mt-1 font-mono-num text-[28px] sm:text-[32px] font-bold leading-none text-[var(--ink)]">
                      <AnimatedNumber value={metrics.citasHoy} />
                    </div>
                  </div>

                  <div className="min-w-0 px-4 sm:px-7 py-4 border-l border-[var(--line)]">
                    <small className="block font-mono-num text-[11.5px] text-[var(--mut)]">
                      Urgencias L–D
                    </small>
                    <div className="mt-1 font-mono-num text-[28px] sm:text-[32px] font-bold leading-none text-[var(--purple-text)]">
                      <AnimatedNumber value={metrics.urgencias} />
                    </div>
                  </div>

                  <div className="min-w-0 px-4 sm:px-7 py-4 border-t lg:border-t-0 lg:border-l border-[var(--line)]">
                    <small className="block font-mono-num text-[11.5px] text-[var(--mut)]">
                      Atendidas por Clara
                    </small>
                    <div className="mt-1 font-mono-num text-[28px] sm:text-[32px] font-bold leading-none text-[var(--acc)]">
                      <AnimatedNumber value={metrics.claraConversations} />
                    </div>
                  </div>

                  <div className="min-w-0 px-4 sm:px-7 py-4 border-t lg:border-t-0 border-l border-[var(--line)]">
                    <div className="flex items-baseline justify-between gap-2">
                      <small className="font-mono-num text-[11.5px] text-[var(--mut)]">
                        Meta semanal
                      </small>
                      <span className="font-mono-num text-[11px] font-semibold text-[var(--acc)]">
                        {metrics.goalPct}%
                      </span>
                    </div>
                    <div className="mt-1 font-mono-num text-[28px] sm:text-[32px] font-bold leading-none text-[var(--ink)]">
                      <AnimatedNumber value={patients.length} />
                      <span className="text-[14px] font-medium text-[var(--mut)]">
                        /{metrics.weeklyGoal}
                      </span>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full rounded-full bg-[var(--line)] overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: metrics.goalPct / 100 }}
                        transition={{ duration: 0.7, ease: EASE_EDITORIAL }}
                        style={{ transformOrigin: 'left center' }}
                        className="h-full w-full rounded-full bg-[var(--acc)]"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Grid 2 columnas directo sobre el fondo (cero tarjetas flotantes) */}
              <div className="grid grid-cols-1 xl:grid-cols-2 border-b border-[var(--line)]">
                {/* Columna Izquierda: TreatmentDonut + Gauge Radial 44 ticks */}
                <div className="min-w-0 px-4 sm:px-7 py-6 border-b xl:border-b-0 xl:border-r border-[var(--line)]">
                  <TreatmentDonut
                    appointments={activeAppointments}
                    services={services}
                    selectedServiceId={selectedServiceId}
                    onSelectService={setSelectedServiceId}
                    isDark={isDark}
                  />

                  <ConversionRadialGauge
                    ratePercent={metrics.conversionPct}
                    convertedCount={metrics.converted}
                    totalLeads={patients.length}
                    isDark={isDark}
                  />
                </div>

                {/* Columna Derecha: Flujo de atención (scaleX 0->1) + Citas de hoy (JetBrains Mono) */}
                <div className="min-w-0 px-4 sm:px-7 py-6 flex flex-col gap-8">
                  <div>
                    <h3 className="font-display text-[16px] font-bold text-[var(--ink)]">
                      Flujo de atención
                    </h3>
                    <p className="text-[12.5px] text-[var(--mut)] mb-4">
                      Distribución actual de pacientes por etapa del embudo.
                    </p>

                    <div className="flex flex-col gap-3">
                      {PIPELINE_STAGES.map((stage, idx) => {
                        const count = patients.filter((p) => p.stageIndex === idx).length;
                        const ratio = patients.length ? count / patients.length : 0;
                        return (
                          <div
                            key={stage}
                            className="grid grid-cols-[126px_minmax(0,1fr)_28px] items-center gap-3 text-[13px]"
                          >
                            <span className="text-[var(--mut)] truncate">{stage}</span>
                            <div className="h-2.5 bg-[var(--band)] overflow-hidden rounded-[3px]">
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: Math.max(0.06, ratio) }}
                                transition={{
                                  duration: 0.72,
                                  delay: idx * 0.05,
                                  ease: EASE_EDITORIAL,
                                }}
                                style={{ transformOrigin: 'left center' }}
                                className="h-full w-full bg-[var(--acc)]"
                              />
                            </div>
                            <strong className="font-mono-num text-right text-[var(--ink)]">
                              {count}
                            </strong>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Citas de hoy con hora en JetBrains Mono */}
                  <div className="pt-6 border-t border-[var(--line)]">
                    <div className="flex items-baseline justify-between gap-2 mb-3">
                      <h3 className="font-display text-[16px] font-bold text-[var(--ink)]">
                        Citas de hoy
                        {selectedServiceId
                          ? ` · ${getServiceById(selectedServiceId).name}`
                          : ''}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setView('embudo')}
                        className="text-[12.5px] font-semibold text-[var(--acc)] hover:underline"
                      >
                        Abrir embudo
                      </button>
                    </div>

                    {filteredTodayAppointments.length === 0 ? (
                      <p className="py-5 text-[13.5px] text-[var(--mut)] border-t border-[var(--line)]">
                        Sin citas para el filtro seleccionado.
                      </p>
                    ) : (
                      <div className="border-t border-[var(--line)] divide-y divide-[var(--line)]">
                        {filteredTodayAppointments.map((p) => {
                          const srv = getServiceById(p.serviceId);
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setDrawerPatientId(p.id)}
                              className="w-full py-3 px-2 flex items-center justify-between gap-3 text-left hover:bg-[var(--band)] transition-colors"
                            >
                              <span className="inline-flex items-center gap-3 min-w-0">
                                <strong className="font-mono-num text-[13.5px] font-bold text-[var(--acc)] shrink-0">
                                  {p.hora}
                                </strong>
                                <span className="font-semibold text-[14px] text-[var(--ink)] truncate">
                                  {p.nombre}
                                </span>
                              </span>
                              <span className="flex items-center gap-2 shrink-0">
                                {srv.tag && (
                                  <span className="rounded-full bg-[#4F2D9E] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                                    {srv.tag}
                                  </span>
                                )}
                                <span className="hidden sm:inline text-[12px] text-[var(--mut)] max-w-[170px] truncate">
                                  {srv.name}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </main>
          )}

          {/* ================================================================
              VISTA 2: AGENDA Y EMBUDO (FLIP layout + Tabla densa | Tablero Embudo)
             ================================================================ */}
          {view === 'embudo' && (
            <main className="flex-1 min-w-0 px-4 sm:px-7 py-6">
              {/* Chips de filtro con contador + switch Tabla densa | Tablero Embudo */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--line)]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setStageFilter(-1)}
                    className={`min-h-[34px] px-3 rounded-full border text-[12.5px] font-semibold transition-colors ${
                      stageFilter === -1
                        ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--on)]'
                        : 'bg-[var(--surf)] border-[var(--line)] text-[var(--mut)] hover:text-[var(--ink)]'
                    }`}
                  >
                    Todos <span className="font-mono-num opacity-80">{searchedPatients.length}</span>
                  </button>

                  {PIPELINE_STAGES.map((stage, idx) => {
                    const count = searchedPatients.filter((p) => p.stageIndex === idx).length;
                    const active = stageFilter === idx;
                    return (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => setStageFilter(idx)}
                        className={`min-h-[34px] px-3 rounded-full border text-[12.5px] font-semibold transition-colors ${
                          active
                            ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--on)]'
                            : 'bg-[var(--surf)] border-[var(--line)] text-[var(--mut)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {stage} <span className="font-mono-num opacity-80">{count}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Switch Tabla densa | Tablero Embudo */}
                <div
                  role="group"
                  aria-label="Modo de visualización"
                  className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--surf)] p-0.5 shrink-0"
                >
                  <button
                    type="button"
                    aria-pressed={embudoMode === 'tabla'}
                    onClick={() => setEmbudoMode('tabla')}
                    className={`relative min-h-[32px] px-3.5 rounded-full text-[12.5px] font-semibold transition-colors ${
                      embudoMode === 'tabla' ? 'text-[var(--on)]' : 'text-[var(--mut)]'
                    }`}
                  >
                    {embudoMode === 'tabla' && (
                      <motion.span
                        layoutId="embudo-mode-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-full bg-[var(--ink)]"
                      />
                    )}
                    <span className="relative z-10">Tabla densa</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={embudoMode === 'tablero'}
                    onClick={() => setEmbudoMode('tablero')}
                    className={`relative min-h-[32px] px-3.5 rounded-full text-[12.5px] font-semibold transition-colors ${
                      embudoMode === 'tablero' ? 'text-[var(--on)]' : 'text-[var(--mut)]'
                    }`}
                  >
                    {embudoMode === 'tablero' && (
                      <motion.span
                        layoutId="embudo-mode-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-full bg-[var(--ink)]"
                      />
                    )}
                    <span className="relative z-10">Tablero Embudo</span>
                  </button>
                </div>
              </div>

              <LayoutGroup>
                {embudoMode === 'tabla' ? (
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full border-collapse text-left min-w-[540px]">
                      <thead>
                        <tr className="border-b border-[var(--line)] font-mono-num text-[11.5px] uppercase text-[var(--mut)]">
                          <th className="py-3 pr-3 font-semibold">Paciente</th>
                          <th className="py-3 px-3 font-semibold">Especialidad</th>
                          <th className="py-3 px-3 font-semibold">Etapa</th>
                          <th className="py-3 pl-3 font-semibold text-right">Hoy</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--line)]">
                        {stageFilteredPatients.map((p) => {
                          const srv = getServiceById(p.serviceId);
                          return (
                            <motion.tr
                              key={p.id}
                              layout
                              transition={SPRING_SOFT}
                              onClick={() => setDrawerPatientId(p.id)}
                              className="cursor-pointer hover:bg-[var(--band)] transition-colors"
                            >
                              <td className="py-3.5 pr-3">
                                <strong className="font-semibold text-[14px] text-[var(--ink)]">
                                  {p.nombre}
                                </strong>
                                <span className="block font-mono-num text-[11.5px] text-[var(--mut)]">
                                  {p.tel}
                                </span>
                              </td>
                              <td className="py-3.5 px-3 text-[13.5px] text-[var(--ink)]">
                                <div className="flex items-center gap-2">
                                  <span>{srv.name}</span>
                                  {srv.tag && (
                                    <span className="rounded-full bg-[#4F2D9E] px-2 py-0.5 text-[10.5px] font-semibold text-white">
                                      {srv.tag}
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3.5 px-3">
                                <span className="inline-flex items-center rounded-full border border-[var(--line)] bg-[var(--surf)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--ink)]">
                                  {PIPELINE_STAGES[p.stageIndex]}
                                </span>
                              </td>
                              <td className="py-3.5 pl-3 text-right font-mono-num text-[13px] font-bold text-[var(--acc)]">
                                {p.hora || '—'}
                              </td>
                            </motion.tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  /* Tablero Embudo: columnas por etapa + tarjeta que se invierte al clic y muestra "Abrir ficha →" */
                  <div className="mt-5 overflow-x-auto pb-4">
                    <div className="grid grid-cols-[repeat(6,204px)] gap-3 min-w-max">
                      {PIPELINE_STAGES.map((stage, idx) => {
                        const colPatients = stageFilteredPatients.filter(
                          (p) => p.stageIndex === idx
                        );
                        return (
                          <div
                            key={stage}
                            className="flex flex-col border-t-2 border-[var(--line)] pt-3"
                          >
                            <div className="flex items-baseline justify-between gap-2 mb-2.5 px-0.5">
                              <strong className="text-[13px] font-bold text-[var(--ink)]">
                                {stage}
                              </strong>
                              <span className="font-mono-num text-[11.5px] text-[var(--mut)]">
                                {colPatients.length}
                              </span>
                            </div>

                            <div className="flex flex-col gap-2">
                              {colPatients.map((p) => {
                                const srv = getServiceById(p.serviceId);
                                const isFlipped = flippedCardId === p.id;

                                return (
                                  <motion.div
                                    key={p.id}
                                    layout
                                    transition={SPRING_SOFT}
                                    onClick={() =>
                                      setFlippedCardId(isFlipped ? null : p.id)
                                    }
                                    className={`cursor-pointer border p-3 transition-colors duration-200 ${
                                      isFlipped
                                        ? 'bg-[#0B1F2E] text-white border-[#0B1F2E]'
                                        : 'bg-[var(--surf)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--acc)]'
                                    }`}
                                  >
                                    <div className="flex items-baseline justify-between gap-2">
                                      <strong className="text-[13.5px] font-bold leading-snug">
                                        {p.nombre}
                                      </strong>
                                      {p.hora && (
                                        <span
                                          className={`font-mono-num text-[11px] font-bold shrink-0 ${
                                            isFlipped ? 'text-[#22D3EE]' : 'text-[var(--acc)]'
                                          }`}
                                        >
                                          {p.hora}
                                        </span>
                                      )}
                                    </div>
                                    <p
                                      className={`mt-1 text-[12px] leading-snug ${
                                        isFlipped ? 'text-white/75' : 'text-[var(--mut)]'
                                      }`}
                                    >
                                      {srv.name}
                                    </p>

                                    {isFlipped && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setDrawerPatientId(p.id);
                                        }}
                                        className="mt-3 inline-flex items-center text-[12.5px] font-bold text-[#22D3EE] hover:underline"
                                      >
                                        Abrir ficha →
                                      </button>
                                    )}
                                  </motion.div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </LayoutGroup>
            </main>
          )}

          {/* ================================================================
              VISTA 3: PACIENTES (Lista plana 1px editable en vivo)
             ================================================================ */}
          {view === 'pacientes' && (
            <main className="flex-1 min-w-0 px-4 sm:px-7 py-6">
              <div className="pb-4 border-b border-[var(--line)] flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h1 className="font-display text-[20px] font-extrabold text-[var(--ink)]">
                    Directorio de pacientes
                  </h1>
                  <p className="text-[13px] text-[var(--mut)]">
                    Edición directa sincronizada con localStorage. Toca Ficha para ver notas y chat.
                  </p>
                </div>
                <span className="font-mono-num text-[12px] text-[var(--mut)]">
                  {searchedPatients.length} registros
                </span>
              </div>

              <div className="divide-y divide-[var(--line)] border-b border-[var(--line)]">
                {searchedPatients.map((p) => {
                  const srv = getServiceById(p.serviceId);
                  return (
                    <div
                      key={p.id}
                      className="py-3.5 grid grid-cols-1 md:grid-cols-[minmax(150px,1.1fr)_150px_minmax(170px,1.15fr)_auto_auto] gap-3 items-center"
                    >
                      <input
                        type="text"
                        aria-label={`Nombre de ${p.nombre}`}
                        value={p.nombre}
                        onChange={(e) => updatePatient(p.id, { nombre: e.target.value })}
                        className="min-w-0 py-1.5 border-b border-transparent focus:border-[var(--acc)] bg-transparent text-[14px] font-semibold text-[var(--ink)] focus:outline-none"
                      />

                      <input
                        type="text"
                        aria-label={`Teléfono de ${p.nombre}`}
                        value={p.tel}
                        onChange={(e) => updatePatient(p.id, { tel: e.target.value })}
                        className="font-mono-num min-w-0 py-1.5 border-b border-transparent focus:border-[var(--acc)] bg-transparent text-[12.5px] text-[var(--mut)] focus:text-[var(--ink)] focus:outline-none"
                      />

                      <div className="text-[13px] text-[var(--mut)] truncate">{srv.name}</div>

                      <div className="flex flex-wrap gap-1">
                        {PIPELINE_STAGES.slice(0, 4).map((st, idx) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleChangeStageWithUndo(p, idx)}
                            className={`px-2 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                              p.stageIndex === idx
                                ? 'bg-[var(--ink)] border-[var(--ink)] text-[var(--on)]'
                                : 'border-[var(--line)] text-[var(--mut)] hover:border-[var(--acc)]'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setDrawerPatientId(p.id)}
                        className="btn-crm-ghost text-[12px] justify-self-start md:justify-self-end"
                      >
                        Ficha
                      </button>
                    </div>
                  );
                })}
              </div>
            </main>
          )}

          {/* ================================================================
              VISTA 4: TARIFARIO (Lista plana 1px sincronizada con la Landing)
             ================================================================ */}
          {view === 'tarifario' && (
            <main className="flex-1 min-w-0 px-4 sm:px-7 py-6">
              <div className="pb-4 border-b border-[var(--line)] flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="font-display text-[20px] font-extrabold text-[var(--ink)]">
                    Tarifario sincronizado
                  </h1>
                  <p className="text-[13px] text-[var(--mut)]">
                    Los montos, etiquetas y visibilidad se reflejan en vivo en la Landing pública.
                  </p>
                </div>
                <Link to="/" className="btn-crm-ghost">
                  Ver en la Landing
                </Link>
              </div>

              <div className="divide-y divide-[var(--line)] border-b border-[var(--line)]">
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    className="py-4 grid grid-cols-1 lg:grid-cols-[minmax(190px,1.2fr)_180px_auto_auto] gap-3.5 items-center"
                  >
                    <div className="min-w-0">
                      <strong className="block text-[14.5px] font-bold text-[var(--ink)]">
                        {srv.name}
                      </strong>
                      <span className="text-[12.5px] text-[var(--mut)]">{srv.description}</span>
                    </div>

                    <label className="flex items-center gap-2 text-[12.5px] text-[var(--mut)]">
                      <span className="font-mono-num shrink-0">Desde S/</span>
                      <input
                        type="number"
                        min={0}
                        max={99999}
                        value={srv.precio}
                        placeholder="Consultar"
                        onChange={(e) => updateService(srv.id, { precio: e.target.value })}
                        className="font-mono-num w-full min-h-[36px] px-2.5 border-b border-[var(--line)] bg-transparent text-[13.5px] font-semibold text-[var(--ink)] focus:border-[var(--acc)] focus:outline-none"
                      />
                    </label>

                    {/* Etiqueta sin <select> nativo */}
                    <div
                      role="group"
                      aria-label={`Etiqueta para ${srv.name}`}
                      className="inline-flex items-center gap-1"
                    >
                      {(['', 'Pediátrico', 'Urgencia'] as SpecialtyTag[]).map((tagVal) => {
                        const active = srv.tag === tagVal;
                        return (
                          <button
                            key={tagVal || 'none'}
                            type="button"
                            onClick={() => updateService(srv.id, { tag: tagVal })}
                            className={`min-h-[30px] px-2.5 rounded-full text-[11.5px] font-semibold border transition-colors ${
                              active
                                ? tagVal
                                  ? 'bg-[#4F2D9E] border-[#4F2D9E] text-white'
                                  : 'bg-[var(--ink)] border-[var(--ink)] text-[var(--on)]'
                                : 'border-[var(--line)] text-[var(--mut)] hover:border-[var(--acc)]'
                            }`}
                          >
                            {tagVal || 'Normal'}
                          </button>
                        );
                      })}
                    </div>

                    {/* Toggle limpio de visibilidad */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={srv.visible}
                      onClick={() => {
                        updateService(srv.id, { visible: !srv.visible });
                        triggerToast(
                          `${srv.name}: ${!srv.visible ? 'visible en web' : 'oculta en web'}`
                        );
                      }}
                      className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[var(--ink)] justify-self-start lg:justify-self-end"
                    >
                      <span
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                          srv.visible ? 'bg-[var(--acc)]' : 'bg-[var(--line)]'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                            srv.visible ? 'translate-x-[18px]' : 'translate-x-[3px]'
                          }`}
                        />
                      </span>
                      <span>{srv.visible ? 'Visible' : 'Oculta'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </main>
          )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Drawer lateral derecho de ficha de paciente (slide-over x: 100% -> 0%, z-50 sobre backdrop z-40) */}
      <PatientDrawer
        patient={drawerPatient}
        service={drawerPatient ? getServiceById(drawerPatient.serviceId) : null}
        onClose={() => setDrawerPatientId(null)}
        onChangeStage={handleChangeStageWithUndo}
        onUpdateNotes={(id, nota) => updatePatient(id, { nota })}
      />

      {/* Modal Nueva Cita */}
      <NewAppointmentModal
        open={newApptOpen}
        services={services}
        onClose={() => setNewApptOpen(false)}
        onSubmit={(payload) => {
          const created = addAppointment(payload);
          triggerToast(`Cita creada para ${created.nombre} (${created.hora})`);
        }}
      />

      {/* Buscador rápido Cmd/Ctrl + K */}
      <CommandPaletteModal
        open={commandOpen}
        isDark={isDark}
        patients={patients}
        services={services}
        onClose={() => setCommandOpen(false)}
        onNavigateView={(next) => setView(next)}
        onOpenPatient={(id) => setDrawerPatientId(id)}
        onOpenNewAppointment={() => setNewApptOpen(true)}
        onToggleTheme={toggleCrmTheme}
        onResetDemo={handleReset}
      />

      {/* Toast inferior con Deshacer (5s) */}
      <UndoToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
};
