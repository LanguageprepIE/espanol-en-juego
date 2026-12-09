import { levels, missions, skills } from './missions.js';

export const prefix = 'espanol-en-juego.operacion-regalo-perdido.v1.';
export const mainKey = (mission, task) => `m${mission}.${task}`;
export const bonusKey = (mission, task) => `b${mission}.${task}`;
export const cleanName = value => String(value ?? '').normalize('NFC').trim().replace(/\s+/gu, ' ');
export const validName = name => name.length <= 100 && name.split(' ').length >= 2
  && /^[\p{L}\p{M}][\p{L}\p{M} .’'\p{Pd}]*[\p{L}\p{M}.]$/u.test(name);
export function storageKey(player, level) {
  const identity = player.demo ? 'demo' : 'name.' + player.name.toLocaleLowerCase('en-IE');
  return prefix + identity + '.' + level;
}

export function createSession(player, level, today = new Date()) {
  return { player, level, created: today.toISOString(), revise: 0, records: {}, screen: 'board', mission: 0, task: 0, bonus: false };
}

export function recordFor(state, mission, task, bonus) {
  return state.records[(bonus ? bonusKey : mainKey)(mission, task)] ?? { attempts: [], glossary: false, outcome: null };
}

export function isComplete(state, index) {
  return missions[index][state.level].tasks.every((_, task) => recordFor(state, index, task, false).outcome);
}

export const recovered = state => missions.map((_, index) => isComplete(state, index));
export const wordCount = value => value.trim().split(/\s+/).filter(Boolean).length;

export function normalize(value) {
  return String(value).trim().toLowerCase().normalize('NFD')
    .replace(/[\u0300\u0301\u0302\u0308]/g, '').normalize('NFC')
    .replace(/^\d{1,2}\.\d{2}$/, time => time.replace('.', ':'))
    .replace(/[.!?]+$/, '').replace(/\s+/g, ' ');
}

export function correct(task, response) {
  if (task.type === 'multi') {
    return response.length === task.answer.length && task.answer.every(value => response.includes(value));
  }
  if (!Array.isArray(task.answer)) return response === task.answer;
  return response.length === task.answer.length && task.answer.every((target, i) =>
    [target].flat().some(variant => normalize(variant) === normalize(response[i])));
}

export function feedback(task, record) {
  const count = record.attempts.length;
  if (count === 1) return ['Try again', 'You can try again. Check each part of your answer against the clue.'];
  if (count === 2) return ['Clue', task.hint];
  return ['How it works', task.explain];
}

export function completeTask(record, support, response) {
  record.outcome = support;
  if (response) record.writing = response;
}

export function makeReport(state) {
  const missionResults = missions.map((mission, index) => {
    const readTasks = (tasks, optional) => tasks.map((item, task) => {
      const row = recordFor(state, index, task, optional);
      return {
        task: task + 1, prompt: item.prompt, skill: item.skill, optional,
        attempts: row.attempts.length, outcome: row.outcome ?? (row.attempts.length ? 'retry' : 'pending'),
        glossary: row.glossary, writing: row.writing,
      };
    });
    const main = readTasks(mission[state.level].tasks, false);
    const bonus = readTasks(mission[state.level].bonus?.tasks ?? [], true).filter(task => task.outcome !== 'pending');
    return { title: mission.title, complete: main.every(task => !['retry', 'pending'].includes(task.outcome)), tasks: [...main, ...bonus] };
  });
  const marked = missionResults.flatMap(mission => mission.tasks).filter(item => !item.optional && item.outcome !== 'writing');
  const suggestions = Object.keys(skills).map(key => {
    const group = marked.filter(task => task.skill === key);
    const weight = group.reduce((sum, task) => sum + ({ retry: 3, model: 3, helped: 2, retryCorrect: 1, glossaryCorrect: 1 }[task.outcome] ?? 0), 0);
    return { name: skills[key][0], next: skills[key][1], weight };
  }).filter(item => item.weight > 0).sort((a, b) => b.weight - a.weight);
  if (!suggestions.length && missionResults.every(mission => mission.complete)) {
    suggestions.push({ name: 'Apply your Spanish', next: 'Write a new delivery instruction that gives a place, a time and one reason.' });
  }
  return {
    name: state.player.demo ? 'DEMO' : state.player.name, demo: state.player.demo, level: levels[state.level].title,
    started: new Intl.DateTimeFormat('en-IE', { timeZone: 'Europe/Dublin', dateStyle: 'medium' }).format(new Date(state.created)),
    completed: missionResults.filter(mission => mission.complete).length,
    total: missions.length,
    attempts: marked.reduce((sum, task) => sum + task.attempts, 0),
    first: marked.filter(task => ['first', 'glossaryCorrect'].includes(task.outcome)).length,
    independent: marked.filter(task => task.outcome === 'first').length,
    withHelp: marked.filter(task => ['glossaryCorrect', 'helped'].includes(task.outcome)).length,
    afterRetry: marked.filter(task => task.outcome === 'retryCorrect').length,
    model: marked.filter(task => task.outcome === 'model').length,
    suggestions: suggestions.slice(0, 3), missions: missionResults,
  };
}

export const outcomes = {
  first: 'Correct first time', glossaryCorrect: 'Correct first time with glossary',
  retryCorrect: 'Correct after retry', helped: 'Correct with help', model: 'Completed by reviewing the model',
  writing: 'Writing saved for teacher review', retry: 'Retry pending', pending: 'Pending',
};

export function reportText(report) {
  const lines = [
    `Operación Regalo Perdido · ${report.name}${report.demo ? ' (demo)' : ''} · ${report.level}`,
    report.started, `Missions completed: ${report.completed}/${report.total}`, `Checked attempts: ${report.attempts}`,
    `Correct first time: ${report.first} (${report.independent} without glossary)`,
    `Correct after retry without help: ${report.afterRetry}`, `Correct with help: ${report.withHelp} (includes first attempts with glossary)`,
    `Completed by reviewing the model: ${report.model}`,
  ];
  for (const mission of report.missions) {
    lines.push('', `${mission.title} · ${mission.complete ? 'Complete' : 'In progress'}`);
    for (const task of mission.tasks) {
      lines.push(`${task.optional ? 'Bonus ' : ''}${task.task}. ${task.prompt} — ${outcomes[task.outcome]}${task.attempts ? ` (${task.attempts} attempts)` : ''}`);
      if (task.writing) lines.push(task.writing);
    }
  }
  lines.push('', 'Suggested practice');
  lines.push(...report.suggestions.map(item => `${item.name} — ${item.next}`));
  return lines.join('\n');
}
