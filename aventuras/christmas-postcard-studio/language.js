const pairs = text => text.trim().split('\n').map(line => line.trim().split('|'));
const recipients = [['family','Familiar','Relative'],['friend','Amigo/a','Friend'],['teacher','Profesor/a','Teacher'],['other','Otra persona especial','Someone special']];
const names = {
  family: pairs(`Mamá|Mum
    Papá|Dad
    Abuela|Grandma
    Abuelo|Grandad
    Hermana|Sister
    Hermano|Brother
    Tía|Aunt
    Tío|Uncle`),
  friend: pairs('Mi mejor amigo|My best friend\nMi mejor amiga|My best friend'),
  other: pairs('Mi persona favorita|My favourite person')
};
const titles = pairs('Sr.|Mr\nSra.|Ms / Mrs\nSrta.|Miss');
const subjects = pairs(`Matemáticas|Maths
  Inglés|English
  Irlandés|Irish
  Español|Spanish
  Francés|French
  Alemán|German
  Italiano|Italian
  Historia|History
  Geografía|Geography
  Ciencias|Science
  Biología|Biology
  Química|Chemistry
  Física|Physics
  Educación Física|PE
  Música|Music
  Arte|Art
  Tecnología|Technology
  Informática|Computer Science
  Estudios Empresariales|Business Studies
  Economía Doméstica|Home Economics
  Carpintería|Wood Technology
  Ingeniería|Engineering
  Dibujo Técnico|Graphics
  Religión|Religious Education
  Educación Cívica, Social y Política|CSPE
  Educación Social, Personal y para la Salud|SPHE`);
const greetings = pairs(`Hola|Hi
  Querido|Dear (masculine, warm)
  Querida|Dear (feminine, warm)
  Estimado|Dear (masculine, formal)
  Estimada|Dear (feminine, formal)`);
const closings = pairs(`Con cariño,|With love,
  Un abrazo,|A hug,
  Un abrazo fuerte,|A big hug,
  Muchos besos,|Lots of kisses,
  Mis mejores deseos,|Best wishes,
  Gracias por todo,|Thank you for everything,
  Un saludo,|Kind regards,
  Hasta pronto,|See you soon,
  Con mis mejores deseos,|With best wishes,
  Cuídate.|Take care.
  Cuídese.|Take care. (formal)`);
const wishes = pairs(`¡Feliz Navidad!|Merry Christmas!
  ¡Felices fiestas!|Happy holidays!
  ¡Feliz Año Nuevo!|Happy New Year!
  ¡Felices vacaciones!|Enjoy the holidays!
  ¡Mucha suerte en el próximo año!|Lots of luck in the coming year!
  ¡Que el próximo año esté lleno de alegría!|May next year be full of joy!
  ¡Que no falten las risas!|May there be plenty of laughter!
  ¡Salud y felicidad para el año que viene!|Health and happiness for the coming year!
  Espero que todos tus deseos se hagan realidad.|I hope all your wishes come true.|Espero que todos sus deseos se hagan realidad.
  ¡Que descanses mucho!|I hope you get lots of rest!|¡Que descanse mucho!
  ¡Que lo pases genial!|Have a great time!|¡Que lo pase genial!
  Que se cumplan tus sueños.|May your dreams come true.|Que se cumplan sus sueños.
  ¡Por otro año de buenos momentos!|Here's to another year of good times!
  ¡Un año nuevo lleno de buenas noticias!|A new year full of good news!`);
const wishThings = pairs(`mucha felicidad|lots of happiness
  mucha salud y alegría|good health and plenty of joy
  todo lo mejor|all the best
  mucha suerte|lots of luck
  unas felices fiestas|happy holidays
  unas vacaciones tranquilas|a peaceful holiday
  un año lleno de buenas noticias|a year full of good news
  un año lleno de amor y amistad|a year full of love and friendship
  unos días de descanso|a few days of rest`);
const wishHopes = pairs(`unas vacaciones estupendas|a wonderful holiday
  tiempo para descansar|time to rest
  muchos motivos para sonreír|lots of reasons to smile
  un comienzo de año genial|a great start to the year
  un invierno tranquilo|a peaceful winter
  muchos momentos felices|lots of happy moments`);

const thanks = pairs(`ayudarme siempre|always helping me
  escucharme|listening to me
  cuidarme|looking after me
  hacerme reír|making me laugh
  tener paciencia conmigo|being patient with me
  creer en mí|believing in me
  animarme cuando lo necesito|encouraging me when I need it
  compartir tantos momentos conmigo|sharing so many moments with me
  acordarte de mí|thinking of me|acordarse de mí
  darme buenos consejos|giving me good advice
  estar a mi lado|being there for me
  contarme historias tan divertidas|telling me such funny stories`);
const teacherThanks = pairs(`enseñarme tantas cosas|teaching me so many things
  hacer que las clases sean interesantes|making lessons interesting
  explicarme las cosas con calma|explaining things to me calmly
  animarme a participar|encouraging me to take part
  ayudarme a ganar confianza|helping me become more confident
  responder a mis preguntas|answering my questions
  darnos tiempo para practicar|giving us time to practise
  preparar actividades tan variadas|planning such varied activities
  animarme a seguir intentándolo|encouraging me to keep trying`);
const subjectNotes = {
  'Matemáticas': ['resolver problemas paso a paso','solving problems step by step'],
  'Inglés': ['comentar los personajes de un libro','discussing the characters in a book'],
  'Irlandés': ['hablar un poco más en irlandés','speaking a bit more Irish'],
  'Español': ['expresarme en español con más confianza','expressing myself more confidently in Spanish'],
  'Historia': ['entender cómo vivía la gente antes','understanding how people used to live'],
  'Geografía': ['interpretar mapas','reading maps'],
  'Ciencias': ['hacer experimentos en el laboratorio','doing experiments in the lab'],
  'Biología': ['entender cómo funciona el cuerpo','understanding how the body works'],
  'Química': ['entender las reacciones químicas','understanding chemical reactions'],
  'Física': ['entender cómo actúan las fuerzas','understanding how forces work'],
  'Educación Física': ['trabajar en equipo durante los partidos','working as a team during games'],
  'Música': ['seguir el ritmo','keeping to the beat'],
  'Arte': ['probar nuevas técnicas de dibujo','trying new drawing techniques'],
  'Tecnología': ['diseñar una solución para un problema','designing a solution to a problem'],
  'Informática': ['escribir mis primeros programas','writing my first programs'],
  'Estudios Empresariales': ['preparar un presupuesto','drawing up a budget'],
  'Economía Doméstica': ['preparar una comida sencilla','making a simple meal'],
  'Carpintería': ['medir y trabajar la madera','measuring and working with wood'],
  'Ingeniería': ['probar y mejorar un prototipo','testing and improving a prototype'],
  'Dibujo Técnico': ['dibujar objetos a escala','drawing objects to scale'],
  'Religión': ['conocer distintas tradiciones','learning about different traditions'],
  'Educación Cívica, Social y Política': ['entender cómo participar en mi comunidad','understanding how to take part in my community'],
  'Educación Social, Personal y para la Salud': ['escuchar otros puntos de vista','listening to other points of view']
};
for (const [es,en] of subjects.slice(4,7)) {
  subjectNotes[es] = [`atreverme a hablar en ${es.toLowerCase()}`, `plucking up the courage to speak ${en}`];
}
const affection = {
  family: pairs(`pasar tiempo contigo|spending time with you|pasar tiempo con usted
    cocinar en familia|cooking as a family
    escuchar tus historias|listening to your stories|escuchar sus historias
    salir a pasear contigo|going for walks with you|salir a pasear con usted
    recordar nuestras vacaciones|remembering our holidays
    compartir una comida en familia|sharing a family meal`),
  friend: pairs(`hablar contigo|talking to you|hablar con usted
    tu sentido del humor|your sense of humour|su sentido del humor
    jugar contigo|playing with you|jugar con usted
    escuchar música contigo|listening to music with you|escuchar música con usted
    reírme contigo|laughing with you|reírme con usted
    descubrir sitios nuevos juntos|discovering new places together`),
  teacher: pairs(`aprender cosas nuevas en clase|learning new things in class
    trabajar en proyectos de grupo|working on group projects
    descubrir nuevas formas de aprender|discovering new ways to learn
    aprender cosas nuevas contigo|learning new things with you|aprender cosas nuevas con usted
    participar en las actividades|taking part in the activities`),
  other: pairs(`pasar tiempo contigo|spending time with you|pasar tiempo con usted
    hablar contigo|talking to you|hablar con usted
    tu sentido del humor|your sense of humour|su sentido del humor
    recordar los buenos momentos|remembering the good times`)
};
const memories = {
  family: pairs(`hemos pasado buenos ratos en familia|we have had some good times as a family
    hemos cocinado muchas veces|we have cooked together many times
    me has dado buenos consejos|you have given me good advice|me ha dado buenos consejos`),
  friend: pairs(`hemos compartido muchas risas|we have shared a lot of laughs
    hemos descubierto música nueva|we have discovered new music
    hemos hecho un buen equipo|we have made a good team`),
  teacher: pairs(`he participado más en clase|I have taken part more in class
    he ganado confianza|I have become more confident
    he aprendido mucho contigo|I have learned a lot with you|he aprendido mucho con usted
    me has animado a mejorar|you have encouraged me to improve|me ha animado a mejorar`),
  other: []
};
const sharedMemories = pairs(`hemos compartido buenos momentos|we have shared good times
  me has ayudado mucho|you have helped me a lot|me ha ayudado mucho
  he aprendido algo nuevo|I have learned something new
  he disfrutado de nuestras conversaciones|I have enjoyed our conversations`);
const activities = {
  'Rest & home': pairs(`descansar un poco|rest a little
    dormir hasta tarde|sleep in
    quedarme en casa|stay at home
    tomar un chocolate caliente|have a hot chocolate
    pasar una tarde tranquila|have a quiet afternoon`),
  'Family & friends': pairs(`visitar a mis abuelos|visit my grandparents
    quedar con mis amigos|meet up with my friends
    comer con mi familia|have a meal with my family
    llamar a alguien especial|call someone special
    organizar una tarde de juegos|organise an afternoon of games`),
  'Travel & outdoors': pairs(`hacer un viaje corto|go on a short trip
    visitar otra ciudad|visit another town or city
    ir a la playa|go to the beach
    pasear por el parque|go for a walk in the park
    dar un paseo por el campo|go for a walk in the countryside
    ver las luces de la ciudad|see the city lights`),
  'Sports': pairs(`jugar al fútbol|play football
    salir a correr|go for a run
    montar en bici|ride my bike
    ir a la piscina|go to the swimming pool
    practicar mi deporte favorito|practise my favourite sport
    jugar un partido con mis amigos|play a match with my friends`),
  'Games, music & screens': pairs(`jugar a videojuegos|play video games
    probar un juego nuevo|try a new game
    escuchar música|listen to music
    crear una lista de canciones|make a playlist
    tocar un instrumento|play an instrument
    ver una película|watch a film
    empezar una serie nueva|start a new series
    ir al cine|go to the cinema`),
  'Cooking & celebrations': pairs(`hacer galletas|make biscuits
    preparar una pizza casera|make a homemade pizza
    aprender una receta nueva|learn a new recipe
    ayudar en la cocina|help in the kitchen
    celebrar el Año Nuevo|celebrate New Year
    decorar la casa|decorate the house
    preparar una comida especial|prepare a special meal`),
  'Reading, creativity & pets': pairs(`leer un libro|read a book
    empezar una novela|start a novel
    dibujar o pintar|draw or paint
    sacar fotos|take photos
    escribir una historia corta|write a short story
    hacer manualidades|do crafts
    jugar con mi mascota|play with my pet
    sacar a pasear al perro|walk the dog
    pasar tiempo con mi gato|spend time with my cat`)
};
const plans = pairs(`Voy a|I am going to
  Quiero|I want to
  Espero poder|I hope to be able to
  Me gustaría|I would like to
  Tengo ganas de|I am looking forward to`);
const reasons = pairs(`me ayuda a relajarme|it helps me relax
  me divierte mucho|I find it really fun
  me gusta estar al aire libre|I like being outdoors
  casi nunca tengo tiempo|I hardly ever have time
  quiero probar algo nuevo|I want to try something new
  quiero pasar más tiempo con mi familia|I want to spend more time with my family
  me apetece hacer algo diferente|I feel like doing something different
  quiero desconectar un poco|I want to switch off for a bit
  es una buena forma de pasar tiempo con mis amigos|it's a good way to spend time with my friends
  me gusta aprender cosas nuevas|I like learning new things`);
const connectors = pairs(`y|and
  también|also
  además|furthermore
  pero|but
  porque|because
  después|afterwards`);
const goals = pairs(`aprender cosas nuevas|learn new things
  mejorar mi español|improve my Spanish
  viajar más|travel more
  pasar más tiempo con mis amigos|spend more time with my friends
  practicar más deporte|play more sport
  hacer nuevos amigos|make new friends
  leer más|read more
  ahorrar para un viaje|save up for a trip
  aprender a cocinar algo nuevo|learn to cook something new
  cuidar mejor de mi mascota|take better care of my pet
  dedicar más tiempo a mis aficiones|spend more time on my hobbies
  atreverme a hablar más en clase|have the courage to speak up more in class
  probar un deporte nuevo|try a new sport
  visitar un sitio nuevo|visit somewhere new`);

const stageNames = [
  ['¿A quién escribes?', 'Recipient'], ['El saludo', 'Greeting'], ['Buenos deseos', 'Good wishes'],
  ['Algo personal', 'Something personal'], ['Mis vacaciones', 'My holidays'],
  ['El próximo año', 'Next year'], ['La despedida', 'Sign-off'],
  ['Revisa tu mensaje', 'Review'], ['Diseña tu postal', 'Design']
];

function toIng(english) {
  const firstSpace = english.indexOf(' ');
  const verb = firstSpace < 0 ? english : english.slice(0, firstSpace);
  const rest = firstSpace < 0 ? '' : english.slice(firstSpace);
  const forms = { run:'running', get:'getting', swim:'swimming', ride:'riding', have:'having', take:'taking',
    use:'using', organise:'organising', make:'making', write:'writing', save:'saving', give:'giving',
    spend:'spending', see:'seeing', try:'trying', practise:'practising', prepare:'preparing', celebrate:'celebrating',
    decorate:'decorating' };
  return (forms[verb] || verb + 'ing') + rest;
}

function makeSentence(start, part) {
  return [`${start[0]} ${part[0]}.`, `${start[1]} ${start[0] === 'Tengo ganas de' ? toIng(part[1]) : part[1]}.`,
    start[2] || part[2] ? `${start[2] || start[0]} ${part[2] || part[0]}.` : undefined, {start,part}];
}

function languageFor(card, stage) {
  if (stage === 2) {
    const groups = [
      { start:['Te deseo','I wish you','Le deseo'], parts:wishThings },
      { start:['Espero que tengas','I hope you have','Espero que tenga'], parts:wishHopes }
    ];
    return { groups, bank:[...wishes, makeSentence(groups[0].start,wishThings[0]), makeSentence(groups[1].start,wishHopes[0])] };
  }
  if (stage === 3) {
    const teacher = card.recipient === 'teacher';
    const subject = subjects[Number(card.subject)];
    const specific = teacher && card.subject !== '' && subject ? subjectNotes[subject[0]] : null;
    const subjectParts = specific ? [
      [`ayudarme a ${specific[0]}`, `helping me with ${specific[1]}`, null, {subjectHelp:specific[1]}],
      [`hacer que las clases de ${subject[0]} sean interesantes`, `making ${subject[1]} lessons interesting`, null, {subjectWord:subject[1]}]
    ] : teacher && card.subject === 'other' && card.otherSubject.trim() ?
      [[`ayudarme en clase de ${card.otherSubject.trim()}`, 'helping me with this subject in class', null, {otherSubject:true}]] : [];
    const thankParts = [...subjectParts, ...(teacher ? teacherThanks : []), ...thanks];
    const likes = affection[card.recipient];
    const year = [...memories[card.recipient], ...sharedMemories];
    const groups = [
      { start:['Gracias por','Thank you for'], parts:thankParts },
      { start:['Me encanta','I love'], parts:likes },
      { start:['Este año','This year'], parts:year },
      { start:['Siempre recordaré','I will always remember'], parts:pairs(`los buenos momentos|the good times
        nuestra primera conversación|our first conversation
        todo lo que he aprendido|everything I've learned
        las veces que nos hemos reído|the times we laughed together`) }
    ];
    return { groups, bank:[
      ...thankParts.slice(0, teacher ? 8 : 5).map(part => makeSentence(groups[0].start,part)),
      ...likes.slice(0,3).map(part => makeSentence(groups[1].start,part)),
      ...year.slice(0,3).map(part => makeSentence(groups[2].start,part)),
      ['Ha sido un buen año.','It has been a good year.'],
      ['Gracias por todo este año.','Thank you for everything this year.']
    ] };
  }
  if (stage === 4) {
    const all = Object.values(activities).flat();
    return {
      groups:plans.map(start => ({start, parts:all})),
      bank: [0,5,10,16,22,30,37,44].map((i,n) => makeSentence(plans[n % plans.length],all[i]))
    };
  }
  return {
    groups:[['Espero','I hope to'], ...plans.slice(1,4)].map(start => ({start, parts:goals})),
    bank:goals.slice(0,8).map((p,i) => makeSentence([['Espero','I hope to'],plans[1],plans[3]][i % 3],p))
  };
}
