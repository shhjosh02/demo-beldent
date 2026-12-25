import { BELDENT_INFO } from '../config/brand';

export const PIPELINE_STAGES = [
  'Nuevo',
  'Atención Clara',
  'Cita agendada',
  'Asistió',
  'En tratamiento',
  'Seguimiento',
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export type SpecialtyTag = '' | 'Pediátrico' | 'Urgencia';

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  precio: string; // '' => "Consultar con Clara", '120' => "Desde S/ 120"
  tag: SpecialtyTag;
  visible: boolean;
}

export interface ChatBubblePreview {
  sender: 'paciente' | 'clara';
  time: string;
  text: string;
}

export interface PatientRecord {
  id: string;
  nombre: string;
  tel: string;
  serviceId: string;
  stageIndex: number; // 0..5 -> PIPELINE_STAGES
  hora: string; // '' si no tiene cita hoy, ej. '15:00'
  origin: 'WhatsApp Clara' | 'Recepción' | 'Sitio web';
  nota: string;
  claraChat: ChatBubblePreview[];
}

export interface BelDentCrmState {
  services: ServiceItem[];
  patients: PatientRecord[];
}

export interface HeroScene {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  objectPosition: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  alt: string;
  objectPosition: string;
}

export interface GoogleReview {
  id: string;
  author: string;
  quote: string;
  featured?: boolean;
}

export interface ClaraScenario {
  id: 'kids' | 'emergencia' | 'horario';
  label: string;
  tag: string;
  isUrgency?: boolean;
  statusText: string;
  messages: Array<{ role: 'user' | 'clara'; time: string; text: string }>;
}

export const SCHEDULE_HOURS: string[] = [
  '09:30',
  '11:00',
  '12:30',
  '15:00',
  '16:30',
  '17:30',
  '19:00',
];

export const HERO_SCENES: HeroScene[] = [
  {
    id: 'recepcion',
    label: 'Recepción',
    title: 'Recepción BelDent',
    subtitle: 'Jr. Tarapacá 668, Chilca, Huancayo',
    image: BELDENT_INFO.assets.heroRecepcion,
    alt: 'Recepción principal de Centro Odontológico BelDent en Chilca, Huancayo',
    objectPosition: 'center 34%',
  },
  {
    id: 'anestesia',
    label: 'Anestesia sin Dolor',
    title: 'Anestesia sin Dolor',
    subtitle: 'Aplicación digital controlada para mayor confort',
    image: BELDENT_INFO.assets.anestesia,
    alt: 'Aplicación de anestesia sin dolor con dispositivo digital en BelDent',
    objectPosition: 'center 25%',
  },
  {
    id: 'kids',
    label: "Odonto KID'S",
    title: "Odonto KID'S",
    subtitle: 'Odontopediatría en ambiente cercano y tranquilo',
    image: BELDENT_INFO.assets.kids,
    alt: "Dra. Massiel Beltrán Z. atendiendo en el área Odonto KID'S",
    objectPosition: 'center 20%',
  },
  {
    id: 'evaluacion',
    label: 'Evaluación',
    title: 'Evaluación Clínica',
    subtitle: 'Plan explicado paso a paso con la Dra. Massiel Beltrán Z.',
    image: BELDENT_INFO.assets.consulta,
    alt: 'Dra. Massiel Beltrán Z. en consulta y evaluación clínica en BelDent',
    objectPosition: 'center 22%',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'recepcion',
    src: BELDENT_INFO.assets.heroRecepcion,
    title: 'Recepción en Chilca',
    subtitle: 'Jr. Tarapacá 668, atención lunes a domingo de 9:00 a.m. a 8:00 p.m.',
    alt: 'Recepción principal de Centro Odontológico BelDent en Huancayo',
    objectPosition: 'center 35%',
  },
  {
    id: 'consulta',
    src: BELDENT_INFO.assets.consulta,
    title: 'Evaluación con la Dra. Massiel Beltrán Z.',
    subtitle: 'Diagnóstico claro antes de cada tratamiento dental u orofacial',
    alt: 'Dra. Massiel Beltrán Z. explicando un plan de tratamiento',
    objectPosition: 'center 18%',
  },
  {
    id: 'anestesia',
    src: BELDENT_INFO.assets.anestesia,
    title: 'Anestesia sin Dolor',
    subtitle: 'Control digital para una consulta sin molestias',
    alt: 'Dispositivo digital de anestesia sin dolor en BelDent',
    objectPosition: 'center 24%',
  },
  {
    id: 'kids',
    src: BELDENT_INFO.assets.kids,
    title: "Odonto KID'S",
    subtitle: 'Adaptación progresiva para niñas y niños desde su primera cita',
    alt: "Atención pediátrica Odonto KID'S con la Dra. Massiel Beltrán Z.",
    objectPosition: 'center 18%',
  },
  {
    id: 'pediatria',
    src: BELDENT_INFO.assets.pediatria,
    title: 'Odontopediatría en sillón',
    subtitle: 'Acompañamiento cercano y calmado en cada revisión pediátrica',
    alt: 'Revisión odontopediátrica en sillón en BelDent Huancayo',
    objectPosition: 'center 24%',
  },
];

export const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: 'rev-claudia',
    author: 'Claudia Hidalgo',
    quote:
      'Excelente servicio y personal amable. Estaba de viaje por la ciudad y tuve una urgencia dental. Me atendieron con amabilidad y rapidez. Quedé muy satisfecho.',
    featured: true,
  },
  {
    id: 'rev-luz',
    author: 'Luz Kiara Hanelis Mendoza Herrera',
    quote: 'Excelente servicio, brindado por un gran profesional. Recomendado.',
  },
  {
    id: 'rev-christian',
    author: 'Christian Renzo Aquino Canchari',
    quote: 'Excelente servicio, atención de primera.',
  },
  {
    id: 'rev-nancy',
    author: 'Nancy Zárate',
    quote: 'Excelentes profesionales.',
  },
];

export const CLARA_SCENARIOS: ClaraScenario[] = [
  {
    id: 'kids',
    label: "Odonto KID'S",
    tag: "Odonto KID'S",
    statusText: 'Atención pediátrica con la Dra. Massiel Beltrán Z.',
    messages: [
      {
        role: 'user',
        time: '16:15',
        text: "Hola, busco atención de Odonto KID'S para mi hijo pequeño. Le tiene miedo al dentista.",
      },
      {
        role: 'clara',
        time: '16:15',
        text: "Claro. En Odonto KID'S la Dra. Massiel Beltrán Z. atiende con adaptación progresiva y trato calmado para que los niños se sientan tranquilos.",
      },
      {
        role: 'clara',
        time: '16:15',
        text: '¿Qué día y horario te acomoda entre lunes y domingo, de 9:00 a.m. a 8:00 p.m.?',
      },
    ],
  },
  {
    id: 'emergencia',
    label: 'Dolor / Emergencia',
    tag: 'Urgencia',
    isUrgency: true,
    statusText: 'Urgencia sincronizada con la agenda del CRM',
    messages: [
      {
        role: 'user',
        time: '19:42',
        text: 'Hola, tengo un dolor de muela fuerte hoy domingo. ¿Atienden urgencias?',
      },
      {
        role: 'clara',
        time: '19:42',
        text: 'Sí, atendemos urgencias de lunes a domingo de 9:00 a.m. a 8:00 p.m. en Jr. Tarapacá 668, Chilca.',
      },
      {
        role: 'clara',
        time: '19:42',
        text: 'Usamos anestesia sin dolor digital. ¿Desde cuándo te duele para priorizar tu ingreso con la doctora?',
      },
    ],
  },
  {
    id: 'horario',
    label: 'Horario hoy',
    tag: 'L–D 9am–8pm',
    statusText: 'Jr. Tarapacá 668, Chilca — Tel. +51 981 757 576',
    messages: [
      {
        role: 'user',
        time: '11:08',
        text: '¿Hasta qué hora atienden hoy y dónde queda exactamente BelDent?',
      },
      {
        role: 'clara',
        time: '11:08',
        text: 'Hoy atendemos de 9:00 a.m. a 8:00 p.m. Estamos en Jr. Tarapacá 668 (entre Junín y Libertad), Chilca, Huancayo.',
      },
      {
        role: 'clara',
        time: '11:08',
        text: 'Si deseas separar tu evaluación o consulta rápida, escríbeme por WhatsApp o llama al +51 981 757 576.',
      },
    ],
  },
];

const SEED_SERVICES: ServiceItem[] = [
  {
    id: 'estetica',
    name: 'Alta Estética y Diseño de Sonrisa',
    description:
      'Armonización dental planificada según tu estructura facial y expectativas clínicas.',
    precio: '',
    tag: '',
    visible: true,
  },
  {
    id: 'anestesia',
    name: 'Anestesia sin Dolor (digital)',
    description:
      'Aplicación controlada con dispositivo digital para reducir molestias en cada procedimiento.',
    precio: '',
    tag: '',
    visible: true,
  },
  {
    id: 'endodoncia',
    name: 'Endodoncia Rotatoria',
    description:
      'Tratamiento de conductos con instrumentación rotatoria para conservar piezas dentales.',
    precio: '',
    tag: '',
    visible: true,
  },
  {
    id: 'kids',
    name: "Odonto KID'S (pediátrico)",
    description:
      'Atención odontopediátrica con adaptación progresiva en un ambiente cercano y tranquilo.',
    precio: '',
    tag: 'Pediátrico',
    visible: true,
  },
  {
    id: 'bichectomia',
    name: 'Bichectomía y Estética Orofacial',
    description:
      'Procedimientos de estética orofacial con evaluación clínica presencial previa.',
    precio: '',
    tag: '',
    visible: true,
  },
  {
    id: 'preventivo',
    name: 'Chequeo Preventivo y Limpieza',
    description:
      'Revisión integral, diagnóstico temprano y limpieza profesional periódica.',
    precio: '',
    tag: '',
    visible: true,
  },
  {
    id: 'urgencias',
    name: 'Emergencias y Urgencias Dentales',
    description:
      'Atención prioritaria por dolor agudo o fracturas de lunes a domingo, 9:00 a.m. a 8:00 p.m.',
    precio: '',
    tag: 'Urgencia',
    visible: true,
  },
];

const SEED_PATIENTS: PatientRecord[] = [
  {
    id: 'p-1',
    nombre: 'Rosa Mamani',
    tel: '+51 981 204 118',
    serviceId: 'estetica',
    stageIndex: 2,
    hora: '17:15',
    origin: 'WhatsApp Clara',
    nota: 'Solicita evaluación para diseño de sonrisa y carillas de resina.',
    claraChat: [
      { sender: 'paciente', time: '10:12', text: 'Hola, quiero evaluar un diseño de sonrisa para esta semana.' },
      { sender: 'clara', time: '10:12', text: 'Con gusto. La Dra. Massiel tiene espacio hoy a las 17:15. ¿Te lo reservo?' },
      { sender: 'paciente', time: '10:14', text: 'Sí, perfecto a las 17:15.' },
    ],
  },
  {
    id: 'p-2',
    nombre: 'Luis Huamán',
    tel: '+51 964 812 305',
    serviceId: 'urgencias',
    stageIndex: 2,
    hora: '15:00',
    origin: 'WhatsApp Clara',
    nota: 'Dolor agudo en molar inferior derecho desde anoche. Priorizar anestesia digital.',
    claraChat: [
      { sender: 'paciente', time: '12:04', text: 'Tengo dolor fuerte de muela, ¿tienen turno hoy?' },
      { sender: 'clara', time: '12:04', text: 'Sí, atendemos urgencias todos los días hasta las 8:00 p.m. Te separo prioridad a las 15:00.' },
    ],
  },
  {
    id: 'p-3',
    nombre: 'Camila Rojas',
    tel: '+51 973 412 005',
    serviceId: 'kids',
    stageIndex: 2,
    hora: '16:30',
    origin: 'WhatsApp Clara',
    nota: "Primera consulta Odonto KID'S (6 años). Madre indicó temor previo.",
    claraChat: [
      { sender: 'paciente', time: '09:40', text: "Busco cita en Odonto KID'S para mi hija de 6 años." },
      { sender: 'clara', time: '09:40', text: 'Separado para hoy a las 16:30 con adaptación tranquila junto a la Dra. Massiel.' },
    ],
  },
  {
    id: 'p-4',
    nombre: 'Claudia Hidalgo',
    tel: '+51 981 004 218',
    serviceId: 'urgencias',
    stageIndex: 3,
    hora: '11:00',
    origin: 'WhatsApp Clara',
    nota: 'Urgencia resuelta durante viaje por Huancayo. Dejó reseña de 5★ en Google.',
    claraChat: [
      { sender: 'paciente', time: '09:05', text: 'Estoy de viaje y tengo una urgencia dental, ¿puedo acercarme?' },
      { sender: 'clara', time: '09:05', text: 'Claro, te esperamos en Jr. Tarapacá 668 a las 11:00.' },
    ],
  },
  {
    id: 'p-5',
    nombre: 'Jorge Salas',
    tel: '+51 951 774 309',
    serviceId: 'endodoncia',
    stageIndex: 4,
    hora: '',
    origin: 'Recepción',
    nota: 'Segunda sesión de endodoncia rotatoria en pieza 26. Evolución favorable.',
    claraChat: [
      { sender: 'clara', time: 'Ayer', text: 'Recordatorio: control de endodoncia esta semana en BelDent.' },
    ],
  },
  {
    id: 'p-6',
    nombre: 'Ana Quispe',
    tel: '+51 992 145 660',
    serviceId: 'preventivo',
    stageIndex: 3,
    hora: '',
    origin: 'Recepción',
    nota: 'Limpieza ultrasónica y fluorización completada.',
    claraChat: [
      { sender: 'paciente', time: 'Jue', text: 'Quisiera agendar mi chequeo preventivo semestral.' },
      { sender: 'clara', time: 'Jue', text: 'Perfecto, te confirmamos tu evaluación preventiva con la Dra. Massiel.' },
    ],
  },
  {
    id: 'p-7',
    nombre: 'Mario Ccanto',
    tel: '+51 940 883 114',
    serviceId: 'anestesia',
    stageIndex: 1,
    hora: '',
    origin: 'WhatsApp Clara',
    nota: 'Consultó por tratamientos con anestesia sin dolor digital.',
    claraChat: [
      { sender: 'paciente', time: '13:18', text: '¿Cómo funciona la anestesia sin dolor que publican?' },
      { sender: 'clara', time: '13:18', text: 'Usamos un dispositivo digital que regula la presión suavemente. ¿Te agendo una evaluación?' },
    ],
  },
  {
    id: 'p-8',
    nombre: 'Lucía Paredes',
    tel: '+51 961 308 441',
    serviceId: 'bichectomia',
    stageIndex: 0,
    hora: '',
    origin: 'Sitio web',
    nota: 'Interesada en evaluación de estética orofacial.',
    claraChat: [
      { sender: 'paciente', time: 'Hoy', text: 'Quisiera información sobre bichectomía y evaluación previa.' },
    ],
  },
  {
    id: 'p-9',
    nombre: 'Diego Ramos',
    tel: '+51 984 512 904',
    serviceId: 'estetica',
    stageIndex: 5,
    hora: '',
    origin: 'Recepción',
    nota: 'Control de mantenimiento semestral tras diseño de sonrisa.',
    claraChat: [
      { sender: 'clara', time: 'Lun', text: 'Hola Diego, toca tu control de seguimiento de 6 meses en BelDent.' },
    ],
  },
];

export function buildSeedBelDentState(): BelDentCrmState {
  return {
    services: SEED_SERVICES.map((s) => ({ ...s })),
    patients: SEED_PATIENTS.map((p) => ({
      ...p,
      claraChat: p.claraChat.map((m) => ({ ...m })),
    })),
  };
}
