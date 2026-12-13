const app = document.getElementById('app');
const utilities = document.getElementById('utilities');
const supportPicker = document.getElementById('support-picker');
const copy = item => JSON.parse(JSON.stringify(item));
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => (
  {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]
));
const normalise = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/[^a-z0-9\s]/g,'').replace(/\s+/g,' ').trim();
const trim = value => value.trim();
const local = (key,...parameters) => escapeHtml(supportText(key,...parameters));
const spanish = value => `<strong lang="es">${escapeHtml(value)}</strong>`;
const supportMarkup = (key,...values) => local(key).replace(/\{(\d+)\}/g,(match,index)=>values[index] ?? match);
const labelFor = stage => supportText(stageNames[stage][1]);
const textFor = (row,c) => c.register === 'formal' ? row[2] || row[0] : row[0];
const renderButton = (action,content,attributes) => `<button type="button" data-action="${action}" ${attributes}>${content}</button>`;
const button = (action,label,attributes='') => renderButton(action,local(label),attributes);
const field = (id,label,control) => `<label for="${id}">${label}</label>${control}`;
const option = (value,text,selected) => `<option value="${escapeHtml(value)}"${String(value) === String(selected) ? ' selected' : ''}>${escapeHtml(supportText(text))}</option>`;
const select = (id,label,choices,value,attribute='') => field(id,id.startsWith('reflect') ? escapeHtml(label) : local(label),
  `<select id="${id}" ${attribute}>${choices.map(([key,caption])=>option(key,caption,value)).join('')}</select>`);
const input = (id,label,value,extra='') => field(id,local(label),
  `<input type="text" id="${id}" value="${escapeHtml(value)}" autocomplete="off" ${extra}>`);
const glossary = rows => `<ul class="glossary">${rows.map(row=>`<li><strong lang="es">${escapeHtml(row[0])}</strong> <small>— ${local(row[1])}</small></li>`).join('')}</ul>`;
const two = (es,en) => `<strong lang="es">${escapeHtml(es)}</strong> <small>— ${escapeHtml(en)}</small>`;
const labelPair = (es,gloss) => `${es} — ${gloss}`;
const optionsFor = rows => rows.map((row,i)=>[i,labelPair(row[0],supportMeaning(row,card))]);

let collection, lessons, card, screen, stage, editor, reviewChecks, reflection, quiz, notice, sequence, writingOnly, adapted;
let drafts = new Map();
let stageEditors = new Map();
let session = 0;
let inactivity;
let activeSince = 0;
const urls = new Set();

function resetState() {
  collection = new Map();
  lessons = new Map();
  card = null;
  screen = 'welcome';
  stage = 0;
  editor = null;
  reviewChecks = [false,false,false];
  reflection = new Map();
  quiz = new Map();
  notice = '';
  sequence = 0;
  writingOnly = false;
  adapted = false;
  activeSince = 0;
  session++;
  drafts.clear();
  stageEditors.clear();
  clearTimeout(inactivity);
  for (const url of urls) URL.revokeObjectURL(url);
  urls.clear();
}

function newCard() {
  return {
    id:++sequence, recipient:'family', name:'', teacherTitle:'Sr.', register:'familiar',
    subject:'', otherSubject:'', greeting:'', customGreeting:false, closing:'', customClosing:false,
    signType:'none', signature:'', nextYearSkipped:false, lines:[], design:defaultDesign()
  };
}

function openCard(source, duplicate = false) {
  editor = null;
  card = source ? copy(source) : newCard();
  writingOnly = lessons.size > 0 && collection.size > 0;
  adapted = duplicate;
  if (duplicate) {
    card.id = ++sequence;
    card.name = '';
    card.greeting = '';
    card.customGreeting = false;
  }
  resetReview();
  showStage(source && !duplicate ? 7 : 0);
}

function resetReview() {
  reviewChecks = [false,false,false];
  reflection = new Map();
}

function showStage(next) {
  if (editor && stage>=2 && stage<=5) stageEditors.set(`${card.id}:${stage}`,editor);
  stage = next;
  screen = 'work';
  editor = stageEditors.get(`${card.id}:${stage}`) || {mode:'choose',group:0,part:'',category:'',nextPart:'',connector:'',draft:'',bank:''};
  notice = '';
  render(true);
}

function swapScreen(next) {
  screen = next;
  notice = '';
  render(true);
}

function displayName(c) {
  return [c.recipient === 'teacher' && c.teacherTitle ? c.teacherTitle : '', trim(c.name)].filter(Boolean).join(' ');
}

function greetingText(c) {
  if (c.customGreeting) return trim(c.greeting);
  if (!c.greeting || !displayName(c)) return '';
  const name = displayName(c);
  const relationship = !/^(?:Mi )/.test(name) && (names.family.some(([es])=>normalise(es)===normalise(name)) ||
    /^(herman[oa]|prim[oa]|ti[oa]|sobrin[oa]|bisabuel[oa])$/i.test(normalise(name)));
  const combined = c.greeting === 'Hola' ? 'Hola, ' + name :
    c.greeting + ' ' + (relationship ? name.toLowerCase() : name);
  return combined + ':';
}

function postcardParagraphs(c) {
  const paragraphs = [];
  const greeting = greetingText(c);
  if (greeting) paragraphs.push(greeting);
  let group = [];
  for (const line of c.lines) {
    if (group.length && group[0].stage !== line.stage) {
      paragraphs.push(group.map(item=>textFor(item.row,c)).join(' '));
      group = [];
    }
    group.push(line);
  }
  if (group.length) paragraphs.push(group.map(item=>textFor(item.row,c)).join(' '));
  if (c.closing) paragraphs.push([trim(c.closing), c.signType === 'none' ? '' : trim(c.signature)].filter(Boolean).join('\n'));
  return paragraphs;
}

function postcardPreview(c) {
  const paragraphs = postcardParagraphs(c);
  return paragraphs.length ? escapeHtml(paragraphs.join('\n\n')) : `<span class="muted" lang="${supportLanguage}">${local("Your Spanish message will appear here as you write.")}</span>`;
}

function hero() {
  return `<section class="hero">
    <div><p class="eyebrow">${local("3rd Year Junior Cycle · Spanish writing")}</p>
    <h1 tabindex="-1" lang="en">Christmas<br>Postcard Studio</h1>
    <p class="subtitle" lang="es">Una postal para ti</p>
    <p>${local("Write a Spanish postcard for someone you choose. Learn a few useful expressions, make the message yours, then design and download the card.")}</p>
    <p>${local("Work through the studio in order. Allow about 40–50 minutes. A first name, relationship word or nickname is enough. Your work stays in this tab until you end the session, close or reload the page, or leave it idle for 15 minutes.")}</p>
    ${button('start','Start writing · Empezar','class="primary"')}
    </div><canvas class="canvas" id="cover-sample" role="img" aria-label="${local("Sample winter postcard")}"></canvas>
  </section>`;
}

function render(focus = false) {
  document.documentElement.lang = supportLanguage;
  supportPicker.innerHTML = field('support-language',local('Support language'),`<select id="support-language">
    ${supportLanguages.map(([code,name])=>`<option value="${code}" lang="${code}" ${code===supportLanguage?'selected':''}>${name}</option>`).join('')}
  </select>`);
  utilities.innerHTML = screen === 'welcome' ? '' : `
    ${button('gallery','My postcard collection')}
    ${button('end','End session')}`;
  if (screen === 'welcome') {
    app.innerHTML = `<p class="feedback" id="notice" role="status">${escapeHtml(noticeText())}</p>`+hero();
    renderPostcard(document.getElementById('cover-sample'),{...defaultDesign(),theme:1,title:'Una postal para ti'},[],'front',true);
  } else if (screen === 'work') {
    app.innerHTML = workspace();
    drawDesign();
  } else if (screen === 'gallery' || screen === 'new') {
    app.innerHTML = galleryScreen();
    for (const canvas of app.querySelectorAll('canvas[data-card]')) {
      const item = collection.get(Number(canvas.dataset.card));
      renderPostcard(canvas,item.design,[],'front',true);
    }
  } else if (screen === 'celebrate') {
    app.innerHTML = celebration();
    drawDesign();
  } else if (screen === 'quiz') {
    app.innerHTML = `<section class="panel"><h2 tabindex="-1">${local("Vocabulary challenge")} · <span lang="es">Reto de vocabulario</span></h2>
      <p>${local("Try a few phrases you could use in your next card.")}</p>
      <div class="exercise-content">${practiceHtml(extension,quiz,90)}</div><p class="feedback" id="notice" role="status">${escapeHtml(noticeText())}</p>
      ${button('celebrate','Back to my postcard')}${button('new','Create another postcard','class="primary"')}</section>`;
  }
  if (focus) {
    app.querySelector('h1,h2')?.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}

function workspace() {
  const firstSeven = stage < 7;
  return `<p class="progress-label">${local('Step {0} of {1}',stage+1,stageNames.length)} · ${escapeHtml(labelFor(stage))}</p>
  <progress value="${stage+1}" max="${stageNames.length}" aria-label="${local("Steps through the postcard studio")}"></progress>
  <nav class="steps" aria-label="${local("Postcard steps")}">${stageNames.map(([,en],i)=>
    button('stage',en,`data-index="${i}" ${i===stage?'aria-current="step"':''}`)).join('')}</nav>
  <div class="workspace">
    <section class="panel">
      <p class="eyebrow">${firstSeven ? local(writingOnly ? 'Writing studio' : 'Learn · Practise · Create') : escapeHtml(labelFor(stage))}</p>
      <h2 tabindex="-1" lang="es">${stageNames[stage][0]}</h2>
      ${firstSeven ? lessonSection() : stage === 7 ? reviewPage() : designPage()}
      <p class="feedback" id="notice" role="status">${escapeHtml(noticeText())}</p>
      <div class="actions footer-actions">
        ${stage ? button('back','‹ Back') : ''}
        ${stage === 5 ? button('skip-year','Skip this optional step') : ''}
        ${stage < 8 ? button('next',stage===7 ? 'Go to design →' : 'Continue →','class="primary"') : ''}
      </div>
    </section>
    <aside class="preview" aria-label="${local("Live postcard preview")}">
      <h3>${local(stage===8 ? 'Postcard preview' : 'Your message so far')}</h3>
      ${stage===8 ? `<div id="design-preview"><canvas class="canvas" id="postcard-canvas" role="img" aria-label="${local("Postcard preview")}"></canvas></div>` : ''}
      <p class="preview-message" id="live-message" lang="es">${postcardPreview(card)}</p>
    </aside>
  </div>`;
}

function lessonSection() {
  const [intro,examples] = lessonNotes[stage];
  const complete = exercises[stage].every((q,i)=>lessons.get(`${stage}:${i}`)?.done);
  const create = [recipientForm,greetingForm,null,null,null,null,closingForm][stage];
  return `<details class="lesson" ${writingOnly ? '' : 'open'}>
    <summary>${local("Learn")} · <span lang="es">Aprende</span></summary>
    <p>${local(intro)}</p>${glossary(pairs(examples))}
  </details>
  <details class="practice" ${writingOnly || complete ? '' : 'open'}>
    <summary>${local("Practise")} · <span lang="es">Practica</span>${complete ? ' ✓' : ''}</summary>
    ${practiceHtml(exercises[stage],lessons,stage)}
  </details>
  <section class="composer" aria-label="${local("Create this part")}">
    <h3>${local("Create")} · <span lang="es">Crea</span></h3>${create ? create() : composeForm()}
  </section>`;
}

function practiceHtml(questions, progress, index) {
  const active = questions.findIndex((q,i)=>!progress.get(`${index}:${i}`)?.done);
  const previous = (active < 0 ? questions.length : active) - 1;
  const last = progress.get(`${index}:${previous}`);
  const lastQuestion = questions[previous];
  const feedback = last?.done ? `<p class="feedback" role="status">${last.model ?
    local('Model')+': '+spanish(lastQuestion.answer) : local('Correct.')} ${local(lastQuestion.why)}</p>` : '';
  if (active < 0) return feedback+`<p>${local("Practice complete. Try using an expression in your card.")}</p>`;
  const question = questions[active];
  const data = progress.get(`${index}:${active}`) || {attempts:0,picked:[]};
  const guide = data.attempts >= 3;
  const fragments = question.parts ? question.parts.map((part,i)=>[part,i]) : [];
  const position = part => (' '+question.answer+' ').indexOf(' '+part+' ');
  const sorted = question.parts ? [...question.parts].sort((a,b)=>position(a)-position(b)) : [];
  const guides = [
    supportText('Try again.')+' '+supportText(question.hint),
    supportText(question.why),
    supportText(question.parts ? 'The fragments now show their positions. Tap them in order and check.' : 'Read the explanation, then choose from the reduced list.')
  ];
  let options = question.options || [];
  if (guide && options.length > 2) options = options.filter((item,i)=>item===question.answer || i===options.findIndex(o=>o!==question.answer));
  return `${feedback}<p class="eyebrow">${local('Exercise {0} of {1}',active+1,questions.length)}</p>
    <p><strong>${local(question.prompt)}</strong></p>
    <div class="actions">${question.options ?
      options.map(value=>renderButton('answer',escapeHtml(value),`data-value="${escapeHtml(value)}" lang="es"`)).join('') :
      fragments.map(([part,i])=>renderButton('fragment',
        (guide ? `${sorted.indexOf(part)+1} · ` : '') +
          escapeHtml(part),`lang="es" data-index="${i}" ${data.picked.includes(i)?'disabled':''}`)).join('')}
    </div>
    ${question.parts ? `<p class="assembled" lang="es" aria-live="polite">${escapeHtml(data.picked.map(i=>question.parts[i]).join(' '))}</p>
      <div class="actions">${button('check-order','Check order',data.picked.length===fragments.length?'':'disabled')}
      ${button('clear-order','Clear',data.picked.length?'':'disabled')}</div>` : ''}
    ${data.attempts ? `<p class="feedback" aria-live="polite">${escapeHtml(guides[Math.min(data.attempts,3)-1])}
      ${guide ? local(question.why) : ''}</p>` : ''}
    <div class="actions">${data.attempts<3 ? button('hint','I need a hint') : button('model','Use the explained model')}</div>`;
}

function recipientForm() {
  const typeOptions = recipients.map(([key,es,en])=>[key,labelPair(es,supportText(en))]);
  const namesForType = names[card.recipient] || [];
  return `${adapted ? `<p>${local("Choose the new recipient first. Then revisit the greeting, wishes, personal message, sign-off and design so the card feels written for them.")}</p>` : ''}
    ${select('recipient','Who is your postcard for?',typeOptions,card.recipient)}
    ${card.recipient==='teacher' ? `<div class="controls">
      ${select('teacherTitle','Title', [...titles.map(([es,en])=>[es,labelPair(es,supportText(en))]),['','Use a name without a title']],card.teacherTitle)}
      ${select('register','How will you address them?', [['formal','usted — formal'],['familiar','tú — familiar']],card.register)}
      </div><p class="muted">${supportMarkup('The title is part of the name on the card. With {0}, the banks use forms such as {1}. With {2}, they use {3}.',spanish('usted'),spanish('Le deseo'),spanish('tú'),spanish('Te deseo'))}</p>` : ''}
    ${input('name',card.recipient==='teacher'?'Surname or another name you use in school':'Relationship word, first name or nickname',card.name,'maxlength="80"')}
    ${namesForType.length ? `<div class="chips" aria-label="${local("Recipient suggestions")}">${namesForType.map(([es,en])=>
      renderButton('pick-name',two(es,supportText(en)),`data-value="${escapeHtml(es)}"`)).join('')}</div>` : ''}
    ${card.recipient==='teacher' ? select('subject','Subject (optional)',[['','Choose a subject'],...optionsFor(subjects),['other','Otra asignatura — Other']],card.subject) : ''}
    ${card.recipient==='teacher' && card.subject==='other' ? input('otherSubject','Other subject (in Spanish if you know it)',card.otherSubject,'maxlength="75"') : ''}`;
}

function greetingForm() {
  const teacher = card.recipient === 'teacher';
  const suggested = teacher ? (card.teacherTitle === 'Sr.' ? 'Estimado' : card.teacherTitle ? 'Estimada' : 'Hola') : 'Hola';
  return `<p>${supportMarkup('Start with a greeting that fits {0}. Try {1} or choose another form.',`<strong>${escapeHtml(displayName(card)||supportText('your recipient'))}</strong>`,spanish(suggested))}</p>
    ${select('greeting','Greeting',[['','Choose a greeting'],...greetings.map(([es,en])=>[es,labelPair(es,supportText(en))]),['custom','Write or edit a greeting']],card.customGreeting?'custom':card.greeting)}
    ${card.customGreeting ? input('greetingText','Your opening in Spanish',card.greeting,'maxlength="160"') : ''}
    ${teacher ? `<p class="muted">${local("Sr. goes with Estimado or Querido. Sra. and Srta. go with Estimada or Querida. Use Hola if you want a form that works for everyone.")}</p>` : ''}
    <p id="greeting-example" class="assembled" lang="es">${escapeHtml(greetingText(card))}</p>`;
}

function closingForm() {
  const teacher = card.recipient === 'teacher';
  const visible = closings.filter(([es])=>es !== (card.register === 'formal' ? 'Cuídate.' : 'Cuídese.'));
  const ordered = teacher ? [...visible].sort((a,b)=>Number(/^(Un saludo|Gracias|Mis mejores)/.test(b[0]))-Number(/^(Un saludo|Gracias|Mis mejores)/.test(a[0]))) : visible;
  return `<p>${local(teacher ? 'For a teacher, try Un saludo or Gracias por todo.' : 'Choose a sign-off that feels natural for this person.')}</p>
    ${select('closing','Sign-off',[['','Choose a sign-off'],...ordered.map(([es,en])=>[es,labelPair(es,supportText(en))]),['custom','Write or edit a sign-off']],card.customClosing?'custom':card.closing)}
    ${card.customClosing ? input('closingText','Your sign-off in Spanish',card.closing,'maxlength="160"') : ''}
    ${select('signType','Signature',[['none','No signature'],['first','First name'],['initials','Initials'],['pen','Pen name'],['custom','Custom signature']],card.signType)}
    ${card.signType==='none' ? '' : input('signature','How should it appear?',card.signature,'maxlength="80"')}`;
}

const taskPrompts = {
  2:'Write two different wishes. Choose what matters to your recipient, such as good health, a peaceful break or a happy new year.',
  3:'Write two personal sentences with different ideas. Try a thank-you plus a memory or something you appreciate. A simple, friendly detail is enough.',
  4:'Write two sentences about your holidays. Link two activities or give a reason in at least one sentence. Use real plans or things you would like to do.',
  5:'Add a wish or goal for next year if you would like to. You can also skip this section.'
};
const composerModes = [['choose','Choose a sentence'],['build','Build your sentence'],['write','Write your own']];

function composeForm() {
  const {bank,groups} = languageFor(card,stage);
  const mode = editor.mode;
  return `<p>${local(taskPrompts[stage])}</p>
    <div class="modes" aria-label="${local("Writing mode")}">
    ${composerModes.map(([value,en])=>button('mode',en,`data-value="${value}" aria-pressed="${mode===value}"`)).join('')}
    </div>
    <details ${mode==='choose'?'open':''} class="lesson"><summary>${local("Bilingual sentence bank")} · <span lang="es">Banco de frases</span></summary>
      <p>${local("Choose a sentence to see its meaning. You can add it as it is or edit it.")}</p>
      <div class="bank" aria-label="${local("Bilingual sentences")}">${bank.map((entry,i)=>
        renderButton('pick-bank',two(textFor(entry,card),supportMeaning(entry,card)),`data-index="${i}" aria-pressed="${editor.bank===String(i)}"`)).join('')}</div>
    </details>
    ${mode === 'build' ? builderForm(groups) : ''}
    ${mode === 'write' ? `<p class="muted">${local("Write or adapt a sentence in Spanish. The studio shows translations for the bilingual bank.")}</p>
      ${field('draft',local('Your sentence'),`<textarea id="draft" autocomplete="off" spellcheck="false" lang="es">${escapeHtml(editor.draft)}</textarea>`)}
      <div class="chips" aria-label="${local("Spanish characters")}">${[...'áéíóúüñ¿¡'].map(char=>button('accent',char,`data-value="${char}"`)).join('')}</div>
      <details class="lesson"><summary>${local("Useful starters and words")} · <span lang="es">Apoyo</span></summary>
        ${glossary(groups.map(g=>[textFor(g.start,card),supportMeaning(g.start,card)]))}
        ${stage===4 ? glossary(connectors) : ''}
        <p>${local("Switch to Build your sentence for the full fragment bank, then use “Edit this sentence” to make it yours.")}</p>
      </details>` : ''}
    <p class="assembled" id="assembled" aria-live="polite">${assemblyHtml()}</p>
    <div class="actions">
      ${button('add-line',editor.replace===undefined?'Add to my postcard':'Save sentence','class="primary"')}
      ${mode==='write' ? '' : button('adapt-line','Edit this sentence')}
      ${editor.replace===undefined ? '' : button('cancel-edit','Cancel edit')}
    </div>
    ${sentenceList(card.lines.map((item,i)=>[item,i]).filter(([item])=>item.stage===stage))}`;
}

function builderForm(groups) {
  const group = groups[editor.group];
  const holiday = stage === 4;
  const categories = Object.keys(activities);
  const parts = holiday && editor.category ? activities[editor.category] : group.parts;
  const partOptions = [['','Choose a fragment'], ...parts.map(row=>[
    group.parts.indexOf(row),labelPair(textFor(row,card),supportMeaning(row,card))
  ])];
  const secondOptions = editor.connector==='porque' ?
    [['','Choose a reason'],...optionsFor(reasons)] :
    [['','Choose another activity'],...optionsFor(group.parts)];
  return `<div class="controls">
    ${select('starter','Start your sentence',groups.map((g,i)=>[i,labelPair(textFor(g.start,card)+'…',supportMeaning(g.start,card)+'…')]),editor.group)}
    ${holiday ? select('category','Activity category',[['','All activities'],...categories.map(c=>[c,c])],editor.category) : ''}
    ${select('part','Complete the sentence',partOptions,editor.part)}
    ${holiday ? select('connector','Add a link (optional)',[['','One activity only'],...connectors.map(([es,en])=>[es,labelPair(es,supportText(en))])],editor.connector) : ''}
    ${holiday && editor.connector ? select('nextPart',editor.connector==='porque'?'Reason':'Second activity',secondOptions,editor.nextPart) : ''}
    </div>${holiday ? `<p class="muted">${supportMarkup('Use {0} to join two activities, {1} to explain why, or another connector to build a second clause.',spanish('y'),spanish('porque'))}</p>` : ''}`;
}

function builtRow() {
  if (stage<2 || stage>5 || !editor) return null;
  const {bank,groups} = languageFor(card,stage);
  if (editor.mode === 'write') return trim(editor.draft) ? [trim(editor.draft),null] : null;
  if (editor.mode === 'choose') return editor.bank === '' ? null : bank[Number(editor.bank)];
  const group = groups[editor.group];
  if (editor.part === '') return null;
  const part = group.parts[Number(editor.part)];
  const basic = makeSentence(group.start,part);
  if (stage!==4 || !editor.connector) return basic;
  if (editor.nextPart==='') return null;
  const link = editor.connector;
  if (link === 'porque') {
    const reason = reasons[Number(editor.nextPart)];
    return [`${basic[0].slice(0,-1)} porque ${reason[0]}.`,`${basic[1].slice(0,-1)} because ${reason[1]}.`,null,{start:group.start,part,connector:link,second:reason}];
  }
  const second = group.parts[Number(editor.nextPart)];
  const recipe = {start:group.start,part,connector:link,second};
  const enPart = group.start[0] === 'Tengo ganas de' ? toIng(second[1]) : second[1];
  if (link==='y') return [`${basic[0].slice(0,-1)} y ${second[0]}.`,`${basic[1].slice(0,-1)} and ${enPart}.`,null,recipe];
  const starts = {
    'también':['También','Also'], 'además':['Además,','In addition'],
    'pero':['pero','but'], 'después':['Después,','Afterwards']
  };
  const [es,en] = starts[link];
  const lowerStart = group.start[0][0].toLowerCase() + group.start[0].slice(1);
  if (link==='pero') {
    const secondPlan = ['I am also going to','I also want to','I also hope to be able to','I would also like to','I am also looking forward to'][editor.group];
    return [`${basic[0].slice(0,-1)}, pero también ${lowerStart} ${second[0]}.`,
      `${basic[1].slice(0,-1)}, but ${secondPlan} ${enPart}.`,null,recipe];
  }
  return [`${basic[0]} ${es} ${lowerStart} ${second[0]}.`,`${basic[1]} ${en}, ${group.start[1]} ${enPart}.`,null,recipe];
}

function assemblyHtml() {
  const row = builtRow();
  return row && editor.mode!=='write' ? two(textFor(row,card),supportMeaning(row,card)) : '';
}

function sentenceList(entries) {
  if (!entries.length) return '';
  return `<ol class="sentence-list">${entries.map(([line,i],viewIndex)=>`<li>
    <p><strong lang="es">${escapeHtml(textFor(line.row,card))}</strong>
    ${line.row[1] ? `<br><small>${escapeHtml(supportMeaning(line.row,card))}</small>` : `<br><small>${local("Your own wording")}</small>`}
    ${line.model ? `<br><small>${local('Bank model')}: <strong lang="es">${escapeHtml(textFor(line.model,card))}</strong> — ${escapeHtml(supportMeaning(line.model,card))}</small>` : ''}</p>
    <div class="actions">
      ${button('edit-line','Edit',`data-index="${i}" aria-label="${local('Edit sentence {0}',viewIndex+1)}"`)}
      ${button('move-line','↑ Move up',`data-index="${i}" data-value="-1" ${viewIndex===0?'disabled':''}`)}
      ${button('move-line','↓ Move down',`data-index="${i}" data-value="1" ${viewIndex===entries.length-1?'disabled':''}`)}
      ${button('delete-line','Remove',`data-index="${i}" aria-label="${local('Remove sentence {0}',viewIndex+1)}"`)}
    </div></li>`).join('')}</ol>`;
}

function reflectionItems() {
  const used = card.lines.filter(line=>line.row[1]).map(line=>[textFor(line.row,card),line.row[1],line.row]);
  const starter = [...greetings].find(([es])=>es===card.greeting);
  const ending = closings.find(([es])=>es===card.closing);
  if (starter && !card.customGreeting) used.push([...starter,starter]);
  if (ending && !card.customClosing) used.push([...ending,ending]);
  const distinct = [];
  for (const row of used) {
    if (!distinct.some(item=>item[1]===row[1])) distinct.push(row);
  }
  return [...distinct,...wishes.filter(row=>!distinct.some(item=>item[1]===row[1]))
    .map(row=>[textFor(row,card),row[1],row])].slice(0,2);
}

function reviewPage() {
  const prompts = [
    'My greeting and sign-off fit this person. I have checked the names, gender and tú / usted forms.',
    'I have read the full card and removed any unwanted repetition. I have checked the capital letters and punctuation.',
    'I linked activities or gave a reason, and the personal details are things I am happy to share.'
  ];
  const teacher = card.recipient==='teacher';
  const foundGreeting = greetings.find(([es])=>es===card.greeting);
  const foundClosing = closings.find(([es])=>es===card.closing);
  const first = card.lines.filter(item=>item.stage===3).map(item=>textFor(item.row,card));
  const hasSubject = teacher && card.subject!=='' && first.length;
  return `<p>${local("Read your whole message in the preview. Reorder the sentences, fix the details and check what the phrases mean.")}</p>
    <div class="review-card">
      <p><strong>${local("To")}</strong> · ${escapeHtml(displayName(card))} ${button('stage','Edit recipient','data-index="0"')}</p>
      <p><strong>${local("Greeting")}</strong> · ${escapeHtml(greetingText(card))} ${foundGreeting ? `<small>— ${escapeHtml(supportMeaning(foundGreeting,card))}</small>` : ''} ${button('stage','Edit greeting','data-index="1"')}</p>
      ${sentenceList(card.lines.map((item,i)=>[item,i]))}
      <div class="actions">${[2,3,4,5].map(i=>button('stage',supportText('Add')+' · '+labelFor(i),`data-index="${i}"`)).join('')}</div>
      <p><strong>${local("Sign-off")}</strong> · ${escapeHtml(card.closing)} ${foundClosing ? `<small>— ${escapeHtml(supportMeaning(foundClosing,card))}</small>` : ''} ${button('stage','Edit sign-off','data-index="6"')}</p>
    </div>
    ${teacher ? `<p class="muted">${supportMarkup('Your selected register is {0}. The bank switches forms when you change register. Read any independently edited wording yourself.',spanish(card.register==='formal'?'usted':'tú'))}${hasSubject?' '+local('Check that the personal details still fit this subject.'):''}</p>` : ''}
    ${adapted ? `<p class="muted">${local("Check that the wishes and personal details suit the new person, then change the design if you wish.")}</p>` : ''}
    <fieldset class="review-card reflection"><legend>${local("Check your message")}</legend>
      ${prompts.map((p,i)=>`<label><input type="checkbox" data-review="${i}" ${reviewChecks[i]?'checked':''}>${local(p)}</label>`).join('')}
    </fieldset>
    <section class="review-card"><h3>${local("Remember two expressions")}</h3>
      <p>${local("Cover the sentence bank and choose the English meaning. If you wrote all your own wording, use these as expressions for a future card.")}</p>
      ${reflectionItems().map(([es,en,row],i)=>{
        const answer = supportMeaning(row,card);
        const alternatives = wishes.slice(1).filter(item=>item[1]!==en && supportMeaning(item,card)!==answer)
          .map(item=>[item[1],supportMeaning(item,card)]);
        const answerOption = [en,answer];
        const choices = i===0 ? [alternatives[0],answerOption,alternatives[2]] : [alternatives[1],alternatives[3],answerOption];
        const result = reflection.get(i);
        return `<div>${select('reflect'+i,es,[['','Choose the meaning'],...choices],result?.picked ?? '',`data-reflection="${i}"`)}
          ${result ? `<p class="feedback">${result.correct ? local('Correct. Try using it in another card.') : result.attempts>1 ? local('Compare with the bilingual model')+': '+escapeHtml(answer) : local('Try again. Read the Spanish slowly or use the translation beside the sentence above.')}</p>` : ''}</div>`;
      }).join('')}
    </section>`;
}

function designPage() {
  const d = card.design;
  return `<p>${local("Choose a design, then download your own Spanish message as a PNG image.")}</p>
    ${select('design-theme','Design',themes.map((t,i)=>[i,t.name]),d.theme,'data-design="theme"')}
    ${input('design-title','Title on the card',d.title ?? themes[d.theme].title,'maxlength="90" data-design="title"')}
    <div class="controls">
      ${select('design-palette','Colours',[[0,'Template colours'],[1,'Berry and gold'],[2,'Ice blue'],[3,'Forest and honey']],d.palette,'data-design="palette"')}
      ${select('design-background','Message background',[['paper','Tinted paper'],['white','Ivory paper'],['dark','Dark paper']],d.background,'data-design="background"')}
      ${select('design-font','Font',[[0,'Serif'],[1,'Sans serif'],[2,'Typewriter']],d.font,'data-design="font"')}
      ${select('design-decor','Decorations',[['full','Illustration and border'],['light','Simple illustration'],['none','Plain']],d.decor,'data-design="decor"')}
      ${select('design-layout','Message layout',[['left','Align left'],['center','Centred']],d.layout,'data-design="layout"')}
      ${select('design-format','Postcard format',[['single','One side · artwork and message'],['double','Two sides · front and message']],d.format,'data-design="format"')}
    </div>
    <p class="muted">${local("Long messages make a taller card. On a shared PC, save the PNG somewhere only you can access, or remove the local copy after transferring it.")}</p>
    ${downloadButtons(d,'download')}`;
}

function downloadButtons(design,action,id='') {
  return `<div class="actions">${button(action,action==='again'?'Download again · Descargar de nuevo':'Download PNG',
    `data-value="all" data-card="${id}" class="primary"`)}
    ${design.format==='double' ? ['front','back'].map(side=>button(action,side==='front'?'Front PNG':'Message-side PNG',`data-value="${side}" data-card="${id}"`)).join('') : ''}</div>`;
}

function drawDesign() {
  const canvas = document.getElementById('postcard-canvas');
  if (!canvas || !card) return;
  try {
    renderPostcard(canvas,card.design,postcardParagraphs(card),'all',true);
  } catch (error) {
    showNotice(error.message);
  }
}

function celebration() {
  return `<div class="workspace"><section class="panel">
    <p class="eyebrow">${local("Postcard ready")}</p><h2 tabindex="-1" lang="es">¡Tu postal está lista!</h2>
    <p>${local("Your PNG is ready and this card is in your collection for the rest of the session. To write another, change your tone and details for a different recipient.")}</p>
    <div class="actions">
      ${button('new','Create another postcard · Crear otra postal','class="primary"')}
      ${button('edit-current','Edit my postcard · Editar mi postal')}
      ${button('gallery','My postcard collection · Mi colección de postales')}
    </div>
    ${downloadButtons(card.design,'again')}
    <ul class="prompts"><li>${local("Adapt a family card for a teacher, or try a New Year card with a new goal.")}</li>
      <li>${supportMarkup('Extend your message with {0} and a reason, or try writing from memory.',spanish('porque'))}</li></ul>
    ${button('quiz','Try the vocabulary challenge')}
    <p class="feedback" id="notice" role="status">${escapeHtml(noticeText())}</p>
    </section><aside class="preview"><h3>${local("Your postcard")}</h3><div id="design-preview"><canvas class="canvas" id="postcard-canvas" role="img" aria-label="${local("Finished Spanish postcard")}"></canvas></div>
      <p class="preview-message" lang="es">${postcardPreview(card)}</p></aside></div>`;
}

function galleryScreen() {
  const creating = screen === 'new';
  return `<section class="panel">
    <p class="eyebrow">${local("Postcard Studio")}</p><h2 tabindex="-1">${local(creating?'Create another postcard':'My postcard collection')} · <span lang="es">${creating?'Crear otra postal':'Mi colección de postales'}</span></h2>
    <p>${local(creating ? 'Start with a blank card or copy a finished postcard and adapt it for someone new. The original stays in your collection.' : 'Preview, edit or download the postcards you have saved in this session.')}</p>
    <div class="actions">${button(creating?'start-scratch':'new',creating?'Start from scratch':'Create another postcard','class="primary"')}
      ${card ? button('return-card','Return to current postcard') : ''}</div>
    <p class="feedback" id="notice" role="status">${escapeHtml(noticeText())}</p>
    ${!creating && drafts.size ? `<h3>${local("In progress")}</h3><div class="gallery">${Array.from(drafts.values(),draft=>`<article class="gallery-item">
      <p>${local('To')} ${escapeHtml(displayName(draft.card) || supportText('a new recipient'))}</p>
      <details><summary>${local("Read the draft")}</summary><p class="preview-message" lang="es">${postcardPreview(draft.card)}</p></details>
      ${button('edit-draft','Continue draft',`data-card="${draft.card.id}"`)}
    </article>`).join('')}</div>` : ''}
    ${collection.size ? `<div class="gallery">${Array.from(collection.values(),item=>`<article class="gallery-item">
      <canvas class="canvas" data-card="${item.id}" role="img" aria-label="${local("Postcard cover")}"></canvas>
      <p><strong>${escapeHtml(item.design.title ?? themes[item.design.theme].title)}</strong><br>
        ${local('To')} ${escapeHtml(displayName(item))}</p>
      <details><summary>${local("Read the message")}</summary><p class="preview-message" lang="es">${postcardPreview(item)}</p></details>
      ${creating ? button('adapt-card','Adapt this postcard',`data-card="${item.id}"`) :
        `<div class="actions">${button('edit-card','Edit',`data-card="${item.id}"`)}</div>${downloadButtons(item.design,'gallery-download',item.id)}`}
      </article>`).join('')}</div>` : `<p>${local("Your finished postcards will appear here after you download them.")}</p>`}
    </section>`;
}

function noticeText() {
  return Array.isArray(notice) ? labelFor(notice[0])+' · '+supportText(notice[1]) : supportText(notice);
}

function showNotice(message) {
  notice = message;
  const target = document.getElementById('notice');
  if (target) target.textContent = noticeText();
}

function updatePreview() {
  const node = document.getElementById('live-message');
  if (node) node.innerHTML = postcardPreview(card);
  const greeting = document.getElementById('greeting-example');
  if (greeting) greeting.textContent = greetingText(card);
  drawDesign();
}

function beginEdit(index) {
  const item = card.lines[index];
  if (stage !== item.stage) showStage(item.stage);
  editor.mode = 'write';
  editor.replace = index;
  editor.original = item.row;
  editor.bankSource = item.model || null;
  editor.draft = textFor(item.row,card);
  notice = '';
  render();
  document.getElementById('draft').focus();
}

function addLine() {
  let row = builtRow();
  if (!row) {
    showNotice('Choose or write a complete sentence first.');
    return;
  }
  if (editor.mode==='write' && editor.original && row[0]===textFor(editor.original,card)) row=editor.original;
  else if (editor.mode==='write' && editor.bankSource && row[0]===textFor(editor.bankSource,card)) row=editor.bankSource;
  const norm = normalise(row[0]);
  if (!norm) {
    showNotice('Add words in Spanish so that your recipient has something to read.');
    return;
  }
  const value = {stage,row};
  const model = editor.original?.[1] ? editor.original : editor.bankSource;
  if (!row[1] && model?.[1]) value.model = model;
  if (editor.replace!==undefined) card.lines[editor.replace] = value;
  else {
    const last = card.lines.map(line=>line.stage).lastIndexOf(stage);
    if (last>=0) card.lines.splice(last+1,0,value);
    else {
      const later = card.lines.findIndex(line=>line.stage>stage);
      if (later<0) card.lines.push(value);
      else card.lines.splice(later,0,value);
    }
  }
  card.nextYearSkipped = stage===5 ? false : card.nextYearSkipped;
  editor.draft = '';
  editor.replace = undefined;
  editor.original = null;
  editor.bankSource = null;
  if (editor.mode==='choose') editor.bank='';
  if (editor.mode==='build') {
    editor.part='';
    editor.nextPart='';
  }
  resetReview();
  notice = 'Sentence saved. You can edit or move it below.';
  render();
  app.querySelector('[data-action="add-line"]')?.focus({preventScroll:true});
}

function practiceIsDone(i) {
  return writingOnly || exercises[i].every((q,n)=>lessons.get(`${i}:${n}`)?.done);
}

function checkStage(i) {
  if (i===5 && card.nextYearSkipped) return '';
  if (!practiceIsDone(i)) return 'Finish the practice first. Use the hints or the explained model if you get stuck.';
  if (i===0 && !trim(card.name)) return 'Enter a relationship word, first name, nickname or surname.';
  if (i===1 && !greetingText(card)) return 'Choose or write a greeting.';
  if (i===1 && !card.customGreeting && card.recipient==='teacher') {
    const titleGender = card.teacherTitle==='Sr.' ? 'male' : card.teacherTitle ? 'female' : '';
    if ((titleGender==='male' && /a$/.test(card.greeting)) ||
        (titleGender==='female' && /o$/.test(card.greeting))) return 'Match the greeting to your title, or choose Hola.';
  }
  if (i>=2 && i<=4) {
    const lines = card.lines.filter(item=>item.stage===i).map(item=>textFor(item.row,card));
    if (new Set(lines.map(normalise)).size<2) return 'Add two different sentences to this part of your postcard.';
    if (i===4 && !lines.some(line=>/\b(y|tambien|ademas|pero|porque|despues)\b/.test(normalise(line)))) {
      return 'Link two activities or give a reason. Try y or porque in the sentence builder.';
    }
  }
  if (i===6 && !trim(card.closing)) return 'Choose or write a sign-off.';
  if (i===6 && card.signType!=='none' && !trim(card.signature)) return 'Enter a signature or choose No signature.';
  return '';
}

function reviewProblem() {
  for (let i=0;i<7;i++) {
    const message = checkStage(i);
    if (message) return [i,message];
  }
  if (!reviewChecks.every(Boolean)) return 'Read the message and complete the three checks.';
  if (reflectionItems().some((row,i)=>!reflection.get(i)?.correct)) return 'Match both Spanish expressions with their meanings.';
  return '';
}

function goTo(next, validate) {
  if (next===8) {
    if (stage!==7) {
      showStage(7);
      showNotice('Review your message before going back to the design.');
      return;
    }
    const problem = reviewProblem();
    if (problem) {
      showNotice(problem);
      app.querySelector('#notice')?.scrollIntoView({block:'nearest'});
      return;
    }
  }
  if (validate && stage<7) {
    const problem = checkStage(stage);
    if (problem) {
      showNotice(problem);
      app.querySelector('#notice')?.scrollIntoView({block:'nearest'});
      return;
    }
  }
  showStage(next);
}

function practiceAction(action, index, value) {
  const isQuiz = screen==='quiz';
  const set = isQuiz ? extension : exercises[stage];
  const progress = isQuiz ? quiz : lessons;
  const id = isQuiz ? 90 : stage;
  const i = set.findIndex((q,j)=>!progress.get(`${id}:${j}`)?.done);
  if (i<0) return;
  const key = `${id}:${i}`;
  const question = set[i];
  const current = progress.get(key) || {attempts:0,picked:[]};
  if (action==='model' && current.attempts>=3) {
    current.done = true;
    current.model = true;
  } else if (action==='hint') {
    current.attempts++;
  } else if (action==='fragment') {
    if (!current.picked.includes(index)) current.picked.push(index);
  } else if (action==='clear-order') {
    current.picked = [];
  } else if (action==='answer' || action==='check-order') {
    const given = action==='answer' ? value : current.picked.map(p=>question.parts[p]).join(' ');
    if (normalise(given)===normalise(question.answer)) {
      current.done = true;

    } else {
      current.attempts++;
      current.picked = [];
    }
  }
  progress.set(key,current);
  const container = isQuiz ? app.querySelector('.panel') : app.querySelector('.practice');
  if (container) {
    const summary = container.querySelector('summary');
    if (summary && set.every((q,j)=>progress.get(`${id}:${j}`)?.done)) summary.innerHTML=local('Practise')+' · <span lang="es">Practica</span> ✓';
    const next = document.createElement('div');
    next.className = 'exercise-content';
    next.innerHTML = practiceHtml(set,progress,id);
    const currentContent = container.querySelector('.exercise-content');
    if (currentContent) currentContent.replaceWith(next);
    else if (summary) {
      while (summary.nextSibling) summary.nextSibling.remove();
      container.append(next);
    } else {
      render();
      return;
    }
    const activeAction = action==='fragment' ? next.querySelector('[data-action="fragment"]:not(:disabled),[data-action="check-order"]:not(:disabled)') :
      next.querySelector('button:not(:disabled)');
    if (activeAction) activeAction.focus({preventScroll:true});
    else if (summary) summary.focus({preventScroll:true});
  }
}

function exportImage(item,side,action) {
  const originScreen = screen;
  const activeId = card?.id;
  const stamp = session;
  const exporting = document.createElement('canvas');
  try {
    renderPostcard(exporting,item.design,postcardParagraphs(item),side);
    exporting.toBlob(blob=>{
      if (stamp!==session || screen!==originScreen || card?.id!==activeId) return;
      if (!blob) {
        showNotice('The browser could not make this image. Please try again or choose a shorter design title.');
        return;
      }
      const url = URL.createObjectURL(blob);
      urls.add(url);
      const anchor = document.createElement('a');
      anchor.download = `postal-${item.id}${side==='all'?'':side==='front'?'-portada':'-mensaje'}.png`;
      anchor.href = url;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(()=>{
        URL.revokeObjectURL(url);
        urls.delete(url);
      },45000);
      if (action==='download' && (side==='all' || side==='back')) {
        collection.set(item.id,item);
        drafts.delete(item.id);
        swapScreen('celebrate');
      } else {
        showNotice('PNG sent to your browser for download.');
      }
    },'image/png');
  } catch (error) {
    showNotice(error.message);
  }
}

function endSession() {
  resetState();
  render(true);
  showNotice('Session cleared. Downloaded images may still be in the browser’s Downloads folder.');
}

function keepActive() {
  if (!card) return;
  const now = Date.now();
  if (now-activeSince>900000) {
    endSession();
    return;
  }
  activeSince = now;
  clearTimeout(inactivity);
  inactivity = setTimeout(endSession,900000);
}

function rememberDraft() {
  if (!card) return;
  const saved = collection.get(card.id);
  if (saved && JSON.stringify(saved)===JSON.stringify(card)) return;
  drafts.set(card.id,{card:copy(card),stage,editor:copy(editor),writingOnly,adapted});
}

function restoreDraft(id) {
  rememberDraft();
  const draft = drafts.get(id);
  if (!draft) return;
  card = copy(draft.card);
  editor = copy(draft.editor);
  stage = draft.stage;
  writingOnly = draft.writingOnly;
  adapted = draft.adapted;
  resetReview();
  swapScreen('work');
}

document.addEventListener('click',event=>{
  const trigger = event.target.closest('button[data-action]');
  if (!trigger) return;
  const {action,value} = trigger.dataset;
  const index = Number(trigger.dataset.index);
  const id = Number(trigger.dataset.card);
  if (action==='start') {
    activeSince = Date.now();
    openCard();
    keepActive();
  } else if (action==='end') {
    if (window.confirm(supportText('Clear all postcards and progress in this tab? Downloaded images will stay in your Downloads folder.'))) endSession();
  } else if (action==='stage') {
    if (stage===index && screen==='work') return;
    goTo(index,false);
  } else if (action==='back') {
    goTo(stage-1,false);
  } else if (action==='next') {
    goTo(stage+1,true);
  } else if (action==='skip-year') {
    card.nextYearSkipped=true;
    showStage(6);
  } else if (action==='pick-name') {
    card.name=value;
    document.getElementById('name').value=value;
    resetReview();
    updatePreview();
  } else if (action==='mode') {
    editor.mode=value;
    notice='';
    render();
    app.querySelector(`[data-action="mode"][data-value="${value}"]`)?.focus({preventScroll:true});
  } else if (action==='pick-bank') {
    editor.bank=String(index);
    editor.mode='choose';
    render();
    app.querySelector(`[data-action="pick-bank"][data-index="${index}"]`)?.focus({preventScroll:true});
  } else if (action==='adapt-line') {
    const row=builtRow();
    if (row) {
      editor.bankSource=row;
      editor.draft=textFor(row,card);
      editor.mode='write';
      render();
      document.getElementById('draft').focus();
    } else showNotice('Choose or build a sentence first.');
  } else if (action==='accent') {
    const draftInput=document.getElementById('draft');
    draftInput.setRangeText(value,draftInput.selectionStart,draftInput.selectionEnd,'end');
    editor.draft=draftInput.value;
    draftInput.focus();
  } else if (action==='add-line') {
    addLine();
  } else if (action==='edit-line') {
    beginEdit(index);
  } else if (action==='cancel-edit') {
    stageEditors.delete(`${card.id}:${stage}`);
    editor=null;
    showStage(stage);
  } else if (action==='delete-line' || action==='move-line') {
    if (action==='delete-line') card.lines.splice(index,1);
    else {
      const eligible=card.lines.map((line,i)=>[line,i]).filter(([line])=>stage===7 || line.stage===stage).map(([,i])=>i);
      const target=eligible[eligible.indexOf(index)+Number(value)];
      if (target!==undefined) [card.lines[index],card.lines[target]]=[card.lines[target],card.lines[index]];
    }
    for (const [key,entry] of stageEditors) {
      if (key.startsWith(`${card.id}:`) && entry.replace!==undefined) {
        entry.replace=undefined;
        entry.original=null;
      }
    }
    if (editor?.replace!==undefined) {
      editor.replace=undefined;
      editor.original=null;
    }
    resetReview();
    render();
  } else if (['answer','fragment','check-order','clear-order','hint','model'].includes(action)) {
    practiceAction(action,index,value);
  } else if (action==='gallery' || action==='new') {
    rememberDraft();
    swapScreen(action);
  } else if (action==='return-card') {
    swapScreen(collection.has(card.id) && !drafts.has(card.id) ? 'celebrate' : 'work');
  } else if (action==='start-scratch' || action==='adapt-card' || action==='edit-card') {
    rememberDraft();
    if (action==='edit-card' && drafts.has(id)) restoreDraft(id);
    else openCard(collection.get(id),action==='adapt-card');
  } else if (action==='edit-draft') {
    restoreDraft(id);
  } else if (action==='edit-current') {
    showStage(7);
  } else if (action==='celebrate' || action==='quiz') {
    swapScreen(action);
  } else if (['download','again','gallery-download'].includes(action)) {
    if (action==='download') {
      const problem=reviewProblem();
      if (problem) {
        showStage(7);
        showNotice(problem);
        return;
      }
    }
    exportImage(copy(action==='gallery-download'?collection.get(id):card),value,action);
  }
});

document.addEventListener('input',event=>{
  if (!card || screen!=='work') return;
  const element=event.target;
  const {id,value} = element;
  if (['name','otherSubject','greetingText','closingText','signature'].includes(id)) {
    const key = id==='greetingText' ? 'greeting' : id==='closingText' ? 'closing' : id;
    card[key]=value;
    resetReview();
    updatePreview();
  } else if (id==='draft') {
    editor.draft=value;
  } else if (id==='design-title') {
    card.design.title=value;
    drawDesign();
  }
});

document.addEventListener('change',event=>{
  const element=event.target;
  const {id,value,dataset}=element;
  if (id==='support-language') {
    const detailsState = [...app.querySelectorAll('details')].map(node=>node.open);
    const scrollerState = [...app.querySelectorAll('.bank,#design-preview,.preview-message')].map(node=>node.scrollTop);
    const scrollY = window.scrollY;
    supportLanguage = value;
    render();
    app.querySelectorAll('details').forEach((node,index)=>{ node.open = detailsState[index]; });
    app.querySelectorAll('.bank,#design-preview,.preview-message').forEach((node,index)=>{ node.scrollTop = scrollerState[index]; });
    window.scrollTo(0,scrollY);
    document.getElementById(id)?.focus({preventScroll:true});
    return;
  }
  if (!card || screen!=='work') return;
  if (dataset.review!==undefined) {
    reviewChecks[Number(dataset.review)]=element.checked;
  } else if (dataset.reflection!==undefined) {
    const i=Number(dataset.reflection);
    const correct=reflectionItems()[i][1]===value;
    reflection.set(i,{correct,picked:value,attempts:(reflection.get(i)?.attempts||0)+(correct?0:1)});
    render();
    document.getElementById(id)?.focus({preventScroll:true});
  } else if (dataset.design && id!=='design-title') {
    const key=dataset.design;
    card.design[key]=['theme','palette','font'].includes(key)?Number(value):value;
    if (key==='theme') card.design.title=null;
    render();
    document.getElementById(id)?.focus({preventScroll:true});
  } else if (['recipient','teacherTitle','register','subject','greeting','closing','signType'].includes(id)) {
    if (id==='recipient' || id==='subject') {
      const personal = stageEditors.get(`${card.id}:3`);
      if (personal) {
        personal.part='';
        personal.bank='';
      }
    }
    if (id==='recipient') {
      card.recipient=value;
      card.name='';
      card.register=value==='teacher'?'formal':'familiar';
      card.greeting='';
      card.customGreeting=false;
      card.subject='';
      if (card.closing === 'Cuídate.' || card.closing === 'Cuídese.') card.closing='';
    } else if (id==='greeting') {
      const original=greetingText(card);
      card.customGreeting=value==='custom';
      card.greeting=card.customGreeting?original:value;
    } else if (id==='closing') {
      card.customClosing=value==='custom';
      card.closing=card.customClosing?card.closing:value;
    } else {
      card[id]=value;
      if (id==='register' && (card.closing==='Cuídate.' || card.closing==='Cuídese.')) {
        card.closing=value==='formal'?'Cuídese.':'Cuídate.';
      }
    }
    resetReview();
    notice='';
    render();
    document.getElementById(id)?.focus({preventScroll:true});
  } else if (['starter','category','part','connector','nextPart'].includes(id)) {
    if (id==='starter') {
      editor.group=Number(value);
      editor.part='';
    } else {
      editor[id]=value;
      if (id==='category') editor.part='';
      if (id==='connector') editor.nextPart='';
    }
    if (id==='part' || id==='nextPart') {
      document.getElementById('assembled').innerHTML=assemblyHtml();
    } else {
      render();
      document.getElementById(id)?.focus({preventScroll:true});
    }
  }
});

for (const event of ['pointerdown','keydown','touchstart']) {
  document.addEventListener(event,keepActive,{passive:true});
}
window.addEventListener('pagehide',()=>{
  resetState();
  render();
});
window.addEventListener('pageshow',event=>{
  if (event.persisted) endSession();
});

resetState();
render();
