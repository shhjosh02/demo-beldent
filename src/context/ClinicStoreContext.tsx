import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  BelDentCrmState,
  buildSeedBelDentState,
  PatientRecord,
  PIPELINE_STAGES,
  ServiceItem,
  SpecialtyTag,
} from '../data/clinicData';

const STORAGE_KEY = 'beldent_demo_state_v3';
const THEME_KEY = 'beldent_crm_theme_v3';

function safeRead(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch (err) {
    console.warn('Error leyendo localStorage:', err);
    return null;
  }
}

function safeWrite(key: string, val: string): void {
  try {
    window.localStorage.setItem(key, val);
  } catch (err) {
    console.warn('Error guardando en localStorage:', err);
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch (err) {
    console.warn('Error limpiando localStorage:', err);
  }
}

function parseState(raw: string | null): BelDentCrmState {
  const seed = buildSeedBelDentState();
  if (!raw) return seed;

  try {
    const parsed = JSON.parse(raw) as Partial<BelDentCrmState>;
    if (!parsed || typeof parsed !== 'object') return seed;

    const services: ServiceItem[] =
      Array.isArray(parsed.services) && parsed.services.length > 0
        ? seed.services.map((base) => {
            const match = parsed.services?.find((s) => s && s.id === base.id);
            if (!match) return base;
            return {
              ...base,
              precio: typeof match.precio === 'string' ? match.precio.slice(0, 12) : base.precio,
              tag:
                match.tag === 'Pediátrico' || match.tag === 'Urgencia' || match.tag === ''
                  ? match.tag
                  : base.tag,
              visible: typeof match.visible === 'boolean' ? match.visible : base.visible,
            };
          })
        : seed.services;

    const validServiceIds = new Set(services.map((s) => s.id));
    const patients: PatientRecord[] =
      Array.isArray(parsed.patients) && parsed.patients.length > 0
        ? parsed.patients
            .filter(
              (p): p is PatientRecord =>
                Boolean(p) &&
                typeof p === 'object' &&
                typeof p.id === 'string' &&
                typeof p.nombre === 'string' &&
                p.nombre.trim().length > 0
            )
            .map((p) => ({
              id: p.id,
              nombre: p.nombre.slice(0, 72),
              tel: typeof p.tel === 'string' && p.tel.trim() ? p.tel : '+51 981 757 576',
              serviceId: validServiceIds.has(p.serviceId) ? p.serviceId : 'estetica',
              stageIndex:
                typeof p.stageIndex === 'number' &&
                p.stageIndex >= 0 &&
                p.stageIndex < PIPELINE_STAGES.length
                  ? p.stageIndex
                  : 0,
              hora: typeof p.hora === 'string' ? p.hora : '',
              origin: p.origin ?? 'WhatsApp Clara',
              nota: typeof p.nota === 'string' ? p.nota : '',
              claraChat: Array.isArray(p.claraChat)
                ? p.claraChat
                : [
                    {
                      sender: 'clara' as const,
                      time: 'Hoy',
                      text: 'Hola, ¿en qué horario te acomoda tu evaluación en BelDent?',
                    },
                  ],
            }))
            .slice(0, 120)
        : seed.patients;

    return { services, patients };
  } catch (err) {
    console.warn('Restaurando estado base de BelDent:', err);
    return seed;
  }
}

export type CrmTheme = 'light' | 'dark';

export interface AddAppointmentPayload {
  nombre: string;
  tel: string;
  serviceId: string;
  hora: string;
  stageIndex?: number;
}

interface ClinicStoreContextValue {
  services: ServiceItem[];
  patients: PatientRecord[];
  crmTheme: CrmTheme;
  toggleCrmTheme: () => void;
  getServiceById: (id: string) => ServiceItem;
  addAppointment: (payload: AddAppointmentPayload) => PatientRecord;
  updatePatientStage: (id: string, nextStage: number) => number | null;
  updatePatient: (
    id: string,
    patch: Partial<Pick<PatientRecord, 'nombre' | 'tel' | 'serviceId' | 'stageIndex' | 'hora' | 'nota'>>
  ) => void;
  updateService: (
    serviceId: string,
    patch: Partial<Pick<ServiceItem, 'precio' | 'tag' | 'visible'>>
  ) => void;
  syncClaraUrgencyDemo: () => boolean;
  resetDemoData: () => void;
}

const ClinicStoreContext = createContext<ClinicStoreContextValue | null>(null);

export const ClinicStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<BelDentCrmState>(() => parseState(safeRead(STORAGE_KEY)));
  const [crmTheme, setCrmTheme] = useState<CrmTheme>(() =>
    safeRead(THEME_KEY) === 'dark' ? 'dark' : 'light'
  );

  useEffect(() => {
    safeWrite(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    safeWrite(THEME_KEY, crmTheme);
  }, [crmTheme]);

  const toggleCrmTheme = () => {
    setCrmTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const getServiceById = (id: string): ServiceItem => {
    return state.services.find((s) => s.id === id) ?? state.services[0];
  };

  const addAppointment: ClinicStoreContextValue['addAppointment'] = ({
    nombre,
    tel,
    serviceId,
    hora,
    stageIndex = 2,
  }) => {
    const cleanName = nombre.trim().slice(0, 72) || 'Paciente BelDent';
    const cleanTel = tel.trim() || '+51 981 757 576';
    const srv = getServiceById(serviceId);
    const created: PatientRecord = {
      id: `p-${Date.now()}`,
      nombre: cleanName,
      tel: cleanTel,
      serviceId: srv.id,
      stageIndex,
      hora,
      origin: 'Recepción',
      nota: `Cita registrada hoy (${hora}) para ${srv.name}.`,
      claraChat: [
        {
          sender: 'clara',
          time: hora || 'Hoy',
          text: `Cita confirmada para ${cleanName} (${srv.name}) en Jr. Tarapacá 668, Chilca.`,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      patients: [created, ...prev.patients],
    }));

    return created;
  };

  const updatePatientStage: ClinicStoreContextValue['updatePatientStage'] = (id, nextStage) => {
    if (nextStage < 0 || nextStage >= PIPELINE_STAGES.length) return null;
    let prevStage: number | null = null;
    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => {
        if (p.id !== id) return p;
        prevStage = p.stageIndex;
        return { ...p, stageIndex: nextStage };
      }),
    }));
    return prevStage;
  };

  const updatePatient: ClinicStoreContextValue['updatePatient'] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const updateService: ClinicStoreContextValue['updateService'] = (serviceId, patch) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) => {
        if (s.id !== serviceId) return s;
        const nextTag: SpecialtyTag =
          patch.tag !== undefined ? patch.tag : s.tag;
        return {
          ...s,
          ...patch,
          tag: nextTag,
        };
      }),
    }));
  };

  const syncClaraUrgencyDemo = (): boolean => {
    const exists = state.patients.some((p) => p.id === 'p-clara-domingo');
    if (exists) return false;
    const urgencyRecord: PatientRecord = {
      id: 'p-clara-domingo',
      nombre: 'Paciente urgencia domingo',
      tel: 'WhatsApp Clara',
      serviceId: 'urgencias',
      stageIndex: 2,
      hora: '19:45',
      origin: 'WhatsApp Clara',
      nota: 'Urgencia registrada en vivo desde la consola de Clara en la web.',
      claraChat: [
        { sender: 'paciente', time: '19:42', text: 'Tengo un dolor de muela fuerte hoy domingo.' },
        { sender: 'clara', time: '19:42', text: 'Prioridad registrada para hoy 19:45 en Jr. Tarapacá 668.' },
      ],
    };
    setState((prev) => ({
      ...prev,
      patients: [urgencyRecord, ...prev.patients],
    }));
    return true;
  };

  const resetDemoData = () => {
    safeRemove(STORAGE_KEY);
    setState(buildSeedBelDentState());
  };

  return (
    <ClinicStoreContext.Provider
      value={{
        services: state.services,
        patients: state.patients,
        crmTheme,
        toggleCrmTheme,
        getServiceById,
        addAppointment,
        updatePatientStage,
        updatePatient,
        updateService,
        syncClaraUrgencyDemo,
        resetDemoData,
      }}
    >
      {children}
    </ClinicStoreContext.Provider>
  );
};

export const useClinicStore = (): ClinicStoreContextValue => {
  const ctx = useContext(ClinicStoreContext);
  if (!ctx) throw new Error('useClinicStore debe usarse dentro de ClinicStoreProvider');
  return ctx;
};
