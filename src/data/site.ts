// Tutti i contenuti del sito in un solo posto.
// Fonte dei dati: sito attuale (pagine Home, Corsi, Chi siamo) al 04/12/2026.

export const site = {
  url: 'https://ginnasticascina.it',
  name: 'Ginnasticascina',
  legalName: 'A.S.D. Ginnastica Cascina',
  founded: 1992,
  phone: '+39 050 700022',
  phoneDisplay: '050 700022',
  email: 'ginnasticascina@gmail.com',
  address: {
    street: 'Viale Lombardia 1',
    postalCode: '56021',
    city: 'Cascina',
    province: 'PI',
    region: 'Toscana',
  },
  // Coordinate di Viale Lombardia (OpenStreetMap, livello via): da confrontare con la scheda Google
  geo: { lat: 43.66865, lng: 10.54315 },
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Viale+Lombardia+1+56021+Cascina+PI',
  iscrizioneUrl: 'https://www.cloud32.it/GES/pub/iscrisocio/232374/01',
  cf: '90008860505',
  piva: '01219400502',
  coach: 'Samuel Franco',
  safeguardingOfficer: 'Dott.ssa Ilaria Genovesi',
  social: [
    { nome: 'Instagram', url: 'https://www.instagram.com/ginnasticascina/' },
    { nome: 'Facebook', url: 'https://www.facebook.com/ginnastica.cascina' },
    { nome: 'YouTube', url: 'https://youtube.com/@ginnasticascina' },
  ],
  // Zone servite, per testi e dati strutturati (solo Pisa e dintorni)
  zone: ['Cascina', 'Pisa', 'San Giovanni alla Vena', 'Vicopisano', 'Calcinaia', 'Pontedera', 'San Miniato', 'Navacchio'],
};

export const nav = [
  { href: '/corsi/', label: 'Corsi' },
  { href: '/chi-siamo/', label: 'Chi siamo' },
  { href: '/iscrizioni/', label: 'Iscrizioni' },
  { href: '/contatti/', label: 'Contatti' },
];

// Orari di apertura (pagina Chi siamo). Sabato variabile, domenica chiuso.
export const orari = [
  { giorno: 'Lunedì', code: 'Monday', apre: '14:30', chiude: '21:30' },
  { giorno: 'Martedì', code: 'Tuesday', apre: '14:30', chiude: '20:00' },
  { giorno: 'Mercoledì', code: 'Wednesday', apre: '14:30', chiude: '21:30' },
  { giorno: 'Giovedì', code: 'Thursday', apre: '15:00', chiude: '20:00' },
  { giorno: 'Venerdì', code: 'Friday', apre: '14:30', chiude: '21:30' },
  { giorno: 'Sabato', code: 'Saturday', nota: 'Variabile' },
  { giorno: 'Domenica', code: 'Sunday', nota: 'Chiuso' },
] as const;

export type Corso = {
  slug: string;
  nome: string;
  breve: string; // una riga per card e menu
  intro: string; // paragrafo d'apertura della pagina
  cosa: string[]; // cosa si fa a lezione
  perChi: string;
  video: string; // nome dei file in /public/media/disc-<video>
  foto?: string; // file in src/assets/foto
  seoTitle: string;
  seoDesc: string;
};

export const corsi: Corso[] = [
  {
    slug: 'ginnastica-artistica',
    nome: 'Ginnastica artistica',
    breve: 'Forza, flessibilità ed eleganza su trave, parallele, volteggio e corpo libero.',
    intro:
      'La ginnastica artistica combina forza, flessibilità ed eleganza in esercizi acrobatici e coreografici sugli attrezzi. Da noi si allena con trave, parallele, volteggio e corpo libero, con un percorso che cresce insieme all’atleta.',
    cosa: [
      'Riscaldamento, mobilità e preparazione fisica specifica',
      'Elementi a corpo libero: capovolte, ruote, verticali, salti',
      'Lavoro agli attrezzi: trave, parallele, volteggio',
      'Progressioni sicure con tappeti, buche e assistenza dell’allenatore',
    ],
    perChi: 'Per chi parte da zero e per chi vuole arrivare alle gare.',
    video: 'artistica',
    foto: 'ginnastica-artistica-salto-gara',
    seoTitle: 'Ginnastica artistica a Cascina (Pisa)',
    seoDesc:
      'Corsi di ginnastica artistica a Cascina, vicino a Pisa: trave, parallele, volteggio e corpo libero. Prenota una lezione di prova gratuita.',
  },
  {
    slug: 'acrobatica',
    nome: 'Acrobatica',
    breve: 'Equilibrio, forza e coordinazione per evoluzioni spettacolari, da soli o in gruppo.',
    intro:
      'L’acrobatica unisce equilibrio, forza e coordinazione. Si impara a saltare, ruotare e atterrare in sicurezza, fino alle evoluzioni spettacolari in coppia o in gruppo.',
    cosa: [
      'Salti, rotazioni e atterraggi su tappeti e air track',
      'Verticali, ponti e lavoro di equilibrio',
      'Figure in coppia e in gruppo',
      'Preparazione fisica per esplosività e controllo',
    ],
    perChi: 'Per chi vuole imparare a saltare e girare in aria con la tecnica giusta.',
    video: 'acrobatica',
    foto: 'ginnastica-artistica-corpo-libero',
    seoTitle: 'Acrobatica a Cascina (Pisa)',
    seoDesc:
      'Corsi di acrobatica a Cascina, vicino a Pisa: salti, rotazioni, verticali e figure di gruppo in sicurezza. Prenota una lezione di prova gratuita.',
  },
  {
    slug: 'pole-dance',
    nome: 'Pole dance',
    breve: 'Danza e acrobazia sul palo: forza, flessibilità e controllo del corpo.',
    intro:
      'La pole dance è un allenamento completo che fonde danza e acrobazia su una pertica verticale. Migliora forza, flessibilità e controllo del corpo, lezione dopo lezione.',
    cosa: [
      'Prese, salite e rotazioni di base',
      'Figure in sospensione e capovolte',
      'Forza per braccia, spalle e core',
      'Flessibilità e coreografia',
    ],
    perChi: 'Per chi inizia da zero e per chi vuole portare le figure a un livello più alto.',
    video: 'pole',
    foto: 'pole-dance-palestra',
    seoTitle: 'Pole dance a Cascina (Pisa)',
    seoDesc:
      'Corsi di pole dance a Cascina, vicino a Pisa: forza, flessibilità e figure acrobatiche sul palo. Prenota una lezione di prova gratuita.',
  },
  {
    slug: 'danza-aerea',
    nome: 'Danza aerea',
    breve: 'Tessuti e cerchio sospesi: figure aeree che costruiscono forza e grazia.',
    intro:
      'La danza aerea usa lunghe stoffe sospese e il cerchio aereo per eseguire figure e movimenti in quota. Sviluppa forza e grazia, e insegna a muoversi sospesi con fiducia.',
    cosa: [
      'Salite e prese sui tessuti',
      'Figure statiche e dinamiche al cerchio aereo',
      'Cadute controllate e avvolgimenti',
      'Forza della presa, del core e flessibilità',
    ],
    perChi: 'Per chi vuole provare l’emozione di allenarsi sospeso, anche senza esperienza.',
    video: 'aerea',
    foto: 'danza-aerea-tessuti',
    seoTitle: 'Danza aerea, tessuti e cerchio a Cascina (Pisa)',
    seoDesc:
      'Corsi di danza aerea a Cascina, vicino a Pisa: tessuti aerei e cerchio. Forza, flessibilità e figure in sospensione. Prenota una lezione di prova gratuita.',
  },
  {
    slug: 'tricking',
    nome: 'Tricking',
    breve: 'Calci, salti e rotazioni che mescolano arti marziali, acrobatica e breaking.',
    intro:
      'Il tricking mescola calci delle arti marziali, salti acrobatici e rotazioni in sequenze fluide. Si allena sul tappeto, con progressioni che portano dai primi calci volanti alle combinazioni.',
    cosa: [
      'Calci e rotazioni di base',
      'Salti e capovolte su tappeti e air track',
      'Combinazioni e transizioni',
      'Esplosività, mobilità e atterraggi sicuri',
    ],
    perChi: 'Per chi ama i movimenti spettacolari e vuole impararli con metodo.',
    video: 'tricking',
    foto: 'tricking-calcio-volante',
    seoTitle: 'Tricking a Cascina (Pisa)',
    seoDesc:
      'Corsi di tricking a Cascina, vicino a Pisa: calci, salti e rotazioni tra arti marziali e acrobatica. Prenota una lezione di prova gratuita.',
  },
  {
    slug: 'calisthenics',
    nome: 'Calisthenics',
    breve: 'Allenamento a corpo libero: trazioni, verticali e controllo totale del peso del corpo.',
    intro:
      'Il calisthenics è allenamento a corpo libero: trazioni, piegamenti, verticali e figure di forza alla sbarra e agli anelli. Si diventa forti usando solo il proprio peso.',
    cosa: [
      'Trazioni, dip e piegamenti con progressioni',
      'Verticali e lavoro di equilibrio',
      'Sbarra, parallele e anelli',
      'Mobilità e preparazione per le figure statiche',
    ],
    perChi: 'Per chi vuole diventare forte a corpo libero, da principiante in su.',
    video: 'calisthenics',
    foto: 'calisthenics-trazioni',
    seoTitle: 'Calisthenics a Cascina (Pisa)',
    seoDesc:
      'Corsi di calisthenics a Cascina, vicino a Pisa: trazioni, verticali, sbarra e anelli a corpo libero. Prenota una lezione di prova gratuita.',
  },
];

// Recensioni Google (5/5) fornite da Federico il 04/12/2026. Testo fedele, solo spazi dopo la punteggiatura sistemati.
export const recensioni = [
  {
    autore: 'Simone B.',
    testo: 'Si respira l’amore per questa disciplina, ottimi insegnanti, nella palestra… bambini super soddisfatti!!! Bravi!',
  },
  {
    autore: 'Aaron Montero',
    testo:
      'Insegnanti molto preparati che riescono a far appassionare i ragazzi sempre di più a questo sport, ve la consiglio vivamente.',
  },
  { autore: 'Marco Masoni', testo: 'Attività multidisciplinare, ottima competenza.' },
  { autore: 'Gianluca Branchetti', testo: 'Bella palestra, istruttori giovani e competenti, costi nella norma.' },
];
export const recensioniUrl = 'https://www.google.com/maps/search/?api=1&query=Ginnasticascina+Viale+Lombardia+1+Cascina';

export const faq = [
  {
    q: 'Serve esperienza per iniziare?',
    a: 'No. Ogni corso ha percorsi per chi parte da zero: l’allenatore ti fa provare gli elementi base e ti indica il gruppo giusto.',
  },
  {
    q: 'Come funziona la lezione di prova?',
    a: 'Compili il modulo in fondo alla pagina, ti richiamiamo per fissare giorno e orario e vieni in palestra. La prima lezione è gratuita.',
  },
  {
    q: 'Cosa devo portare alla prova?',
    a: 'Abbigliamento comodo e aderente, una bottiglia d’acqua e un asciugamano. Si lavora a piedi nudi o con calzini antiscivolo.',
  },
  {
    q: 'Serve il certificato medico?',
    a: 'Per la prova no. Per iscriversi serve il certificato medico per attività sportiva non agonistica, o agonistica per chi partecipa alle gare.',
  },
  {
    q: 'Come mi iscrivo dopo la prova?',
    a: 'L’iscrizione si completa online sul modulo della società: trovi il collegamento nella pagina Iscrizioni.',
  },
  {
    q: 'Quali sono gli orari?',
    a: 'La palestra è aperta dal lunedì al venerdì il pomeriggio e la sera; il sabato gli orari variano. Gli orari dei singoli corsi te li diamo quando ti richiamiamo.',
  },
  {
    q: 'Come proteggete atleti e minori?',
    a: 'Abbiamo adottato un modello di safeguarding contro abusi, violenze e discriminazioni, con una responsabile dedicata. Trovi tutto nella pagina Safeguarding.',
  },
];
