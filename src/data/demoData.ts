export const MEDIA = {
  esteticaHero: '/src/assets/images/estetica_hero_studio_1798133582797.jpg',
  esteticaFacial: '/src/assets/images/estetica_facial_ritual_1798133583486.jpg',
  esteticaKobido: '/src/assets/images/estetica_kobido_massage_1798136820752.jpg',
  esteticaBodyScrub: '/src/assets/images/estetica_body_scrub_1798136821057.jpg',
  esteticaProducts: '/src/assets/images/estetica_botanical_products_1798133584077.jpg',
  pizzeriaHero: '/src/assets/images/pizzeria_hero_oven_1798133584617.jpg',
  pizzeriaMargherita: '/src/assets/images/pizzeria_margherita_art_1798133582907.jpg',
  pizzeriaDiavola: '/src/assets/images/pizza_diavola_affumicata_1798136819347.jpg',
  pizzeriaGourmet: '/src/assets/images/pizzeria_gourmet_slice_1798133584567.jpg',
  pizzeriaTartufo: '/src/assets/images/pizza_bosco_tartufo_1798136820108.jpg',
  pizzeriaFrittiFocaccia: '/src/assets/images/pizzeria_fritti_focaccia_1798136820064.jpg',
  pizzeriaBirra: '/src/assets/images/pizzeria_birra_artigianale_1798136819631.jpg',
  materiaHero: '/src/assets/images/materia_hero_vase_1798139595574.jpg',
  materiaAtelier: '/src/assets/images/materia_atelier_slabs_1798139594546.jpg',
  materiaTavolino: '/src/assets/images/materia_col_tavolino_1798139593648.jpg',
  materiaLampada: '/src/assets/images/materia_col_lampada_1798139594083.jpg',
  materiaVassoio: '/src/assets/images/materia_col_vassoio_1798139596703.jpg',
} as const;

export type TreatmentCategory = 'Tutti' | 'Viso' | 'Corpo' | 'Skincare';

export interface Treatment {
  id: string;
  name: string;
  category: Exclude<TreatmentCategory, 'Tutti'>;
  durationMin: number;
  price: number;
  description: string;
  benefit: string;
  image: string;
}

export interface Specialist {
  id: string;
  name: string;
  role: string;
  specialty: string;
}

export interface BeautyAppointment {
  id: string;
  code: string;
  treatmentId: string;
  treatmentName: string;
  specialistName: string;
  dateISO: string; // YYYY-MM-DD
  time: string;
  durationMin: number;
  price: number;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  notes: string;
  remind24h: boolean;
  remind2h: boolean;
  reminderTone: 'cordiale' | 'essenziale';
  createdAt: string;
}

export const ESTETICA_TREATMENTS: Treatment[] = [
  {
    id: 'viso-illuminante',
    name: 'Rituale Viso Luce Botanica',
    category: 'Viso',
    durationMin: 60,
    price: 85,
    description:
      'Detersione enzimatica, massaggio drenante miofasciale e siero antiossidante alla vitamina C per ritrovare compattezza immediata.',
    benefit: 'Luminosità visibile dalla prima seduta',
    image: MEDIA.esteticaFacial,
  },
  {
    id: 'viso-kobido',
    name: 'Lifting Manuale Kobido',
    category: 'Viso',
    durationMin: 75,
    price: 110,
    description:
      'Tecnica giapponese profonda che distende le tensioni mandibolari, stimola il microcircolo e ridefinisce l’ovale del viso.',
    benefit: 'Effetto tensore naturale',
    image: MEDIA.esteticaKobido,
  },
  {
    id: 'corpo-scrub',
    name: 'Esfoliazione Sali & Burro di Karité',
    category: 'Corpo',
    durationMin: 45,
    price: 62,
    description:
      'Rinnovamento cutaneo completo con cristalli fini, olio extravergine e burro di karité caldo, seguito da impacco nutriente all’eucalipto.',
    benefit: 'Pelle setosa e uniforme',
    image: MEDIA.esteticaBodyScrub,
  },
  {
    id: 'skincare-consulenza',
    name: 'Analisi Pelle & Kit Sieri Botanici',
    category: 'Skincare',
    durationMin: 40,
    price: 65,
    description:
      'Valutazione della barriera cutanea con creazione della routine personalizzata e cofanetto prova di sieri e crema viso botanici.',
    benefit: 'Piano quotidiano chiaro e sostenibile',
    image: MEDIA.esteticaProducts,
  },
];

export const ESTETICA_SPECIALISTS: Specialist[] = [
  {
    id: 'elena',
    name: 'Elena Rossi',
    role: 'Facialist senior',
    specialty: 'Kobido e protocolli anti-age',
  },
  {
    id: 'giulia',
    name: 'Giulia Conti',
    role: 'Estetista olistica',
    specialty: 'Drenaggio corpo e rilassamento',
  },
  {
    id: 'marta',
    name: 'Marta Riva',
    role: 'Consulente skincare',
    specialty: 'Analisi cutanea e pelli sensibili',
  },
];

export const ESTETICA_TIME_SLOTS = [
  '09:30',
  '10:30',
  '11:30',
  '14:00',
  '15:15',
  '16:30',
  '17:45',
  '18:45',
];

export const ESTETICA_3D_SLIDES = [
  {
    id: 's1',
    step: '01',
    title: 'Lo studio in Brera',
    subtitle: 'Travertino chiaro, luce naturale e cabine acusticamente isolate per un’ora lontana dal ritmo della città.',
    meta: 'Via Brera 28, Milano · 4 cabine private',
    image: MEDIA.esteticaHero,
  },
  {
    id: 's2',
    step: '02',
    title: 'Manualità sartoriale',
    subtitle: 'Ogni protocollo viso nasce dall’ascolto della pelle: tecniche miofasciali, Kobido e drenaggio calibrati sul momento.',
    meta: 'Durate da 45 a 75 min · Diagnosi inclusa',
    image: MEDIA.esteticaFacial,
  },
  {
    id: 's3',
    step: '03',
    title: 'Formulazioni essenziali',
    subtitle: 'Sieri botanici concentrati, zero profumi sintetici e texture pensate per rispettare anche le barriere cutanee più reattive.',
    meta: 'Attivi vegetali · Testati dermatologicamente',
    image: MEDIA.esteticaProducts,
  },
];

// --- PIZZERIA DATA ---

export type PizzaCategory = 'Tutte' | 'Classiche' | 'Contemporanee' | 'Fritti & Focacce' | 'Bevande';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<PizzaCategory, 'Tutte'>;
  price: number;
  ingredients: string;
  note?: string;
  image: string;
  customizable?: boolean;
}

export interface DoughOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface ExtraTopping {
  id: string;
  label: string;
  price: number;
}

export interface CartEntry {
  key: string;
  item: MenuItem;
  qty: number;
  dough?: DoughOption;
  extras: ExtraTopping[];
}

export interface TableReservation {
  id: string;
  code: string;
  dateISO: string;
  time: string;
  guests: number;
  area: 'Sala forno' | 'Dehor';
  name: string;
  phone: string;
  notes: string;
  createdAt: string;
}

export const PIZZERIA_DOUGHS: DoughOption[] = [
  { id: 'classico', label: 'Classico 72h Tipo 1', priceDelta: 0 },
  { id: 'integrale', label: 'Integrale macinato a pietra', priceDelta: 1.5 },
  { id: 'gluten-free', label: 'Impasto senza glutine', priceDelta: 2.5 },
];

export const PIZZERIA_EXTRAS: ExtraTopping[] = [
  { id: 'burrata', label: 'Burrata pugliese fresca', price: 3.0 },
  { id: 'basilico', label: 'Olio DOP a crudo & basilico', price: 1.0 },
  { id: 'alici', label: 'Alici di Cetara', price: 3.5 },
  { id: 'tartufo', label: 'Scaglie di tartufo nero', price: 4.5 },
];

export const PIZZERIA_MENU: MenuItem[] = [
  {
    id: 'margherita-vivo',
    name: 'Margherita del Forno',
    category: 'Classiche',
    price: 9.5,
    ingredients: 'Pomodoro San Marzano DOP schiacciato a mano, fior di latte campano, basilico fresco, olio extravergine.',
    note: 'Vegetariana',
    image: MEDIA.pizzeriaMargherita,
    customizable: true,
  },
  {
    id: 'diavola-affumicata',
    name: 'Diavola Affumicata',
    category: 'Classiche',
    price: 12.0,
    ingredients: 'San Marzano DOP, provola affumicata, salame piccante artigianale croccante e fili di peperoncino.',
    note: 'Leggermente piccante',
    image: MEDIA.pizzeriaDiavola,
    customizable: true,
  },
  {
    id: 'mortadella-pistacchio',
    name: 'Mortadella, Burrata & Pistacchio',
    category: 'Contemporanee',
    price: 15.5,
    ingredients: 'Base fior di latte, mortadella artigianale IGP, cuore di burrata cremosa, granella di pistacchio e scorza di limone.',
    note: 'Piatto firma',
    image: MEDIA.pizzeriaGourmet,
    customizable: true,
  },
  {
    id: 'bosco-tartufo',
    name: 'Bosco & Tartufo',
    category: 'Contemporanee',
    price: 16.5,
    ingredients: 'Funghi porcini saltati al timo, mozzarella di bufala, scaglie di tartufo nero e pepe macinato fresco.',
    note: 'Stagionale',
    image: MEDIA.pizzeriaTartufo,
    customizable: true,
  },
  {
    id: 'fritti-focaccia-board',
    name: 'Supplì al Telefono & Focaccia al Sale',
    category: 'Fritti & Focacce',
    price: 9.0,
    ingredients: 'Due supplì romani croccanti al ragù con cuore filante e tranci di focaccia al rosmarino con sale di Cervia.',
    note: 'Degustazione calda',
    image: MEDIA.pizzeriaFrittiFocaccia,
    customizable: false,
  },
  {
    id: 'birra-pils',
    name: 'Pils Artigianale 33cl',
    category: 'Bevande',
    price: 5.5,
    ingredients: 'Birrificio indipendente piemontese, non filtrata, note erbacee fresche e finale asciutto.',
    note: 'Servita fredda',
    image: MEDIA.pizzeriaBirra,
    customizable: false,
  },
];

export const PIZZERIA_3D_SLIDES = [
  {
    id: 'p1',
    step: '01',
    title: 'Fuoco vivo a 485°C',
    subtitle: 'Forno artigianale in refrattario nero: cottura rapida da 70 secondi che sigilla i profumi senza asciugare la mollica.',
    meta: 'Legna di faggio certificata · Via Po 44, Torino',
    image: MEDIA.pizzeriaHero,
  },
  {
    id: 'p2',
    step: '02',
    title: 'Cornicione alveolato',
    subtitle: 'Settantadue ore di maturazione controllata con farina Tipo 1 e pochissimo lievito per una pizza leggera e digeribile.',
    meta: 'Idratazione 76% · Lievito madre vivo',
    image: MEDIA.pizzeriaMargherita,
  },
  {
    id: 'p3',
    step: '03',
    title: 'Materie prime a crudo',
    subtitle: 'Burrata pugliese appena aperta, mortadella tagliata fine e pistacchio tostato aggiunti fuori forno prima di servire.',
    meta: 'Filiera corta italiana · Stagionalità reale',
    image: MEDIA.pizzeriaGourmet,
  },
];

export const PIZZERIA_TABLE_SLOTS = ['19:00', '19:45', '20:30', '21:15', '22:00'];

export function formatEUR(amount: number): string {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
}

export function formatDateIT(dateISO: string): string {
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNextOpenDateISO(closedWeekday?: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + 1);
  while (closedWeekday !== undefined && dt.getDay() === closedWeekday) {
    dt.setDate(dt.getDate() + 1);
  }
  return toISODate(dt);
}
