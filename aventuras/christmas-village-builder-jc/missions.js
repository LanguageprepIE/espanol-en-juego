const write = (label, ...answers) => ({ label, answers });
const pick = (label, answer, ...choices) => ({ label, answers:[answer], choices:[answer,...choices] });
const order = (label, answer, ...tiles) => ({ label, answers:[answer], tiles });
const activity = (title, hint, ...fields) => ({ title, hint, fields });
const mission = (title, groups, reading, glossary, model, easy, intermediate) =>
  ({ title, groups, reading, glossary, model, easy, intermediate });

export const missions = [
  mission('1 · El programa del festival', ['buildings','lights'], [
    'A · HORARIO DEL SÁBADO. Taller de adornos: de 15:30 a 16:15, en la biblioteca. Coro: de 16:45 a 17:15, en la plaza. Encendido de luces: a las 18:00, en la plaza.',
    'B · AVISO DE LA BIBLIOTECA. Hay doce plazas en el taller. La inscripción termina el viernes a las seis. Para participar, basta con dejar tu nombre en recepción.',
    'C · MENSAJE DE NOA. El sábado llego al pueblo a las cuatro y media. Tengo que coger el autobús a las cinco y media. Quiero ver una actividad completa.'
  ], [['el encendido','switching on'],['la inscripción','registration'],['la plaza','square / spot on an activity'],['basta con','all you need to do is']],
  'El coro empieza a las cinco menos cuarto. Notice the difference between «a las» and «de… a…».', [
    activity('Match each event with its location.', 'Look for en and then the place name.', pick('Workshop','library','square','reception'),pick('Choir','square','library','bus stop')),
    activity('Copy the two times from the timetable. Type only the time in digits (24-hour clock, e.g. 14:05).', 'In the timetable the first time is the start and the second is the finish.',write('Workshop start time (H:MM)','15:30','15.30'),write('Choir finish time (H:MM)','17:15','17.15')),
    activity('Read the library notice for two booking details.', 'Plazas means available spots here.',write('How many spots? Use digits.','12'),pick('Registration closes','Friday at 6 pm','Saturday at 6 pm','Friday at 5 pm')),
    activity('Compare A and C. What can Noa attend in full?', 'The activity must start after 16:30 and end before 17:30.',pick('Choose the whole event she can attend.','el coro','el taller','el encendido de luces'),write('How many minutes are there between the end and her bus?','15')),
    activity('Build the line for the noticeboard.', 'Say empieza a las for the start time.',order('The choir starts at quarter to five.','El coro empieza a las cinco menos cuarto','a las cinco','El coro','menos cuarto','empieza')),
    activity('Translate both sentences into Spanish. Write the full sentences and spell out the time.', 'Use the example to turn 15:30 into Spanish words.',write('The workshop starts at half past three.','El taller empieza a las tres y media','El taller comienza a las tres y media'),write('The lights are in the square.','Las luces están en la plaza'))
  ], [
    activity('Read A and B. Give two booking details in English.', 'Plazas in B refers to capacity. Termina refers to the deadline.',write('How many spots? Use digits.','12'),write('Deadline (day and time, e.g. Monday 4 pm)','Friday 6 pm','Friday at 6 pm','Friday at 6pm','Friday 6pm','Friday 18:00')),
    activity('Calculate the length of each session. Give minutes in digits.', 'Subtract start time from end time.',write('Taller','45'),write('Coro','30')),
    activity('Use A and C to find an event Noa can attend from start to finish and work out the time before her bus.', 'Exclude events already under way or starting after Noa leaves.',write('Which event can Noa attend in full? Give its name in Spanish.','el coro','coro'),write('Minutes left after the event','15')),
    activity('Corrige los dos avisos con la información de A.', 'Conserva la frase y cambia el dato que no coincide.',write('El taller empieza a las cuatro y media.','El taller empieza a las tres y media'),write('El coro canta en la biblioteca.','El coro canta en la plaza')),
    activity('Escribe las horas del cartel con palabras.', 'Usa menos cuarto para :45 e y cuarto para :15.',write('El coro empieza a las… (write the whole sentence)','El coro empieza a las cinco menos cuarto'),write('El coro termina a las… (write the whole sentence)','El coro termina a las cinco y cuarto')),
    activity('Escribe dos mensajes para Noa.', 'Para decir lo que puede hacer, usa puedes + infinitivo. Para preguntar por otro evento, recuerda la hora del autobús.',write('You can see the choir.','Puedes ver el coro','Tú puedes ver el coro'),write('The lights are switched on at six. (use Se encienden las luces…)','Se encienden las luces a las seis','Las luces se encienden a las seis'))
  ]),
  mission('2 · Cambio de planes por la nieve', ['nature','trees'], [
    'A · PREVISIÓN DEL SÁBADO. De dos a cuatro, estará nublado. A partir de las cuatro y media, nevará con fuerza. Después de las siete, dejará de nevar.',
    'B · AVISO MUNICIPAL. Si nieva, se suspenden las actividades al aire libre. La biblioteca abre hasta las cuatro y media. El polideportivo está abierto desde las cuatro hasta las siete y tiene un escenario. El salón del colegio está cerrado todo el día.',
    'C · EQUIPO DEL CORO. Necesitamos un sitio cerrado con escenario para cantar de 16:45 a 17:15. Podemos mantener esa hora.'
  ], [['a partir de','from onwards'],['dejar de','to stop doing'],['al aire libre','outdoors'],['el polideportivo','sports centre'],['hasta','until']],
  'Si nieva, el coro canta dentro. «Desde» marks the start; «hasta» marks the end.', [
    activity('Match each weather phrase to English.', 'Nublado describes clouds. Nevará comes from nevar.',pick('estará nublado','it will be cloudy','it will be windy','it will be sunny'),pick('nevará con fuerza','it will snow heavily','it will stop snowing','it will rain lightly')),
    activity('Find both times in the forecast. Use H:MM in the 24-hour clock.', 'A partir de marks the start. Después de marks what happens after.',write('Heavy snow starts','16:30'),write('It stops snowing after…','19:00')),
    activity('Check the venues in notice B.', 'Hasta tells you when a place closes. Todo el día means all day.',pick('Venue that closes at 16:30','library','sports centre','school hall'),pick('Venue closed all day','school hall','library','sports centre')),
    activity('Combine A, B and C to move the choir.', 'The venue must be indoors, have a stage and stay open past 17:15.',pick('Where can they sing?','en el polideportivo','en el salón del colegio','en la biblioteca'),pick('What does the place offer?','a stage','a bus stop','a later start time')),
    activity('Build the change of plan.', 'Put Si nieva first. Use en el for the place.',order('If it snows, the choir sings in the sports centre.','Si nieva el coro canta en el polideportivo','canta','en el polideportivo','Si nieva','el coro')),
    activity('Write two short lines for the updated notice.', 'Use empieza and the time from C. Use the weather word from A.',write('It will snow.','Nevará','Va a nevar'),write('The choir starts at quarter to five.','El coro empieza a las cinco menos cuarto'))
  ], [
    activity('Find the weather window in A. Use 24-hour digits.', 'Report the time heavy snow starts and the time after which it stops.',write('Starts','16:30'),write('Stops after','19:00')),
    activity('Use B and C to rule out two venues.', 'Use the closing time and cerrado todo el día.',write('Which venue closes before the choir starts? In English.','the library','library'),write('Which venue is closed all day? In English.','the school hall','school hall')),
    activity('Choose a venue and check the timing.', 'The venue must be open for the entire performance and offer a stage.',write('Nombre del recinto en español','el polideportivo','polideportivo'),write('How many minutes after the venue opens does the choir start?','45')),
    activity('Corrige dos detalles del aviso de emergencia.', 'Usa la previsión y el aviso municipal.',write('Nevará a partir de las tres y media.','Nevará a partir de las cuatro y media'),write('El polideportivo cierra a las seis.','El polideportivo cierra a las siete')),
    activity('Explica el cambio de lugar en español.', 'Completa una razón con porque y el tiempo verbal que usas para una previsión.',write('The choir sings indoors because it will snow. (El coro canta dentro…)','El coro canta dentro porque nevará','El coro canta dentro porque va a nevar'),write('The sports centre has a stage.','El polideportivo tiene un escenario')),
    activity('Redacta la actualización para el público.', 'Une el lugar y la hora. Escribe la hora con palabras.',write('The choir starts at the sports centre at quarter to five.','El coro empieza en el polideportivo a las cinco menos cuarto','El coro empieza a las cinco menos cuarto en el polideportivo'),write('The school hall is closed.','El salón del colegio está cerrado'))
  ]),
  mission('3 · El puesto de chocolate', ['objects','decorations'], [
    'A · MENÚ. Chocolate caliente: 2 €. Roscón: 3 €. Bocadillo de queso: 4 €. Té: 1 €. El roscón lleva almendras. Las demás opciones del menú no llevan frutos secos.',
    'B · PEDIDO DE VERA. Tengo cinco euros. Quiero una bebida caliente y algo de comer. Tengo alergia a los frutos secos. Prefiero el chocolate, pero también me gusta el té.',
    'C · AVISO DEL PUESTO. Se paga en efectivo. A partir de las seis, no quedan bocadillos.'
  ], [['lleva','contains'],['los frutos secos','nuts'],['en efectivo','in cash'],['no quedan','there are none left']],
  'El té cuesta un euro. El té y el bocadillo cuestan cinco euros en total.', [
    activity('Find two prices. Type digits only.', 'Look at the price beside each item.',write('Hot chocolate','2'),write('Cheese sandwich','4')),
    activity('Read the allergy information.', 'Lleva means contains in a menu.',pick('Which item contains nuts?','roscón','té','bocadillo de queso'),pick('Which ingredient does the menu name?','almendras','queso','chocolate')),
    activity('Match the menu to Vera’s budget and allergy.', 'Choose a drink and food. Count the cost of both.',pick('Which order meets every condition?','té y bocadillo','chocolate y bocadillo','té y roscón'),write('Total in euros','5')),
    activity('Check the stall notice.', 'En efectivo tells you how to pay. A partir de gives a cut-off.',pick('How do you pay?','cash','card','online'),pick('When is the sandwich unavailable?','from six onwards','before six','from four onwards')),
    activity('Build the sentence for the stall assistant.', 'Quiero goes before the two items.',order('I would like a tea and a cheese sandwich.','Quiero un té y un bocadillo de queso','y','un bocadillo de queso','Quiero','un té')),
    activity('Write two lines for Vera.', 'Use cuesta for one item and because = porque.',write('The sandwich costs four euros.','El bocadillo cuesta cuatro euros','El bocadillo de queso cuesta cuatro euros'),write('I choose tea because it costs one euro.','Elijo el té porque cuesta un euro'))
  ], [
    activity('Find two details in the menu and stall notice.', 'The menu names a specific nut. The stall notice names a method of payment.',write('Which nut? In English.','almonds','almond'),write('How can customers pay? In English.','cash','in cash','with cash')),
    activity('Compare possible combinations. Give euro amounts in digits.', 'Add up the price of the drink and food in each order.',write('Chocolate and sandwich','6'),write('Tea and sandwich','5')),
    activity('Use both the menu and Vera’s message.', 'Her choice must meet the allergy condition and cost no more than five euros.',write('Pedido en español','té y bocadillo','té y bocadillo de queso','un té y un bocadillo de queso','un té y un bocadillo'),write('How much would she have left? In digits.','0')),
    activity('Check what happens if Vera arrives at 18:05.', 'The only food left contains the ingredient she must avoid.',write('Which item has sold out? In English.','sandwiches','cheese sandwiches','the sandwich','the cheese sandwich','sandwich','cheese sandwich'),write('Which item of food remains? Use the Spanish name.','roscón','el roscón')),
    activity('Corrige las dos frases del puesto.', 'Busca el precio exacto y el ingrediente del roscón.',write('El té cuesta dos euros.','El té cuesta un euro'),write('El roscón no lleva almendras.','El roscón lleva almendras')),
    activity('Escribe un mensaje justificando el cambio de bebida.', 'Usa elijo y porque. Para total de dos cosas, usa cuestan.',write('I choose tea because the hot chocolate costs two euros.','Elijo el té porque el chocolate caliente cuesta dos euros'),write('The tea and the sandwich cost five euros.','El té y el bocadillo cuestan cinco euros','El té y el bocadillo de queso cuestan cinco euros'))
  ]),
  mission('4 · Las normas y los animales', ['animals'], [
    'A · AVISO DEL REFUGIO. El sábado recogemos mantas para los animales de 15:00 a 17:00 en la entrada del parque. Las mantas tienen que estar limpias y secas. No se admite comida.',
    'B · NORMAS DEL PARQUE. Hay que usar el camino principal. Si hay hielo, se cierra la puerta norte. La puerta sur abre hasta las cinco y media.',
    'C · MENSAJE DE LEO. Hay hielo. Llego a las cuatro y media. Tengo una manta limpia, pero está mojada. Mi hermana tiene otra limpia y seca.'
  ], [['el refugio','shelter'],['la manta','blanket'],['mojado/a','wet'],['seco/a','dry'],['la puerta','gate'],['no se admite','not accepted']],
  'Hay que usar el camino principal. La manta tiene que estar limpia y seca.', [
    activity('Read what the shelter accepts.', 'Find mantas, then look for two adjectives.',pick('What should visitors bring?','blankets','food','toys'),pick('What condition are they in?','clean and dry','clean and wet','dry and dirty')),
    activity('Find the collection place and finish time.', 'En la entrada means at the entrance.',pick('Drop-off point','park entrance','school hall','library'),write('End of collection, H:MM in 24-hour time','17:00')),
    activity('Use B and C to choose the gate.', 'There is ice, so one gate is closed.',pick('Which gate should Leo use?','la puerta sur','la puerta norte'),write('Closing time for the south gate, H:MM in 24-hour time','17:30')),
    activity('Use A and C to choose a blanket.', 'Compare wet or dry and work out if Leo arrives in time.',pick('Whose blanket is accepted?','his sister’s','Leo’s','neither'),write('Minutes left before the collection ends','30')),
    activity('Build the park rule.', 'Start with Hay que, then use the infinitive.',order('Everyone must use the main path.','Hay que usar el camino principal','el camino principal','usar','Hay que')),
    activity('Write both lines of the notice.', 'Use the model and the bilingual glossary.',write('The blanket must be dry.','La manta tiene que estar seca'),write('The south gate is open.','La puerta sur está abierta'))
  ], [
    activity('Read A. Extract two conditions in English.', 'One question asks for two adjectives. The other asks what the refuge refuses.',write('Condition of the blankets','clean and dry','dry and clean'),write('What is not accepted?','food')),
    activity('Use A and C to check both timing and suitability.', 'Compare Leo’s arrival with the collection deadline. Look for mojada.',write('Minutes left when Leo arrives','30'),write('Why is Leo’s own blanket unsuitable? Write the adjective in Spanish.','mojada')),
    activity('Compare the two gates using B and C.', 'The ice changes the route. Compare A and B for the two deadlines.',write('Which gate can Leo enter? En español.','sur','la puerta sur','puerta sur'),write('How many minutes after the blanket collection does that gate close?','30')),
    activity('Corrige las instrucciones.', 'Comprueba la puerta afectada por el hielo y la regla del camino.',write('Si hay hielo, se cierra la puerta sur.','Si hay hielo se cierra la puerta norte'),write('Hay que usar el camino pequeño.','Hay que usar el camino principal')),
    activity('Redacta dos normas del parque.', 'Usa hay que para todos y tienen que para las mantas.',write('Everyone must use the main path.','Hay que usar el camino principal'),write('The blankets must be clean and dry.','Las mantas tienen que estar limpias y secas')),
    activity('Escribe a Leo para explicar tu decisión.', 'Une una instrucción con una razón usando porque.',write('Use the south gate because there is ice.','Usa la puerta sur porque hay hielo'),write('Your sister’s blanket is clean and dry.','La manta de tu hermana está limpia y seca'))
  ]),
  mission('5 · Última hora en Villa Estrella', ['characters'], [
    'A · PROGRAMA DEFINITIVO. Taller: a las tres y media en la biblioteca. Coro: a las cinco menos cuarto en el polideportivo. Durante la nevada se cancela el encendido en la plaza.',
    'B · PLAN DE LAS LUCES. El encendido se traslada al domingo a las seis de la tarde en la plaza. Si vuelve a nevar, habrá chocolate caliente en el polideportivo en vez del encendido.',
    'C · NOTA PARA VISITANTES. El domingo, el último autobús sale de la plaza a las siete menos cuarto. Hay que llegar a la parada diez minutos antes.'
  ], [['definitivo','final'],['se traslada','moves / is rescheduled'],['en vez de','instead of'],['la parada','bus stop'],['antes','before']],
  'El domingo hay luces en la plaza. Si nieva, habrá chocolate en el polideportivo.', [
    activity('Find what stays in the final plan.', 'Find each activity in A. Check where each event takes place.',pick('Workshop location','library','sports centre','square'),pick('Choir location','sports centre','square','library')),
    activity('Read the replacement plan.', 'Use B for the new day. The clause after Si vuelve a nevar is the alternative.',pick('New day for the lights','Sunday','Saturday','Friday'),pick('Alternative if it snows again','hot chocolate','a choir','a workshop')),
    activity('Give two times for Sunday. Use H:MM in 24-hour time.', 'Convert a las seis de la tarde and a las siete menos cuarto.',write('Lights','18:00'),write('Last bus','18:45')),
    activity('Work out when visitors need to leave for the bus stop.', 'Subtract ten minutes from departure, then compare with the start of the lights.',write('Latest time to be at the stop, H:MM','18:35'),write('Minutes from the start of the lights to that time','35')),
    activity('Build a line for the postcard.', 'Start with the day, then write hay and the event location.',order('On Sunday there are lights in the square.','El domingo hay luces en la plaza','en la plaza','luces','El domingo','hay')),
    activity('Write two final details before you open your postcard.', 'Use en el for the sports centre and a las for the time.',write('The choir sings in the sports centre.','El coro canta en el polideportivo'),write('The lights start at six.','Las luces empiezan a las seis','El encendido empieza a las seis'))
  ], [
    activity('Use A and B to separate the two days.', 'Give the location of each event in the final plan, with en.',write('¿Dónde canta el coro el sábado?','en el polideportivo'),write('¿Dónde será el encendido el domingo?','en la plaza')),
    activity('Extract two details about the alternative plan in English.', 'Look for the condition introduced by si and the phrase en vez del encendido.',write('What triggers the back-up plan?','if it snows again','it snows again','snow again','if there is more snow','more snow'),write('Replacement activity/item','hot chocolate','there will be hot chocolate')),
    activity('Cross-check B and C. Use 24-hour time, H:MM.', 'The arrival deadline is ten minutes before departure.',write('Último autobús','18:45'),write('Hora límite para llegar a la parada','18:35')),
    activity('Corrige el anuncio antiguo.', 'Busca el día definitivo y la obligación para el autobús.',write('El encendido es el sábado a las seis.','El encendido es el domingo a las seis'),write('Hay que llegar cinco minutos antes.','Hay que llegar diez minutos antes')),
    activity('Redacta un aviso para Instagram del festival.', 'Añade el lugar y la hora. Usa la estructura modelo si quieres.',write('On Sunday the lights are in the square at six.','El domingo hay luces en la plaza a las seis','El domingo el encendido es en la plaza a las seis','El domingo las luces están en la plaza a las seis'),write('The last bus leaves at a quarter to seven.','El último autobús sale a las siete menos cuarto')),
    activity('Explica el plan alternativo para la postal.', 'Usa una oración con si y otra con hay que.',write('If it snows again, there will be hot chocolate.','Si vuelve a nevar habrá chocolate caliente','Si vuelve a nevar va a haber chocolate caliente'),write('Everyone must arrive ten minutes early.','Hay que llegar diez minutos antes'))
  ])
];

export const bonus = [
  mission('Extra · Una visita desde Irlanda', [], [
    'MENSAJE DE CIARA. Voy al festival con mi primo. A él le encanta cantar y a mí me gusta hacer manualidades. Llegamos a las tres y veinte. Solo podemos quedarnos hasta las cinco.',
    'PROGRAMA. Taller de manualidades: 15:30–16:15. Coro: 16:45–17:15. Luces: domingo a las 18:00.'
  ], [['las manualidades','crafts'],['quedarse','to stay'],['solo','only']], 'Ciara puede hacer el taller completo.', [
    activity('Read their preferences.', 'A él refers to the cousin, a mí refers to Ciara.',pick('Ciara likes…','crafts','singing','lights'),pick('Her cousin loves…','singing','crafts','leaving early')),
    activity('Find which event fits their full visit.', 'Its start and end must be between 15:20 and 17:00.',pick('Whole event','the workshop','the choir','lights'),write('Minutes of the choir they can see','15')),
    activity('Write a message to Ciara.', 'Use puedes and empieza.',write('You can go to the workshop.','Puedes ir al taller'),write('It starts at half past three.','Empieza a las tres y media','El taller empieza a las tres y media'))
  ], [
    activity('Escribe las dos preferencias completas.', 'Usa le y el infinitivo.',write('Ciara likes doing crafts.','A Ciara le gusta hacer manualidades'),write('Her cousin loves singing.','A su primo le encanta cantar')),
    activity('Compare the times of both activities. Give minutes in digits.', 'Subtract the start time from the time they must leave to see how much of the choir they can attend.',write('Full length of the workshop','45'),write('Minutes they can stay for the choir','15')),
    activity('Escribe una recomendación y menciona la preferencia de Ciara.', 'Usa puedes para recomendar y te gustan para hablar de una preferencia.',write('Ciara, you can go to the workshop.','Ciara puedes ir al taller','Puedes ir al taller Ciara'),write('You like crafts.','Te gustan las manualidades','A ti te gustan las manualidades'))
  ]),
  mission('Extra · El anuncio perdido', [], [
    'AVISO ORIGINAL. El mercadillo abre de dos a cuatro. A las tres y media hay un concurso de adornos. Para participar, hay que llevar un adorno hecho en casa. Si llueve, el concurso se celebra en la biblioteca.'
  ], [['el mercadillo','market'],['el concurso','contest'],['hecho en casa','homemade']], 'Hay que llevar un adorno hecho en casa.', [
    activity('Find the market hours.', 'Use the two times after de and a.',write('Opens, in 24-hour H:MM','14:00'),write('Closes, in 24-hour H:MM','16:00')),
    activity('Find the item and the rain venue.', 'Use para participar and si llueve.',pick('Bring…','a homemade decoration','a shopping bag','a present'),pick('Rain venue','library','market','park')),
    activity('Write two lines for a new notice.', 'Use hay and the example.',write('There is a contest at half past three.','Hay un concurso a las tres y media'),write('Everyone must bring a homemade decoration.','Hay que llevar un adorno hecho en casa'))
  ], [
    activity('Compare the contest with the market. Use digits.', 'Work out the difference between 15:30 and 16:00.',write('Length of the market in minutes','120'),write('Minutes between contest start and market closing','30')),
    activity('Corrige los dos errores.', 'El texto dice qué objeto hay que traer y dónde se celebra el concurso si llueve.',write('Hay que llevar un regalo hecho en casa.','Hay que llevar un adorno hecho en casa'),write('Si llueve, el concurso se celebra en la plaza.','Si llueve el concurso se celebra en la biblioteca')),
    activity('Redacta dos líneas para el tablón.', 'Usa de … a para las horas del mercado y a las para la hora del concurso.',write('The market opens from two to four.','El mercadillo abre de dos a cuatro'),write('The contest starts at half past three.','El concurso empieza a las tres y media'))
  ])
];
