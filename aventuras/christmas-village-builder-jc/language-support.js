// Glossary entries and activity directions follow the order in missions.js.
const support = (glossary, instructions) => ({ glossary, instructions });

export const languageSupport = {
  'sr-Latn': {
    name: 'Srpski (latinica)',
    help: 'Potrebna ti je pomoć?',
    review: 'Uporedi svoje odgovore s ponuđenom pomoći. Pokušaj ponovo ili nastavi uz tačne odgovore.',
    continue: 'Upotrebi tačne odgovore i nastavi',
    order: 'Poređaj reči pravilnim redom.',
    clear: 'Obriši redosled',
    postcard: 'Daj selu izmišljeno ime i napiši 3–4 rečenice na španskom. Opiši selo, navedi vreme jednog događaja i dodaj razlog ili pravilo. Klikni na Prepare postcard (PNG), pa na Download postcard (PNG). Priloži sliku zadatku u Teams-u i klikni na Turn in, čak i ako nisi završio/la sve misije.',
    missions: [
      support(['paljenje svetala','prijava','trg / slobodno mesto','dovoljno je da'], [
        'Poveži radionicu i nastup hora s mestom održavanja.',
        'Prepiši vreme početka radionice i vreme završetka nastupa hora. Upiši samo vreme, na primer 14:05.',
        'Pročitaj obaveštenje biblioteke. Upiši broj slobodnih mesta i izaberi rok za prijavu.',
        'Uporedi tekstove A i C. Izaberi događaj koji Noa može da prati od početka do kraja i upiši koliko minuta joj ostaje do polaska autobusa.',
        'Poređaj delove rečenice na španskom. Hor počinje u petnaest do pet.',
        'Prevedi obe cele rečenice na španski. Radionica počinje u pola četiri. Svetla su na trgu. Napiši vreme rečima.'
      ]),
      support(['od tog trenutka nadalje','prestati da','na otvorenom','sportski centar','do'], [
        'Izaberi englesko značenje izraza iz vremenske prognoze.',
        'Iz prognoze prepiši vreme početka jakog snega i vreme posle kojeg će sneg prestati. Upiši vreme kao 14:05.',
        'U obaveštenju B pronađi prostor koji se zatvara u 16:30 i prostor koji je zatvoren ceo dan.',
        'Uporedi A, B i C. Izaberi gde hor može da nastupi i šta taj prostor ima.',
        'Poređaj delove rečenice na španskom. Ako pada sneg, hor peva u sportskom centru.',
        'Napiši dve rečenice na španskom. Padaće sneg. Hor počinje u petnaest do pet.'
      ]),
      support(['sadrži','orašasti plodovi','gotovinom','više nema'], [
        'Pronađi cene tople čokolade i sendviča sa sirom. Upiši samo brojeve.',
        'Izaberi koji proizvod sadrži orašaste plodove i koji je sastojak naveden.',
        'Izaberi šta Vera može da naruči s obzirom na budžet i alergiju. Upiši ukupnu cenu u evrima.',
        'Pročitaj obaveštenje. Kako se plaća i od kada nema sendviča?',
        'Poređaj delove španske rečenice. Želim čaj i sendvič sa sirom.',
        'Napiši dve rečenice na španskom. Sendvič košta četiri evra. Biram čaj jer košta jedan evro.'
      ]),
      support(['prihvatilište','ćebe','mokar/mokra','suv/suva','kapija','ne prima se'], [
        'Iz obaveštenja saznaj šta treba doneti i u kakvom stanju to mora biti.',
        'Izaberi mesto prikupljanja i upiši vreme završetka, na primer 14:05.',
        'Uporedi B i C. Izaberi kapiju kroz koju Leo može da uđe i upiši vreme zatvaranja južne kapije.',
        'Uporedi A i C. Izaberi čije ćebe ispunjava uslove i upiši koliko minuta ostaje do kraja prikupljanja.',
        'Poređaj delove rečenice na španskom. Svi moraju da koriste glavnu stazu.',
        'Napiši dve rečenice na španskom. Ćebe mora biti suvo. Južna kapija je otvorena.'
      ]),
      support(['konačan','premešta se / odlaže se za drugi termin','umesto','autobusko stajalište','pre'], [
        'U konačnom programu pronađi gde se održava radionica, a gde nastupa hor.',
        'Pronađi novi dan za paljenje svetala i izaberi šta će se održati umesto toga ako opet padne sneg.',
        'Upiši vreme paljenja svetala i polaska poslednjeg autobusa u 24-časovnom formatu, na primer 14:05.',
        'Izračunaj najkasnije vreme dolaska na stajalište i koliko minuta ima od početka paljenja svetala do tog vremena.',
        'Poređaj delove rečenice na španskom. U nedelju na trgu ima svetala.',
        'Napiši dve rečenice na španskom. Hor peva u sportskom centru. Paljenje svetala počinje u šest.'
      ]),
      support(['kreativni ručni rad','ostati','samo'], [
        'Pročitaj šta vole Ciara i njen rođak.',
        'Izaberi događaj kojem mogu da prisustvuju od početka do kraja. Upiši koliko minuta mogu da slušaju hor.',
        'Napiši Ciari dve rečenice na španskom. Možeš da ideš na radionicu. Počinje u pola četiri.'
      ]),
      support(['pijaca / vašar','takmičenje','napravljeno kod kuće'], [
        'Upiši vreme otvaranja i zatvaranja pijace, na primer 14:05.',
        'Izaberi šta treba poneti i gde se takmičenje održava ako pada kiša.',
        'Napiši dve rečenice na španskom. Takmičenje je u pola četiri. Svi treba da donesu ukras napravljen kod kuće.'
      ])
    ]
  },
  ro: {
    name: 'Română',
    help: 'Ai nevoie de ajutor?',
    review: 'Compară răspunsurile tale cu indiciile. Încearcă din nou sau folosește răspunsurile-model ca să mergi mai departe.',
    continue: 'Folosește răspunsurile-model și continuă',
    order: 'Așază cuvintele în ordinea corectă.',
    clear: 'Șterge ordinea aleasă',
    postcard: 'Alege un nume inventat pentru sat și scrie 3–4 propoziții în spaniolă. Descrie satul, spune la ce oră are loc un eveniment și adaugă un motiv sau o regulă. Apasă Prepare postcard (PNG), apoi Download postcard (PNG). Atașează imaginea la tema din Teams și apasă Turn in, chiar dacă mai ai misiuni de făcut.',
    missions: [
      support(['aprinderea luminilor','înscriere','piață / loc disponibil','este suficient să'], [
        'Asociază atelierul și concertul corului cu locurile unde au loc.',
        'Copiază ora la care începe atelierul și ora la care se termină concertul corului. Scrie doar ora, de exemplu 14:05.',
        'Citește anunțul bibliotecii. Scrie câte locuri sunt disponibile și alege termenul de înscriere.',
        'Compară textele A și C. Alege evenimentul la care Noa poate rămâne de la început până la sfârșit și scrie câte minute mai are până pleacă autobuzul.',
        'Pune fragmentele în ordinea corectă în spaniolă. Concertul corului începe la cinci fără un sfert.',
        'Tradu ambele propoziții complete în spaniolă. Atelierul începe la trei și jumătate. Luminile sunt în piață. Scrie ora în cuvinte.'
      ]),
      support(['începând de la','a înceta să','în aer liber','centru sportiv','până la'], [
        'Alege sensul în engleză al fiecărei expresii din prognoză.',
        'Notează când începe ninsoarea puternică și după ce oră se oprește. Scrie orele ca în exemplul 14:05.',
        'În anunțul B, găsește locul care se închide la 16:30 și locul care este închis toată ziua.',
        'Compară A, B și C. Alege unde poate cânta corul și ce dotare are acel loc.',
        'Pune fragmentele în ordine în spaniolă. Dacă ninge, corul cântă în centrul sportiv.',
        'Scrie două propoziții în spaniolă. Va ninge. Concertul corului începe la cinci fără un sfert.'
      ]),
      support(['conține','fructe cu coajă lemnoasă','în numerar','nu mai sunt'], [
        'Găsește prețul ciocolatei calde și al sandvișului cu brânză. Scrie doar cifre.',
        'Alege produsul care conține fructe cu coajă lemnoasă și ingredientul menționat.',
        'Alege ce poate comanda Vera ținând cont de buget și de alergie. Scrie totalul în euro.',
        'Citește anunțul standului. Cum se plătește și de la ce oră nu mai sunt sandvișuri?',
        'Pune fragmentele în ordine în spaniolă. Vreau un ceai și un sandviș cu brânză.',
        'Scrie două propoziții în spaniolă. Sandvișul costă patru euro. Aleg ceaiul fiindcă costă un euro.'
      ]),
      support(['adăpost','pătură','ud/udă','uscat/uscată','poartă','nu se acceptă'], [
        'Află din anunț ce trebuie adus și în ce stare trebuie să fie obiectele.',
        'Alege locul de colectare și scrie ora la care se încheie, ca în exemplul 14:05.',
        'Compară B și C. Alege poarta pe unde poate intra Leo și scrie la ce oră se închide poarta de sud.',
        'Compară A și C. Alege a cui pătură poate fi acceptată și notează câte minute mai sunt până la sfârșitul colectării.',
        'Pune fragmentele în ordine în spaniolă. Toată lumea trebuie să folosească aleea principală.',
        'Scrie două propoziții în spaniolă. Pătura trebuie să fie uscată. Poarta de sud este deschisă.'
      ]),
      support(['final','se mută / se reprogramează','în loc de','stație de autobuz','înainte'], [
        'Găsește în programul final unde are loc atelierul și unde cântă corul.',
        'Alege noua zi pentru aprinderea luminilor și ce are loc în schimb dacă ninge din nou.',
        'Notează când se aprind luminile și când pleacă ultimul autobuz. Folosește formatul de 24 de ore, de exemplu 14:05.',
        'Calculează ora-limită pentru a ajunge în stație și câte minute trec de la aprinderea luminilor până atunci.',
        'Pune fragmentele în ordine în spaniolă. Duminică sunt lumini în piață.',
        'Scrie două propoziții în spaniolă. Corul cântă în centrul sportiv. Aprinderea luminilor începe la șase.'
      ]),
      support(['lucru manual','a rămâne','doar'], [
        'Citește ce le place Ciarei și vărului ei.',
        'Alege evenimentul la care pot sta de la început până la sfârșit. Scrie câte minute pot asculta corul.',
        'Scrie-i Ciarei două propoziții în spaniolă. Poți merge la atelier. Începe la trei și jumătate.'
      ]),
      support(['târg','concurs','făcut acasă'], [
        'Scrie orele de deschidere și închidere ale târgului, ca în exemplul 14:05.',
        'Alege ce trebuie adus și unde are loc concursul dacă plouă.',
        'Scrie două propoziții în spaniolă. Concursul are loc la trei și jumătate. Toată lumea trebuie să aducă o decorațiune făcută acasă.'
      ])
    ]
  }
};
