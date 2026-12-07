import { cases } from './cases.js';
import {
  prefix, totals, labels, keyFor, status, emptyRecord, validCode, createSession,
  matches, repeated, buildReport, countsLine, questionLine, reportText,
} from './progress.js';
import { supportHTML } from './support.js';
import { makePDF } from './pdf.js';

const $ = selector => document.querySelector(selector);
const screen = $('#screen');
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const local = new Map();
let state = null;
let view = 'login';
let viewBeforeReport = 'board';
let currentQuestion = null;
let language = 'en';
let sound = false;
let audio;
let lastPulse = performance.now();
let lastActivity = lastPulse;
let writeConflict = false;

function notice(message) {
  $('#storageNotice').textContent = message;
  $('#storageNotice').hidden = !message;
}
function readLocal(key) {
  try {
    return local.get(key) ?? localStorage.getItem(key);
  } catch {
    return local.get(key) ?? null;
  }
}
function writeLocal(key, value) {
  try {
    localStorage.setItem(key, value);
    local.delete(key);
    return true;
  } catch {
    local.set(key, value);
    notice('Safari could not save to this device. Keep this tab open and export your report before leaving.');
    return false;
  }
}
function readBook(code) {
  try {
    return JSON.parse(readLocal(prefix + code)) || { latest: null, sessions: {} };
  } catch {
    return { latest: null, sessions: {} };
  }
}

function persist(makeLatest = false) {
  if (!state || writeConflict) return;
  const book = readBook(state.code);
  const stored = book.sessions[state.id];
  if (stored && stored.revision > state.revision) {
    writeConflict = true;
    notice('This session changed in another tab. Switch code and resume the saved session from this tab before continuing.');
    screen.querySelectorAll('form button, .clue, [data-help]').forEach(button => { button.disabled = true; });
    return;
  }
  state.revision += 1;
  state.updatedAt = new Date().toISOString();
  book.sessions[state.id] = state;
  if (makeLatest || !book.latest) book.latest = state.id;
  writeLocal(prefix + state.code, JSON.stringify(book));
}
function selectTab(session) {
  try {
    if (session) sessionStorage.setItem(prefix + 'tab', JSON.stringify([session.code, session.id]));
    else sessionStorage.removeItem(prefix + 'tab');
  } catch { /* The current session still works in memory. */ }
}

function tick() {
  const now = performance.now();
  if (state && !writeConflict && view === 'case' && !document.hidden && now - lastActivity < 120000) {
    state.activeSeconds += Math.round(Math.min(15, (now - lastPulse) / 1000));
  }
  lastPulse = now;
}
setInterval(() => {
  tick();
  if (state && view === 'case' && !document.hidden && performance.now() - lastActivity < 120000) persist();
}, 10000);
for (const event of ['pointerdown', 'keydown', 'scroll']) {
  window.addEventListener(event, () => { lastActivity = performance.now(); }, { passive: true });
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && view === 'case') persist();
  lastPulse = performance.now();
});
window.addEventListener('pagehide', () => { if (view === 'case') persist(); });
window.addEventListener('storage', event => {
  if (state && event.key === prefix + state.code) {
    local.delete(event.key);
    const saved = readBook(state.code).sessions[state.id];
    if (saved && saved.revision > state.revision) {
      writeConflict = true;
      notice('This session changed in another tab. Switch code and resume the saved session from this tab before continuing.');
      screen.querySelectorAll('form button, .clue, [data-help]').forEach(button => { button.disabled = true; });
    }
  }
});

function chime(kind) {
  if (!sound) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  const chords = { open: [523, 784], clue: [659, 880], case: [523, 659, 784], final: [523, 659, 784, 1047] };
  try {
    audio ||= new Audio();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    chords[kind].forEach((frequency, index) => {
      const start = audio.currentTime + 0.075 * index;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.047, start + 0.016);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.22);
    });
  } catch { /* Audio is optional. */ }
}
$('#sound').addEventListener('click', event => {
  sound = !sound;
  event.currentTarget.textContent = sound ? 'Sound on' : 'Sound off';
  event.currentTarget.setAttribute('aria-pressed', String(sound));
  if (sound) chime('open');
  else audio?.suspend().catch(() => {});
});
$('#support').addEventListener('change', event => {
  language = event.currentTarget.value;
  screen.querySelector('.language')?.remove();
  screen.querySelector('[data-language]')?.insertAdjacentHTML('beforeend', supportHTML(language, true));
});

function move(nextView, rebuild, focus = true) {
  tick();
  view = nextView;
  rebuild();
  $('#sessionBar').hidden = !state;
  $('#sessionCode').textContent = state?.code || '';
  if (focus) {
    screen.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
function showSession(session, makeLatest = false) {
  state = session;
  writeConflict = false;
  notice('');
  selectTab(state);
  persist(makeLatest);
  displayBoard();
}
const caseLabel = (index, file) => file.optional ? 'Optional extension' : `Case ${String(index + 1).padStart(2, '0')}`;

function displayLogin() {
  move('login', () => {
    screen.innerHTML = `
      <section class="hero">
        <p class="eyebrow">Junior Cycle Spanish Detective</p>
        <h1>The Christmas<br>Case Files</h1>
        <p>Follow Papá Noel across Spain. Investigate six disruptions from Nochebuena to Reyes and use Spanish evidence to set things right.</p>
      </section>
      <section class="panel login">
        <h2>Open your file</h2>
        <p>Use your assigned class code. Read the Spanish documents and answer in English unless a question asks you to select Spanish evidence. Open <strong>My report</strong> whenever you need to submit to Teams.</p>
        <form id="codeForm" novalidate>
          <label for="code">Class code</label>
          <div class="actions">
            <input id="code" type="text" placeholder="3Y-01" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="loginMessage">
            <button type="submit" class="primary">Find my file</button>
          </div>
          <p id="loginMessage" role="status"></p>
          <p class="subtle">Trying the activity out? Enter <strong>DEMO</strong> to keep your test report separate.</p>
        </form>
        <div id="existing"></div>
        <div data-language>${supportHTML(language, language !== 'en')}</div>
      </section>
      <details class="language">
        <summary>About the Christmas traditions</summary>
        <p>These are fictional investigations set around real traditions. Families and towns celebrate in different ways. Each file gives you the context you need.</p>
        <ul>
          <li><a href="https://www.spain.info/es/top/tradiciones-navidad-espana/">Spain.info · Christmas traditions</a></li>
          <li><a href="https://www.loteriasyapuestas.es/es/centro-de-ayuda/como-se-juega/jugar-a-loteria-de-navidad">Loterías y Apuestas del Estado · date of the Christmas draw</a></li>
          <li><a href="https://www.spain.info/es/descubrir-espana/dia-santos-inocentes/">Spain.info · Santos Inocentes</a></li>
          <li><a href="https://www.barcelonaturisme.com/wv3/el/page/3911/navidad-en-barcelona.html">Turisme de Barcelona · tió de Nadal</a></li>
          <li><a href="https://www.portalinmaterial.cultura.gob.es/pci-ccaa/comunidad-valenciana/cabalgata-alcoy.html">Ministerio de Cultura · Cabalgata de Alcoy</a></li>
          <li><a href="https://www.spain.info/en/discover-spain/christmas-gastronomic-experiences-spain/">Spain.info · regional dishes and roscón</a></li>
        </ul>
      </details>`;
    $('#code').addEventListener('input', () => {
      $('#existing').replaceChildren();
      $('#loginMessage').textContent = '';
    });
    $('#codeForm').addEventListener('submit', event => {
      event.preventDefault();
      const code = $('#code').value.trim().toUpperCase();
      if (!validCode(code)) {
        $('#loginMessage').textContent = 'Use the class code your teacher gave you, for example 3Y-01, or enter DEMO for a test session.';
        return;
      }
      const book = readBook(code);
      const old = book.sessions[book.latest];
      const create = () => {
        const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
        showSession(createSession(code, id), true);
      };
      if (!old) return create();
      const archived = Object.values(book.sessions).filter(session => session.id !== book.latest).reverse();
      $('#existing').innerHTML = `
        <p>A saved session exists for <strong>${escape(code)}</strong>. Check the code before you continue.</p>
        <div class="actions">
          <button type="button" class="primary" id="resume">Resume latest session</button>
          <button type="button" id="new">Start a separate session</button>
        </div>
        ${archived.length ? `<details><summary>Earlier sessions</summary>
          <div class="actions">${archived.map((session, index) =>
            `<button type="button" data-archive="${index}">${escape(new Date(session.startedAt).toLocaleString('en-IE'))}</button>`).join('')}</div>
        </details>` : ''}
        <p id="confirmNew" hidden>Start a new file for ${escape(code)}? Your earlier work stays on this iPad.</p>
        <button id="createNew" type="button" hidden>Confirm new session</button>`;
      $('#resume').onclick = () => showSession(readBook(code).sessions[book.latest] || old);
      $('#new').onclick = () => {
        $('#confirmNew').hidden = false;
        $('#createNew').hidden = false;
        $('#createNew').focus();
      };
      $('#createNew').onclick = create;
      for (const button of screen.querySelectorAll('[data-archive]')) {
        const id = archived[Number(button.dataset.archive)].id;
        button.onclick = () => showSession(readBook(code).sessions[id]);
      }
      $('#resume').focus();
    });
  });
}

function displayBoard() {
  move('board', () => {
    const report = buildReport(state);
    const resolved = report.cases.filter(file => !file.optional).reduce((sum, file) => sum + file.finished, 0);
    const complete = resolved === totals.core;
    screen.innerHTML = `
      <section class="hero">
        <p class="eyebrow">Junior Cycle Spanish Detective</p>
        <h1>${complete ? 'Handover complete' : 'The Christmas Case Files'}</h1>
        <p>${complete ? 'All six investigations are filed. You can try Expert Detective or submit your report.' :
          'Start at Case 01 and work in order. If time runs out, submit the progress you have made.'}</p>
      </section>
      <div class="actions">
        <label for="core-progress">Main investigations <strong>${resolved}/${totals.core}</strong></label>
        <progress id="core-progress" value="${resolved}" max="${totals.core}"></progress>
      </div>
      <section class="deck" aria-label="Case files">${cases.map((file, index) => {
        const stats = report.cases[index];
        return `<article class="card">
          <p class="eyebrow"><span class="emblem" aria-hidden="true">${file.emblem}</span>${caseLabel(index, file)}</p>
          <h2>${file.title}</h2><p class="subtle">${file.hook}</p>
          <div class="actions">
            <button type="button" ${index === state.file ? 'class="primary"' : ''} data-file="${index}" aria-label="${stats.complete ? 'Review' : 'Open'} ${file.title}">${stats.complete ? 'Review file' : stats.started ? 'Continue case' : 'Open case'}</button>
            <span class="tag">${stats.finished}/${stats.total} filed</span>
          </div>
        </article>`;
      }).join('')}</section>
      <div data-language>${supportHTML(language)}</div>`;
    for (const button of screen.querySelectorAll('[data-file]')) {
      button.onclick = () => openCase(Number(button.dataset.file));
    }
  });
}

function openCase(index) {
  if (writeConflict) return;
  if (!state.started.includes(index)) {
    state.started.push(index);
    chime('open');
  }
  state.file = index;
  currentQuestion = null;
  persist();
  displayCase();
}
function inlineClues(text, choices, pressed) {
  if (!choices?.length) return escape(text);
  let current = 0;
  let html = '';
  for (;;) {
    const found = choices
      .map(value => ({ value, index: text.indexOf(value, current) }))
      .filter(match => match.index >= 0)
      .sort((a, b) => a.index - b.index || b.value.length - a.value.length)[0];
    if (!found) return html + escape(text.slice(current));
    html += escape(text.slice(current, found.index));
    html += `<button class="clue" type="button" aria-pressed="${found.value === pressed}" data-clue="${escape(found.value)}">${escape(found.value)}</button>`;
    current = found.index + found.value.length;
  }
}
// Optional vocabulary support; independent of question scoring and saved progress.
const caseGlossaries = [
  [
    [
      "el valle",
      "valley"
    ],
    [
      "la sierra",
      "mountain range"
    ],
    [
      "el puerto",
      "port; mountain pass in a mountain context"
    ],
    [
      "el aeródromo",
      "airfield"
    ],
    [
      "la salida",
      "departure"
    ],
    [
      "la salida prevista",
      "scheduled departure"
    ],
    [
      "la duración",
      "duration / length of time"
    ],
    [
      "el aviso",
      "notice"
    ],
    [
      "hacia",
      "towards"
    ],
    [
      "la nieve",
      "snow"
    ],
    [
      "el ayudante",
      "helper"
    ],
    [
      "el taller",
      "workshop"
    ],
    [
      "la tripulación",
      "crew"
    ],
    [
      "estar listo/a",
      "to be ready"
    ],
    [
      "aplazar",
      "to postpone"
    ],
    [
      "el día siguiente",
      "the following day"
    ],
    [
      "mantener",
      "to keep / maintain"
    ]
  ],
  [
    [
      "el buzón",
      "postbox"
    ],
    [
      "la batería",
      "battery"
    ],
    [
      "dejar",
      "to leave / put"
    ],
    [
      "la caja",
      "box"
    ],
    [
      "el almacén",
      "storeroom"
    ],
    [
      "mojado/a",
      "wet"
    ],
    [
      "recoger",
      "to collect"
    ],
    [
      "el ensayo",
      "rehearsal"
    ],
    [
      "la llave",
      "key"
    ],
    [
      "avisar",
      "to let someone know"
    ],
    [
      "vacío/a",
      "empty"
    ],
    [
      "las herramientas",
      "tools"
    ],
    [
      "la entrada principal",
      "main entrance"
    ],
    [
      "la puerta lateral",
      "side door"
    ],
    [
      "la pintura",
      "paint"
    ],
    [
      "aún",
      "still / yet"
    ]
  ],
  [
    [
      "el pedido",
      "order"
    ],
    [
      "la estantería",
      "shelf"
    ],
    [
      "la bufanda",
      "scarf"
    ],
    [
      "el gorro",
      "hat"
    ],
    [
      "el juego de mesa",
      "board game"
    ],
    [
      "el parte",
      "report"
    ],
    [
      "contener",
      "to contain"
    ],
    [
      "dorado/a",
      "gold-coloured"
    ],
    [
      "plateado/a",
      "silver-coloured"
    ],
    [
      "ligero/a",
      "light (in weight)"
    ],
    [
      "sobrar",
      "to be left over"
    ],
    [
      "faltar",
      "to be missing"
    ],
    [
      "a última hora",
      "at the last minute"
    ],
    [
      "cancelar",
      "to cancel"
    ],
    [
      "actualizar",
      "to update"
    ],
    [
      "la etiqueta",
      "label"
    ]
  ],
  [
    [
      "la previsión",
      "forecast"
    ],
    [
      "débil",
      "light / weak"
    ],
    [
      "fuerte",
      "strong"
    ],
    [
      "flojo/a",
      "light / weak"
    ],
    [
      "despejado/a",
      "clear (sky)"
    ],
    [
      "la campanada",
      "clock chime"
    ],
    [
      "la medianoche",
      "midnight"
    ],
    [
      "la cuenta atrás",
      "countdown"
    ],
    [
      "el puente",
      "bridge"
    ],
    [
      "el túnel",
      "tunnel"
    ],
    [
      "el peatón",
      "pedestrian"
    ],
    [
      "la plaza",
      "square"
    ],
    [
      "el carro de mano",
      "handcart"
    ],
    [
      "a partir de",
      "from (a time) onwards"
    ],
    [
      "el croquis",
      "sketch map"
    ]
  ],
  [
    [
      "trasladarse",
      "to move to another location"
    ],
    [
      "el mercado de abastos",
      "food market"
    ],
    [
      "el ayuntamiento",
      "town council"
    ],
    [
      "la lluvia",
      "rain"
    ],
    [
      "salvo",
      "except"
    ],
    [
      "el vendedor / la vendedora",
      "seller"
    ],
    [
      "el sorteo",
      "lottery draw"
    ],
    [
      "el belén",
      "nativity scene"
    ],
    [
      "la planta",
      "floor / storey"
    ],
    [
      "el ascensor",
      "lift"
    ],
    [
      "el puesto",
      "stall"
    ],
    [
      "el dulce",
      "sweet"
    ],
    [
      "el polvorón",
      "traditional crumbly Christmas sweet"
    ],
    [
      "la artesana",
      "craftswoman"
    ],
    [
      "el tronco",
      "log"
    ],
    [
      "las golosinas",
      "sweets"
    ],
    [
      "apuntarse",
      "to sign up"
    ],
    [
      "el cartel",
      "poster / notice"
    ],
    [
      "la inocentada",
      "practical joke"
    ],
    [
      "la pista de esquí",
      "ski slope"
    ]
  ],
  [
    [
      "el paje / la paje",
      "royal attendant"
    ],
    [
      "la burrita",
      "little donkey"
    ],
    [
      "el buzón",
      "postbox"
    ],
    [
      "la cabalgata",
      "parade"
    ],
    [
      "la entrega",
      "delivery / handover"
    ],
    [
      "la cinta",
      "ribbon"
    ],
    [
      "el juguete",
      "toy"
    ],
    [
      "quedarse",
      "to stay / remain"
    ],
    [
      "el plano",
      "map / plan"
    ],
    [
      "el camino",
      "path"
    ],
    [
      "la panadería",
      "bakery"
    ],
    [
      "el encargo",
      "order"
    ],
    [
      "el bollo",
      "sweet bun"
    ],
    [
      "el anillo",
      "ring"
    ],
    [
      "escondido/a",
      "hidden"
    ],
    [
      "la recogida",
      "collection"
    ],
    [
      "el relleno",
      "filling"
    ],
    [
      "la nata",
      "cream"
    ],
    [
      "la crema",
      "custard-style cream"
    ],
    [
      "aunque",
      "although"
    ]
  ],
  [
    [
      "soler",
      "to usually do something"
    ],
    [
      "tapar",
      "to cover"
    ],
    [
      "la manta",
      "blanket"
    ],
    [
      "municipal",
      "run by the town council"
    ],
    [
      "montar",
      "to put up / assemble"
    ],
    [
      "anunciar",
      "to announce"
    ],
    [
      "lo previsto",
      "what was planned"
    ],
    [
      "el retraso",
      "delay"
    ],
    [
      "el lote",
      "batch"
    ],
    [
      "el acta",
      "official written record"
    ],
    [
      "utilizable",
      "usable"
    ],
    [
      "repartir",
      "to distribute"
    ],
    [
      "estropeado/a",
      "spoiled / damaged"
    ],
    [
      "el reenvío",
      "forwarded message"
    ],
    [
      "anular",
      "to cancel"
    ],
    [
      "la aceituna",
      "olive"
    ],
    [
      "a mediodía",
      "at noon"
    ],
    [
      "desmentir",
      "to deny / refute"
    ],
    [
      "la cita",
      "appointment / agreed time"
    ]
  ]
];
function glossaryHTML(file) {
  const terms = caseGlossaries[cases.indexOf(file)] || [];
  return terms.length ? `<details class="document" style="margin-bottom:1rem"><summary style="cursor:pointer;font-weight:700;padding:.5rem 0">Vocabulary help · Glosario (${terms.length})</summary><p>Useful words from this case. Open whenever you need help.</p><dl style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:.6rem;margin:.5rem 0">${terms.map(([es,en])=>`<div><dt lang="es"><strong>${escape(es)}</strong></dt><dd style="margin:0">${escape(en)}</dd></div>`).join('')}</dl></details>` : '';
}

function displaySources(file, question, active, picked) {
  const choices = active && question.type === 'evidence' ? question.choices : null;
  return `<section class="reading" aria-label="Evidence documents" id="evidence" tabindex="-1">
    <h2>Evidence files</h2>
    ${glossaryHTML(file)}
    ${file.documents.map(item => `<article class="document" lang="es"><h3>${escape(item.title)}</h3>
      ${item.rows ? `<table aria-label="${escape(item.title)}"><thead><tr>${item.headers.map(text => `<th scope="col">${escape(text)}</th>`).join('')}</tr></thead>
        <tbody>${item.rows.map(row => `<tr>${row.map((text, index) => index ? `<td>${escape(text)}</td>` : `<th scope="row">${escape(text)}</th>`).join('')}</tr>`).join('')}</tbody></table>` :
        item.crates ? `<div class="crates">${item.crates.map(crate => `<div class="crate ${crate.colour}"
          role="img" aria-label="${escape(crate.alt)}"><strong aria-hidden="true">${crate.id}</strong>
          <span aria-hidden="true" ${crate.silver ? 'class="silver"' : ''}>${'★'.repeat(crate.stars)}</span></div>`).join('')}</div>` :
        item.map ? `<div class="map">${item.lines.map(line => `<p>${line.split(' → ').map(text => `<span>${escape(text)}</span>`).join(' <b role="img" aria-label="después">→</b> ')}</p>`).join('')}</div>` :
        item.lines.map(line => `<p>${inlineClues(line, choices, picked)}</p>`).join('')}
    </article>`).join('')}
    ${choices ? '<a class="evidence-return" href="#questionForm">Return to check your answer ↑</a>' : ''}
  </section>`;
}
function formFields(question) {
  if (question.type === 'evidence') {
    return '<p>Choose the words directly in the Spanish file.</p><p><a href="#evidence">Go to the evidence ↓</a></p><p id="selectedClue" role="status">No evidence selected.</p>';
  }
  if (question.type === 'short') {
    const mode = question.answer[0].includes(':') ? 'text' : 'numeric';
    return `<label class="sr-only" for="answer">Your answer</label><input id="answer" name="answer" type="text" inputmode="${mode}" autocomplete="off" spellcheck="false" maxlength="12">`;
  }
  if (question.type === 'slots') {
    return question.choices.map(([label, ...options], index) => `<label class="slot">${escape(label)}
      <select aria-label="${escape(label)}" name="slot-${index}"><option value="">Choose one</option>
      ${options.map(option => `<option value="${escape(option)}">${escape(option)}</option>`).join('')}</select>
    </label>`).join('');
  }
  return question.choices.map(option => `<label class="answer-choice" ${question.source && question.source.includes(option) ? 'lang="es"' : ''}>
    <input type="${question.type === 'multi' ? 'checkbox' : 'radio'}" name="answer" value="${escape(option)}">
    <span>${escape(option)}</span>
  </label>`).join('');
}

function feedback(question, record) {
  const failures = record.attempts.filter(attempt => !attempt.correct).length;
  if (!failures && !record.outcome) return { banner: '', armed: true, fresh: false };
  if (record.outcome) {
    const transfer = record.transfer;
    const label = labels[record.outcome];
    const response = transfer ?
      `<p>${escape(question.fresh.why)}</p>` :
      `<p>${escape(question.en)}</p>`;
    return {
      banner: `<section class="feedback ${record.outcome === 'persistent' ? 'problem' : 'pass'}" id="feedback" tabindex="-1">
        <p><strong>${label}</strong></p>${response}
        ${record.outcome === 'persistent' ? '<p>Your report will flag this skill for more practice.</p>' : ''}
      </section>`,
      armed: false, fresh: false,
    };
  }
  const help = ['hint', 'explanation', 'example'][failures - 1];
  const shown = record.support.includes(help);
  const titles = { hint: 'Open your hint', explanation: 'Open the explanation', example: 'Open the worked example' };
  const prompts = {
    hint: 'That answer does not match the evidence. Open a clue to see where to look.',
    explanation: 'Two answers have missed the evidence. Read the explanation, then answer once more.',
    example: 'Work through the original answer, then try the same skill on a new document.',
  };
  if (!shown) return {
    banner: `<section class="feedback" id="feedback" tabindex="-1"><p>${prompts[help]}</p>
      <button type="button" class="primary" data-help="${help}">${titles[help]}</button></section>`,
    armed: false, fresh: false,
  };
  const worked = help === 'example';
  const text = help === 'hint' ? `<p>${escape(question.hint)}</p>` :
    `<p>${escape(question.en)}</p><p lang="es">${escape(question.es)}</p>
      ${worked ? `<p><strong>Worked answer</strong> · ${question.answer.map(escape).join(' · ')}</p>` : ''}`;
  return {
    banner: `<section class="feedback" id="feedback" tabindex="-1"><p><strong>${{hint: 'Hint', explanation: 'Explanation', example: 'Worked example'}[help]}</strong></p>${text}</section>`,
    armed: true, fresh: worked,
  };
}

function displayCase(focus = true) {
  move('case', () => {
    const fileIndex = state.file;
    const file = cases[fileIndex];
    const records = file.questions.map((_, index) => state.records[keyFor(fileIndex, index)]);
    const done = records.filter(record => record?.outcome).length;
    const firstOpen = records.findIndex(record => !record?.outcome);
    const questionIndex = currentQuestion ?? firstOpen;
    const heading = `<header class="case-heading">
      <p class="eyebrow"><span class="emblem" aria-hidden="true">${file.emblem}</span>${caseLabel(fileIndex, file)} · ${file.file}</p>
      <h1>${file.title}</h1><p class="subtle">${file.hook}</p>
      <div class="actions"><label for="case-progress">${done}/${records.length} filed</label>
      <progress id="case-progress" value="${done}" max="${records.length}"></progress></div>
    </header>`;
    if (questionIndex < 0) {
      screen.innerHTML = heading + `<section class="panel">
        <h2>Case filed</h2><p>${file.outcome}</p>
        <div class="actions">
          ${fileIndex + 1 < cases.length ? `<button id="nextCase" type="button" class="primary">${cases[fileIndex + 1].optional ? 'Try Expert Detective' : 'Open next case'}</button>` : ''}
          <button id="caseReport" type="button" ${fileIndex + 1 >= cases.length ? 'class="primary"' : ''}>My report</button>
          <button id="backBoard" type="button">All cases</button>
        </div>
      </section>
      <section class="panel report-case"><h2>Investigation log</h2><ol>${file.questions.map((question, index) =>
        `<li>${escape(question.prompt)} · <strong>${labels[status(records[index])]}</strong></li>`).join('')}</ol></section>`;
      $('#nextCase')?.addEventListener('click', () => openCase(fileIndex + 1));
      $('#caseReport').onclick = displayReport;
      $('#backBoard').onclick = displayBoard;
      return;
    }
    const question = file.questions[questionIndex];
    const id = keyFor(fileIndex, questionIndex);
    const record = state.records[id] || emptyRecord();
    const stage = feedback(question, record);
    const presented = stage.fresh ? question.fresh : question;
    const max = question.type === 'multi' && !stage.fresh ? question.answer.length : 0;
    let picked = '';
    screen.innerHTML = heading + `<div class="workspace">
      ${displaySources(file, question, stage.armed && !stage.fresh, picked)}
      <section class="question" aria-label="Investigation question">
        <p class="eyebrow">${stage.fresh ? 'Transfer check' : 'Investigation'} · ${questionIndex + 1} of ${file.questions.length}</p>
        ${!stage.fresh ? `<h2 id="prompt">${escape(question.prompt)}</h2>` : ''}
        ${stage.banner}
        ${stage.armed ? `
          ${stage.fresh ? `<div class="fresh-source" lang="es">${escape(presented.source)}</div><h2 id="prompt">${escape(presented.prompt)}</h2>` : ''}
          <form id="questionForm" novalidate>
            ${!stage.fresh && presented.type !== 'evidence' ? '<a class="evidence-return" href="#evidence">Read the evidence ↓</a>' : ''}
            <fieldset aria-labelledby="prompt"><legend class="sr-only">Your answer</legend>
              ${max ? `<p>Select exactly ${max} details.</p>` : ''}${formFields(presented)}
            </fieldset>
            <button type="submit" class="primary">Check answer</button>
            <span class="answer-error" id="answerError" role="status"></span>
          </form>` : ''}
        ${record.outcome ? '<button type="button" class="primary" id="continue">Continue</button>' : ''}
        <div data-language>${supportHTML(language)}</div>
      </section>
    </div>
    <div class="actions case-navigation"><button type="button" id="backBoard">Back to case board</button>
      ${!record.outcome && file.questions.length > done + 1 ? '<button type="button" id="leavePending">Leave this question pending</button>' : ''}
    </div>`;
    $('#backBoard').onclick = displayBoard;
    $('#leavePending')?.addEventListener('click', () => {
      for (let offset = 1; offset < records.length; offset++) {
        const candidate = (questionIndex + offset) % records.length;
        if (records[candidate]?.outcome) continue;
        currentQuestion = candidate;
        displayCase();
        break;
      }
    });
    screen.querySelector('[data-help]')?.addEventListener('click', event => {
      if (writeConflict) return;
      record.support.push(event.currentTarget.dataset.help);
      state.records[id] = record;
      persist();
      currentQuestion = questionIndex;
      displayCase(false);
      $('#feedback')?.focus();
    });
    $('#continue')?.addEventListener('click', () => {
      currentQuestion = file.questions.findIndex((_, index) => index > questionIndex && !state.records[keyFor(fileIndex, index)]?.outcome);
      if (currentQuestion < 0) currentQuestion = null;
      displayCase();
    });
    for (const clue of screen.querySelectorAll('.clue')) {
      clue.onclick = () => {
        picked = clue.dataset.clue;
        screen.querySelectorAll('.clue').forEach(button => button.setAttribute('aria-pressed', String(button === clue)));
        $('#selectedClue').textContent = picked;
        $('#selectedClue').lang = 'es';
      };
    }
    const form = $('#questionForm');
    if (writeConflict) screen.querySelectorAll('form button, .clue, [data-help]').forEach(button => { button.disabled = true; });
    form?.addEventListener('submit', event => {
      event.preventDefault();
      if (writeConflict) return;
      const data = new FormData(form);
      let submitted;
      if (presented.type === 'evidence') submitted = picked ? [picked] : [];
      else submitted = Array.from(data.values()).map(String).map(value => value.trim());
      const expected = max || (presented.type === 'slots' ? presented.choices.length : 1);
      const error = $('#answerError');
      if (submitted.length !== expected || submitted.some(value => !value)) {
        error.textContent = max ? `Choose exactly ${max} details before checking.` : 'Complete your answer before checking.';
        return;
      }
      if (!stage.fresh && repeated(record, question, submitted)) {
        error.textContent = 'You already tried that answer. Use the evidence and the feedback to make a revised choice.';
        return;
      }
      if (presented.type === 'short' && !/^\d{1,3}(?:[:.]\d{2})?$/.test(submitted[0])) {
        error.textContent = presented.answer[0].includes(':') ? 'Enter a time like 18:05.' : 'Enter a number using digits.';
        return;
      }
      const correct = matches(presented, submitted);
      if (stage.fresh) {
        record.transfer = { prompt: presented.prompt, answer: submitted, correct };
        record.outcome = correct ? 'transferred' : 'persistent';
      } else {
        record.attempts.push({ answer: submitted, correct });
        if (correct) record.outcome = ['independent', 'hinted', 'explained'][record.attempts.length - 1];
      }
      state.records[id] = record;
      currentQuestion = questionIndex;
      persist();
      const last = records.every((item, index) => index === questionIndex ? record.outcome : item?.outcome);
      if (last) {
        const allMain = cases.filter(item => !item.optional).every((item, f) =>
          item.questions.every((_, q) => state.records[keyFor(f, q)]?.outcome));
        chime(file.optional || allMain ? 'final' : 'case');
      } else if (correct) chime('clue');
      displayCase(false);
      $('#feedback')?.focus();
    });
  }, focus);
}

function caseStatus(file) {
  return file.complete ? 'Completed' : file.started ? 'Started' : 'Not started';
}
function exportBlob(data, type, filename) {
  const blob = new Blob([data], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function displayReport() {
  tick();
  persist();
  if (view !== 'report') viewBeforeReport = view;
  move('report', () => {
    const report = buildReport(state);
    const output = reportText(report);
    const started = report.cases.filter(file => !file.optional && file.started).length;
    const finished = report.cases.filter(file => !file.optional && file.complete).length;
    screen.innerHTML = `<article class="report">
      <p class="eyebrow">The Christmas Case Files</p>
      <h1>Detective report</h1>
      <p><strong>${escape(report.code)}</strong> · ${escape(report.date)} · Approx. ${Math.round(report.activeSeconds / 60)} min active</p>
      <ul class="report-metrics" aria-label="Main investigation summary">
        <li><strong>${started}/6</strong> Cases started</li>
        <li><strong>${finished}/6</strong> Cases completed</li>
        <li><strong>${report.core.attempted}/${report.core.total}</strong> Main questions attempted</li>
        <li><strong>${report.core.independent}</strong> Correct first time</li>
        <li><strong>${report.core.hinted + report.core.explained}</strong> Correct after support</li>
        <li><strong>${report.core.transferred}/${report.core.transferAttempted}</strong> Transfer correct</li>
      </ul>
      <section class="panel report-controls">
        <h2>Submit in Teams</h2>
        <p>Download the PDF and attach it to the Teams assignment, or copy your report into Teams. On iPad, if the download is blocked, use <strong>Print / save PDF</strong> and share the print preview to Files.</p>
        <div class="actions">
          <button id="pdfDownload" type="button" class="primary">Download PDF</button>
          <button id="copyReport" type="button">Copy for Teams</button>
          <button id="print" type="button">Print / save PDF</button>
          <button id="textDownload" type="button">Download text</button>
          <button id="jsonDownload" type="button">Download JSON</button>
          <button id="backFromReport" type="button">Return to work</button>
        </div>
        <p id="exportStatus" role="status"></p>
        <details id="manualCopy">
          <summary>Show selectable report text</summary>
          <label for="copyText">Report text</label>
          <textarea id="copyText" readonly spellcheck="false"></textarea>
        </details>
        <details id="manualJson">
          <summary>Show selectable JSON data</summary>
          <label for="jsonText">JSON data</label>
          <textarea id="jsonText" readonly spellcheck="false"></textarea>
        </details>
      </section>
      <section class="panel report-case"><h2>Learning summary</h2>
        <p><strong>Core</strong> · ${countsLine(report.core)}</p>
        <p><strong>Operation Save Christmas</strong> · ${countsLine(report.final)}</p>
        <p><strong>Expert Detective</strong> · ${countsLine(report.expert)}</p>
      </section>
      <section class="panel report-case"><h2>Skills and next steps</h2>
        ${report.perSkill.map(skill => `<div class="report-skill"><h3>${escape(skill.name)}</h3>
          <p class="totals">${countsLine(skill)}</p><p><strong>Next step</strong> · ${escape(skill.recommendation)}</p></div>`).join('')}
      </section>
      <section class="panel report-case"><h2>Case log</h2>
        ${report.cases.map(file => `<section class="report-case">
          <h3>${file.title}</h3>
          <p class="totals">${caseStatus(file)} · ${file.finished}/${file.total} filed</p>
          <ol>${file.questions.map(item => `<li>${escape(questionLine(item))}</li>`).join('')}</ol>
        </section>`).join('')}
      </section>
    </article>`;
    const filename = `Christmas-Case-Files-${report.code}`;
    const json = JSON.stringify(report, null, 2);
    $('#copyText').value = output;
    $('#jsonText').value = json;
    $('#copyReport').onclick = async () => {
      try {
        await navigator.clipboard.writeText(output);
        $('#exportStatus').textContent = 'Report copied. Paste it into your Teams assignment.';
      } catch {
        $('#manualCopy').open = true;
        const field = $('#copyText');
        field.focus();
        field.select();
        field.setSelectionRange(0, field.value.length);
        $('#exportStatus').textContent = 'Report text is selected. Use Copy, then paste it into Teams.';
      }
    };
    $('#textDownload').onclick = () => {
      exportBlob(output, 'text/plain;charset=utf-8', `${filename}.txt`);
      $('#exportStatus').textContent = 'If the file does not appear in Downloads, use Copy for Teams or open the selectable report text.';
    };
    $('#jsonDownload').onclick = () => {
      exportBlob(json, 'application/json', `${filename}.json`);
      $('#exportStatus').textContent = 'If the file does not appear in Downloads, open the selectable JSON below.';
    };
    $('#pdfDownload').onclick = () => {
      exportBlob(makePDF(output), 'application/pdf', `${filename}.pdf`);
      $('#exportStatus').textContent = 'If the PDF does not appear in Downloads, use Print / save PDF or Copy for Teams.';
    };
    $('#print').onclick = () => window.print();
    $('#backFromReport').onclick = () => viewBeforeReport === 'case' ? displayCase() : displayBoard();
  });
}

$('#board').onclick = displayBoard;
$('#report').onclick = displayReport;
$('#switch').onclick = () => {
  tick();
  persist();
  state = null;
  writeConflict = false;
  selectTab(null);
  notice('');
  sound = false;
  $('#sound').textContent = 'Sound off';
  $('#sound').setAttribute('aria-pressed', 'false');
  audio?.suspend().catch(() => {});
  language = 'en';
  $('#support').value = 'en';
  currentQuestion = null;
  displayLogin();
};

let restored;
try {
  const [code, id] = JSON.parse(sessionStorage.getItem(prefix + 'tab') || '[]');
  if (validCode(code)) restored = readBook(code).sessions[id];
} catch { /* Start on the code screen if session storage is disabled. */ }
if (restored) showSession(restored);
else displayLogin();
