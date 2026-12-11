// Each activity has its own feedback rule and one or more separately checked responses.
const field = (label, ...answers) => ({ label, answers });
const choose = (label, answer, ...distractors) => ({ label, answers: [answer], choices: [answer, ...distractors] });
const order = (label, sentence, ...tiles) => ({ label, answers: [sentence], tiles });
const task = (title, hint, fields) => ({ title, hint, fields });
const mission = (title, group, glossary, model, easy, intermediate, reading) =>
  ({ title, group, glossary, model, easy, intermediate, reading });

export const missions = [
  mission('Un pueblo nuevo', 'buildings', [
    ['la casa','house (f.)'], ['el pueblo','village (m.)'], ['la tienda','shop (f.)'],
    ['el colegio','school (m.)'], ['la panadería','bakery (f.)'], ['el tejado','roof (m.)'],
    ['la plaza','square (f.)'], ['la iglesia','church (f.)']
  ], 'una casa → las casas · un colegio → los colegios · En mi pueblo hay una plaza.',
  [
    task('Match each place to its Spanish name.', 'The article tells you the noun’s gender.', [
      choose('bakery','la panadería','el colegio','la tienda'), choose('school','el colegio','la iglesia','la panadería'),
      choose('square','la plaza','la tienda','el tejado')]),
    task('Choose the Spanish word for “the”.', 'Use el with a masculine noun and la with a feminine noun in the singular.', [
      choose('___ pueblo','el','la','los','las'), choose('___ iglesia','la','el','los','las'), choose('___ tejado','el','la','las','los')]),
    task('Change “the” to the plural.', 'El becomes los. La becomes las. The nouns here add -s.', [
      field('la tienda →','las tiendas'), field('el tejado →','los tejados'), field('la plaza →','las plazas')]),
    task('Choose the article for “a” or “some”.', 'Un / una are singular. Unos / unas are plural.', [
      choose('___ panadería','una','un','unas','unos'), choose('___ colegios','unos','unas','un','una'),
      choose('___ casas','unas','unos','una','un')]),
    task('Build the sentence in Spanish.', 'Use hay after En mi pueblo. Keep each article with its noun.', [
      order('In my village there is a bakery.','En mi pueblo hay una panadería','una panadería','hay','En mi pueblo')]),
    task('Write a village sign. Complete both phrases.', 'Use the example and the glossary. The article counts as part of your answer.', [
      field('a house →','una casa'), field('In my village there is a shop. →','En mi pueblo hay una tienda')])
  ], [
    task('Escribe cada sitio con el artículo definido.', 'El artículo y el sustantivo concuerdan en género.', [
      field('the bakery →','la panadería'),field('the roof →','el tejado'),field('the square →','la plaza')]),
    task('Pasa las expresiones al plural.', 'Cambia tanto el artículo como el sustantivo.', [
      field('un colegio →','unos colegios'),field('la iglesia →','las iglesias'),field('una tienda →','unas tiendas')]),
    task('Corrige las expresiones.', 'Comprueba género y número. Conserva el tipo de artículo.', [
      field('el casa →','la casa'),field('unas tejados →','unos tejados'),field('la plazas →','las plazas')]),
    task('Traduce al español.', 'Hay significa “there is” y “there are”.', [
      field('There is a bakery.','Hay una panadería'),field('There are some shops.','Hay unas tiendas')]),
    task('Reconstruye el mensaje.', 'Después de En mi pueblo escribe hay y después los lugares.', [
      order('In my village there is a church and a school.','En mi pueblo hay una iglesia y un colegio','y un colegio','una iglesia','En mi pueblo','hay')]),
    task('Escribe dos frases para el plano del pueblo.', 'Usa el artículo indefinido en ambas frases y añade también antes de hay en la segunda.', [
      field('In my village there is a square.','En mi pueblo hay una plaza'),
      field('There is also a bakery.','También hay una panadería')])
  ]),
  mission('Los habitantes', 'characters', [
    ['alto/a','tall (m./f.)'],['bajo/a','short (m./f.)'],['el pelo','hair (m.)'],['los ojos','eyes (m., pl.)'],
    ['largo/a','long (m./f.)'],['corto/a','short (m./f.)'],['castaño/a','brown (m./f.)'],['las gafas','glasses (f., pl.)']
  ], 'Ana es alta. Tiene el pelo largo y los ojos verdes. Lleva gafas.',
  [
    task('Match each clue to its meaning.', 'Look for the noun first. Pelo = hair, ojos = eyes.', [
      choose('el pelo corto','short hair','long hair','brown eyes'),choose('los ojos castaños','brown eyes','brown hair','green eyes'),
      choose('lleva gafas','wears glasses','has long hair','is tall')]),
    task('Choose an adjective that agrees.', 'Alto and bajo change for the person. Largo describes el pelo.', [
      choose('Mateo es ___ (tall).','alto','alta','altos'),choose('Lucía es ___ (short).','baja','bajos','bajo'),
      choose('Ana tiene el pelo ___.','largo','larga','largos')]),
    task('Complete with es, tiene or lleva.', 'Use es for height, tiene for hair and eyes, lleva for glasses.', [
      field('Nico ___ bajo.','es'),field('Sara ___ los ojos verdes.','tiene'),field('Sara ___ gafas.','lleva')]),
    task('Read the clues and identify each person.', 'Match both details before picking a name.', [
      choose('Leo es alto y lleva gafas. Omar es alto y tiene el pelo largo. Who is tall and wears glasses?','Leo','Omar'),
      choose('Inés es baja y tiene el pelo corto. Eva es alta y tiene el pelo corto. Who is short with short hair?','Inés','Eva')]),
    task('Build the description.', 'Start with the name. Use tiene to introduce los ojos.', [
      order('Sara has green eyes and wears glasses.','Sara tiene los ojos verdes y lleva gafas','lleva gafas','Sara','los ojos verdes','tiene','y')]),
    task('Write two short clues for a new resident.', 'Follow the example. Say es for height and tiene for hair.', [
      field('Eva is tall.','Eva es alta'),field('She has short hair.','Tiene el pelo corto','Ella tiene el pelo corto')])
  ], [
    task('Completa las descripciones.', 'El adjetivo concuerda con la persona, el pelo o los ojos.', [
      field('Las hermanas son ___ (alto).','altas'),field('El pelo de Lucía es ___ (largo).','largo'),
      field('Los ojos de Pablo son ___ (castaño).','castaños')]),
    task('Corrige cada descripción completa.', 'Altura: ser. Pelo: tener. Gafas: llevar.', [
      field('Eva tiene alta.','Eva es alta'),field('Leo es el pelo corto.','Leo tiene el pelo corto'),
      field('Sara es gafas.','Sara lleva gafas')]),
    task('Lee las fichas y escribe el nombre correcto.', 'Las dos pistas tienen que coincidir.', [
      field('Lola es baja y lleva gafas. Ana es alta y lleva gafas. Eva es alta y no lleva gafas. ¿Quién es alta y lleva gafas?','Ana'),
      field('Pablo tiene el pelo largo y los ojos verdes. Leo tiene el pelo corto y los ojos verdes. ¿Quién tiene el pelo corto y los ojos verdes?','Leo')]),
    task('Traduce las dos frases.', 'Escribe el artículo con las partes del cuerpo.', [
      field('Nico has brown eyes.','Nico tiene los ojos castaños','Nico tiene los ojos marrones'),field('Nico wears glasses.','Nico lleva gafas')]),
    task('Transforma la descripción de Eva y Alba.', 'Cambia el verbo y el adjetivo para el plural femenino.', [
      field('Eva es baja. → Eva y Alba…','Eva y Alba son bajas','Son bajas'),
      field('Eva lleva gafas. → Eva y Alba…','Eva y Alba llevan gafas','Llevan gafas')]),
    task('Escribe la ficha de un personaje.', 'Une los dos rasgos de la segunda frase con y.', [
      field('Leo is tall.','Leo es alto'),field('He has long hair and green eyes.','Tiene el pelo largo y los ojos verdes','Él tiene el pelo largo y los ojos verdes')])
  ]),
  mission('Una mañana navideña', 'trees', [
    ['despertarse','to wake up'],['levantarse','to get up'],['ducharse','to shower'],
    ['vestirse','to get dressed'],['lavarse','to wash oneself'],['acostarse','to go to bed'],
    ['primero','first'],['después','afterwards']
  ], 'Yo me levanto. Tú te duchas. Ella se viste. Nosotros nos lavamos.',
  [
    task('Match the routine to its action.', 'Look for the verb stem: levanta-, ducha-, viste-.', [
      choose('me levanto','I get up','I take a shower','I get dressed'),choose('se viste','he/she gets dressed','he/she goes to bed','he/she washes'),
      choose('nos duchamos','we take a shower','we get up','we wash our hands')]),
    task('Choose the reflexive pronoun.', 'Match yo → me, tú → te, ella → se and nosotros → nos.', [
      choose('Yo ___ levanto.','me','te','se','nos'),choose('Tú ___ lavas.','te','se','nos','me'),choose('Nosotros ___ duchamos.','nos','me','se','te')]),
    task('Complete the routine with the full verb phrase.', 'Write the pronoun first. For ducharse: me ducho, te duchas, se ducha.', [
      field('Yo ___ (ducharse).','me ducho'),field('Tú ___ (ducharse).','te duchas'),field('Ana ___ (ducharse).','se ducha')]),
    task('Read and put the routine in order.', 'Primero introduces the first action. Después introduces what happens next.', [
      order('First I get up. Then I get dressed.','Primero me levanto después me visto','me visto','después','me levanto','Primero')]),
    task('Use the correct verb form.', 'Look at vestirse in the model. For acostarse, yo uses acuesto.', [
      choose('Eva se ___. (gets dressed)','viste','visto','vestimos'),choose('Yo me ___. (go to bed)','acuesto','acuestas','acostamos'),
      choose('Nosotros nos ___. (wash)','lavamos','lavan','lavo')]),
    task('Write a two-line Christmas morning routine.', 'Use me + the yo verb. Keep primero and después at the start.', [
      field('First I get up.','Primero me levanto'),field('Then I get dressed.','Después me visto','Luego me visto')])
  ], [
    task('Conjuga el verbo reflexivo completo.', 'Escribe el pronombre antes del verbo conjugado.', [
      field('Yo ___ temprano. (despertarse)','me despierto'),field('Tú ___ antes de desayunar. (ducharse)','te duchas'),
      field('Nosotros ___ las manos. (lavarse)','nos lavamos')]),
    task('Corrige el pronombre o la terminación.', 'El sujeto determina tanto el pronombre como el verbo.', [
      field('Yo se levanto.','Yo me levanto','Me levanto'),field('Lola me viste. (She gets herself dressed.)','Lola se viste'),
      field('Nosotros nos duchan.','Nosotros nos duchamos','Nos duchamos')]),
    task('Cambia de persona.', 'Vestirse cambia e → i en yo y ella. Acostarse cambia o → ue en tú.', [
      field('Yo me visto. → Ella…','Ella se viste','Se viste'),field('Nosotros nos acostamos. → Tú…','Tú te acuestas','Te acuestas')]),
    task('Lee la nota y contesta con el verbo reflexivo completo.', 'Localiza la acción que acompaña a primero y a después.', [
      field('Mateo se despierta temprano. Primero se ducha y después se viste. ¿Qué hace primero después de despertarse?','se ducha','primero se ducha'),
      field('¿Qué hace después de ducharse?','se viste','después se viste')]),
    task('Traduce dos instrucciones de la rutina.', 'Para “we” usa nos y la terminación -amos en estos verbos.', [
      field('We get up.','Nos levantamos','Nosotros nos levantamos'),field('We wash our hands.','Nos lavamos las manos','Nosotros nos lavamos las manos')]),
    task('Escribe dos líneas del diario de Nochebuena.', 'Incluye primero y después o luego. Para yo, despierto y visto cambian la vocal.', [
      field('First I wake up.','Primero me despierto'),field('Then I get dressed.','Después me visto','Luego me visto')])
  ]),
  mission('Los preparativos', 'objects', [
    ['preparar','to prepare'],['comer','to eat'],['escribir','to write'],['hacer','to do/make'],
    ['poner','to put'],['ir','to go'],['la mesa','table (f.)'],['la carta','letter (f.)']
  ], 'Yo preparo, como y escribo. Yo hago galletas, pongo la mesa y voy a la plaza.',
  [
    task('Match the job to the picture label.', 'Hacer galletas means to make biscuits. Poner la mesa means to set the table.', [
      choose('make biscuits','hacer galletas','poner la mesa','escribir una carta'),choose('write a letter','escribir una carta','ir a la plaza','hacer galletas'),
      choose('set the table','poner la mesa','escribir una carta','ir a la plaza')]),
    task('Choose the regular present-tense ending.', 'With yo, the ending for these -ar, -er and -ir verbs is -o.', [
      choose('Yo prepar___ la cena.','o','a','amos'),choose('Yo com___ turrón.','o','es','emos'),choose('Yo escrib___ una carta.','o','e','imos')]),
    task('Write the regular verb for each subject.', 'For nosotros: -ar → -amos, -er → -emos, -ir → -imos.', [
      field('Nosotros ___ la cena. (preparar)','preparamos'),field('Nosotros ___ turrón. (comer)','comemos'),
      field('Nosotros ___ cartas. (escribir)','escribimos')]),
    task('Choose the irregular yo form.', 'Use the irregular forms in the model. They describe activities happening now.', [
      choose('Yo ___ a la plaza.','voy','va','vamos'),choose('Yo ___ galletas.','hago','hace','haces'),
      choose('Yo ___ la mesa.','pongo','pone','ponemos')]),
    task('Build a sentence about today’s jobs.', 'Start with Hoy. Both verbs refer to yo.', [
      order('Today I write a letter and make biscuits.','Hoy escribo una carta y hago galletas','galletas','una carta','Hoy','hago','escribo','y')]),
    task('Write two lines for your planner.', 'Use preparo and voy from the example. A la means “to the” before a feminine noun.', [
      field('I prepare dinner.','Preparo la cena','Yo preparo la cena'),field('I go to the square.','Voy a la plaza','Yo voy a la plaza')])
  ], [
    task('Conjuga los verbos regulares.', 'Fíjate en la persona y en el infinitivo.', [
      field('Los vecinos ___ la cena. (preparar)','preparan'),field('Tú ___ turrón. (comer)','comes'),
      field('Nosotros ___ cartas. (escribir)','escribimos')]),
    task('Conjuga los verbos irregulares.', 'En yo: hago, pongo, voy. Con nosotros, ir se convierte en vamos.', [
      field('Yo ___ galletas. (hacer)','hago'),field('Yo ___ la mesa. (poner)','pongo'),field('Nosotros ___ a la plaza. (ir)','vamos')]),
    task('Corrige las frases completas.', 'Decide si la forma necesita un cambio de persona o una forma irregular.', [
      field('Yo pono la mesa.','Yo pongo la mesa','Pongo la mesa'),field('Tú escribe la carta.','Tú escribes la carta','Escribes la carta'),
      field('Nosotros comen turrón.','Nosotros comemos turrón','Comemos turrón')]),
    task('Lee el plan de trabajo y contesta.', 'La palabra mientras indica que las tareas ocurren a la vez.', [
      field('Mientras Inés escribe una carta, Leo pone la mesa. ¿Quién pone la mesa?','Leo'),
      field('Después los dos van a la plaza. ¿Adónde van?','a la plaza','la plaza','van a la plaza')]),
    task('Traduce al español.', 'Para “I” usa las formas hago y escribo.', [
      field('I make biscuits.','Hago galletas','Yo hago galletas'),field('I write a letter.','Escribo una carta','Yo escribo una carta')]),
    task('Escribe el plan del grupo. Empieza por el verbo.', 'Hacer y poner usan hacemos y ponemos con nosotros.', [
      field('We make biscuits and set the table.','Hacemos galletas y ponemos la mesa','Nosotros hacemos galletas y ponemos la mesa'),
      field('We go to the square.','Vamos a la plaza','Nosotros vamos a la plaza')])
  ]),
  mission('¿Qué te gusta?', 'decorations', [
    ['me gusta','I like (singular noun or infinitive)'],['me gustan','I like (plural noun)'],
    ['me encanta','I love'],['prefiero','I prefer'],['las luces','lights (f., pl.)'],
    ['los regalos','presents (m., pl.)'],['el árbol','tree (m.)'],['patinar','to ice-skate']
  ], 'Me gusta el árbol. Me gustan las luces. Me encanta patinar. Prefiero los regalos pequeños.',
  [
    task('Match the Christmas preference to its meaning.', 'Look for no for “don’t” and encanta for “love”.', [
      choose('Me encanta patinar.','I love ice-skating.','I don’t like ice-skating.','I prefer ice-skating.'),
      choose('No me gustan los regalos.','I don’t like presents.','I like presents.','I don’t like lights.'),
      choose('Prefiero el árbol.','I prefer the tree.','I like the lights.','I love trees.')]),
    task('Choose gusta or gustan.', 'Use gustan with a plural noun. Use gusta with one thing or an infinitive.', [
      choose('Me ___ la música.','gusta','gustan'),choose('Me ___ las luces.','gustan','gusta'),
      choose('Me ___ cantar.','gusta','gustan')]),
    task('Complete with me, te or le.', 'Me = I like, te = you like, le = he/she likes.', [
      field('A mí ___ gusta el árbol.','me'),field('A ti ___ gustan los regalos.','te'),field('A Lola ___ gusta patinar.','le')]),
    task('Read the residents’ survey.', 'Check for no and distinguish gustan from encanta.', [
      choose('Lola: «Me encantan las luces». Eva: «No me gustan las luces». Who loves the lights?','Lola','Eva'),
      choose('Hugo: «Me gusta cantar, pero prefiero patinar». What does he prefer?','patinar','cantar','las luces')]),
    task('Build a sentence about a preference.', 'Use gustan for los regalos. Put no before me.', [
      order('I don’t like big presents.','No me gustan los regalos grandes','los regalos grandes','gustan','No','me')]),
    task('Write two lines for the village survey.', 'Use me gustan with las luces and prefiero with the tree.', [
      field('I like the lights.','Me gustan las luces'),field('I prefer the tree.','Prefiero el árbol','Yo prefiero el árbol')])
  ], [
    task('Completa con gusta, gustan, encanta o encantan.', 'El verbo concuerda con lo que gusta. Respeta el significado en inglés.', [
      field('A Eva le ___ las luces. (likes)','gustan'),field('A mí me ___ cantar. (love)','encanta'),
      field('A ti te ___ los regalos. (love)','encantan')]),
    task('Corrige las frases completas.', 'Comprueba el pronombre y la concordancia del verbo.', [
      field('Me gusta los regalos.','Me gustan los regalos'),field('A Leo me gusta patinar.','A Leo le gusta patinar'),
      field('No nos gustan cantar.','No nos gusta cantar')]),
    task('Lee el sondeo del festival.', 'Una persona puede disfrutar de dos actividades y preferir una de ellas.', [
      field('Luz: «Me gusta cantar, pero prefiero patinar». Dani: «Me encanta cantar y no me gusta patinar». ¿Quién prefiere patinar?','Luz'),
      field('¿Qué actividad le encanta a Dani? Escribe el infinitivo.','cantar')]),
    task('Traduce las preferencias.', 'Usa le para Eva y nos para “we”.', [
      field('Eva likes the lights.','A Eva le gustan las luces'),field('We like singing.','Nos gusta cantar','A nosotros nos gusta cantar','A nosotras nos gusta cantar')]),
    task('Reescribe las frases con el nuevo referente.', 'Mantén me y cambia la concordancia del verbo si hace falta.', [
      field('Me gusta la luz. → las luces','Me gustan las luces'),field('Me encantan los regalos. → patinar','Me encanta patinar')]),
    task('Escribe dos votos para el festival.', 'Prefiero introduce lo que eliges. No va delante de me.', [
      field('I prefer the small presents.','Prefiero los regalos pequeños','Yo prefiero los regalos pequeños'),
      field('I don’t like singing.','No me gusta cantar','A mí no me gusta cantar')])
  ]),
  mission('El festival', 'lights', [
    ['y cuarto','quarter past'],['y media','half past'],['menos cuarto','quarter to'],
    ['de la tarde','in the afternoon'],['de la noche','at night'],['empieza','starts'],
    ['termina','ends'],['el concierto','concert (m.)']
  ], 'Es la una y media. Son las seis menos cuarto. El concierto empieza a las seis.',
  [
    task('Match each time to its Spanish phrase.', 'For “quarter to”, say the next hour followed by menos cuarto.', [
      choose('4:15','las cuatro y cuarto','las cuatro y media','las cuatro menos cuarto'),
      choose('6:30','las seis y media','las seis y cuarto','las siete menos cuarto'),
      choose('5:45','las seis menos cuarto','las cinco menos cuarto','las cinco y cuarto')]),
    task('Choose the start of each sentence.', 'Use es la for one o’clock and son las for the other hours.', [
      choose('___ una y media.','Es la','Son las','A la'),choose('___ dos en punto.','Son las','Es la','A las'),
      choose('El concierto empieza ___ una.','a la','a las','es la')]),
    task('Write the time in digits using H:MM.', 'Y cuarto adds 15 minutes. Menos cuarto subtracts 15 minutes.', [
      field('las tres y media','3:30','03:30'),field('las siete menos cuarto','6:45','06:45'),
      field('la una y cuarto','1:15','01:15')]),
    task('Read the festival timetable.', 'Empieza gives the start time. Read both notices before answering.', [
      choose('Mercado: a las cuatro. Concierto: a las seis y media. Which starts at 6:30?','el concierto','el mercado'),
      choose('Patinaje: a las cinco. Luces: a las seis menos cuarto. Which starts first?','el patinaje','las luces')]),
    task('Build an announcement.', 'Use a las before the hour because you are saying when something starts.', [
      order('The concert starts at quarter past six.','El concierto empieza a las seis y cuarto','y cuarto','empieza','El concierto','a las seis')]),
    task('Write two lines for the timetable.', 'A la una is singular. A las dos is plural. Add media for half past.', [
      field('at one o’clock','a la una','a la una en punto'),field('at half past two','a las dos y media')])
  ], [
    task('Escribe la hora como frase. Usa menos cuarto para :45.', 'Usa es la con una y son las con las demás horas.', [
      field('1:30','Es la una y media'),field('5:45','Son las seis menos cuarto'),field('7:15','Son las siete y cuarto')]),
    task('Corrige los avisos.', 'Para decir cuándo empieza algo usa a la / a las.', [
      field('El mercado empieza son las cuatro.','El mercado empieza a las cuatro'),
      field('Son la una y cuarto.','Es la una y cuarto'),field('El concierto empieza a las una.','El concierto empieza a la una')]),
    task('Lee el programa y calcula el tiempo.', 'Resta la hora inicial de la final. Escribe solo el número en dígitos.', [
      field('Mercado: 16:30–17:15. ¿Cuántos minutos dura?','45'),
      field('El mercado termina a las cinco y cuarto. La música empieza a las seis menos cuarto. ¿Cuántos minutos hay entre los dos?','30')]),
    task('Traduce dos horas del programa. Usa menos cuarto para :45.', 'Usa de la tarde para p.m. en estos ejemplos.', [
      field('at a quarter to six in the afternoon','a las seis menos cuarto de la tarde'),
      field('at half past one in the afternoon','a la una y media de la tarde')]),
    task('Compara los horarios y escribe el nombre de la actividad.', 'Antes significa earlier y después significa later.', [
      field('Coro: 18:00. Patinaje: 17:45. Taller: 16:15. ¿Qué actividad empieza justo antes del coro?','patinaje','el patinaje'),
      field('¿Qué actividad empieza a las cuatro y cuarto de la tarde?','taller','el taller')]),
    task('Escribe el anuncio del concierto.', 'Empieza y termina van seguidos de a la / a las. Usa menos cuarto para :45.', [
      field('The concert starts at 6:30.','El concierto empieza a las seis y media','El concierto comienza a las seis y media'),
      field('It ends at 7:45.','Termina a las ocho menos cuarto','El concierto termina a las ocho menos cuarto')])
  ]),
  mission('Las normas', 'nature', [
    ['hay que','one must / everyone must'],['tengo que','I have to'],['tienes que','you have to'],['tenemos que','we have to'],
    ['cuidar','to look after'],['recoger','to pick up / tidy away'],['usar','to use'],['el camino','path (m.)']
  ], 'Hay que cuidar el parque. Tengo que recoger los papeles. Tenemos que usar el camino.',
  [
    task('Match each rule to the English meaning.', 'Hay que is for everyone. Tengo que and tenemos que say who must act.', [
      choose('Hay que cuidar el parque.','Everyone must look after the park.','I have to look after the park.','We have to look after the park.'),
      choose('Tengo que usar el camino.','I have to use the path.','We have to use the path.','You have to use the path.'),
      choose('Tenemos que recoger los papeles.','We have to pick up the papers.','I have to pick up the papers.','You have to pick up the papers.')]),
    task('Choose an expression for each situation.', 'Look at who the rule names, then choose hay que, tengo que or tenemos que.', [
      choose('A rule for everyone: ___ usar el camino.','Hay que','Tengo que','Tenemos que'),
      choose('My own job: ___ recoger los papeles.','Tengo que','Hay que','Tenemos que'),
      choose('Our group’s job: ___ cuidar el parque.','Tenemos que','Tienes que','Tengo que')]),
    task('Complete with an infinitive from the glossary.', 'Use the verb as it appears in the glossary after hay que or tener que.', [
      field('Hay que ___ el parque. (look after)','cuidar'),field('Tengo que ___ los papeles. (pick up)','recoger'),
      field('Tenemos que ___ el camino. (use)','usar')]),
    task('Read the rules and decide who has a job.', 'Match each person to their own notice.', [
      choose('Nota de Leo: «Tengo que recoger los papeles». Nota de Luz: «Tengo que cuidar el parque». Who has to pick up the papers?','Leo','Luz'),
      choose('Cartel: «Hay que usar el camino». Who has to use the path?','Everyone','Only Leo','Only Luz')]),
    task('Build the public notice.', 'Write Hay que before the infinitive recoger.', [
      order('Everyone must pick up the papers.','Hay que recoger los papeles','los papeles','recoger','Hay que')]),
    task('Write a rule for everyone and a job for yourself.', 'Start the rule with Hay que and your job with Tengo que.', [
      field('Everyone must use the path.','Hay que usar el camino'),field('I have to look after the park.','Tengo que cuidar el parque','Yo tengo que cuidar el parque')])
  ], [
    task('Completa con la obligación adecuada.', 'Si se nombra una persona, conjuga tener. Para una norma general, usa hay que.', [
      field('Cartel general: ___ cuidar el parque.','Hay que'),field('Lucía ___ preparar el cartel.','tiene que'),
      field('Tú y yo ___ recoger los papeles.','tenemos que')]),
    task('Corrige cada frase completa.', 'Después de que usa el infinitivo. Comprueba también el sujeto.', [
      field('Hay que cuidamos el parque.','Hay que cuidar el parque'),
      field('Tú tengo que usar el camino.','Tú tienes que usar el camino','Tienes que usar el camino'),
      field('Nosotros tenemos que recogemos los papeles.','Nosotros tenemos que recoger los papeles','Tenemos que recoger los papeles')]),
    task('Lee el aviso y escribe el infinitivo que falta.', 'Distingue entre la regla general y el trabajo que tiene Inés.', [
      field('Aviso: «Hay que usar el camino. Inés tiene que recoger los papeles». Todos tienen que ___ el camino.','usar'),
      field('Inés tiene que ___ los papeles.','recoger')]),
    task('Traduce al español.', 'Usa hay que para la norma y tenemos que para la obligación del grupo.', [
      field('Everyone must look after the park.','Hay que cuidar el parque'),
      field('We have to use the path.','Tenemos que usar el camino','Nosotros tenemos que usar el camino')]),
    task('Cambia la persona o haz la norma general.', 'Con ellos, tener → tienen. Para todos, usa hay que sin sujeto.', [
      field('Tengo que preparar el cartel. → Ellos…','Ellos tienen que preparar el cartel','Tienen que preparar el cartel'),
      field('Tenemos que recoger los papeles. → Una norma para todos','Hay que recoger los papeles')]),
    task('Redacta las dos líneas de un cartel.', 'Cuidar y recoger se quedan en infinitivo. Usa y para unir las acciones de la primera frase.', [
      field('Everyone must look after the park and pick up the papers.','Hay que cuidar el parque y recoger los papeles'),
      field('I have to prepare the sign.','Tengo que preparar el cartel','Yo tengo que preparar el cartel')])
  ]),
  mission('La gran Navidad', 'animals', [
    ['la víspera','eve (f.)'],['el puesto','stall (m.)'],['junto a','next to'],['la entrada','entrance (f.)'],
    ['si','if'],['el refugio','shelter (m.)'],['la feria','fair (f.)'],['la recogida','collection (f.)']
  ], 'When a question asks for two details, find and check both. ¿Dónde? → a place. ¿A qué hora? → a time.',
  [
    task('Find the people and places in the notice.', 'Look in the first paragraph. Match each event to the right person or place.', [
      choose('Who is preparing the food stall?','Eva y Hugo','Clara','Isabel'),choose('Where is the stall?','junto a la iglesia','junto al colegio','junto al árbol')]),
    task('Find both times.', 'Empieza and encienden introduce different times.', [
      choose('When does the fair start?','a las cuatro','a las cinco','a las seis y media'),
      choose('When do they turn on the lights?','a las seis y media','a las cuatro','a las cinco')]),
    task('Read the change of plan.', 'Si nieva mucho means “if it snows heavily”. Look for where the choir goes.', [
      choose('Where is the choir if it snows heavily?','en el colegio','en la plaza','en la iglesia'),
      choose('What time is it then?','a las cinco','a las seis y media','a las cuatro')]),
    task('Read the donation instructions.', 'Una manta is a blanket. Look for la entrada for the drop-off point.', [
      choose('What do visitors need to bring for the shelter?','una manta','turrón','un regalo'),
      choose('Where do they leave it?','en la entrada','en el colegio','junto a la iglesia')]),
    task('Correct both details using the notice.', 'Read the last sentence. Both details appear after “Clara”.', [
      field('Clara has blue eyes. Replace blue in Spanish.','verdes'),
      field('Clara wears a red scarf. Replace red in Spanish.','amarilla')]),
    task('Build and write a short message for a visitor.', 'Use a las for the start time and El puesto for the stall.', [
      order('The fair starts at four.','La feria empieza a las cuatro','a las cuatro','empieza','La feria'),
      field('The stall is next to the church. → El puesto está… (write the whole sentence)','El puesto está junto a la iglesia','El puesto está al lado de la iglesia')])
  ], [
    task('Localiza dos detalles en el primer párrafo.', 'El puesto de comida y el coro aparecen en párrafos diferentes.', [
      field('¿Quiénes preparan el puesto de comida?','Eva y Hugo','Hugo y Eva'),
      field('¿Qué dos cosas venden?','turrón y chocolate caliente','chocolate caliente y turrón')]),
    task('Compara los horarios. Escribe las horas con palabras.', 'Cinco es la hora del coro y seis y media es la de las luces.', [
      field('¿A qué hora empieza la feria?','a las cuatro','las cuatro','a las cuatro de la tarde'),
      field('¿A qué hora encienden las luces?','a las seis y media','las seis y media','a las seis y media de la tarde')]),
    task('Busca cómo cambia el plan por la nieve.', 'Conservan la misma hora. Cambia el lugar.', [
      field('¿Dónde canta el coro si nieva mucho?','en el colegio','el colegio','colegio'),
      field('¿A qué hora canta si nieva mucho?','a las cinco','las cinco','a las cinco de la tarde')]),
    task('Completa los datos de una donación.', 'Busca el objeto que hay que llevar y el lugar donde se deja.', [
      field('¿Qué tiene que llevar una persona para ayudar a los animales?','una manta','manta'),
      field('¿Dónde tiene que dejarla?','en la entrada','la entrada')]),
    task('Corrige el aviso falso. Cambia el color en cada frase.', 'Comprueba en el texto el color de los ojos y el de la bufanda. Adjetivo y nombre concuerdan.', [
      field('Clara tiene los ojos azules.','Clara tiene los ojos verdes','Tiene los ojos verdes'),
      field('Clara lleva una bufanda roja.','Clara lleva una bufanda amarilla','Lleva una bufanda amarilla')]),
    task('Escribe dos frases para una persona que llega a la feria.', 'Usa empieza a las con la feria. Usa hay que para la obligación general.', [
      field('The fair starts at four.','La feria empieza a las cuatro','La feria comienza a las cuatro'),
      field('You must leave the blanket at the entrance. (general rule)','Hay que dejar la manta en la entrada','Hay que dejar una manta en la entrada')])
  ], [
    'El 24 de diciembre, la feria navideña de Villa Estrella empieza a las cuatro. Eva y Hugo preparan un puesto junto a la iglesia. Venden turrón y chocolate caliente.',
    'El coro canta a las cinco en la plaza. Si nieva mucho, canta en el colegio a la misma hora. A las seis y media encienden las luces del árbol.',
    'Para ayudar a los animales del refugio, hay que llevar una manta y dejarla en la entrada. Clara organiza la recogida. Tiene los ojos verdes y lleva una bufanda amarilla.'
  ])
];

export const bonus = [
  mission('Extra · El cartel del festival', null, [
    ['la biblioteca','library (f.)'], ['la entrada','entrance (f.)'], ['cerrado/a','closed']
  ], 'Mi taller empieza a las cinco. Hay que traer un lápiz.',
  [
    task('Read the new plan and pick the correct place.', 'Trasladar means to move an event to another place.', [
      choose('The original workshop was in the square. Where is it now?','la biblioteca','la plaza','el colegio'),
      choose('What do you need to bring?','un lápiz','una manta','un regalo')]),
    task('Write the new time as digits, H:MM.', 'Menos cuarto means 15 minutes before the next hour.', [
      field('el taller','4:45','04:45'),field('las luces','5:30','05:30')]),
    task('Write two lines of an updated notice.', 'Use empieza and hay que. The model shows the order.', [
      field('The workshop starts at quarter to five.','El taller empieza a las cinco menos cuarto'),
      field('Everyone must bring a pencil.','Hay que traer un lápiz')])
  ], [
    task('Lee el aviso y localiza los cambios.', 'Busca el lugar nuevo y la hora, que es 15 minutos antes de las cinco.', [
      field('¿Dónde es el taller ahora?','en la biblioteca','la biblioteca'),
      field('¿A qué hora empieza?','a las cinco menos cuarto','las cinco menos cuarto')]),
    task('Corrige la información falsa.', 'La lectura indica la obligación y el horario real.', [
      field('Hay que traer una manta.','Hay que traer un lápiz'),
      field('Encienden las luces a las cinco.','Encienden las luces a las cinco y media')]),
    task('Redacta el mensaje de cambio.', 'Usa está para el estado del lugar y empieza para la hora de inicio.', [
      field('The square is closed.','La plaza está cerrada'),field('The workshop starts at the library.','El taller empieza en la biblioteca','El taller comienza en la biblioteca')])
  ], ['La plaza está cerrada. Trasladamos el taller a la biblioteca. El taller empieza a las cinco menos cuarto y hay que traer un lápiz. Las luces se encienden a las cinco y media.']),
  mission('Extra · Un vecino escribe', null, [
    ['el vecino','neighbour (m.)'], ['las gafas','glasses (f., pl.)'], ['la bufanda','scarf (f.)']
  ], 'Mi vecino es alto. Lleva gafas. Le gusta cantar.',
  [
    task('Find two details in the note.', 'Look for me llamo for the name and llevo for what the writer wears.', [
      choose('Name','Pablo','Leo','Hugo'),choose('What does he wear?','gafas','una bufanda','un sombrero')]),
    task('Complete the lines about Pablo.', 'Use se for his routine and le for what he likes.', [
      field('Pablo ___ levanta a las ocho.','se'),field('A Pablo ___ gusta cantar.','le')]),
    task('Add two sentences to the village guide.', 'Use es for height and tiene for hair.', [
      field('Pablo is tall.','Pablo es alto'),field('He has short hair.','Tiene el pelo corto','Pablo tiene el pelo corto')])
  ], [
    task('Cuenta la rutina en tercera persona.', 'Pasa de me a se y cambia la terminación del verbo.', [
      field('Me levanto a las ocho. → Pablo…','Pablo se levanta a las ocho','Se levanta a las ocho'),
      field('Me ducho después. → Pablo…','Pablo se ducha después','Después se ducha','Pablo después se ducha','Se ducha después')]),
    task('Reescribe las dos preferencias en tercera persona.', 'Con Pablo usa le. Prefiero cambia a prefiere.', [
      field('Me gusta cantar. → A Pablo…','A Pablo le gusta cantar'),
      field('Prefiero patinar. → Pablo…','Pablo prefiere patinar','Prefiere patinar')]),
    task('Escribe dos frases sobre su aspecto.', 'Usa tiene para pelo y lleva para gafas.', [
      field('Pablo has short hair.','Pablo tiene el pelo corto'),
      field('He wears glasses.','Lleva gafas','Él lleva gafas','Pablo lleva gafas')])
  ], ['Me llamo Pablo. Soy alto, tengo el pelo corto y llevo gafas. Me levanto a las ocho y me ducho después. Me gusta cantar, pero prefiero patinar.'])
];
