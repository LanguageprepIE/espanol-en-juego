import { el, button } from './dom.js';
import { openStudio } from './studio.js';
import { setupPostcardExport } from './postcard-export.js';

export function startVillage({
  missions, bonus, key, levels, languageSupport, allowModelAnswers = false, allowWordOrderHelp = false
}) {
  const schedule = [...missions, ...bonus];
  const coreTotal = missions.reduce((total, mission) => total + mission.easy.length, 0);
  const lesson = document.querySelector('#lesson');
  const nav = document.querySelector('#missions');
  const nameInput = document.querySelector('#village-name');
  const descriptionInput = document.querySelector('#description');
  const model = document.querySelector('#description-model');
  const saveStatus = document.querySelector('#save-status');

  let state = restore();
  let studio;
  let postcard;

  function restore() {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      if (data && Object.keys(levels).includes(data.level) && data.results && data.drafts &&
          typeof data.name === 'string' && typeof data.description === 'string') return data;
    } catch {
      // A blocked or cleared store still allows a playable session.
    }
    return null;
  }

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      saveStatus.hidden = true;
    } catch {
      saveStatus.textContent = 'This browser cannot save your work. Keep the page open and download your postcard before leaving.';
      saveStatus.hidden = false;
    }
  }

  const id = (mission, exercise) => mission + '-' + exercise;
  const tasks = index => schedule[index][state.level];
  const done = (mission, exercise) => state.results[id(mission,exercise)] === true;
  const completed = index => tasks(index).filter((_,exercise) => done(index,exercise)).length;
  const latest = () => missions.findIndex((_,index) => completed(index) < tasks(index).length);
  const available = index => latest() === -1 || index <= latest();
  const coreDone = () => missions.reduce((total,_,index) => total + completed(index), 0);
  const coreMissions = () => missions.filter((_,index) => completed(index) === tasks(index).length).length;

  function rewardGroups(mission) {
    return mission?.groups ?? (mission?.group ? [mission.group] : []);
  }

  function unlocked(group) {
    const index = missions.findIndex(mission => rewardGroups(mission).includes(group));
    if (index < 0) return 0;
    return Math.floor(completed(index)/2)*3;
  }

  function pickMission(index, exercise = null) {
    if (!schedule[index] || !available(index)) return;
    state.mission = index;
    const firstIncomplete = tasks(index).findIndex((_,position) => !done(index,position));
    state.exercise = exercise ?? Math.max(0,firstIncomplete);
    save();
    updateProgress();
    renderLesson(true);
  }

  function updateProgress() {
    const progress = document.querySelector('#progress');
    progress.max = coreTotal;
    progress.value = coreDone();
    document.querySelector('#progress-text').textContent =
      coreDone() + '/' + coreTotal + ' activities · ' + coreMissions() + '/' + missions.length + ' missions';
    const buttons = schedule.map((mission,index) => {
      const complete = completed(index) === tasks(index).length;
      const number = index < missions.length ? String(index+1) : '✦ ' + (index-missions.length+1);
      const node = el('button', number + (complete ? ' ✓' : ''));
      node.type = 'button';
      node.disabled = !available(index);
      node.title = mission.title;
      node.setAttribute('aria-label', mission.title + (complete ? ' · complete' : ''));
      if (index === state.mission) node.setAttribute('aria-current','step');
      node.onclick = () => pickMission(index);
      return node;
    });
    nav.replaceChildren(...buttons);
  }

  function normalize(value) {
    return value.toLowerCase().normalize('NFD')
      .replace(/n\u0303/g,'ñ').replace(/[\u0300-\u036f]/g,'')
      .replace(/[.,!?¿¡"“”;]/g,'').replace(/\s+/g,' ').trim();
  }

  function mixed(values, seed) {
    // Keep the option order stable on reload, including for saved drafts.
    const copy = [...values];
    for (let i = copy.length-1; i > 0; i--) {
      seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
      const j = seed % (i+1);
      [copy[i],copy[j]] = [copy[j],copy[i]];
    }
    return copy;
  }

  function renderLesson(focus = false) {
    const { mission: index, exercise: step, level } = state;
    const easy = level === 'easy';
    const mission = schedule[index];
    const exercise = tasks(index)[step];
    const exerciseId = id(index,step);
    const draft = state.drafts[exerciseId] ?? { answers: [], attempts: 0 };
    const solved = done(index,step);
    const supportLanguage = easy && languageSupport && Object.keys(languageSupport).includes(state.supportLanguage)
      ? languageSupport[state.supportLanguage] : null;
    const translation = supportLanguage?.missions[index];
    const eyebrow = el('p', (index < missions.length ? 'Mission ' + (index+1) + ' of ' + missions.length : 'Bonus mission') +
      ' · ' + (easy ? 'Activity ' : 'Actividad ') + (step+1) + ' / ' + tasks(index).length, 'eyebrow');
    const heading = el('h2', mission.title);
    heading.id = 'task-title';
    heading.lang = 'es';
    heading.tabIndex = -1;
    const reference = el('details','','reference');
    reference.open = easy && (step === 0 || Boolean(translation));
    const gloss = el('dl');
    for (const [position,[spanish,english]] of mission.glossary.entries()) {
      const term = el('dt',spanish);
      term.lang = 'es';
      const meaning = el('dd',translation?.glossary[position] ?? english);
      if (translation) meaning.lang = state.supportLanguage;
      gloss.append(term, meaning);
    }
    reference.append(el('summary',easy ? 'Example and bilingual glossary' : 'Modelo y glosario'),
      el('p', mission.model,'model'), gloss);
    lesson.replaceChildren(eyebrow, heading);
    if (easy && languageSupport) {
      const label = el('label','Language support / Jezička podrška / Ajutor lingvistic');
      const select = el('select');
      select.add(new Option('English',''));
      for (const [code,language] of Object.entries(languageSupport)) {
        const option = new Option(language.name,code);
        option.lang = code;
        select.add(option);
      }
      select.value = supportLanguage ? state.supportLanguage : '';
      select.onchange = () => {
        state.supportLanguage = select.value;
        save();
        renderLesson();
        lesson.querySelector('select').focus();
      };
      label.append(select);
      lesson.append(label);
    }
    lesson.append(reference);
    const postcardSupport = document.querySelector('#postcard-language-support');
    if (postcardSupport) {
      postcardSupport.hidden = !supportLanguage;
      postcardSupport.lang = supportLanguage ? state.supportLanguage : 'en';
      postcardSupport.textContent = supportLanguage?.postcard ?? '';
    }
    if (mission.reading) {
      const reading = el('div','','reading');
      reading.lang = 'es';
      reading.append(el('h3','Aviso del pueblo'));
      mission.reading.forEach(paragraph => reading.append(el('p',paragraph)));
      lesson.append(reading);
    }
    const prompt = el('h3',exercise.title);
    prompt.lang = easy ? 'en' : 'es';
    const form = el('form');
    const feedback = el('p','','feedback');
    feedback.setAttribute('role','status');
    const hint = el('p','','hint');
    hint.hidden = true;
    const fields = exercise.fields.map((item,number) => {
      const group = el('fieldset');
      group.dataset.kind = item.tiles ? 'order' : item.choices ? 'choice' : 'text';
      const title = el('legend',item.label);
      const responseId = 'response-' + number;
      title.id = responseId;
      group.append(title);
      const examples = el('p','','response-feedback');
      const seed = (index+1)*317 + (step+1)*19 + (number+1)*57 + (easy ? 281 : 1337);

      const persist = value => {
        draft.answers[number] = value;
        state.drafts[exerciseId] = draft;
        save();
      };
      if (typeof draft.answers[number] === 'undefined') draft.answers[number] = item.tiles ? [] : '';
      let control;
      if (item.choices) {
        const choices = el('div','','choices');
        for (const option of mixed(item.choices,seed)) {
          const label = el('label');
          const radio = el('input');
          radio.type = 'radio';
          radio.name = responseId;
          radio.value = option;
          radio.checked = draft.answers[number] === option;
          radio.onchange = () => persist(option);
          label.append(radio,el('span',option));
          choices.append(label);
        }
        group.append(choices);
      } else if (item.tiles) {
        const assembled = el('p','','assembled');
        assembled.setAttribute('aria-live','polite');
        const tiles = el('div','','actions');
        const tokens = mixed(item.tiles,seed).map(tile => [tile, button(tile, () => {
          persist([...draft.answers[number],tile]);
          refreshTiles();
        },tiles)]);
        const undo = button(easy ? 'Remove last' : 'Quitar última', () => {
          const last = draft.answers[number].at(-1);
          persist(draft.answers[number].slice(0,-1));
          refreshTiles();
          tokens.find(([tile]) => last === tile)?.[1].focus();
        },tiles);
        const reset = button(easy ? 'Clear' : 'Borrar', () => {
          persist([]);
          refreshTiles();
          tokens[0]?.[1].focus();
        },tiles);
        function refreshTiles() {
          const chosen = draft.answers[number];
          assembled.textContent = chosen.join(' ') || (easy ? 'Your sentence will appear here.' : 'Tu frase aparecerá aquí.');
          tokens.forEach(([tile,node]) => { node.disabled = chosen.includes(tile); });
          undo.disabled = reset.disabled = chosen.length === 0;
        }
        tokens.forEach(([,node]) => node.addEventListener('click', () => {
          const next = tokens.find(([,candidate]) => !candidate.disabled);
          (next?.[1] ?? undo).focus();
        }));
        refreshTiles();
        group.append(assembled,tiles);
      } else {
        control = el('input');
        control.type = 'text';
        control.setAttribute('aria-labelledby',responseId);
        control.autocomplete = 'off';
        control.spellcheck = false;
        control.maxLength = 140;
        control.value = draft.answers[number];
        control.oninput = () => persist(control.value);
        group.append(control);
      }
      group.append(examples);
      group.disabled = solved;
      form.append(group);
      return { item, group, examples, control };
    });

    const actions = el('div','','actions lesson-actions');
    const check = el('button', easy ? 'Check answers' : 'Comprobar','primary');
    check.type = 'submit';
    const hintButton = button(easy ? 'Show hint' : 'Ver pista', () => {
      hint.textContent = exercise.hint;
      hint.hidden = !hint.hidden;
      hintButton.setAttribute('aria-expanded',String(!hint.hidden));
    },actions);
    hintButton.setAttribute('aria-expanded','false');
    if (!solved) actions.prepend(check);

    const next = button(step+1 < tasks(index).length ? (easy ? 'Next activity →' : 'Siguiente actividad →') :
      (index+1 < schedule.length ? (easy ? 'Next mission →' : 'Siguiente misión →') : 'Go to postcard →'), () => {
      if (step+1 < tasks(index).length) pickMission(index,step+1);
      else if (index+1 < schedule.length) pickMission(index+1,0);
      else document.querySelector('#postcard-title').focus();
    },actions,'primary');
    next.hidden = !solved;
    if (solved) {
      const completedMessage = draft.assisted
        ? (easy ? 'Completed with model answers. ' : 'Completado con respuestas modelo. ')
        : (easy ? 'Complete. ' : 'Actividad completada. ');
      feedback.textContent = completedMessage + exercise.hint;
    }
    if (step > 0) button(easy ? 'Previous' : 'Anterior', () => pickMission(index,step-1),actions);
    form.append(actions,hint,feedback);
    lesson.append(prompt);
    if (translation) {
      const guidance = el('p',translation.instructions[step],'model');
      guidance.lang = state.supportLanguage;
      lesson.append(guidance);
    }
    lesson.append(form);
    if (focus) heading.focus();

    function canRebuild(item) {
      // The festival's full Spanish sentence models start with a capital letter.
      return allowWordOrderHelp && !item.choices && !item.tiles &&
        /^\p{Lu}/u.test(item.answers[0]) && item.answers[0].split(' ').length >= 4;
    }

    function isCorrect(item, value) {
      const text = Array.isArray(value) ? value.join(' ') : value;
      return item.answers.some(answer => normalize(answer) === normalize(text ?? ''));
    }

    let assistance;
    if (allowModelAnswers && !solved) {
      assistance = el('details','','reference');
      assistance.hidden = draft.attempts < 3;
      const summary = el('summary', supportLanguage?.help ?? (easy ? 'Stuck? Review model answers' : '¿Te has atascado? Mira las respuestas modelo'));
      if (supportLanguage) summary.lang = state.supportLanguage;
      const instruction = el('p', supportLanguage?.review ?? (easy
        ? 'Compare these with your answers. You can try again or use the models to move on.'
        : 'Compara estas respuestas con las tuyas. Puedes volver a intentarlo o usar los modelos y seguir.'));
      if (supportLanguage) instruction.lang = state.supportLanguage;
      const models = el('ol');
      function refreshModels() {
        const entries = [];
        fields.forEach(({item,control},number) => {
          if (isCorrect(item,draft.answers[number])) return;
          const answer = item.answers[0];
          const entry = el('li', item.label);
          if (canRebuild(item) && control) {
            const words = answer.split(' ');
            const assembled = el('p','','assembled');
            assembled.setAttribute('aria-live','polite');
            const bank = el('div','','actions');
            const chosen = [];
            const shuffled = mixed(words, (index+1)*17 + step*5 + number);
            if (shuffled.join(' ') === answer) shuffled.push(shuffled.shift());
            const tokens = shuffled.map(word => button(word, event => {
              const token = event.currentTarget;
              token.disabled = true;
              chosen.push(word);
              assembled.textContent = chosen.join(' ');
              if (chosen.length === words.length) {
                control.value = assembled.textContent;
                control.oninput();
                check.focus();
              } else {
                tokens.find(node => !node.disabled)?.focus();
              }
            },bank));
            const clear = button(supportLanguage?.clear ?? (easy ? 'Clear words' : 'Borrar palabras'), () => {
              chosen.length = 0;
              assembled.textContent = '';
              tokens.forEach(token => { token.disabled = false; });
              tokens[0].focus();
            },bank);
            if (supportLanguage) clear.lang = state.supportLanguage;
            const orderHelp = el('p',supportLanguage?.order ?? (easy ? 'Put the words in order.' : 'Ordena las palabras.'));
            if (supportLanguage) orderHelp.lang = state.supportLanguage;
            entry.append(orderHelp,assembled,bank);
          } else {
            entry.append(el('p',answer));
          }
          entries.push(entry);
        });
        models.replaceChildren(...entries);
      }
      assistance.addEventListener('toggle', () => {
        if (assistance.open) refreshModels();
      });
      assistance.append(summary,instruction,models);
      const continueLabel = supportLanguage?.continue ?? (easy ? 'Use model answers and continue' : 'Usar respuestas modelo y continuar');
      const continueButton = button(continueLabel, () => {
        if (draft.attempts < 3 || done(index,step)) return;
        draft.answers = fields.map(({item},number) => {
          if (isCorrect(item,draft.answers[number])) return draft.answers[number];
          const answer = item.answers[0];
          if (!item.tiles) return answer;
          const sentence = ' ' + answer + ' ';
          const position = tile => sentence.indexOf(' ' + tile + ' ');
          return [...item.tiles].sort((a,b) => position(a) - position(b));
        });
        draft.assisted = true;
        state.drafts[exerciseId] = draft;
        completeActivity();
        renderLesson();
        lesson.querySelector('.lesson-actions button.primary:not([hidden])')?.focus();
      },assistance);
      if (supportLanguage) continueButton.lang = state.supportLanguage;
      form.append(assistance);
    }

    form.onsubmit = event => {
      event.preventDefault();
      if (done(index,step)) return;
      const answers = draft.answers.map(value => Array.isArray(value) ? value.join(' ') : value);
      const results = fields.map(({item},number) => isCorrect(item,draft.answers[number]));
      if (answers.some(answer => !answer.trim())) {
        feedback.textContent = easy ? 'Give every answer a try before checking.' : 'Intenta responder a todas las preguntas.';
        fields[answers.findIndex(answer => !answer.trim())].group.querySelector('input, button')?.focus();
        return;
      }

      draft.attempts++;
      state.drafts[exerciseId] = draft;
      const allCorrect = results.every(Boolean);
      fields.forEach(({item,group,examples,control},number) => {
        const correct = results[number];
        if (!correct && control) control.setAttribute('aria-invalid','true');
        else control?.removeAttribute('aria-invalid');
        const reminder = draft.attempts >= 3 && !canRebuild(item) ? (easy ? ' Try this model: ' : ' Prueba con este modelo: ') + item.answers[0] : '';
        examples.textContent = correct ? (easy ? '✓ Correct' : '✓ Correcto') :
          (easy ? '↻ Try this one again.' : '↻ Revisa esta respuesta.') + reminder;
        group.dataset.result = correct ? 'correct' : 'retry';
      });
      if (!allCorrect) {
        feedback.textContent = (easy ? 'Keep the correct answers and try again. ' : 'Conserva los aciertos y vuelve a intentarlo. ') + exercise.hint;
        if (assistance) assistance.hidden = draft.attempts < 3;
        if (assistance?.open) assistance.open = false;
        fields[results.indexOf(false)].group.querySelector('input, button:not(:disabled)')?.focus();
        save();
        return;
      }

      completeActivity();
    };

    function completeActivity() {
      if (assistance) assistance.hidden = true;
      const groups = rewardGroups(mission);
      const previous = groups.reduce((total,group) => total + unlocked(group), 0);
      state.results[exerciseId] = true;
      const reward = groups.reduce((total,group) => total + unlocked(group), 0) - previous;
      save();
      check.hidden = true;
      fields.forEach(({group}) => { group.disabled = true; });
      next.hidden = false;
      next.focus();
      feedback.textContent = (easy ? 'Well done. ' : 'Muy bien. ') + exercise.hint +
        (reward ? (easy ? ' ' + reward + ' decorations unlocked. Try one in your globe!' : ' Has desbloqueado ' + reward + ' piezas. ¡Coloca una en la bola!') : '');
      updateProgress();
      postcard.reset();
      studio.unlockChanged(reward ? groups[0] : null);
      updateModel();
    }
  }

  const features = {
    buildings:'edificios', characters:'personajes', trees:'árboles', objects:'objetos de Navidad',
    decorations:'adornos', lights:'luces', nature:'un paisaje nevado', animals:'animales'
  };

  function suggestedDescription() {
    const categories = [...new Set((state.globe?.items ?? []).map(item => item.asset.split('-')[0]))];
    if (!categories.length) return 'En mi pueblo hay nieve. Quiero poner un árbol en la plaza.';
    const objects = categories.map(category => features[category]).filter(Boolean);
    const list = objects.length > 1 ? objects.slice(0,-1).join(', ') + ' y ' + objects.at(-1) : objects[0];
    return 'En mi pueblo hay ' + list + '. Es un pueblo de Navidad.';
  }

  function updateModel() {
    model.textContent = suggestedDescription();
  }

  function start() {
    document.querySelector('#welcome').hidden = true;
    document.querySelector('#game').hidden = false;
    document.querySelector('#level').textContent = levels[state.level];
    nameInput.value = state.name;
    descriptionInput.value = state.description;
    postcard = setupPostcardExport(document.querySelector('#export-actions'),document.querySelector('#postcard'),
      () => studio.renderPostcard({
        name: state.name,
        progress: levels[state.level] + '  ·  ' + coreDone() + '/' + coreTotal + ' actividades  ·  ' + coreMissions() + '/' + missions.length + ' misiones',
        description: state.description.trim() || suggestedDescription()
      }), () => 'Postal-' + (state.name.trim().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'') || 'Mi-pueblo') + '.png'
    );
    studio = openStudio({panel: document.querySelector('#studio'), state, unlocked,
      save() { save(); postcard.reset(); updateModel(); }});
    const activeGroup = rewardGroups(schedule[state.mission]).find(group => unlocked(group));
    const firstUnlocked = missions.flatMap(rewardGroups).find(group => unlocked(group));
    studio.unlockChanged(activeGroup ?? firstUnlocked);
    updateModel();
    pickMission(state.mission,state.exercise);
  }

  nameInput.oninput = () => {
    state.name = nameInput.value;
    save();
    postcard.reset();
    studio.unlockChanged();
  };
  descriptionInput.oninput = () => {
    state.description = descriptionInput.value;
    save();
    postcard.reset();
  };
  document.querySelector('#use-model').onclick = () => {
    if (descriptionInput.value.trim() && !confirm('Replace your current description with the model?')) return;
    descriptionInput.value = suggestedDescription();
    descriptionInput.oninput();
    descriptionInput.focus();
  };
  document.querySelector('#restart').onclick = () => {
    if (!confirm('Start a new village and erase this browser’s current progress? Download the postcard first if you need it.')) return;
    try { localStorage.removeItem(key); } catch { /* An unsaved session can still be restarted. */ }
    location.reload();
  };
  for (const node of document.querySelectorAll('[data-level]')) {
    node.onclick = () => {
      state = {level: node.dataset.level, mission: 0, exercise: 0, name: '', description: '', drafts: {}, results: {}};
      start();
    };
  }
  if (state) start();
}
