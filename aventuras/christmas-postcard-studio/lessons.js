const lessonNotes = [
  ['Think of someone you would like to write to. A relationship word, a first name or a nickname is enough.',
    'Mamá|Mum\nAbuelo|Grandad\nSr. + apellido|Mr + surname\nSra. + apellido|Ms / Mrs + surname\nSrta. + apellido|Miss + surname'],
  ['Use Hola with anyone. Querido and Estimado go with masculine forms, Querida and Estimada with feminine forms. Estimado/a is a polite option for a teacher. A Spanish greeting normally ends in a colon.',
    'Querida abuela:|Dear Grandma,\nEstimado Sr. Pérez:|Dear Mr Pérez,\nHola, Alex:|Hi Alex,'],
  ['Choose what you would actually like for this person. Felices fiestas and Felices vacaciones work for a seasonal card without a Christmas message.',
    '¡Felices vacaciones!|Enjoy the holidays!\nTe deseo mucha felicidad.|I wish you lots of happiness.\nEspero que tenga tiempo para descansar.|I hope you have time to rest. (formal)'],
  ['Add a detail only this person would recognise, or thank them for something simple. For a teacher, choose tú (familiar) or usted (formal). In Spanish, contigo becomes con usted, and me has ayudado becomes me ha ayudado.',
    'Gracias por escucharme.|Thank you for listening to me.\nMe encanta pasar tiempo contigo.|I love spending time with you.\nEste año me ha ayudado mucho.|This year you have helped me a lot. (formal)'],
  ['After each starter, use an infinitive such as descansar or leer. Link two plans with y or give a reason with porque. Use a second clause after pero to show a change of plan.',
    'Voy a descansar y leer un libro.|I am going to rest and read a book.\nQuiero dibujar porque me ayuda a relajarme.|I want to draw because it helps me relax.\nDespués, me gustaría ver una película.|Afterwards, I would like to watch a film.'],
  ['Choose a goal that feels like yours. Use Espero for a hope, Quiero for an intention and Me gustaría for something you would like.',
    'Espero aprender cosas nuevas.|I hope to learn new things.\nQuiero mejorar mi español.|I want to improve my Spanish.\nMe gustaría viajar más.|I would like to travel more.'],
  ['Pick a closing that matches your relationship and greeting. Use a first name, initials, a pen name or leave the signature blank.',
    'Con cariño,|With love,\nUn abrazo,|A hug,\nUn saludo,|Kind regards,\nGracias por todo,|Thank you for everything,']
];

const choice = (prompt, options, answer, hint, why) => ({prompt, options, answer, hint, why});
const order = (prompt, answer, parts, hint, why) => ({prompt, answer, parts, hint, why});
const exercises = [
  [
    choice('Your card is for your grandmother. Which label fits?', ['Mamá','Abuelo','Abuela'], 'Abuela', 'Look at the ending.', 'Abuela is Grandma. Abuelo is Grandad.'),
    choice('Your teacher goes by Miss Walsh. Which label fits?', ['Sr. Walsh','Srta. Walsh','Hermana Walsh'], 'Srta. Walsh', 'Look for the abbreviation for Miss.', 'Srta. means Miss. Sr. means Mr.'),
  ],
  [
    choice('Which Spanish opening means “Dear Grandma” with a warm tone?', ['Estimada abuela:','Querido abuelo:','Querida abuela:'], 'Querida abuela:', 'Match the feminine form and the warm tone.', 'Querida matches abuela and gives the greeting a warm tone. Estimada is formal.'),
    order('Build the opening “Hi Alex” in Spanish.', 'Hola, Alex:', ['Alex:','Hola,'], 'Start with “Hi”.', 'Hola is the greeting. A Spanish greeting often ends in a colon.')
  ],
  [
    choice('Which wish would fit someone who does not celebrate Christmas?', ['¡Feliz Navidad!','¡Felices vacaciones!','¡Que descanses, Papá Noel!'], '¡Felices vacaciones!', 'Find the wish about the break.', 'Vacaciones means holidays. The expression can be used for any school break.'),
    order('Build “I wish you lots of happiness” for a friend.', 'Te deseo mucha felicidad.', ['felicidad.','Te deseo','mucha'], 'Start with “I wish you”.', 'Te deseo introduces the wish. Mucha felicidad means lots of happiness.'),
    choice('Which wish uses usted?', ['Te deseo mucha suerte.','Espero que tengas tiempo.','Le deseo mucha suerte.'], 'Le deseo mucha suerte.', 'Look for le.', 'Le deseo is the formal version of Te deseo.')
  ],
  [
    choice('Which message thanks someone for listening?', ['Gracias por escucharme.','Gracias por explicarme las cosas.','Gracias por hacerme reír.'], 'Gracias por escucharme.', 'Listen is escuchar.', 'Escucharme means listening to me. The -me shows who was listened to.'),
    order('Build “I love spending time with you” for a relative.', 'Me encanta pasar tiempo contigo.', ['contigo.','pasar tiempo','Me encanta'], 'Start with “I love”.', 'Me encanta goes before the activity. Contigo means with you when using tú.'),
    choice('You are writing to a teacher using usted. Which phrase fits?', ['Me has ayudado mucho.','Me ha ayudado mucho.','Me he ayudado mucho.'], 'Me ha ayudado mucho.', 'Look for ha without s.', 'Ha is the usted form here. Has goes with tú.'),
    choice('Which detail is most directly about lessons?', ['Gracias por cuidar al perro.','Gracias por preparar actividades tan variadas.','Me encanta ver películas en casa.'], 'Gracias por preparar actividades tan variadas.', 'Think of a detail a teacher would recognise.', 'Preparar actividades tan variadas means planning such varied activities.')
  ],
  [
    order('Build “I am going to rest and read” in Spanish.', 'Voy a descansar y leer.', ['leer.','descansar','Voy a','y'], 'The plan begins with Voy a.', 'Use two infinitives (descansar and leer), linked with y.'),
    choice('Which ending gives a reason for “Voy a cocinar…”?', ['también.','después.','porque quiero probar algo nuevo.'], 'porque quiero probar algo nuevo.', 'Look for “because”.', 'Porque introduces the reason. Quiero probar algo nuevo means I want to try something new.'),
    choice('Which starter means “I am looking forward to…”?', ['Quiero…','Espero poder…','Tengo ganas de…'], 'Tengo ganas de…', 'The phrase contains ganas.', 'Tengo ganas de is followed by an infinitive, for example Tengo ganas de descansar.'),
    order('Build “Afterwards, I would like to watch a film”.', 'Después, me gustaría ver una película.', ['una película.','me gustaría','Después,','ver'], 'Put the time word first.', 'Después means afterwards. Me gustaría is followed by ver, an infinitive.')
  ],
  [
    choice('Which phrase expresses a hope to learn something new?', ['Quiero mejorar mi español.','Espero aprender cosas nuevas.','Me gustaría viajar más.'], 'Espero aprender cosas nuevas.', 'Look for “I hope”.', 'Espero introduces the hope. Aprender cosas nuevas means to learn new things.'),
    order('Build “I want to play more sport”.', 'Quiero practicar más deporte.', ['más deporte.','Quiero','practicar'], 'Start with “I want”.', 'Quiero goes before the infinitive practicar.')
  ],
  [
    choice('Which sign-off is polite and works for a teacher you address as usted?', ['Cuídate.','Muchos besos,','Un saludo,'], 'Un saludo,', 'Look for the equivalent of “Kind regards”.', 'Un saludo is a polite sign-off. Cuídate is familiar and Muchos besos is affectionate.'),
    choice('Which sign-off means “With love” for a close relative?', ['Un abrazo,','Con cariño,','Gracias por todo,'], 'Con cariño,', 'Cariño means affection.', 'Con cariño is a warm sign-off. Un abrazo means a hug.')
  ]
];

const extension = [
  choice('Which new sentence adds a reason to a plan?', ['Quiero pasear después.','Quiero pasear porque me ayuda a relajarme.','Quiero pasear y leer.'], 'Quiero pasear porque me ayuda a relajarme.', 'Find porque.', 'Porque explains why you want to go for a walk.'),
  choice('How would you change “Te deseo mucha suerte” for usted?', ['Le deseo mucha suerte.','Me deseo mucha suerte.','Te deseo buena suerte.'], 'Le deseo mucha suerte.', 'Use le for the person you are addressing formally.', 'Le replaces te in this wish.'),
  choice('Which sentence could go in a New Year card as your own goal?', ['Un saludo,','¡Felices vacaciones!','Me gustaría aprender a cocinar algo nuevo.'], 'Me gustaría aprender a cocinar algo nuevo.', 'A goal says what you would like to do.', 'Me gustaría means I would like to. Here the goal is to learn to cook something new.')
];
