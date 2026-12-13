const supportLanguages = [
  ['en','English'], ['sr-Latn','Srpski'], ['ro','Română']
];
let supportLanguage = 'en';

const supportDictionary = new Map(
  [bankSupport,lessonSupport,interfaceSupport].flatMap(source => pairs(source)).map(([key,sr,ro])=>[key,{'sr-Latn':sr,ro}])
);

function supportText(key,...parameters) {
  if (!key) return '';
  const text = supportDictionary.get(key)?.[supportLanguage] ?? key;
  return parameters.length ? text.replace(/\{(\d+)\}/g,(match,index)=>parameters[index] ?? match) : text;
}

// Formal Spanish forms with a distinct gloss in Serbian or Romanian.
const formalSupport = new Map(pairs(`
Espero que todos sus deseos se hagan realidad.|Nadam se da će vam se ispuniti sve želje.|Sper să vi se împlinească toate dorințele.
¡Que descanse mucho!|Nadam se da ćete se dobro odmoriti!|Sper să vă odihniți bine!
¡Que lo pase genial!|Lepo se provedite!|Să vă distrați!
Que se cumplan sus sueños.|Neka vam se ostvare snovi.|Să vi se împlinească visele.
Le deseo|Želim vam|Vă doresc
Espero que tenga|Nadam se da ćete imati|Sper să aveți
acordarse de mí|tome što mislite na mene|că vă gândiți la mine
pasar tiempo con usted|da provodim vreme s vama|să petrec timp cu dumneavoastră
escuchar sus historias|da slušam vaše priče|să vă ascult poveștile
salir a pasear con usted|da idem u šetnju s vama|să mă plimb cu dumneavoastră
hablar con usted|da razgovaram s vama|să vorbesc cu dumneavoastră
su sentido del humor|vaš smisao za humor|simțul dumneavoastră al umorului
jugar con usted|da se igram s vama|să mă joc cu dumneavoastră
escuchar música con usted|da slušam muziku s vama|să ascult muzică cu dumneavoastră
reírme con usted|da se smejem s vama|să râd cu dumneavoastră
aprender cosas nuevas con usted|da učim nove stvari s vama|să învăț lucruri noi cu dumneavoastră
me ha dado buenos consejos|dobio/dobila sam dobre savete od vas|mi-ați dat sfaturi bune
he aprendido mucho con usted|uz vas sam mnogo naučio/naučila|am învățat multe alături de dumneavoastră
me ha animado a mejorar|uz vaše ohrabrenje sam napredovao/napredovala|m-ați încurajat să progresez
me ha ayudado mucho|mnogo ste mi pomogli|m-ați ajutat mult
Gracias por todo este año.|Hvala vam na svemu ove godine.|Vă mulțumesc pentru tot ce ați făcut anul acesta.
`).map(([es,sr,ro])=>[es,{'sr-Latn':sr,ro}]));

const thanksForms = [
  ['always helping me','tome što mi uvek pomažete','că mă ajutați mereu'],
  ['listening to me','tome što me slušate','că mă ascultați'],
  ['looking after me','tome što brinete o meni','că aveți grijă de mine'],
  ['making me laugh','tome što me zasmejavate','că mă faceți să râd'],
  ['believing in me','tome što verujete u mene','că aveți încredere în mine'],
  ['encouraging me when I need it','tome što me ohrabrujete kada mi je potrebno','că mă încurajați când am nevoie'],
  ['sharing so many moments with me','tome što delite toliko trenutaka sa mnom','că ați împărtășit atâtea momente cu mine'],
  ['being there for me','tome što ste uz mene','că sunteți alături de mine'],
  ['telling me such funny stories','tome što mi pričate tako smešne priče','că îmi spuneți povești atât de amuzante']
];

function supportMeaning(row, card) {
  if (!row?.[1] || supportLanguage==='en') return row?.[1] ?? '';
  const formal = card?.register==='formal';
  const serbian = supportLanguage==='sr-Latn';
  const recipe = row[3];
  if (recipe?.subjectHelp) {
    return (serbian ? formal ? 'tome što mi pomažete ' : 'tome što mi pomažeš ' :
      formal ? 'că mă ajutați ' : 'că mă ajuți ') + supportText(recipe.subjectHelp);
  }
  if (recipe?.subjectWord) {
    return (serbian ? 'zanimljivoj nastavi · ' : 'pentru lecțiile interesante · ') + supportText(recipe.subjectWord);
  }
  if (recipe?.otherSubject) {
    return serbian ? (formal ? 'pomoći na vašim časovima' : 'pomoći na tvojim časovima') :
      (formal ? 'că mă ajutați la materia dumneavoastră' : 'că mă ajuți la materia ta');
  }
  if (recipe?.start) {
    const {start,part,connector,second}=recipe;
    const ending=supportMeaning(part,card);
    const starter=supportMeaning(start,card);
    if (start[0]==='Gracias por') {
      if (serbian) {
        const thanksPrefix=formal ? 'Hvala vam' : 'Hvala ti';
        return thanksPrefix+(ending.startsWith('tome što ') ? ' '+ending.slice(5) : ' na '+ending)+'.';
      }
      return (formal ? 'Vă mulțumesc ' : 'Îți mulțumesc ')+ending+'.';
    }
    const first=starter+' '+ending;
    if (!connector) return first+'.';
    const extra=supportMeaning(second,card);
    if (connector==='porque') return first+(serbian ? ' jer ' : ' pentru că ')+extra+'.';
    if (connector==='y') return first+(serbian ? ' i ' : ' și ')+extra+'.';
    if (connector==='pero') {
      return first+(serbian ? ', ali i ' : ', dar și ')+extra+'.';
    }
    const link = (serbian ? {también:'Takođe',además:'Pored toga,',después:'Posle toga'} :
      {también:'De asemenea,',además:'În plus,',después:'După aceea,'})[connector];
    if (serbian && start[0]==='Me gustaría') return first+'. '+link+' bih voleo/volela '+extra+'.';
    return first+'. '+link+' '+starter[0].toLocaleLowerCase(supportLanguage)+starter.slice(1)+' '+extra+'.';
  }
  if (formal) {
    const specialised=formalSupport.get(row[2] || row[0])?.[supportLanguage];
    if (specialised) return specialised;
    const thanksForm=thanksForms.find(([en])=>en===row[1]);
    if (thanksForm) return thanksForm[serbian ? 1 : 2];
  }
  const basic=supportText(row[1]);
  if (!formal && teacherThanks.some(item=>item[1]===row[1])) {
    return serbian ? basic.replace(/učite|objašnjavate|podstičete|pomažete|dajete|ohrabrujete/g, verb => ({
      učite:'učiš',objašnjavate:'objašnjavaš',podstičete:'podstičeš',pomažete:'pomažeš',dajete:'daješ',ohrabrujete:'ohrabruješ'
    })[verb]) : basic.replace(/învățați|explicați|încurajați|ajutați|dați|pregătiți/g,verb=>({
      învățați:'înveți',explicați:'explici',încurajați:'încurajezi',ajutați:'ajuți',dați:'dai',pregătiți:'pregătești'
    })[verb]);
  }
  return basic;
}
