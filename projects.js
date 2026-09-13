/* =========================================================
   PROGETTI — l'unico file da modificare per aggiornare il portfolio
   =========================================================

   COME AGGIUNGERE UN PROGETTO
   Copia un blocco { ... } qui sotto, incollalo nella lista e cambia i valori.
   Le card e i pulsanti di filtro si generano da soli.

   CAMPI
     title        (obbligatorio) nome del progetto
     category     (obbligatorio) una chiave di CATEGORIES, oppure un array
                  di chiavi se il progetto ne tocca più di una:
                  category: ['branding', 'editorial']
     client       cliente o "Progetto personale"
     year         anno
     description  una riga di descrizione
     image        percorso immagine, es. "images/nome-file.jpg"
                  se lo lasci vuoto ("") compare un placeholder colorato
     link         URL di destinazione al clic (post Instagram, Behance…)
                  se lo lasci vuoto la card non è cliccabile
     wip          facoltativo: true segnala il progetto come "work in progress"
                  con un'etichetta in basso a destra sulla card
     zoom         facoltativo: ingrandisce l'immagine dentro la card.
                  1 = originale, 1.15 = +15%. Utile quando il soggetto
                  è piccolo o c'è troppo margine attorno.

   L'ordine della lista è l'ordine in cui appaiono sul sito.
   ========================================================= */

/* Etichette dei filtri. La chiave va usata nel campo "category". */
window.CATEGORIES = {
  branding:  'Branding',
  digital:   'Digital',
  editorial: 'Editorial',
  motion:    'Motion'
};

window.PROJECTS = [
  {
    title: 'Hitodama',
    category: 'branding',
    client: 'Progetto personale',
    year: '2025/2026',
    description: 'Hitodama, fuoco fatuo in giapponese, è il mio portfolio social per i progetti grafici.',
    image: 'images/hitodama.jpg',
    link: 'https://www.instagram.com/hitodamaa_/p/DVrIB9LDdUl/'
  },
  {
    title: 'SK!P',
    category: ['branding', 'editorial'],
    client: 'Progetto d\'esame LABA',
    year: 2026,
    description: 'Design e comunicazione dei profilattici SK!P per la fittizia Mulex S.p.A., sviluppati per l\'esame di Copywriting.',
    image: 'images/skip.png',
    link: 'https://www.instagram.com/hitodamaa_/p/DVtLecZiM5Z/'
  },
  {
    title: 'Garden State',
    category: 'branding',
    client: 'Progetto cliente',
    year: 2026,
    description: 'Identità visiva, logo e tipografia per la band indie rock bresciana Garden State, i miei primi veri clienti.',
    image: 'images/garden-state.png',
    zoom: 1.15,
    link: 'https://www.instagram.com/hitodamaa_/p/DVwosW-iKD9/'
  },
  {
    title: 'Zizzy',
    category: 'branding',
    client: 'Progetto personale',
    year: 2026,
    description: 'Una nuova brand identity per i miei canali social: dal logotipo a un\'icona che mi rappresenti al meglio.',
    image: 'images/zizzy.png',
    link: 'https://www.instagram.com/hitodamaa_/p/DWOiFrkjQ5P/'
  },
  {
    title: 'POKKET',
    wip: true,
    category: 'digital',
    client: 'Progetto d\'esame LABA',
    year: 2026,
    description: 'Un\'app per diffondere la cultura dei graffiti bresciani, rendendoli a portata di mano.',
    image: 'images/pokket.png',
    link: ''
  },
  {
    /* titolo ancora da definire */
    title: '[ ... ]',
    wip: true,
    category: 'motion',
    client: 'Progetto d\'esame LABA',
    year: 2026,
    description: 'Animazione in tecnica mista, realizzata per l\'esame di After Effects.',
    image: 'images/motion.png',
    link: ''
  }
];
