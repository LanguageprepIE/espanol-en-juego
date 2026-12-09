import { icon } from './icons.js';
import { wordCount } from './progress.js?v=2';

export const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
const label = option => option.icon ? `${icon(option.icon)}<span>${escape(option.label)}</span>` : escape(option);
const numberSelect = (value, selected) => `<option value="${escape(value)}"${value === selected ? ' selected' : ''}>${escape(value)}</option>`;
const option = (item, index, active, isRoom, disabled) =>
  `<button class="option${item.icon ? ' tile' : ''}" type="button" data-option="${index}" aria-pressed="${active}" ${disabled ? 'disabled' : ''}${isRoom ? ' lang="es"' : ''}>${label(item)}</button>`;

function gaps(task, response, disabled) {
  let index = 0;
  const lines = task.pattern.split('\n').map(line => {
    const pieces = line.split('|');
    const parts = pieces.map((piece, i) => {
      if (i === 0) return `<span>${escape(piece)}</span>`;
      const pos = index++;
      const control = task.type === 'typed'
        ? `<input id="gap-${pos}" name="gap" type="text" lang="${task.lang ?? 'es'}" maxlength="70" autocomplete="off" autocapitalize="off" spellcheck="false" value="${escape(response[pos] ?? '')}" ${disabled ? 'disabled' : ''}>`
        : `<select id="gap-${pos}" name="gap" lang="es" ${disabled ? 'disabled' : ''}><option value="">—</option>${task.banks[pos].map(value => numberSelect(value, response[pos])).join('')}</select>`;
      return `<label class="sr" for="gap-${pos}">Blank ${pos + 1} in sentence: ${escape(line.replaceAll('|', ' blank '))}</label>${control}<span>${escape(piece)}</span>`;
    });
    return `<p>${parts.join('')}</p>`;
  });
  return `<div class="gaps" lang="${task.lang ?? 'es'}">${lines.join('')}</div>`;
}

export function supportHTML(task) {
  return task.support ? `<details id="task-bank"><summary>Open word bank or example</summary>
    <p class="details-body">${escape(task.support)}</p></details>` : '';
}

export function taskFields(task, response, done) {
  const lock = done ? 'disabled' : '';
  switch (task.type) {
    case 'match': {
      const choices = task.pairs.map(pair => pair[1]).sort((a, b) => a.localeCompare(b, 'es'));
      return `<div class="stack">${task.pairs.map(([item], i) => `
        <div class="pair"><label for="pair-${i}">${label(item)}</label>
        <select id="pair-${i}" name="gap" ${lock}><option value="">— Select match —</option>${choices.map(value => numberSelect(value, response[i])).join('')}</select></div>`).join('')}</div>`;
    }
    case 'blanks':
    case 'typed':
      return gaps(task, response, done);
    case 'order':
      return `<p class="subtle">Tap cards to add them. Tap a card in your line to remove it.</p>
        <div class="option-grid" id="option-grid">${task.options.map((item, index) => option(item, index, response.includes(index), false, done || response.includes(index))).join('')}</div>
        <ol class="tray" aria-label="Your order" id="order-tray">${orderItems(task, response, done)}</ol>
        <button type="button" class="quiet" id="clear-order" ${lock}>Clear order</button>`;
    case 'write': {
      const writing = response.text ?? '';
      return `<div class="checks">${task.checklist.map((item, i) => `<label><input type="checkbox" name="checklist" value="${i}" ${response.checks?.includes(i) ? 'checked' : ''} ${lock}>${escape(item)}</label>`).join('')}</div>
        <details><summary>Open sentence starters</summary><p class="details-body" lang="es">${task.starters.map(escape).join(' · ')}</p></details>
        <label for="dispatch">Your message in Spanish</label>
        <textarea id="dispatch" lang="es" maxlength="1200" aria-describedby="words writing-note" ${lock}>${escape(writing)}</textarea>
        <p id="words" class="subtle">${wordCount(writing)} words</p>
        <p id="writing-note" class="subtle">${task.target ? `Aim for ${escape(task.target)}. ` : ''}Use fictional details. Your teacher can read this in the report. The game saves it for review.</p>`;
    }
    case 'guided':
      return `<fieldset class="checks"><legend>Optional sign-off</legend>${task.options.map((item, index) => `
        <label lang="es"><input type="radio" name="signoff" value="${index}" ${response === index ? 'checked' : ''} ${lock}>${escape(item)}</label>`).join('')}</fieldset>`;
    default:
      return `${task.type === 'multi' ? `<p class="subtle">Select ${task.answer.length} details.</p>` : ''}
        <div id="option-grid" class="option-grid${task.type === 'room' ? ' house' : ''}">${task.options.map((item, index) =>
          option(item, index, task.type === 'multi' ? response.includes(index) : response === index, task.type === 'room', done)).join('')}</div>`;
  }
}

function orderItems(task, response, done) {
  if (!response.length) return '<li class="subtle">Your order goes here.</li>';
  return response.map((item, index) =>
    `<li><button type="button" data-remove="${index}" ${done ? 'disabled' : ''}>${index + 1}. ${label(task.options[item])}</button></li>`).join('');
}

export function syncOptions(task, response, done) {
  document.querySelectorAll('[data-option]').forEach(button => {
    const index = Number(button.dataset.option);
    const selected = Array.isArray(response) ? response.includes(index) : response === index;
    button.setAttribute('aria-pressed', selected);
    button.disabled = Boolean(done || (task.type === 'order' && selected));
  });
  if (task.type === 'order') document.getElementById('order-tray').innerHTML = orderItems(task, response, done);
}
