// Datos reales verificados de Centro Odontológico BelDent (Huancayo, Perú)
export const PUBLIC_SITE_URL = 'https://jclabs-demos.duckdns.org/beldent/';

export const BELDENT_INFO = {
  name: 'Centro Odontológico BelDent',
  shortName: 'BelDent',
  tagline: 'Alta Estética Dental y Orofacial',
  doctor: 'Dra. Massiel Beltrán Z.',
  city: 'Huancayo',
  district: 'Chilca, Huancayo 12126',
  addressShort: 'Jr. Tarapacá 668',
  addressReference: '(entre Junín y Libertad)',
  addressFull: 'Jr. Tarapacá 668 (entre Junín y Libertad), Chilca, Huancayo 12126',
  scheduleShort: 'L–D 9am–8pm',
  scheduleFull: 'Lunes a Domingo, 9:00 a.m. – 8:00 p.m.',
  phoneDisplay: '+51 981 757 576',
  phoneHref: 'tel:+51981757576',
  whatsappClaraNumber: '51922374142',
  whatsappClaraDisplay: '+51 922 374 142',
  whatsappClaraUrl:
    'https://wa.me/51922374142?text=Hola%20Clara%2C%20quiero%20reservar%20una%20cita%20en%20BelDent.',
  whatsappNote:
    'Se abrirá WhatsApp con tu mensaje listo — toca Enviar para hablar con Clara.',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=BelDent+Jr.+Tarapac%C3%A1+668+Chilca+Huancayo',
  instagramHandle: '@bel_dent_centroodontologico',
  googleRating: '4.8',
  googleReviewsCount: 9,
  assets: {
    logo: './img/logo-beldent.png',
    heroRecepcion: './img/hero-recepcion.jpg',
    consulta: './img/beldent-consulta.jpg',
    anestesia: './img/beldent-anestesia.jpg',
    kids: './img/beldent-kids.jpg',
    pediatria: './img/beldent-pediatria.jpg',
    og: './img/beldent-og.jpg',
  },
} as const;

export function buildClaraWhatsAppUrl(message: string): string {
  return `https://wa.me/${BELDENT_INFO.whatsappClaraNumber}?text=${encodeURIComponent(message)}`;
}
