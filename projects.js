/* =========================================================
   PROGETTI — l'unico file da modificare per aggiornare il portfolio
   =========================================================

   COME AGGIUNGERE UN PROGETTO
   Copia un blocco { ... } qui sotto, incollalo nella lista e cambia i valori.
   Le card e i pulsanti di filtro si generano da soli.

   CAMPI
     title        (obbligatorio) nome del progetto
     category     (obbligatorio) una delle chiavi definite in CATEGORIES
     client       cliente o "Progetto personale"
     year         anno
     description  una riga di descrizione
     image        percorso immagine, es. "images/nome-file.jpg"
                  se lo lasci vuoto ("") compare un placeholder colorato
     link         URL di destinazione al clic (post Instagram, Behance…)
                  se lo lasci vuoto la card non è cliccabile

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
    title: 'Progetto Uno',
    category: 'branding',
    client: 'Cliente',
    year: 2026,
    description: 'Una riga di descrizione da sostituire.',
    image: '',
    link: ''
  },
  {
    title: 'Progetto Due',
    category: 'digital',
    client: 'Cliente',
    year: 2026,
    description: 'Una riga di descrizione da sostituire.',
    image: '',
    link: ''
  },
  {
    title: 'Progetto Tre',
    category: 'editorial',
    client: 'Cliente',
    year: 2025,
    description: 'Una riga di descrizione da sostituire.',
    image: '',
    link: ''
  },
  {
    title: 'Progetto Quattro',
    category: 'motion',
    client: 'Cliente',
    year: 2025,
    description: 'Una riga di descrizione da sostituire.',
    image: '',
    link: ''
  },
  {
    title: 'Progetto Cinque',
    category: 'branding',
    client: 'Cliente',
    year: 2025,
    description: 'Una riga di descrizione da sostituire.',
    image: '',
    link: ''
  },
  {
    title: 'Progetto Sei',
    category: 'digital',
    client: 'Cliente',
    year: 2024,
    description: 'Una riga di descrizione da sostituire.',
    image: '',
    link: ''
  }
];
