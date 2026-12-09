import { levels, missions } from './missions.js?v=2';
import {
  allMissionsComplete, completeTask, correct, createSession, feedback, isComplete, makeReport,
  cleanName, outcomes, prefix, recordFor, recordKey, recovered, reportText, storageKey, upgradeSession, validName, wordCount,
} from './progress.js?v=2';
import { icon } from './icons.js';
import { playCue } from './sound.js';
import { escape, supportHTML, syncOptions, taskFields } from './task-view.js?v=2';

const $ = id => document.getElementById(id);
const screen = $('screen');
const params = new URLSearchParams(location.search);
const recommended = Object.hasOwn(levels, params.get('level')) ? params.get('level') : '';
const assigned = params.get('assign') === '1' ? recommended : '';
const directDemo = params.get('demo') === '1';
const transient = new Map();
let state;
let sound = false;
let reportFrom = 'board';
let lastGift = -1;
let conflict = false;

function readStored(player, level) {
  const key = storageKey(player, level);
  const memory = transient.get(key);
  if (memory) return memory;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.player && saved.level === level && saved.records && Number.isInteger(saved.revise) && storageKey(saved.player, level) === key) return saved;
  } catch { /* Continue with a new session if the saved data cannot be read. */ }
  return null;
}

function readTab() {
  try {
    const tab = JSON.parse(sessionStorage.getItem(prefix + 'tab'));
    if (tab?.player && (tab.player.demo || validName(cleanName(tab.player.name))) && Object.hasOwn(levels, tab.level)) return tab;
  } catch { /* The name can still be entered by hand. */ }
  return {};
}

function notice(message = '') {
  $('notice').textContent = message;
  $('notice').hidden = !message;
}

function persist() {
  if (!state || conflict) return false;
  const { player, level } = state;
  const saved = readStored(player, level);
  if (saved && state.revise < saved.revise) {
    lockForConflict();
    return false;
  }
  state.revise += 1;
  const key = storageKey(player, level);
  try {
    localStorage.setItem(key, JSON.stringify(state));
    transient.delete(key);
  } catch {
    transient.set(key, structuredClone(state));
    notice('This browser blocked saving. Keep this tab open and export the report before leaving.');
  }
  try {
    sessionStorage.setItem(prefix + 'tab', JSON.stringify({ player, level }));
  } catch { /* Re-enter the same name to resume if local storage is available. */ }
  return true;
}

function lockForConflict() {
  conflict = true;
  notice('This progress changed in another tab. Reload this page or use Switch player to resume the latest version.');
  screen.querySelectorAll('button, input, select, textarea').forEach(button => { button.disabled = true; });
}

window.addEventListener('storage', event => {
  if (state && event.key === storageKey(state.player, state.level) && !transient.has(event.key)) lockForConflict();
});

function cue(name) {
  if (sound) playCue(name);
}

$('sound').addEventListener('click', () => {
  sound = !sound;
  $('sound').setAttribute('aria-pressed', String(sound));
  $('sound').querySelector('span').textContent = sound ? 'on' : 'off';
  cue('ready');
});
$('sound').querySelector('span').textContent = 'off';

function titleFocus() {
  const heading = screen.querySelector('h1');
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function showLogin(initial = {}) {
  const wasActive = Boolean(state);
  if (wasActive) {
    try { sessionStorage.removeItem(prefix + 'tab'); } catch { /* Switching still works in this view. */ }
  }
  state = null;
  lastGift = -1;
  conflict = false;
  notice();
  $('switch').hidden = true;
  const selected = assigned || initial.level || recommended;
  const demo = initial.demo ?? directDemo;
  screen.innerHTML = `
    <div class="login">
      <section class="hero" aria-labelledby="game-title">
        <p class="eyebrow">5 January · The night of the Three Kings</p>
        <h1 id="game-title" lang="es">Operación Regalo Perdido</h1>
        <p><strong>Operation Missing Presents</strong></p>
        <p>Letters, labels and gifts are all mixed up. Work through seven missions and load the royal cart before it sets off.</p>
      </section>
      <section class="login-panel">
        <h2>Join the delivery team</h2>
        <p class="subtle">2nd Year Spanish · About one class</p>
        <form id="login" novalidate>
          ${demo ? '<p><strong>Teacher demo</strong></p><p class="subtle">This practice report is marked DEMO.</p>' : `
            <label for="player-name">First name and surname</label>
            <input id="player-name" name="player-name" maxlength="100" autocomplete="off" autocapitalize="words" spellcheck="false" aria-describedby="name-note login-error">
            <p id="name-note" class="subtle">Your name will be on the report you share with your teacher.</p>`}
          <p id="login-error" class="field-error" role="alert" hidden></p>
          <fieldset id="level-set"><legend>Choose your role</legend>
            ${Object.entries(levels).filter(([id]) => !assigned || assigned === id).map(([id, role]) => `
              <label class="role">
                <input type="radio" name="level" value="${id}" ${selected === id ? 'checked' : ''}>
                <span><strong>${role.title}</strong> · ${role.label}
                <span class="subtle">${id === 'easy' ? 'Picture clues and phrase builders' : 'Combine clues and write a dispatch'}${id === assigned ? ' · Assigned' : id === recommended ? ' · Recommended' : ''}</span></span>
              </label>`).join('')}
          </fieldset>
          <div class="actions">
            <button type="submit" class="primary">Start or resume</button>
            <button type="button" class="quiet" id="set-demo">${demo ? 'Use student entry' : 'Try teacher demo'}</button>
          </div>
          <p class="byline">Progress stays in this browser. You can export a report for your teacher.</p>
        </form>
      </section>
    </div>`;
  $('set-demo').onclick = () => {
    const level = new FormData($('login')).get('level') || selected;
    showLogin({ level, demo: !demo });
    $('screen').querySelector(demo ? '#player-name' : '[name=level]')?.focus();
  };
  $('login').onsubmit = event => {
    event.preventDefault();
    const name = cleanName($('player-name')?.value);
    const level = assigned || new FormData(event.currentTarget).get('level');
    const invalidName = !demo && !validName(name);
    if (invalidName || !Object.hasOwn(levels, level)) {
      $('login-error').textContent = invalidName ? 'Enter your first name and surname.' : 'Choose one of the two roles.';
      $('login-error').hidden = false;
      (invalidName ? $('player-name') : $('level-set').querySelector('input')).focus();
      return;
    }
    openSession({ name, demo }, level);
  };
  if (wasActive) titleFocus();
}

$('switch').onclick = () => showLogin({ level: state?.level, demo: state?.player.demo });

function openSession(player, level) {
  conflict = false;
  state = upgradeSession(readStored(player, level) ?? createSession(player, level));
  persist();
  $('switch').hidden = false;
  cue('ready');
  draw();
}

function go(page, index = state.mission, task = state.task, bonus = state.bonus) {
  if (conflict) return;
  Object.assign(state, { screen: page, mission: index, task, bonus });
  if (persist()) draw();
}

function draw() {
  if (state.screen === 'mission') showMission();
  else if (state.screen === 'reward') showReward();
  else if (state.screen === 'final') showFinal();
  else showBoard();
  titleFocus();
}

function bottomLink() {
  return `<button id="open-report" class="quiet" type="button">View or export report</button>`;
}

function openReportFrom(page) {
  reportFrom = page;
  showReport();
  titleFocus();
}

function cart() {
  const gifts = recovered(state);
  return `<div class="cart">
    <p>${gifts.filter(Boolean).length} / ${missions.length} presents on the cart</p>
    <ul class="gifts" aria-label="Presents loaded">${gifts.map((loaded, index) =>
      `<li class="${loaded ? 'loaded' : ''}${lastGift === index ? ' last' : ''}"><span class="sr">Present ${index + 1} ${loaded ? 'loaded' : 'still missing'}</span>${loaded ? icon('gift') : '·'}</li>`).join('')}</ul>
    </div>`;
}

function showBoard() {
  const gifts = recovered(state);
  const next = missions.findIndex((_, index) => !isComplete(state, index));
  screen.innerHTML = `<section class="board-header">
    <div class="board-copy">
      <p class="eyebrow">${levels[state.level].title}${state.player.demo ? ' · Demo' : ''}</p>
      <h1 lang="es">El centro de reparto</h1>
      <p><strong lang="es">Samira</strong> <span lang="es">El carro sale esta noche. Necesitamos siete regalos y un mensaje para el próximo equipo.</span></p>
      <p class="subtle">Follow the mission route. Your cart fills as you recover each present.</p>
      ${state.legacy ? '<p class="subtle">Your earlier results are saved. Open your report for a copy or work through the new activities on the route.</p>' : ''}
      <div class="actions space">${next < 0 ? '<button id="final" class="primary" type="button">Watch the departure</button>' : ''}${bottomLink()}</div>
    </div>${cart()}</section>
    <ol class="route" aria-label="Mission route">${missions.map((mission, index) => {
      const complete = isComplete(state, index);
      const ready = index === next || gifts[index] || Boolean(state.legacy?.gifts[index - 1]);
      const details = `${icon(mission.icon)}<span><strong lang="es">${index + 1}. ${mission.title}</strong><small>${mission.en} · ${complete ? 'Complete' : ready ? 'Ready' : 'Locked'}</small></span>`;
      return `<li>${ready ?
        `<button type="button" data-mission="${index}" class="${index === next ? 'current' : ''}">${details}</button>`
        : `<div class="locked">${details}</div>`}
      </li>`;
    }).join('')}</ol>${bonusSection()}`;
  $('open-report').onclick = () => openReportFrom('board');
  if ($('final')) $('final').onclick = () => go('final');
  bindRoute();
  lastGift = -1;
}

function bindRoute() {
  screen.querySelectorAll('[data-mission], [data-bonus]').forEach(button => {
    button.onclick = () => {
      const optional = Object.hasOwn(button.dataset, 'bonus');
      const index = Number(optional ? button.dataset.bonus : button.dataset.mission);
      const tasks = optional ? missions[index][state.level].bonus.tasks : missions[index][state.level].tasks;
      const task = tasks.findIndex((_, position) => !recordFor(state, index, position, optional).outcome);
      go('mission', index, Math.max(0, task), optional);
    };
  });
}

function bonusSection() {
  if (!allMissionsComplete(state)) return '';
  const choices = missions.map((mission, index) => {
    const bonus = mission[state.level].bonus;
    if (!bonus) return '';
    return `<li><button type="button" data-bonus="${index}">${icon('star')}<span><strong lang="es">${escape(bonus.title ?? mission.title)}</strong>
      <small>${isBonusComplete(index) ? 'Complete' : 'Optional bonus'}</small></span></button></li>`;
  }).join('');
  return `<section class="panel space" id="bonus-section"><h2>After the delivery</h2><p>Choose an optional Three Kings mission.</p>
    <ul class="route" aria-label="Bonus missions">${choices}</ul></section>`;
}

function isBonusComplete(index) {
  return missions[index][state.level].bonus.tasks.every((_, task) => recordFor(state, index, task, true).outcome);
}

function sourceHTML(source) {
  const content = source.rows
    ? `<table><thead><tr><th scope="col">Hora</th><th scope="col">Actividad</th><th scope="col">Lugar</th></tr></thead>
      <tbody>${source.rows.map(row => `<tr>${row.map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    : source.lines.map(line => `<p>${escape(line)}</p>`).join('');
  return `<section class="source" lang="es"><h3>${escape(source.title)}</h3>${content}</section>`;
}

const glossary = mission => `<details id="glossary"><summary>Spanish–English glossary</summary>
  <dl class="details-body">${mission.glossary.map(([spanish, meaning]) => `<div><dt lang="es">${escape(spanish)}</dt><dd>${escape(meaning)}</dd></div>`).join('')}</dl></details>`;

function current() {
  const { mission: index, bonus } = state;
  const mission = missions[index];
  const base = mission[state.level];
  return { mission, scenario: bonus ? base.bonus : base };
}

function initialResponse(task, row) {
  if (task.type === 'write') return row.draft ?? { text: row.writing ?? '', checks: [] };
  if (row.final !== undefined) return row.final;
  if (row.input) return row.input;
  if (row.attempts.length) return row.attempts.at(-1);
  return ['choice', 'room', 'guided'].includes(task.type) ? null : [];
}

function showMission() {
  const { mission, scenario } = current();
  const index = state.task;
  const task = scenario.tasks[index];
  const key = recordKey(state.level, state.mission, index, state.bonus);
  const row = recordFor(state, state.mission, index, state.bonus);
  const wasComplete = state.bonus ? isBonusComplete(state.mission) : isComplete(state, state.mission);
  let response = initialResponse(task, row);
  const done = Boolean(row.outcome);
  const heading = state.bonus ? scenario.title ?? mission.title : mission.title;
  const phase = task.phase ?? ({ match:'Recognise', typed:'Build', blanks:'Build', order:'Apply', guided:'Write', write:'Write' }[task.type] || 'Read');
  screen.innerHTML = `
    <div class="status-line"><button id="board" class="quiet" type="button">← Mission route</button>
      <p class="eyebrow">${state.bonus ? 'Optional bonus' : `Mission ${state.mission + 1} of ${missions.length}`} · ${escape(phase)} · ${index + 1} / ${scenario.tasks.length}</p></div>
    <section class="mission-context scene">
      <h1 lang="es">${escape(heading)}</h1>
      <p class="character"><strong lang="es">${mission.person}</strong> <span lang="es">${escape(scenario.intro ?? mission.line)}</span></p>
    </section>
    <div class="scene-grid">
      <aside class="panel" aria-label="Mission documents and glossary">
        <h2>Clues and documents</h2>
        ${(task.sources ?? scenario.sources).map(sourceHTML).join('')}
        ${glossary(mission)}
        ${mission.culture ? `<details><summary>From the royal logbook</summary><p class="details-body">${escape(mission.culture)}</p></details>` : ''}
      </aside>
      <section class="panel task" aria-label="Your task">
        <form id="task" class="stack" novalidate>
          <fieldset class="stack"><legend>${escape(task.prompt)}</legend>${supportHTML(task)}${taskFields(task, response, done)}</fieldset>
          <p id="task-error" class="field-error" role="alert" hidden></p>
          <div id="feedback" class="feedback" tabindex="-1" hidden></div>
          <div class="actions">
            <button id="check" type="submit" class="primary" ${done ? 'hidden' : ''}>${['guided', 'write'].includes(task.type) ? 'Save message' : 'Check answer'}</button>
            <button id="next" type="button" class="primary" ${done ? '' : 'hidden'}>${index + 1 === scenario.tasks.length ? 'Finish mission' : 'Continue'} →</button>
            ${index > 0 ? '<button id="previous" type="button" class="quiet">Previous task</button>' : ''}
          </div>
        </form>
      </section>
    </div>`;

  const box = $('feedback');
  function showFeedback(focus = false) {
    if (row.outcome) {
      box.hidden = false;
      box.classList.add('good');
      box.innerHTML = `<p><strong>${outcomes[row.outcome]}</strong></p>${task.explain ? `<p>${escape(task.explain)}</p>` : ''}`;
    } else if (row.attempts.length) {
      box.hidden = false;
      const [tag, message] = feedback(task, row);
      box.innerHTML = `<p><strong>${tag}</strong></p><p>${escape(message)}</p>${row.attempts.length >= 3 ? '<button id="worked" type="button">Use this model and move on</button>' : ''}`;
      if ($('worked')) $('worked').onclick = () => {
        row.final = task.answer.map ? task.answer.map(value => Array.isArray(value) ? value[0] : value) : task.answer;
        completeTask(row, 'model');
        if (storeRow()) {
          showMission();
          $('feedback').focus();
        }
      };
    }
    if (focus) box.focus();
  }

  function storeRow() {
    state.records[key] = row;
    return persist();
  }

  function finishTask() {
    if (!storeRow()) return;
    $('task').querySelectorAll('input, select, textarea, #clear-order, [data-option], [data-remove]').forEach(element => { element.disabled = true; });
    $('check').hidden = true;
    $('next').hidden = false;
    cue('good');
    showFeedback(true);
  }

  $('board').onclick = () => go(state.bonus && allMissionsComplete(state) ? 'final' : 'board', state.mission, index, false);
  if ($('previous')) $('previous').onclick = () => go('mission', state.mission, index - 1);
  $('next').onclick = () => {
    if (!row.outcome) return;
    if (index + 1 < scenario.tasks.length) go('mission', state.mission, index + 1);
    else if (!wasComplete || !row.celebrated) {
      row.celebrated = true;
      state.records[key] = row;
      lastGift = state.bonus ? -1 : state.mission;
      cue('gift');
      go('reward');
    } else go('board', state.mission, 0, false);
  };

  for (const [id, flag] of [['glossary', 'glossary'], ['task-bank', 'bank']]) {
    $(id)?.addEventListener('toggle', event => {
      if (event.currentTarget.open && !row.outcome && !row[flag]) {
        row[flag] = true;
        storeRow();
      }
    });
  }

  $('task').onclick = event => {
    const button = event.target.closest('button');
    if (!button || row.outcome || conflict) return;
    if (Object.hasOwn(button.dataset, 'option')) {
      const option = Number(button.dataset.option);
      if (task.type === 'multi') response = response.includes(option) ? response.filter(item => item !== option) : [...response, option];
      else if (task.type === 'order') response = [...response, option];
      else response = option;
      syncOptions(task, response, false);
      if (task.type === 'order') $('order-tray').lastElementChild?.firstElementChild?.focus();
    } else if (Object.hasOwn(button.dataset, 'remove') || button.id === 'clear-order') {
      const option = response[Number(button.dataset.remove)];
      response = button.id === 'clear-order' ? [] : response.filter((_, position) => position !== Number(button.dataset.remove));
      syncOptions(task, response, false);
      if (option !== undefined) screen.querySelector(`[data-option="${option}"]`)?.focus();
    }
  };

  if (task.type === 'write' && !done) {
    $('task').addEventListener('input', () => {
      row.draft = {
        text: $('dispatch').value,
        checks: [...$('task').querySelectorAll('[name="checklist"]:checked')].map(input => Number(input.value)),
      };
      $('words').textContent = `${wordCount(row.draft.text)} words`;
      storeRow();
    });
  }

  if (task.type === 'typed' && !done) {
    $('task').addEventListener('input', () => {
      row.input = [...$('task').querySelectorAll('[name="gap"]')].map(input => input.value);
      storeRow();
    });
  }

  $('task').onsubmit = event => {
    event.preventDefault();
    if (row.outcome || conflict) return;
    $('task-error').hidden = true;
    const reject = message => {
      $('task-error').textContent = message;
      $('task-error').hidden = false;
    };
    if (task.type === 'write' || task.type === 'guided') {
      const signoff = new FormData(event.currentTarget).get('signoff');
      const writing = task.type === 'write' ? $('dispatch').value.trim() : guidedMessage(signoff);
      if (!writing) return reject('Write a message before saving.');
      const minimum = task.target === '35–50 words' ? 22 : task.target === '3 short sentences' ? 10 : task.target ? 6 : 1;
      if (wordCount(writing) < minimum) return reject(`Add a little more detail. Write at least ${minimum} words before saving.`);
      row.final = task.type === 'guided' && signoff !== null ? Number(signoff) : null;
      completeTask(row, 'writing', writing);
      finishTask();
      return;
    }
    if (['match', 'typed', 'blanks'].includes(task.type)) response = [...$('task').querySelectorAll('[name="gap"]')].map(input => input.value.trim());
    if (response === null || (Array.isArray(response) && (response.length !== task.answer.length || response.includes('')))) {
      return reject(task.type === 'multi' ? `Choose exactly ${task.answer.length} details.` : 'Complete each part and check again.');
    }

    const solved = correct(task, response);
    const prior = row.attempts.length;
    row.attempts.push(response);
    if (solved) {
      row.final = response;
      const reference = row.glossary || row.bank;
      const outcome = prior >= 2 || (prior && reference) ? 'helped'
        : row.glossary ? 'glossaryCorrect' : row.bank ? 'referenceCorrect' : prior ? 'retryCorrect' : 'first';
      completeTask(row, outcome);
      finishTask();
    } else if (storeRow()) showFeedback(true);
  };

  showFeedback();
}

function guidedMessage(signoff) {
  const tasks = missions[6].easy.tasks;
  const lines = tasks.slice(0, 3).map((task, i) => {
    const fields = recordFor(state, 6, i, false).final ?? task.answer;
    return task.pattern.split('|').map((part, field) => field ? fields[field - 1] + part : part).join('');
  });
  if (signoff !== null) lines.push(tasks[3].options[Number(signoff)]);
  return lines.join('\n');
}

function showReward() {
  const { mission, scenario } = current();
  const finished = allMissionsComplete(state);
  screen.innerHTML = `<section class="board-header">
    <div class="board-copy">
      <p class="eyebrow">${state.bonus ? 'Bonus complete' : 'Present recovered'}</p>
      <h1 lang="es">${escape(state.bonus ? scenario.title ?? mission.title : mission.title)}</h1>
      <p class="character"><strong lang="es">${mission.person}</strong> <span lang="es">${state.bonus ? '¡Gracias! Apuntamos tu ayuda en el informe.' : mission.payoff}</span></p>
      <div class="actions space">
        <button id="reward-next" type="button" class="primary">${finished && !state.bonus ? 'Send off the royal cart' : 'Back to the route'} →</button>
      </div>
    </div>${cart()}</section>`;
  $('reward-next').onclick = () => go(finished ? 'final' : 'board', state.mission, 0, false);
}

function practiceHTML(report) {
  if (!report.suggestions.length) return '';
  return `<ul>${report.suggestions.map(item => `<li><strong>${escape(item.name)}</strong> · ${escape(item.next)}</li>`).join('')}</ul>`;
}

function showFinal() {
  const report = makeReport(state);
  screen.innerHTML = `
    <section class="board-header departure">
      <div class="board-copy">
        <p class="eyebrow">The royal departure</p>
        <h1 lang="es">¡Salen los regalos!</h1>
        <p class="character"><strong lang="es">Baltasar</strong> <span lang="es">Siete regalos, siete entregas. Gracias por ayudar. ¡Feliz Día de Reyes!</span></p>
        <div class="badge">${icon('star')} <strong lang="es">Estrella del Reparto Real</strong> <span class="sr">Digital badge earned</span></div>
        <p>Your cart is ready and your message is saved. You used Spanish to match gifts, follow a schedule and guide the delivery team.</p>
        <div class="actions space"><button id="open-report" class="primary" type="button">Open your mission report</button><button id="back-route" class="quiet" type="button">Mission route</button></div>
      </div>${cart()}
    </section>
    ${bonusSection()}
    <section class="panel space"><h2>What to practise next</h2>${practiceHTML(report)}</section>`;
  $('open-report').onclick = () => openReportFrom('final');
  $('back-route').onclick = () => go('board', state.mission, 0, false);
  bindRoute();
}

function showReport() {
  const report = makeReport(state);
  screen.innerHTML = `<section class="report panel">
    <p class="eyebrow">${escape(report.name)} · ${escape(report.level)} · ${report.started}</p>
    <h1>Mission report</h1>
    <p><strong>${report.completed}/${report.total} missions complete</strong> · ${report.attempts} checked attempts</p>
    <p>${report.first} correct first time (${report.independent} without reference help) · ${report.afterRetry} correct after retry without help · ${report.withHelp} correct with help (includes first attempts with reference help) · ${report.model} completed by reviewing the model</p>
    <div class="no-print">
      <p class="subtle">Saved on this device. Share the report with your teacher in Teams.</p>
      <div class="actions">
        <button id="copy" type="button" class="primary">Copy for Teams</button>
        <button id="download" type="button">Download text</button>
        ${state.legacy ? '<button id="download-legacy" type="button">Download earlier report</button>' : ''}
        <button id="print" type="button">Print / save PDF</button>
        <button id="return-report" class="quiet" type="button">Back to game</button>
      </div>
      <p id="export-status" role="status" class="space" hidden></p>
      <label id="manual-copy" hidden>Report text<textarea readonly></textarea></label>
    </div>
    <h2 class="space">Mission log and saved writing</h2>
    ${report.missions.map(mission => `<section class="space">
      <h3 lang="es">${escape(mission.title)}</h3>
      <p>${mission.complete ? 'Complete' : 'In progress'}</p>
      <ol class="report-log">${mission.tasks.map(task => `<li>${task.optional ? 'Bonus · ' : ''}${escape(task.prompt)} · ${outcomes[task.outcome]}${task.attempts ? ` · ${task.attempts} attempt${task.attempts === 1 ? '' : 's'}` : ''}${task.writing ? `<blockquote class="report-note" lang="es">${escape(task.writing)}</blockquote>` : ''}</li>`).join('')}</ol>
    </section>`).join('')}
    <h2 class="space">Suggested practice</h2>${practiceHTML(report) || '<p>Finish more tasks to see suggested practice.</p>'}
  </section>`;
  $('return-report').onclick = () => {
    if (reportFrom === 'final') showFinal();
    else showBoard();
    titleFocus();
  };
  const flattened = reportText(report);
  const status = message => {
    $('export-status').textContent = message;
    $('export-status').hidden = false;
  };
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(flattened);
      status('Copied. Paste into Teams.');
    } catch {
      const copyBox = $('manual-copy');
      const textarea = copyBox.querySelector('textarea');
      copyBox.hidden = false;
      textarea.value = flattened;
      textarea.focus();
      textarea.select();
      status('Press and hold the selected text and choose Copy, then paste into Teams.');
    }
  };
  const download = (value, suffix = '') => {
    const link = document.createElement('a');
    link.download = `Operacion-Regalo-Perdido-${report.name.replace(/[^\p{L}\p{M} .’-]/gu, '-').replaceAll(' ', '-')}${suffix}.txt`;
    const url = URL.createObjectURL(new Blob([value], { type: 'text/plain;charset=utf-8' }));
    link.href = url;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    status('Check Downloads or Files. You can also copy the report for Teams.');
  };
  $('download').onclick = () => download(flattened);
  if ($('download-legacy')) $('download-legacy').onclick = () => download(state.legacy.report, '-original');
  $('print').onclick = () => window.print();
}

const tab = readTab();
if (tab.player && (!directDemo || tab.player.demo) && (!assigned || assigned === tab.level)
  && (!recommended || recommended === tab.level) && readStored(tab.player, tab.level)) {
  openSession(tab.player, tab.level);
} else showLogin();
