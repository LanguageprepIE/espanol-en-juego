import { expandMission } from './expansion.js?v=2';

const choice = (skill, prompt, options, answer, hint, explain, type = 'choice') =>
  ({ type, skill, prompt, options, answer, hint, explain });
const multi = (skill, prompt, options, answer, hint, explain) =>
  choice(skill, prompt, options, answer, hint, explain, 'multi');
const order = (skill, prompt, options, answer, hint, explain) =>
  choice(skill, prompt, options, answer, hint, explain, 'order');
const blanks = (skill, prompt, pattern, banks, answer, hint, explain) =>
  ({ type: 'blanks', skill, prompt, pattern, banks, answer, hint, explain });
const typed = (skill, prompt, pattern, answer, hint, explain) =>
  ({ ...blanks(skill, prompt, pattern, [], answer, hint, explain), type: 'typed' });
const match = (skill, prompt, pairs, hint, explain) =>
  ({ type: 'match', skill, prompt, pairs, answer: pairs.map(pair => pair[1]), hint, explain });
const visual = (label, icon) => ({ label, icon });
const easy = { title: 'Christmas Helper', label: 'Easy' };
const challenge = { title: 'Royal Agent', label: 'Challenge' };

export const levels = { easy, challenge };
export const skills = {
  vocab: ['Vocabulary', 'Match a picture to a full Spanish phrase, then cover the phrase and retrieve the verb.'],
  details: ['Reading for details', 'Underline who, where and when. If two details are requested, check both against the text.'],
  likes: ['Likes and preferences', 'Try one sentence with a single thing or an action and one with plural things.'],
  time: ['Times and sequence', 'Write an event beside each time. Practise a la una, a las ocho and the next hour with menos cuarto.'],
  reflexive: ['Reflexive verbs', 'Rewrite a sentence from yo to él or ella. Check both the pronoun and the verb.'],
  stem: ['O → UE', 'Compare acostarse with me acuesto and se acuesta. Say the stem out loud before adding the ending.'],
  verbs: ['Present-tense verbs', 'Build two short sentences, one with yo and one with él or ella. Check hago/hace, pongo/pone and doy/da.'],
  obligation: ['Obligation', 'Follow hay que or tiene que with an infinitive, then check whether the sentence names a person.'],
  writing: ['Building sentences', 'Read your sentence once for meaning and once for the verb. Link related details with y, pero or porque.'],
};

const originalMissions = [
  {
    title: 'El almacén de los Reyes', en: 'The royal warehouse', icon: 'gift', person: 'Samira',
    line: 'Tenemos una guitarra en la caja de los balones. Hoy las cajas también están despistadas.',
    payoff: '¡Etiqueta correcta! Ya podemos cargar el primer regalo.',
    culture: 'Las cartas a los Reyes suelen incluir deseos para el 6 de enero. In Ireland, letters to Santa are a familiar tradition. Families celebrate in different ways.',
    glossary: [['el almacén','warehouse (m.)'],['la etiqueta','label (f.)'],['el balón','ball (m.)'],['la guitarra','guitar (f.)'],['los videojuegos','video games (m. pl.)'],['dibujar','to draw (inf.)'],['tocar (la guitarra)','to play (the guitar) (inf.)'],['jugar','to play (inf.)']],
    easy: {
      sources: [{ title: 'Etiquetas', lines: ['Lía · Me gusta tocar la guitarra.', 'Hugo · Me gusta jugar al fútbol.', 'Iris · Me gusta dibujar.'] }],
      tasks: [
        match('vocab','Match the three gift pictures to their Spanish labels.',[[visual('Musical instrument','guitar'),'la guitarra'],[visual('Sports ball','ball'),'el balón'],[visual('Drawing materials','pencil'),'los lápices']], 'Look at the shape of the instrument and the stripes on the pencils.', 'La guitarra is the guitar, el balón is the ball and los lápices are the pencils.'),
        choice('details','Put Iris’s present on the packing table.',[visual('la guitarra','guitar'),visual('el balón','ball'),visual('los lápices','pencil')],2,'Find Iris’s line on the labels.', 'Iris says me gusta dibujar. Dibujar means to draw, so choose the drawing materials.'),
        blanks('likes','Fix Lía’s label.', 'Me | tocar la guitarra.',[['gustan','gusta','gusto']],['gusta'],'Look at the word immediately after the gap. Is it an action?', 'Tocar is an infinitive. Use me gusta before an action.'),
        choice('details','Which label has the evidence for the football?', ['Me gusta tocar la guitarra.','Me gusta dibujar.','Me gusta jugar al fútbol.'],2,'Look for fútbol on Hugo’s label.', 'Jugar al fútbol means to play football. That is the evidence for el balón.'),
      ],
    },
    challenge: {
      sources: [{ title: 'Perfiles para las cajas', lines: ['Lía · Me gusta tocar la guitarra. No me gustan los deportes. En casa escucho música con mi hermana.', 'Hugo · Me gustan los deportes. Juego al fútbol, pero no me gustan los videojuegos. También me gusta dibujar.', 'Iris · Me gustan los videojuegos y los deportes, pero mi actividad favorita es dibujar.'] }],
      tasks: [
        match('details','Assign one gift to each person. Use Iris’s favourite activity to break the tie.', [['Lía','la guitarra'],['Hugo','el balón'],['Iris','los lápices']], 'Look for actividad favorita on the third profile. Match the other gifts using the interests or actions.', 'Lía plays guitar, Hugo plays football, and although Iris likes two other things, her favourite activity is drawing.'),
        multi('details','Select the two lines that support sending Hugo a ball instead of a video game.', ['Me gusta dibujar.','Juego al fútbol.','No me gustan los videojuegos.','En casa escucho música.'],[1,2],'Find one positive reason for the ball and one reason to rule out the game.', 'Juego al fútbol supports the ball. No me gustan los videojuegos rules out the controller.'),
        typed('likes','Complete both labels with the correct form of gustar.', 'Me | los deportes.\nMe | dibujar.', ['gustan','gusta'],'Find the plural noun and the infinitive.', 'Los deportes is plural → gustan. Dibujar is an infinitive → gusta.'),
        order('writing','Build a reason for Iris’s gift.', ['porque','Elijo','su actividad favorita','los lápices','es dibujar.'],[1,3,0,2,4],'Begin with your decision. Porque introduces the reason.', 'Elijo los lápices porque su actividad favorita es dibujar.'),
      ],
    },
  },
  {
    title: '¿Dónde están los regalos?', en: 'Where are the presents?', icon: 'home', person: 'Nico',
    line: 'Dejo una nota para recordar dónde están. ¡Ahora no encuentro la nota!',
    payoff: '¡Encontrado! Nico apunta el lugar en la caja, por si acaso.',
    culture: 'En el salón hay un belén. Some families and towns put up a Nativity scene. You may recognise similar displays from Ireland.',
    glossary: [['la cocina','kitchen (f.)'],['el salón','living room (m.)'],['el dormitorio','bedroom (m.)'],['el jardín','garden (m.)'],['el belén','Nativity scene (m.)'],['debajo de','under'],['al lado de','next to'],['la silla','chair (f.)'],['el armario','wardrobe (m.)']],
    easy: {
      sources: [{ title: 'Nota de Nico', lines: ['La caja pequeña está en el dormitorio. Está al lado de la cama.'] }],
      tasks: [
        match('vocab','Give the rooms their Spanish labels.',[[visual('Room with an oven','kitchen'),'la cocina'],[visual('Room with a bed','bed'),'el dormitorio'],[visual('Room with a sofa','sofa'),'el salón']],'Use the objects in each picture to identify the room.', 'Cocina = kitchen, dormitorio = bedroom, salón = living room.'),
        choice('details','Open the room mentioned in Nico’s note.',[visual('la cocina','kitchen'),visual('el salón','sofa'),visual('el dormitorio','bed'),visual('el jardín','garden')],2,'Look for the room after en el.', 'Está en el dormitorio means it is in the bedroom.', 'room'),
        blanks('vocab','Mark the exact spot on the label.', 'La caja está | la cama.',[['debajo de','al lado de','encima de']],['al lado de'],'Which phrase means next to?','Al lado de means next to. Debajo de is under and encima de is on top of.'),
        order('writing','Send Samira the room label.', ['en el dormitorio.','La caja','está'],[1,2,0],'Start with the item, then use está to say where it is.','La caja está en el dormitorio. Use está to give a location.'),
      ],
    },
    challenge: {
      sources: [{ title: 'Mensajes de Nico y Samira', lines: ['Nico · Hay una caja roja en la cocina, debajo de una silla. En el salón también hay una caja roja, al lado del belén.', 'Samira · Busca la caja roja con una estrella. La caja que está junto al belén tiene un círculo. La caja con la estrella no está en la cocina.'] },
        { title: 'Plano de inspección', lines: ['Dormitorio · Caja roja con una estrella, al lado del armario.', 'Jardín · Caja azul con una estrella, debajo de una silla.'] }],
      tasks: [
        choice('details','Search the only room that meets all the conditions.', [visual('la cocina','kitchen'),visual('el salón','sofa'),visual('el jardín','garden'),visual('el dormitorio','bed')],3,'Rule out the rooms with the wrong colour or the wrong mark.','The kitchen is excluded in the message, the living-room parcel has a circle, and the garden parcel is blue. The bedroom has the red box with a star.','room'),
        multi('details','Select the two details that rule out the garden and the living room.', ['La caja del jardín es azul.','La caja del salón tiene un círculo.','Hay una silla en el jardín.','El dormitorio tiene un armario.'],[0,1],'Find what is wrong with the parcel in each room.','The garden parcel is blue and the living-room parcel has the wrong mark. Furniture does not rule either out.'),
        blanks('writing','Write the location on the label.', 'La caja con la estrella está | |.', [['en el dormitorio','en el salón'],['debajo de la silla','al lado del armario']],['en el dormitorio','al lado del armario'],'Use the inspection plan to combine one room and one nearby object.','The only red starred box is in the bedroom next to the wardrobe: en el dormitorio, al lado del armario.'),
      ],
    },
  },
  {
    title: 'Un ayudante muy despistado', en: 'A very forgetful helper', icon: 'clock', person: 'Nico',
    line: '¡Tengo el pijama debajo del abrigo! Necesito un horario.',
    payoff: 'Horario arreglado. Nico ya lleva el abrigo encima del pijama. Es un comienzo.',
    glossary: [['levantarse','to get up (inf.)'],['ducharse','to shower (inf.)'],['vestirse','to get dressed (inf.)'],['acostarse','to go to bed (inf.)'],['volver','to return (inf.)'],['primero','first'],['luego','then'],['y media','half past'],['menos cuarto','quarter to'],['el abrigo','coat (m.)']],
    easy: {
      sources: [{ title: 'El horario de Nico', lines: ['7:00 · levantarse', '7:30 · ducharse', '8:00 · vestirse', '22:00 · acostarse'] }],
      tasks: [
        order('time','Tap the picture cards in the order shown in Nico’s timetable.',[visual('Get dressed','coat'),visual('Go to bed','bed'),visual('Get up','sun'),visual('Shower','shower')],[2,3,0,1],'Start with the first event in the timetable, not the first card.', 'The times give this order: get up, shower, get dressed, go to bed.'),
        match('time','Match the time phrases to the times on the schedule.',[['a las siete','7:00'],['a las siete y media','7:30'],['a las ocho','8:00']],'Y media adds thirty minutes to the hour.','A las siete is 7:00, a las siete y media is 7:30 and a las ocho is 8:00.'),
        blanks('reflexive','Nico speaks. Then Samira talks about him. Fill the pronouns.', 'Yo | ducho.\nNico | ducha.', [['se','me','te'],['me','te','se']],['me','se'],'Which speaker is talking about himself?','Yo takes me and Nico, one other person, takes se. Notice ducho → ducha as well.'),
        blanks('stem','Finish Nico’s bedtime entry.', 'Nico se | a las diez de la noche.',[['acosto','acuesta','acosta']],['acuesta'],'Compare the model yo me acuesto with Nico se ___.','Acostarse changes o to ue here. For Nico use se and the -a ending: se acuesta.'),
      ],
    },
    challenge: {
      sources: [{ title: 'Mensajes de Nico', lines: ['A las siete menos cuarto me levanto. Luego me ducho y a las siete y media me visto.', 'Hoy vuelvo a las ocho de la tarde. Después me acuesto a las diez.'] },
        { title: 'Nota de ayuda', lines: ['vestirse · yo me visto → Nico se viste. Keep this note handy.'] }],
      tasks: [
        match('time','Rebuild the timetable. The return is in the evening.',[['Levantarse','6:45'],['Vestirse','7:30'],['Volver','20:00'],['Acostarse','22:00']],'Menos cuarto means 15 minutes before the hour named; de la tarde signals evening here.','A las siete menos cuarto is 6:45, y media is 7:30, a las ocho de la tarde is 20:00, and bedtime after that is 22:00.'),
        typed('reflexive','Correct the entry about Nico. Change me ducho to third person.', 'Nico | | luego.', ['se','ducha'],'The original me ducho describes yo. Which pronoun and ending go with Nico?', 'Nico se ducha. Use se for Nico and -a for the third-person singular of ducharse.'),
        blanks('reflexive','Fix the clerk’s typo. The model stays available.', 'Nico | las siete y media.',[['me visto a','se vesta a','se viste a']],['se viste a'],'The model shows the whole expression for Nico.', 'Vestirse uses e → i in this form: se viste. The subject Nico requires se.'),
        typed('stem','Correct Nico se acosta a las diez.', 'Nico se | a las diez.', ['acuesta'],'Think of the vowel sound in me acuesto. Keep it when you speak about Nico.','Acostarse uses o → ue here. Keep the change and use the third-person ending -a: se acuesta.'),
      ],
      bonus: {
        sources: [{title:'Cambio de turno',lines:['Nico · Yo vuelvo al almacén a la una menos cuarto.', 'Samira · Escribe la nota sobre Nico, con la hora en cifras.']}],
        tasks: [typed('stem','Write the form and the digital time.', 'Nico | a las |.', [['vuelve'],['12:45','12.45']], 'Keep ue in the third person of volver. Una menos cuarto means a quarter before one.','Nico vuelve at 12:45. Volver changes o → ue in vuelve.')],
      },
    },
  },
  {
    title: 'Las cartas mezcladas', en: 'The mixed-up letters', icon: 'letter', person: 'Baltasar',
    line: 'Leo tres cartas a la vez. Resultado: un gato quiere una guitarra. Algo no cuadra.',
    payoff: 'Las cartas ya tienen destinatario. El gato mantiene su versión.',
    culture: 'Estas cartas son ficticias. En España, muchos niños escriben cartas a los Reyes antes de la cabalgata. The letters here contain everything you need to solve the task.',
    glossary: [['la carta','letter (f.)'],['la hermana','sister (f.)'],['el hermano','brother (m.)'],['el gato','cat (m.)'],['el perro','dog (m.)'],['la asignatura','school subject (f.)'],['el pelo rizado','curly hair (m.)'],['tranquilo/a','quiet'],['divertido/a','funny']],
    easy: {
      sources: [{ title: 'Carta de Vega', lines: ['Tengo una hermana y un gato negro. Me gusta dibujar. Quiero lápices.'] },
        { title: 'Carta de Dani', lines: ['Tengo un hermano y un perro pequeño. Me gusta la música. Quiero una guitarra.'] }],
      tasks: [
        match('details','Match each letter to its present.',[['Vega','los lápices'],['Dani','la guitarra']], 'Look after quiero in each letter.','Vega wants lápices and Dani wants una guitarra.'),
        choice('details','Who has a small dog?', ['Vega','Dani','Both'],1,'Find perro. Check the adjective that follows it.','Dani says tengo un hermano y un perro pequeño.'),
        multi('details','Choose the two correct details about Vega’s pet.', ['It is a dog.','It is a cat.','It is small.','It is black.'],[1,3],'Return to Vega’s letter and find the short phrase about the pet.','Un gato negro has two details: the animal is a cat and it is black.'),
      ],
    },
    challenge: {
      sources: [{ title: 'Carta de Vega', lines: ['Soy tranquila y tengo el pelo rizado. Mi hermana es muy divertida. Tenemos un gato negro. En el colegio me gusta la historia, pero en mi tiempo libre dibujo. Quiero lápices para dibujar con mi hermana.'] },
        { title: 'Carta de Dani', lines: ['Soy divertido y tengo el pelo corto. Mi hermano es tranquilo. Tenemos un perro pequeño. Me gustan las matemáticas y la música. Quiero una guitarra para tocar con mi hermano.'] }],
      tasks: [
        match('details','Match the two damaged labels using the letters.', [['El regalo para la persona que dibuja con su hermana','los lápices'],['El regalo para la persona que toca con su hermano','la guitarra']], 'Check both the activity and the family member on each label.','Vega wants pencils for drawing with her sister. Dani wants a guitar to play with his brother.'),
        multi('details','Select three details that describe Vega herself or her interests.', ['She is quiet.','She is funny.','She has curly hair.','She likes history.','She likes maths.'],[0,2,3],'Check who is described in the first two sentences, then look for the school subject.', 'Soy tranquila and tengo el pelo rizado are about Vega. Me gusta la historia gives her subject. Divertida describes her sister.'),
        order('writing','Rebuild Dani’s justification from the letter.', ['para tocar','una guitarra','con mi hermano.','Quiero'],[3,1,0,2],'Start with what Dani wants, then say why and with whom.','Quiero una guitarra para tocar con mi hermano.'),
      ],
    },
  },
  {
    title: '¡Hay mucho que hacer!', en: 'There’s a lot to do!', icon: 'list', person: 'Samira',
    line: 'El gato ya se sienta a la mesa. Dice que supervisa.',
    payoff: 'Tareas listas. El gato agradece vuestra colaboración con un bostezo.',
    culture: 'En la cocina hay un roscón de Reyes. Es un dulce en forma de anillo, típico de estas fechas. En este almacén, la única norma es poner la mesa primero.',
    glossary: [['poner la mesa','to set the table (inf.)'],['hacer la cama','to make the bed (inf.)'],['sacar la basura','to take out the rubbish (inf.)'],['dar de comer al gato','to feed the cat (inf.)'],['planchar la ropa','to iron the clothes (inf.)'],['preparar','to prepare (inf.)'],['el roscón','ring-shaped sweet bread (m.)'],['hay que + infinitivo','it is necessary to / someone needs to'],['tener que + infinitivo','to have to']],
    easy: {
      sources: [{ title: 'Tablón de tareas', lines: ['Nico tiene que poner la mesa. Melchor tiene que sacar la basura. Samira tiene que dar de comer al gato.'] }],
      tasks: [
        match('vocab','Match the job pictures to the work orders.',[[visual('Place setting','plate'),'poner la mesa'],[visual('Food bowl','bowl'),'dar de comer al gato'],[visual('Rubbish bag','bin'),'sacar la basura']],'Look for the object in each phrase: mesa, gato, basura.','Poner la mesa = set the table. Dar de comer al gato = feed the cat. Sacar la basura = take out the rubbish.'),
        blanks('obligation','Complete the order for Nico.', 'Nico tiene que | la mesa.',[['pone','poner','pongo']],['poner'],'After tiene que, choose an infinitive.','Use poner after tiene que. Pone and pongo are already conjugated.'),
        blanks('verbs','Samira explains what she does.', 'Yo | de comer al gato.',[['da','doy','dan']],['doy'],'Which form belongs with yo?', 'Dar is irregular. Yo doy, Nico da.'),
        order('obligation','Put the general notice back together.', ['sacar','Hay que','la basura.'],[1,0,2],'The notice gives a general rule. Start with Hay que.','Hay que sacar la basura means the rubbish needs to be taken out.'),
      ],
    },
    challenge: {
      sources: [{ title: 'Reparto de tareas', lines: ['Nico · Pongo la mesa. Después preparo las cajas.', 'Melchor · Hago la cama para el ayudante. Después saco la basura.', 'Samira · Doy de comer al gato. Después plancho la ropa.'] },
        {title:'Aviso de última hora',lines:['Nico prepara las cajas. Melchor pone la mesa también. Samira da de comer al gato como siempre.'] }],
      tasks: [
        match('details','Assign the updated jobs. Use the last-minute notice when a job changes.',[['Poner la mesa','Melchor'],['Preparar las cajas','Nico'],['Dar de comer al gato','Samira']],'Compare the table duty in the two documents.', 'The update moves the table duty to Melchor. Nico still prepares boxes and Samira feeds the cat.'),
        typed('verbs','Write what the team does. Use the verbs in brackets.', 'Melchor | la cama (hacer).\nNico | las cajas (preparar).\nSamira | de comer al gato (dar).', ['hace','prepara','da'],'They are all third-person subjects. Hacer and dar are irregular; preparar is regular.','Melchor hace, Nico prepara, Samira da. The regular -ar infinitive preparar changes to prepara.'),
        order('obligation','Write the updated instruction for Melchor.', ['la mesa.','tiene que','Melchor','poner'],[2,1,3,0],'Name the person and use the full structure tener que + infinitive.','Melchor tiene que poner la mesa. The next verb after tiene que stays in the infinitive.'),
        blanks('obligation','Write a general notice about the clothes, without naming anyone.', '| | la ropa.', [['Samira tengo que','Hay que','Melchor tiene que'],['plancho','plancha','planchar']],['Hay que','planchar'],'Choose the structure without a person and follow it with an infinitive.','Hay que planchar la ropa gives a general instruction. Planchar means to iron.'),
      ],
    },
  },
  {
    title: 'La cabalgata', en: 'The Three Kings parade', icon: 'parade', person: 'Baltasar',
    line: 'Hay gente en la plaza. Consultamos el programa antes de mover el carro.',
    payoff: '¡Paso libre! El carro cruza la plaza a tiempo.',
    culture: 'La cabalgata se celebra habitualmente el 5 de enero; en muchas casas, los regalos se abren el 6. You might compare the floats and crowds with a St Patrick’s Day parade in Ireland. The programme below is fictional.',
    glossary: [['la cabalgata','parade (f.)'],['la plaza','square (f.)'],['el ayuntamiento','town hall (m.)'],['la carroza','parade float (f.)'],['la salida','departure (f.)'],['la llegada','arrival (f.)'],['el paso','passage (m.)'],['cerrado/a','closed'],['abierto/a','open']],
    easy: {
      sources: [{ title: 'Programa · 5 de enero', rows: [['17:00','Música','la plaza'],['17:30','Salida de la cabalgata','el colegio'],['18:00','Llegada de los Reyes','el ayuntamiento']] }],
      tasks: [
        match('details','Match each event to its place.',[['Música','la plaza'],['Salida de la cabalgata','el colegio'],['Llegada de los Reyes','el ayuntamiento']],'Read across each row from event to place.','Música is in la plaza, the departure is at el colegio and the Kings arrive at el ayuntamiento.'),
        choice('time','Choose the time of the departure.', ['A las cinco de la tarde.','A las seis de la tarde.','A las cinco y media de la tarde.'],2,'Find salida and look at the left of the row.','Salida is at 17:30: a las cinco y media de la tarde.'),
        order('time','Build the order of events using the programme.', ['Llegada de los Reyes','Música','Salida de la cabalgata'],[1,2,0],'Start at 17:00 and read down.','Música at 17:00 comes before salida at 17:30 and llegada at 18:00.'),
      ],
    },
    challenge: {
      sources: [{ title: 'Programa · 5 de enero', rows: [['17:15','Música','la plaza'],['17:45','Salida de la cabalgata','el colegio'],['18:15','Llegada de los Reyes','el ayuntamiento'],['18:30','Recogida de cartas','el ayuntamiento']] },
        { title: 'Aviso para el carro', lines: ['Paso por la plaza: cerrado de las cinco y media a las seis y media de la tarde. Abierto a las seis y media.', 'Hay que entregar la caja antes de las siete. El carro tarda diez minutos desde la plaza.'] }],
      tasks: [
        match('time','Decode these times before you decide when the cart can go.',[['a las seis menos cuarto','17:45'],['a las seis y cuarto','18:15'],['a las seis y media','18:30']],'Check which phrases subtract and which add fifteen or thirty minutes. These events are in the afternoon.','Six minus a quarter is 17:45, six plus a quarter is 18:15, and half past six is 18:30.'),
        choice('details','The driver suggests leaving during a listed event. At which event can the cart cross the square and deliver on time?', ['Salida de la cabalgata (17:45)','Llegada de los Reyes (18:15)','Recogida de cartas (18:30)'],2,'Check when the square reopens, then add ten minutes and compare with the deadline.','The square reopens at 18:30. Leaving then gives a delivery time of 18:40, before 19:00.'),
        multi('details','Select the two lines that tell you when the square can be crossed and the deadline for delivery.', ['Abierto a las seis y media.','Salida de la cabalgata, 17:45.','Hay que entregar la caja antes de las siete.','El carro tarda diez minutos.'],[0,2],'One line gives the opening time and the other gives the latest acceptable delivery.','Abierto gives the crossing time. Antes de las siete gives the delivery deadline. Travel time is useful, but it is not the deadline.'),
      ],
      bonus: {
        sources: [{title:'Otro aviso',lines:['El carro sale a las 18:30. Entrega la caja a las 18:40. El último autobús sale a las 18:45.']}],
        tasks: [choice('time','How much time is there between delivery and the last bus?', ['5 minutos','10 minutos','15 minutos'],0,'Start from the delivery, not the departure of the cart.','18:45 minus 18:40 gives five minutes.')],
      },
    },
  },
  {
    title: 'El último mensaje', en: 'The final dispatch', icon: 'letter', person: 'Melchor',
    line: 'Los regalos ya están en el carro. Deja un mensaje para el próximo equipo.',
    payoff: 'Mensaje guardado. ¡El equipo sabe qué hacer!',
    culture: 'El mensaje lleva una estrella de papel. En el almacén quedan doce uvas de Nochevieja, una tradición de medianoche del 31 de diciembre. Hoy, 5 de enero, son la merienda de Nico.',
    glossary: [['el regalo','present (m.)'],['el carro','cart (m.)'],['el mensaje','message (m.)'],['la uva','grape (f.)'],['la Nochevieja','New Year’s Eve (f.)'],['la salida','departure (f.)'],['preparar','to prepare (inf.)'],['revisar','to check (inf.)'],['después','afterwards'],['porque','because']],
    easy: {
      sources: [{ title: 'Última nota', lines: ['Ahora · la caja roja está en el carro. Samira pone la mesa. A las seis y media · el carro sale. Antes de salir, hay que revisar las cartas.'] }],
      tasks: [
        blanks('writing','Build line 1. Say where the red box is.', 'La caja roja | |.',[['es','está'],['en el carro','en el jardín']],['está','en el carro'],'Use está for a location and check the message for the place.','La caja roja está en el carro. Estar gives the location.'),
        blanks('writing','Build line 2. Tell the next team what to check.', 'Hay que | |.',[['revisa','revisar'],['las cartas','las uvas']],['revisar','las cartas'],'Look at the instruction before departure. Use the infinitive after hay que.','Hay que revisar las cartas. Revisar is the infinitive and the letters are what need checking.'),
        blanks('writing','Build line 3. Include the departure time.', 'El carro | |.',[['sale','salgo'],['a las seis y media','a la una']],['sale','a las seis y media'],'El carro takes a third-person verb. Check the time in the final note.','El carro sale a las seis y media. Sale is third person and seis y media means half past six.'),
        { type:'guided', skill:'writing', prompt:'Sign off with one more line, or send your three sentences.', options:['Todo está listo.','¡Gracias por la ayuda!','¡Hasta luego!'] },
      ],
    },
    challenge: {
      sources: [{ title: 'Última nota', lines: ['La caja roja está en el carro. Samira pone la mesa. Nico vuelve a la plaza a las seis y cuarto. El carro sale a las seis y media. Antes de salir, hay que revisar las cartas.'] }],
      tasks: [
        { type:'write', skill:'writing', prompt:'Write a message of about 35–50 words in Spanish for the next delivery team.',
          checklist:['Say where a present is.', 'Say what one helper does, with a time if it fits.', 'Give an instruction using hay que or tener que.', 'Give the departure time.'],
          starters:['La caja está…','Nico vuelve…','Hay que…','El carro sale…'] },
      ],
      bonus: {
        sources: [{title:'Después del turno',lines:['Samira pregunta: ¿Qué hace Nico normalmente? Incluye un detalle de hoy y conéctalo con pero.']}],
        tasks: [{ type:'write', skill:'writing', prompt:'Add an optional two-sentence message about Nico. Use one reflexive verb and pero.', checklist:['Include one routine action and one detail about today.', 'Check your reflexive pronoun.'], starters:['Normalmente Nico se…','Hoy…'] }],
      },
    },
  },
];

export const missions = originalMissions.map((mission, index) => ({ ...mission, ...expandMission(mission, index) }));
