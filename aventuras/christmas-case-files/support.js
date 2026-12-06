const guides = {
  en: {
    title: 'Exam wording and strategies',
    instructions: 'Read the question in English, then look for evidence in the Spanish file. Give the number of details requested. A hint or explanation opens after an incorrect answer.',
    words: ['Who → a person','Where → a place','When → a date or time','Why → a reason','How many → a number','Give two details → two separate pieces of information','By what time → a deadline','According to → use the named source','Tap the exact phrase → select the words in the text','Complete → fill every blank','Which → select the matching option','What must they do? → give the required action'],
    strategies: 'Underline the question word. Check negatives and time markers, and read the full sentence around a matching word. For decisions, test every condition.',
  },
  ro: {
    title: 'Instrucțiuni și strategii pentru examen',
    instructions: 'Citește întrebarea în engleză, apoi caută dovezi în documentul în spaniolă. Dă numărul de detalii cerut. După un răspuns incorect, poți deschide un indiciu sau o explicație.',
    words: ['Who → Cine? (o persoană)','Where → Unde? (un loc)','When → Când? (o dată sau o oră)','Why → De ce? (un motiv)','How many → Câți? / Câte? (un număr)','Give two details → Dă două informații distincte','By what time → Până la ce oră?','According to → Conform sursei indicate','Tap the exact phrase → Atinge expresia exactă din text','Complete → Completează toate spațiile','Which → Care? Alege opțiunea potrivită','What must they do? → Ce trebuie să facă?'],
    strategies: 'Subliniază cuvântul interogativ. Fii atent la negații și la expresiile de timp. Citește toată propoziția în care ai găsit cuvântul căutat. Când iei o decizie, verifică fiecare condiție.',
  },
  sr: {
    title: 'Uputstva i strategije za ispit',
    instructions: 'Pročitaj pitanje na engleskom, pa potraži dokaz u tekstu na španskom. Navedi traženi broj detalja. Posle netačnog odgovora možeš da otvoriš nagoveštaj ili objašnjenje.',
    words: ['Who → Ko? (osoba)','Where → Gde? (mesto)','When → Kada? (datum ili vreme)','Why → Zašto? (razlog)','How many → Koliko? (broj)','Give two details → Navedi dva različita podatka','By what time → Do kada? (rok)','According to → Prema navedenom izvoru','Tap the exact phrase → Dodirni tačan izraz u tekstu','Complete → Popuni sva prazna polja','Which → Koji? Izaberi odgovarajuću opciju','What must they do? → Šta moraju da urade?'],
    strategies: 'Podvuci upitnu reč. Obrati pažnju na negacije i izraze za vreme. Pročitaj celu rečenicu u kojoj si našao traženu reč. Kada donosiš odluku, proveri svaki uslov.',
  },
};
export function supportHTML(language, open = false) {
  const guide = guides[language] || guides.en;
  return `<details class="language" ${open ? 'open' : ''} lang="${language === 'sr' ? 'sr-Latn' : language}">
    <summary>${guide.title}</summary>
    <p>${guide.instructions}</p>
    <dl>${guide.words.map(pair => {
      const [term, definition] = pair.split(' → ');
      return `<dt lang="en">${term}</dt><dd>${definition}</dd>`;
    }).join('')}</dl>
    <p>${guide.strategies}</p>
  </details>`;
}
