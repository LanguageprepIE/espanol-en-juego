const doc = (title, ...lines) => ({ title, lines });
const fill = (phase, skill, prompt, pattern, answer, hint, explain, support, lang = 'es') =>
  ({ type: 'typed', phase, skill, prompt, pattern, answer, hint, explain, support, lang });
const write = (prompt, checklist, starters, support, target) =>
  ({ type: 'write', phase: 'Write', skill: 'writing', prompt, checklist, starters, support, target });
const easy = [
  {
    sources: [
      doc('Segunda tanda', 'Vera: Me gusta bailar, pero no me gustan los videojuegos. Los sábados dibujo con mi hermana. Quiero lápices.', 'Leo: Me gustan los deportes. Juego al fútbol con mi primo. Ya tengo un balón, pero no tengo guitarra. Quiero una guitarra.'),
      doc('Estante B', '17 · los lápices · paquete pequeño', '24 · el balón · paquete grande', '31 · la guitarra · paquete grande'),
    ],
    tasks: [
      fill('Recall','vocab','The labels are smudged. Type the two gift nouns in Spanish.', 'Para dibujar: los |.\nPara jugar al fútbol: el |.', ['lápices','balón'], 'Say each word aloud. Both start with a sound you can hear in the glossary.', 'Los lápices are used for drawing. El balón is used for football.', 'lápices · balón · guitarra · videojuegos'),
      fill('Read','details','What gift does Leo already have? Type the Spanish noun.', 'Leo ya tiene un |.', ['balón'], 'Ya tengo means I already have. Find it in Leo’s message.', 'Leo already has a ball. He asks for the guitar.', 'balón · paquete · lápiz'),
      fill('Build','likes','Repair the label. Choose the form by looking at what comes after the blank.', 'Me | bailar.\nNo me | los videojuegos.', ['gusta','gustan'], 'An action takes gusta. More than one thing takes gustan.', 'Bailar is an action, so use gusta. Los videojuegos is plural, so use gustan.', 'gusta · gustan'),
      fill('Apply','details','Complete Vera’s dispatch ticket. Use the profile and the shelf list.', 'Regalo: |\nNúmero: |', [['los lápices','lápices'],'17'], 'Find quiero in Vera’s message, then look for that present on Estante B.', 'Vera wants pencils. The shelf list gives number 17.', 'quiero = I want · número = number'),
      write('Write two short lines for a fictional gift label. Give a hobby and a present that fits.', ['Say what you like doing.', 'Say what gift you want.'], ['Me gusta…','Quiero…'], 'bailar · dibujar · tocar la guitarra · los lápices · el balón', '2 short sentences'),
      fill('Checkpoint','likes','Save a label for someone who likes books and reading. Type the two forms.', 'Me | los libros.\nMe | leer.', ['gustan','gusta'], 'Check whether the word after the gap is plural or an action.', 'Use gustan with los libros and gusta with the action leer.', 'leer = to read · los libros = books'),
    ],
  },
  {
    sources: [
      doc('Inventario de Nico', 'En el dormitorio hay una caja verde debajo de la cama. La caja azul está en el salón, al lado del sofá.'),
      doc('Aviso de Samira', 'La caja verde se queda en casa. Lleva la caja azul al carro. Mira bien el color.'),
    ],
    tasks: [
      fill('Recall','vocab','Re-label the map in Spanish. Type the missing letter groups.', 'Bedroom: el dormi|.\nLiving room: el sa|.', ['torio','lón'], 'Both words are in the mission glossary.', 'Dormitorio is the bedroom. Salón is the living room.', 'dormitorio · salón · jardín · cocina'),
      fill('Read','details','Complete the inventory. Where is the green box, and what is it under?', 'Habitación: |\nEstá debajo de la |.', [['dormitorio','el dormitorio'],'cama'], 'Start with the sentence that mentions verde.', 'The green box is in the bedroom, under the bed.', 'cama · sofá · dormitorio · salón'),
      fill('Build','writing','Correct the two signs using hay and está.', 'En el salón | una caja.\nLa caja | al lado del sofá.', ['hay','está'], 'Use hay to introduce something and está to say where a specific thing is.', 'Hay una caja introduces it. La caja está tells you where it is.', 'hay = there is · está = is located'),
      fill('Apply','details','Read the notice as well as the inventory. Which box goes on the cart, and from which room?', 'Caja |\nHabitación: |', ['azul',['salón','el salón']], 'Se queda means it stays. Look for the instruction that says lleva.', 'Samira wants the blue box on the cart. Nico’s inventory puts it in the living room.', 'llevar = to take · se queda = it stays'),
      write('Hide a fictional spare present. Write two clues for the person who has to find it.', ['Say the room and what is there.', 'Say exactly where the present is.'], ['En el… hay…','El regalo está…'], 'debajo de · al lado de · la cama · el sofá · la mesa', '2 short sentences'),
      fill('Checkpoint','details','Read the new note: «El bolso está en la cocina, debajo de la mesa». Give the room and furniture in English.', 'Room: |\nUnder the: |', ['kitchen',['table','the table']], 'Cocina tells you the room. Debajo de introduces what it is under.', 'The bag is in the kitchen, under the table.', null, 'en'),
    ],
  },
  {
    sources: [
      doc('Nota de Samira', 'Me levanto a las siete. Me ducho a las siete y cuarto. Luego desayuno. Por la noche me acuesto a las diez.'),
      doc('Nota de Nico', 'Hoy me levanto a las ocho. Me visto a las ocho y media. Vuelvo al almacén a la una.'),
    ],
    tasks: [
      fill('Recall','time','Write the two clock times in digits.', 'A las siete y cuarto: |\nA las ocho y media: |', [['7:15','07:15'],['8:30','08:30']], 'Y cuarto adds 15 minutes. Y media adds 30.', 'Seven plus a quarter gives 7:15. Eight plus half an hour gives 8:30.', 'y cuarto = quarter past · y media = half past'),
      fill('Read','details','Whose message gives the following details? Type the two names.', 'Desayuna después de ducharse: |\nVuelve al almacén a la una: |', ['Samira','Nico'], 'Look for desayuno and vuelvo in separate messages.', 'Samira has breakfast after showering. Nico returns to the warehouse at one.', 'desayunar = to have breakfast · volver = to return'),
      fill('Build','reflexive','Change Samira’s words from yo to ella. Type the pronoun and the verb ending.', 'Yo me ducho. → Ella | duch|.', ['se','a'], 'Change the reflexive pronoun and the ending when the person changes.', 'Ella se ducha. Se goes with ella and ducharse ends in -a here.', 'me · te · se / -o · -a · -as'),
      fill('Apply','stem','Put Nico’s return and Samira’s bedtime in the staff log.', 'Nico | al almacén a la una.\nSamira se | a las diez.', ['vuelve','acuesta'], 'Vuelvo and me acuesto keep ue when you write about Nico or Samira.', 'Yo vuelvo → Nico vuelve. Me acuesto → Samira se acuesta.', 'volver: vuelvo / vuelve · acostarse: me acuesto / se acuesta'),
      write('Invent a two-step morning routine for a royal helper. Include one time.', ['Use two actions.', 'Add a time to one action.'], ['Me levanto a…','Después me…'], 'levantarme → me levanto · ducharse → me ducho · a la una · a las ocho', '2 short sentences'),
      fill('Checkpoint','reflexive','Nico writes «Me levanto a las ocho». Rewrite the two missing words as a note about him.', 'Nico | a las ocho.', ['se levanta'], 'The note is about Nico. Change both me and levanto.', 'Nico se levanta a las ocho. The pronoun and ending must both match Nico.', 'yo me levanto · él se…'),
    ],
  },
  {
    sources: [
      doc('Carta de Mara', 'Soy baja y tengo el pelo corto. Mi hermano tiene un gato gris. Mi asignatura favorita es dibujo. Quiero lápices para dibujar con él.'),
      doc('Carta de Ivo', 'Soy tranquilo. Tengo una hermana y una perra pequeña. Me gusta la música. Quiero una guitarra.'),
    ],
    tasks: [
      fill('Recall','vocab','Restore the family and pet words on two torn labels.', 'Brother: el herm|.\nDog (female): la per|.', ['ano','ra'], 'Look at the family and pet words in the two letters.', 'Hermano means brother. Perra means female dog.', 'hermano · hermana · perro · perra'),
      fill('Read','details','What does Mara say about herself? Give her height and hair length in English.', 'Height: |\nHair length: |', ['short','short'], 'Baja refers to height. Pelo corto describes her hair.', 'She is short and has short hair. Those are two separate details.', 'height = estatura · pelo = hair', 'en'),
      fill('Read','details','Find the owner and colour of the cat in Mara’s letter. Use English.', 'Owner: |\nColour: |', [['her brother','mara’s brother',"mara's brother",'brother','mara s brother'],['grey','gray']], 'Check who comes before tiene un gato.', 'Mara’s brother has a grey cat. Mi hermano is the owner, and gris is the colour.', 'owner = the person who has the pet', 'en'),
      fill('Build','verbs','Fill in the description as if you were writing Mara’s letter.', 'Yo | baja.\nYo | el pelo corto.\nMi hermano | un gato.', ['soy','tengo','tiene'], 'Use ser for a description and tener for hair or pets.', 'Mara writes soy and tengo about herself. Mi hermano takes tiene.', 'soy · es · tengo · tiene'),
      fill('Apply','details','Finish the delivery label for the letter that mentions music.', 'Destinatario: |\nRegalo: |', ['Ivo',['guitarra','una guitarra','la guitarra']], 'Find música and then read the next sentence.', 'Ivo likes music and asks for a guitar.', 'destinatario = person receiving a present'),
      write('Write two lines for a fictional letter to the Kings. Add one personal detail and say what you like.', ['Choose a family, pet or description detail.', 'Say what you like in a second sentence.'], ['Tengo…','Soy…','Me gusta…'], 'una hermana · un perro · simpático/a · la música · dibujar', '2 short sentences'),
      fill('Checkpoint','details','Read the new line: «Mi hermana tiene una perra negra y yo tengo un gato blanco». Describe the sister’s pet in English.', 'Animal: |\nColour: |', [['dog','female dog'],'black'], 'Stop before y yo to find the sister’s information.', 'Una perra negra is a black dog. The white cat belongs to the writer.', 'hermana = sister · negra = black', 'en'),
    ],
  },
  {
    sources: [
      doc('Tablón de última hora', 'Nico: Pongo la mesa. Después preparo las cajas.', 'Samira: Doy de comer al gato. Después barro el suelo.'),
      doc('Aviso de Melchor', 'Hay que sacar la basura antes de las seis. Nico tiene que hacerlo.'),
    ],
    tasks: [
      fill('Recall','vocab','Restore the action word on each work label.', '| la mesa.\n| la cama.', ['poner','hacer'], 'Which infinitive goes with mesa? Which goes with cama?', 'Poner la mesa means to set the table. Hacer la cama means to make the bed.', 'hacer · poner · pasear · lavar'),
      fill('Read','details','Which two jobs does Samira do? Write the verbs as infinitives.', '| de comer al gato.\n| el suelo.', ['dar','barrer'], 'Look for doy and barro, then return them to the form you find in the glossary or bank.', 'Doy comes from dar. Barro comes from barrer.', 'dar · barrer · preparar · lavar'),
      fill('Build','verbs','Fill the missing letters in Nico’s regular present-tense forms.', 'Yo prepar| las cajas.\nNico prepar| las cajas.', ['o','a'], 'For preparar, use -o with yo and -a with Nico.', 'Yo preparo. Nico prepara. Both have the same stem, prepar-.', '-o · -as · -a'),
      fill('Apply','obligation','Use the notice to write who, which action and the time.', '| tiene que | la basura antes de las |.', ['Nico','sacar',['seis','6']], 'Find the person named after the general notice, then copy the action as an infinitive.', 'Nico tiene que sacar la basura antes de las seis.', 'Nico · Samira · sacar · poner · seis · siete'),
      write('Invent two lines for the next helper. Give one rule and describe one job you do.', ['Use hay que for the rule.', 'Use a yo form such as hago, pongo or doy.'], ['Hay que…','Yo…'], 'poner la mesa · hacer la cama · dar de comer al gato · sacar la basura', '2 short sentences'),
      fill('Checkpoint','verbs','A new table duty goes to Melchor. Type the present form and the infinitive.', 'Melchor | la mesa.\nTiene que | la mesa.', ['pone','poner'], 'The second line already has a verb before que.', 'Melchor pone. After tiene que use poner, the infinitive.', 'poner · pone · pongo'),
    ],
  },
  {
    sources: [
      { title: 'Programa revisado', rows: [['17:00','Música','la plaza'],['17:30','Salida de la cabalgata','el colegio'],['18:15','Recogida de cartas','el ayuntamiento']] },
      doc('Mensaje del equipo', 'Vamos al colegio para la salida. Después llevamos las cartas al ayuntamiento. Llegamos a las seis y cuarto.'),
    ],
    tasks: [
      fill('Recall','time','Complete the time phrases for the two afternoon events.', '17:00 → a las | de la tarde.\n17:30 → a las | de la tarde.', ['cinco','cinco y media'], '17:00 is five in the afternoon. Add y media for half past.', 'A las cinco and a las cinco y media are the two times.', 'cinco · media · cuarto'),
      fill('Read','details','Fill in the departure ticket with a time in digits and a place in Spanish.', 'Hora: |\nLugar: |', [['17:30','5:30 pm','5:30 p.m.','5:30'],['el colegio','colegio']], 'Find salida in the programme and read across the row.', 'The parade leaves from the school at 17:30.', 'salida = departure · lugar = place'),
      fill('Read','details','What do the team take after the departure, and where? Give both details in English.', 'Item: |\nDestination: |', [['letters','the letters'],['town hall','the town hall']], 'Read Después llevamos… in the team message.', 'The team take the letters to the town hall.', 'llevamos = we take · después = afterwards', 'en'),
      fill('Build','time','Complete the arrival note using a la and a las.', '13:00 → | una.\n18:15 → | seis y cuarto.', ['a la','a las'], 'Una is singular. Seis is plural.', 'Use a la una and a las seis y cuarto.', 'a la · a las'),
      fill('Apply','details','Make a card for the letter collection. Combine the two documents.', 'Recogida: |\nLugar: |', [['18:15','6:15','6:15 pm','6:15 p.m.'],['el ayuntamiento','ayuntamiento']], 'The team’s arrival and the letter collection happen at the same time.', 'They bring the letters to the town hall for the 18:15 collection.', 'recogida = collection'),
      write('Write a two-line programme for a fictional parade stop. Include an event, a time and a place.', ['Say when and where one activity happens.', 'Say where the team goes afterwards.'], ['La música empieza a… en…','Después vamos a…'], 'la plaza · el colegio · el ayuntamiento · a las cinco · a las seis y media', '2 short sentences'),
      fill('Checkpoint','time','Read «La música empieza a las seis y media en la plaza». Give the 24-hour time and place.', 'Hora: |\nLugar: |', ['18:30',['plaza','la plaza']], 'In this evening programme, seis y media is half past six in the evening.', 'The music starts at 18:30 in la plaza.', 'y media = half past · la plaza = square'),
    ],
  },
  {
    sources: [
      doc('Nota para el relevo', 'La caja azul está al lado de la puerta. Samira pone la mesa a las cinco. Nico lleva las cartas al carro.'),
      doc('Última pegatina', 'Salida del carro: 18:30. Hay que revisar la caja azul antes de salir.'),
    ],
    tasks: [
      fill('Read','details','Complete the handover table. Where is the blue parcel, and who takes the letters?', 'Caja azul: al lado de la |.\nCartas: |.', ['puerta','Nico'], 'Use the two sentences that mention the box and the letters.', 'The box is next to the door. Nico takes the letters to the cart.', 'la puerta = door · llevar = to take'),
      fill('Build','verbs','The next team needs a first-person message from Nico. Repair the sentence.', 'Nico lleva las cartas. → Yo | las cartas.', ['llevo'], 'Nico lleva becomes yo llevo. Check the last letter.', 'Llevar is regular. Nico lleva, but yo llevo.', 'llevo · lleva · llevas'),
      fill('Apply','obligation','Complete the order from the last label. What needs checking?', 'Hay que | la caja | antes de salir.', ['revisar','azul'], 'Copy the action as an infinitive and read the colour.', 'Hay que revisar la caja azul antes de salir.', 'revisar · revisa · azul · roja'),
      fill('Recall','time','Put the departure time into Spanish.', 'A las seis y |.', ['media'], '18:30 is half past six.', 'The cart leaves a las seis y media.', 'cuarto · media · menos cuarto'),
      fill('Checkpoint','writing','Check the dispatch against the notice. Repair the time in «El carro sale a las cinco».', 'El carro sale a las |.', ['seis y media'], 'Use the latest sticker. Five is Samira’s task time.', 'The cart leaves at 18:30, not at five. The correct phrase is seis y media.', '18:30 = seis y media de la tarde'),
      write('Write your own final note for the next team. Use the new handover clues or invent equally clear details.', ['Say where a parcel is.', 'Give an instruction or one helper’s task.', 'Include the departure time or a task time.'], ['La caja está…','Hay que…','El carro sale a…'], 'al lado de · la puerta · el carro · revisar · las cartas · a las seis y media', '3 short sentences'),
    ],
  },
];

const challenge = [
  {
    sources: [
      doc('Dos cartas sin etiqueta', 'Ada: Me gusta jugar al baloncesto, pero ya tengo un balón. Me gusta dibujar con mi hermana. No tengo lápices.', 'Rui: Me gusta la música y me gustan los deportes. Ya tengo una guitarra. Los domingos juego al fútbol con mi primo. No tengo balón.'),
      doc('Inventario del carro', 'P14 · guitarra · nombre borrado', 'P20 · balón · nombre borrado', 'P32 · lápices · nombre borrado'),
    ],
    tasks: [
      fill('Recall','vocab','Recover the Spanish words used for the ball and the pencils. Include both articles.', 'A ball: |\nPencils: |', [['un balón','el balón'],'los lápices'], 'Look at the nouns in the letters. Use the plural article for pencils.', 'El balón is masculine singular. Los lápices is masculine plural.'),
      fill('Read','details','Enter the parcel number for each child, using the letters and the inventory.', 'Ada: |\nRui: |', ['P32','P20'], 'Separate what they already have from what they need.', 'Ada has a ball but needs pencils (P32). Rui already has a guitar but needs a ball (P20).'),
      fill('Apply','details','Give the two details that rule out the other parcels. Reply in English.', 'Ada already has a: |\nRui already has a: |', [['ball','basketball'],'guitar'], 'Look after ya tengo in both letters.', 'Ada already has a ball and Rui already has a guitar.', null, 'en'),
      fill('Build','likes','Correct the verbs on these gift tags.', 'Me | jugar al baloncesto.\nMe | los deportes.\nMe | la música.', ['gusta','gustan','gusta'], 'Check whether each subject is an infinitive, a plural noun or a singular noun.', 'Use gusta with jugar and la música, and gustan with los deportes.'),
      write('Write two linked sentences justifying one gift using two facts from the clues.', ['Mention what the child likes.', 'Mention what they already have or still need.'], ['Elijo… porque…','Ya tiene… pero…'], 'because = porque · already = ya · but = pero', '2–3 sentences'),
      fill('Checkpoint','likes','Correct «Me gustan tocar la guitarra y me gusta los videojuegos» by replacing the two forms.', 'Me | tocar la guitarra y me | los videojuegos.', ['gusta','gustan'], 'The first thing liked is an action; the second is a plural noun.', 'Tocar is an infinitive and takes gusta. Los videojuegos is plural and takes gustan.'),
    ],
  },
  {
    sources: [
      doc('Plano con inventario', 'Cocina: caja roja al lado de la puerta. Salón: caja verde debajo de la mesa. Dormitorio: caja verde al lado de la cama. Jardín: caja roja debajo de la silla.'),
      doc('Cambio de instrucciones', 'Nico: Busca una caja verde. No está debajo de la mesa. Lleva la caja al carro después de recoger las cartas.', 'Samira: La caja roja del jardín se queda aquí.'),
    ],
    tasks: [
      fill('Recall','vocab','Write the Spanish phrase for each location from memory or check the glossary.', 'Under the table: |\nNext to the bed: |', ['debajo de la mesa','al lado de la cama'], 'The two parts start with debajo and al lado.', 'Debajo de la mesa is under the table; al lado de la cama is next to the bed.'),
      fill('Read','details','Recover the two Spanish details that identify the correct box.', 'Habitación: |\nPosición: |', [['dormitorio','el dormitorio'],'al lado de la cama'], 'Two boxes are green. Eliminate the one underneath a table.', 'The green box outside the living room is in the bedroom, next to the bed.'),
      fill('Read','details','The wrong garden parcel has been picked up. Enter its colour and where it belongs. Answer in English.', 'Colour: |\nPut it under the: |', ['red','chair'], 'Use Samira’s reminder and the garden entry in the inventory.', 'The garden box is red and belongs under the chair.', null, 'en'),
      fill('Build','writing','Correct both verbs in the message.', 'En el dormitorio | una caja.\nLas cartas | en el carro.', ['hay','están'], 'After the place, introduce a new item. In the next sentence locate plural letters.', 'Hay introduces una caja. Las cartas is plural, so están gives their location.'),
      fill('Apply','details','What must happen before the box goes on the cart? Complete the order in Spanish.', 'Primero hay que recoger |.\nDespués hay que llevar | al carro.', [['las cartas','cartas'],['la caja','la caja verde']], 'Find después de in Nico’s message and reverse it into primero / después.', 'Pick up the letters first, then take the box to the cart.'),
      write('Write a location clue for a colleague and tell them which similar parcel to leave behind.', ['Give colour, room and a precise position.', 'Use pero or a negative sentence to distinguish the other parcel.'], ['La caja… está…','La otra caja…'], 'debajo de · al lado de · se queda', '2–3 sentences'),
      fill('Checkpoint','details','New note: «No busques la caja azul debajo del sofá. Busca la caja roja encima de la mesa». Where exactly is the target? Answer in English.', 'On top of the: |\nColour: |', ['table','red'], 'The first sentence rules out a box. Use the second one.', 'The red parcel is on top of the table.', 'encima de = on top of', 'en'),
    ],
  },
  {
    sources: [
      doc('Parte de rutina habitual', 'Nico: Me levanto a las siete menos cuarto. Me ducho a las siete. Después me visto. Vuelvo al almacén a las cinco.'),
      doc('El turno de hoy', 'Hoy me levanto a las siete y cuarto. Vuelvo al almacén a las cinco y media. Samira se acuesta a las diez y yo me acuesto a las once.'),
    ],
    tasks: [
      fill('Recall','time','Write the two morning times in numbers.', 'Siete menos cuarto: |\nSiete y cuarto: |', [['6:45','06:45'],['7:15','07:15']], 'Menos cuarto means a quarter before the hour named.', 'Seven minus fifteen minutes is 6:45. Seven plus fifteen minutes is 7:15.'),
      fill('Read','details','Give both changes in today’s schedule. Use afternoon times in 24-hour format.', 'Nico gets up today at: |\nNico returns today at: |', [['7:15','07:15'],'17:30'], 'Read the second document rather than the routine sheet.', 'Today Nico gets up at 7:15 and returns at 17:30.', null, 'en'),
      fill('Build','reflexive','Correct the transcript about Nico. Include the pronouns.', 'Nico | (ducharse) a las siete y después | (vestirse).', ['se ducha','se viste'], 'Change me to se. Vestirse keeps i in se viste.', 'Nico se ducha y se viste. Both need se, and vestirse uses i here.', 'vestirse: me visto / se viste'),
      fill('Build','stem','Write the third-person forms in the staff log.', 'Nico | a las cinco y media (volver).\nSamira se | a las diez (acostarse).', ['vuelve','acuesta'], 'Both use ue in the stem. Check which ending fits each infinitive.', 'Volver → vuelve. Acostarse → se acuesta.'),
      write('Compare Nico’s normal morning with today. Then add one line about Samira’s bedtime.', ['Use two different times for Nico.', 'Write about Nico and Samira in the third person.'], ['Normalmente Nico se…','Hoy…','Samira se…'], 'a las siete menos cuarto · a las siete y cuarto · se acuesta', '2–3 sentences'),
      fill('Checkpoint','reflexive','Rewrite «Me acuesto a las once» from Samira’s point of view talking about Nico.', 'Nico | a las once.', ['se acuesta'], 'Change the pronoun, keep the stem change and match the ending to Nico.', 'Me acuesto becomes Nico se acuesta.'),
    ],
  },
  {
    sources: [
      doc('Carta de Celia', 'Mi hermano Leo tiene el pelo corto. Yo tengo el pelo rizado y soy simpática. Mi asignatura favorita es historia. Dibujo con mi amiga después del colegio. Tenemos una perra negra.'),
      doc('Carta de Martín', 'Soy simpático y tengo el pelo corto. Mi hermana tiene una perra negra también. Me gustan las matemáticas. Los sábados toco la guitarra y los domingos juego al fútbol.'),
      doc('Dos etiquetas', 'A · un regalo para dibujar con una amiga. B · un regalo para tocar música los sábados.'),
    ],
    tasks: [
      fill('Recall','vocab','Give the Spanish school subjects from the two letters. Include articles.', 'History: |\nMaths: |', ['la historia','las matemáticas'], 'Check singular and plural as you write each subject.', 'Historia is singular. Matemáticas is plural.'),
      fill('Read','details','Give the two details Celia provides about herself. Answer in English.', 'Hair: |\nPersonality: |', [['curly','curly hair'],['friendly','nice','kind','pleasant','likable','likeable','friendly person','a friendly person']], 'Ignore the first line about her brother and start at Yo.', 'Celia has curly hair and says she is friendly.', null, 'en'),
      fill('Read','details','Complete the delivery register with the two names and the Spanish object for label B.', 'A: |\nB: |\nRegalo B: |', ['Celia','Martín',['la guitarra','guitarra','una guitarra']], 'A depends on who draws with a friend. B depends on who plays music on Saturdays.', 'A is Celia. B is Martín, who plays guitar on Saturdays.'),
      fill('Build','verbs','Repair the record by putting the descriptions into the third person.', 'Celia | simpática y | el pelo rizado.\nMartín | al fútbol el domingo.', ['es','tiene','juega'], 'Use ser for personality, tener for hair, and jugar for football. Use the form for one person.', 'Celia es simpática y tiene el pelo rizado. Martín juega al fútbol.', 'jugar: yo juego / él juega'),
      fill('Apply','details','Both letters mention a dog. Who exactly owns the dog in Martín’s letter? Answer in English.', 'Owner: |\nColour: |', [['his sister',"martin's sister","martín’s sister","martin’s sister",'sister'],'black'], 'Look at who comes before tiene and at the adjective after perra.', 'His sister owns the dog. It is black.', null, 'en'),
      write('Write a reply to one fictional child. Give two relevant details from their letter and connect them to a present.', ['Use two details about the same child.', 'Link one activity or like to the present.'], ['Hola…','Te gusta…','El regalo es… porque…'], 'te gusta + action / one thing · te gustan + plural', '2–3 sentences'),
      fill('Checkpoint','details','New lines: «Mi hermana juega al tenis, pero yo juego al fútbol. Mi hermana tiene un gato gris». Give the sister’s sport and pet colour in English.', 'Sport: |\nColour: |', ['tennis',['grey','gray']], 'Keep the two facts about the sister separate from the writer’s football.', 'The sister plays tennis and her cat is grey.', null, 'en'),
    ],
  },
  {
    sources: [
      doc('Reparto inicial', 'Nico: Pongo la mesa y preparo las cajas. Samira: Doy de comer al gato. Melchor: Hago la cama y saco la basura.'),
      doc('Cambio de turno', 'Samira prepara las cajas. Nico da de comer al gato y todavía pone la mesa. Melchor tiene que sacar la basura antes de las seis.'),
    ],
    tasks: [
      fill('Recall','vocab','Recover the infinitive for each chore. Use the full verb spelling.', '| la mesa.\n| de comer al gato.\n| la cama.', ['poner','dar','hacer'], 'Which action belongs with mesa, comida and cama?', 'Poner la mesa, dar de comer al gato and hacer la cama.'),
      fill('Read','details','Fill in the new assignments. Who prepares the boxes and who feeds the cat now?', 'Cajas: |\nGato: |', ['Samira','Nico'], 'Use Cambio de turno. Compare it with the original board.', 'Samira now prepares the boxes, and Nico feeds the cat.'),
      fill('Build','verbs','Rewrite the update as two first-person messages.', 'Samira: Yo | las cajas.\nNico: Yo | de comer al gato y | la mesa.', ['preparo','doy','pongo'], 'Use one regular -ar form and two irregular yo forms.', 'Preparo is regular. Nico says doy and pongo.'),
      fill('Apply','obligation','Complete the note using the named person, infinitive and deadline.', '| tiene que | la basura antes de las |.', ['Melchor','sacar',['seis','6']], 'Find the deadline in the change notice and keep sacar in the infinitive.', 'Melchor tiene que sacar la basura antes de las seis.'),
      write('Write a new handover note from Samira. Describe one task you do and give a separate instruction to the team.', ['Use an appropriate yo form.', 'Use hay que or tener que plus an infinitive.'], ['Yo…','Antes de las… hay que…'], 'preparo · hago · pongo · doy · revisar · sacar', '2–3 sentences'),
      fill('Checkpoint','obligation','Repair «Nico tiene que da de comer al gato y Melchor hace que sacar la basura». Fill in the correct expressions.', 'Nico tiene que | de comer al gato y Melchor | sacar la basura.', ['dar','tiene que'], 'Use dar after que. The second subject also needs tener que.', 'Nico tiene que dar de comer al gato. Melchor tiene que sacar la basura.'),
    ],
  },
  {
    sources: [
      { title: 'Programa revisado', rows: [['17:30','Música','la plaza'],['17:45','Salida','el colegio'],['18:15','Llegada','el ayuntamiento'],['18:30','Recogida de cartas','el ayuntamiento']] },
      doc('Control de paso', 'La plaza abre a las seis y media. El carro tarda diez minutos desde la plaza hasta el ayuntamiento. Entrega la caja antes de las siete.'),
      doc('Mensaje del equipo', 'La primera caja está lista a las seis y cuarto. La segunda está lista a las siete menos cuarto. Solo hacemos un viaje y esperamos a la segunda caja.'),
    ],
    tasks: [
      fill('Recall','time','Convert both times from the clues to 24-hour numbers.', 'A las seis y cuarto: |\nA las siete menos cuarto: |', ['18:15','18:45'], 'Work from the hour named and add or subtract fifteen minutes.', 'Six plus a quarter is 18:15. Seven minus a quarter is 18:45.'),
      fill('Read','details','When does the square open, and how long is the drive?', 'Opens at (24-hour clock): |\nDrive in minutes: |', ['18:30','10'], 'Both facts are in Control de paso, not the parade schedule.', 'The square opens at 18:30, and the drive takes ten minutes.', null, 'en'),
      fill('Apply','time','The team makes one trip and waits for both boxes. Calculate the earliest departure and delivery (24-hour clock).', 'Sale a las: |\nLlega a las: |', ['18:45','18:55'], 'Find the later of the square opening and both boxes being ready. Then add ten minutes.', 'The second box is not ready until 18:45. Arrival is 18:55.'),
      fill('Read','details','Find the place where the letters are collected and its time. Give the place in English and the time in digits.', 'Place: |\nTime: |', [['town hall','the town hall'],'18:30'], 'Follow the Recogida de cartas row across the programme.', 'Letters are collected at 18:30 at the town hall.', null, 'en'),
      write('Send a short radio message explaining why the cart can deliver both boxes on time. Give times and a reason.', ['Say when you leave and arrive.', 'Explain why you wait.'], ['Salimos a… porque…','Llegamos a…'], 'esperar = to wait · tardar = to take time · antes de = before', '2–3 sentences'),
      fill('Build','time','Write 18:45 and 18:55 in words to confirm the radio message.', 'Salimos a las |.\nLlegamos a las |.', [['siete menos cuarto','seis y cuarenta y cinco'],['siete menos cinco','seis y cincuenta y cinco']], 'For menos you name the next hour, las siete.', '18:45 is siete menos cuarto. 18:55 is siete menos cinco.'),
      fill('Checkpoint','details','New notice: «La plaza abre a las seis y cincuenta». The cart takes ten minutes and the delivery must be before 19:00. Give the earliest arrival and answer yes or no.', 'Arrival: |\nOn time: |', ['19:00','no'], 'Add ten minutes to 18:50. Antes de las siete excludes 19:00 exactly.', 'The first arrival is 19:00. No, that is not before 19:00.', null, 'en'),
    ],
  },
  {
    sources: [
      doc('Borrador de Samira', 'La caja roja está en el carro. Pongo la mesa a las cinco. Nico vuelve a la plaza a las seis y cuarto. Hay que revisar las cartas.'),
      doc('Cambio de última hora', 'La caja roja está al lado de la puerta, no en el carro. La caja azul sí está en el carro. Nico vuelve más tarde, a las seis y media. El carro sale a las siete menos cuarto.'),
    ],
    tasks: [
      fill('Recall','vocab','Recover the key phrases for a location and a delivery time.', 'Next to: |\nQuarter to seven: |', ['al lado de',['siete menos cuarto','a las siete menos cuarto']], 'Check the glossary or the change notice.', 'Al lado de indicates position; siete menos cuarto is quarter to seven.'),
      fill('Read','details','Cross out the outdated details and give the current locations in English.', 'Red parcel: next to the |\nBlue parcel: in the |', ['door',['cart','carriage']], 'Use the change notice. Sí confirms the blue parcel’s location.', 'The red parcel is by the door. The blue parcel is on the cart.', null, 'en'),
      fill('Read','time','Give Nico’s updated return and the cart departure in 24-hour digits.', 'Nico: |\nCart: |', ['18:30','18:45'], 'The second note replaces the draft. Menos cuarto is 15 minutes before seven.', 'Nico returns at 18:30 and the cart leaves at 18:45.', null, 'en'),
      fill('Build','verbs','Change Samira’s first-person statement into the third person. Include the unchanged plural item.', 'Samira | la mesa.\nHay que revisar |.', ['pone',['las cartas','cartas']], 'Pongo changes when you write about Samira. The change notice does not replace the instruction about the letters.', 'Samira pone la mesa and the team still has to check the letters.'),
      fill('Apply','obligation','Assign the shared check to Nico. Use the appropriate infinitive.', 'Nico tiene que | antes de salir.', [['revisar las cartas','revisar cartas']], 'After tiene que use the same action as after hay que.', 'Nico tiene que revisar las cartas antes de salir.'),
      write('Draft two linked lines explaining one change in the handover and what the team has to do.', ['State the updated fact.', 'Add an instruction using hay que or tiene que.'], ['La caja…','Antes de salir hay que…'], 'al lado de · el carro · revisar las cartas', '2–3 sentences'),
      fill('Build','writing','Replace the rough times with complete time phrases, including a la or a las.', 'Vuelve |.\nSale |.', ['a las seis y media','a las siete menos cuarto'], 'Both times use a las. Read the updated note.', 'Vuelve a las seis y media. Sale a las siete menos cuarto.'),
      fill('Apply','details','What do you keep from the earlier note? Enter Samira’s duty and the time in Spanish.', 'Samira | a las |.', ['pone la mesa',['cinco','cinco de la tarde']], 'The update changes two locations and times, but it does not reassign the table duty.', 'Samira pone la mesa a las cinco.'),
      fill('Checkpoint','details','The last label says «La caja roja está al lado de la puerta. Sale con el carro a las siete menos cuarto». Give the exact location and departure time.', 'Location: next to the |\nDeparture (24-hour): |', ['door','18:45'], 'Use both sentences. Convert a quarter to seven to an evening time.', 'The red parcel is by the door and leaves at 18:45.', null, 'en'),
    ],
  },
];

const bonuses = {
  0: {
    title: 'El roscón del relevo',
    intro: 'El equipo tiene hambre. Hay un problema: tenemos dos cajas de roscón y solo una va al salón.',
    sources: [doc('Etiquetas del roscón', 'Caja A: roscón pequeño con chocolate. Caja B: roscón grande sin chocolate.'),
      doc('Nota de Samira', 'En el salón hay seis personas. Necesitan el roscón grande. El pequeño se queda en la cocina.')],
    tasks: [
      fill('Read','details','Which box goes to the living room? Enter its letter and the reason keyword.', 'Caja: |\nTamaño: |', ['B','grande'], 'Use the number of people and the size in Samira’s note.', 'The living room needs the big roscón, which is box B.'),
      write('Leave a short note telling the team where the small roscón stays and where to take the big one.', ['Use both places.', 'Distinguish the two sizes.'], ['El roscón pequeño…','Hay que llevar…'], 'el salón · la cocina · grande · pequeño', '2 short sentences'),
    ],
  },
  1: {
    title: 'Una visita al belén',
    intro: 'Melchor prepara una visita rápida al belén antes de regresar al centro. Hay que elegir una hora.',
    sources: [doc('Cartel de la plaza', 'El belén abre a las cinco y media. La visita termina a las seis.'),
      doc('Plan del equipo', 'Nico vuelve a la plaza a las cinco y cuarenta y cinco. Samira tiene que estar en el almacén a las seis y cuarto.')],
    tasks: [
      fill('Apply','time','Write the first time Nico can join and the time the visit ends (24-hour digits).', 'Nico llega: |\nFin de la visita: |', ['17:45','18:00'], 'Find the return time and check it against the opening and closing times.', 'He gets there at 17:45. The visit ends at 18:00.'),
      write('Write a two-line plan for the team. Say where they meet and what Samira has to do next.', ['Include a location and a time.', 'Use tiene que for Samira’s next job.'], ['Nos vemos en…','Samira tiene que…'], 'la plaza · el almacén · a las seis y cuarto', '2 short sentences'),
    ],
  },
  3: {
    title: 'El buzón del seis de enero',
    intro: 'Queda una carta de agradecimiento. Elige a quién va dirigida antes de cerrar el buzón.',
    sources: [doc('Nota junto al buzón', 'Para el equipo que trae un balón. En mi carta digo que me gustan los deportes. Gracias por el regalo.'),
      doc('Registro de entregas', 'Mara: lápices. Martín: balón. Ivo: guitarra.')],
    tasks: [
      fill('Read','details','Match the thank-you note to the delivery. Write the name and the gift in Spanish.', 'Nombre: |\nRegalo: |', ['Martín',['balón','el balón','un balón']], 'Find the object in both documents.', 'The note thanks the team for a ball. The delivery log puts Martín with the ball.'),
      write('Choose another child in the register and write their two-line thank-you note.', ['Mention the right gift.', 'Say what the child likes doing with it.'], ['Gracias por…','Me gusta…'], 'dibujar · tocar la guitarra · los lápices · la guitarra', '2 short sentences'),
    ],
  },
};

export function expandMission(mission, index) {
  const versions = { easy: easy[index], challenge: challenge[index] };
  return Object.fromEntries(Object.entries(versions).map(([level, expansion]) => {
    const original = mission[level];
    const added = expansion.tasks.map(task => ({ ...task, sources: expansion.sources }));
    const ending = index === 6 && level === 'challenge'
      ? [{ ...original.tasks[0], phase: 'Write', sources: expansion.sources, target: '35–50 words',
        checklist: ['Give the updated location of one parcel.', 'Describe what a helper does and include a time.', 'Give an instruction with hay que or tener que.', 'Give the updated departure time.'],
        prompt: 'Write the final handover of about 35–50 words in Spanish. Use the latest information and keep any details that still apply.' }]
      : [];
    const originals = ending.length ? [] : original.tasks;
    const tasks = [...originals, ...added, ...ending].map((task, position) => ({
      ...task,
      key: position < originals.length ? String(position) : 'e' + (position - originals.length),
    }));
    return [level, { ...original, original, bonus: bonuses[index] ?? original.bonus, tasks }];
  }));
}
