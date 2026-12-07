import { cases, skills } from './cases.js';

export const prefix = 'espanol-en-juego.christmas-case-files.v1.';
export const totals = {
  core: cases.filter(file => !file.optional).reduce((sum, file) => sum + file.questions.length, 0),
  expert: cases.find(file => file.optional).questions.length,
};
export const labels = {
  independent: 'Correct first time',
  hinted: 'Correct after a hint',
  explained: 'Correct after an explanation',
  transferred: 'Correct on the transfer question',
  persistent: 'Persistent difficulty',
  retry: 'Incorrect so far · retry pending',
  waiting: 'Original incorrect · transfer pending',
  pending: 'Not attempted',
};
export const keyFor = (file, index) => `${file + 1}.${index + 1}`;
export const status = record => record?.outcome ||
  (record?.attempts.length >= 3 ? 'waiting' : record?.attempts.length ? 'retry' : 'pending');
export const emptyRecord = () => ({ attempts: [], support: [], transfer: null, outcome: null });
export const validCode = code => code === 'DEMO' || /^3Y-(0[1-9]|[12][0-9])$/.test(code);

export function createSession(code, id, now = new Date()) {
  return {
    id, code, startedAt: now.toISOString(), updatedAt: now.toISOString(), revision: 0,
    file: 0, activeSeconds: 0, records: {}, started: [],
  };
}

function normalise(value) {
  const clean = value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ');
  if (/^\d{1,2}[:.]\d{2}$/.test(clean)) return clean.replace('.', ':').padStart(5, '0');
  if (/^\d+$/.test(clean)) return String(Number(clean));
  return clean;
}

export function matches(question, values) {
  const supplied = values.map(normalise);
  const target = question.answer.map(normalise);
  if (question.type === 'multi') {
    return supplied.length === target.length && target.every(value => supplied.includes(value));
  }
  return target.length === supplied.length && target.every((value, index) => value === supplied[index]);
}

export function repeated(record, question, values) {
  const signature = answer => {
    const normal = answer.map(normalise);
    return JSON.stringify(question.type === 'multi' ? normal.sort() : normal);
  };
  return record.attempts.some(attempt => signature(attempt.answer) === signature(values));
}

export function buildReport(state, now = new Date()) {
  const perCase = cases.map((file, f) => {
    const questions = file.questions.map((question, q) => {
      const id = keyFor(f, q);
      const record = state.records[id] || emptyRecord();
      return {
        id, prompt: question.prompt, skill: question.skill, status: status(record),
        attempts: record.attempts, support: record.support, transfer: record.transfer,
      };
    });
    const attempted = questions.filter(item => item.attempts.length > 0).length;
    const finished = questions.filter(item => !['retry', 'waiting', 'pending'].includes(item.status)).length;
    return {
      number: f + 1, title: file.title, optional: Boolean(file.optional),
      started: state.started.includes(f), attempted, finished,
      total: questions.length, complete: finished === questions.length, questions,
    };
  });
  const core = perCase.filter(file => !file.optional);
  const expert = perCase.find(file => file.optional);
  const combine = group => {
    const items = group.flatMap(file => file.questions);
    return summarise(items);
  };
  const perSkill = Object.entries(skills).map(([skill, [name, nextStep]]) => {
    const items = core.flatMap(file => file.questions).filter(item => item.skill === skill);
    const summary = summarise(items);
    const helpUsed = summary.hinted + summary.explained;
    let recommendation = 'Gather more evidence with an unattempted question in this skill.';
    if (summary.attempted) {
      recommendation = 'Try this skill in a new Junior Cycle reading.';
      if (summary.persistent || summary.retry || summary.waiting || helpUsed || summary.transferred) recommendation = nextStep;
    }
    return { skill, name, ...summary, recommendation };
  });
  return {
    schema: 1, code: state.code, sessionId: state.id, startedAt: state.startedAt,
    generatedAt: now.toISOString(), date: new Intl.DateTimeFormat('en-IE', {
      timeZone: 'Europe/Dublin', day: 'numeric', month: 'long', year: 'numeric',
    }).format(new Date(state.startedAt)),
    activeSeconds: state.activeSeconds, core: combine(core), final: combine([core[core.length - 1]]),
    expert: combine([expert]), perSkill, cases: perCase,
  };
}

function summarise(items) {
  const counts = Object.fromEntries(Object.keys(labels).map(label => [label, 0]));
  for (const item of items) counts[item.status] += 1;
  return {
    ...counts, total: items.length, attempted: items.length - counts.pending,
    attempts: items.reduce((sum, item) => sum + item.attempts.length + Number(Boolean(item.transfer)), 0),
    hints: items.filter(item => item.support.includes('hint')).length,
    explanations: items.filter(item => item.support.includes('explanation')).length,
    workedExamples: items.filter(item => item.support.includes('example')).length,
    transferAttempted: counts.transferred + counts.persistent,
  };
}

export function countsLine(info) {
  return `${info.attempted}/${info.total} attempted · ${info.independent} first time · ${info.hinted} after hint · ${info.explained} after explanation · ${info.transferred}/${info.transferAttempted} transfer correct · ${info.persistent} persistent · ${info.retry + info.waiting} retry or transfer pending · ${info.pending} unattempted · ${info.attempts} submissions · ${info.hints} hints · ${info.explanations} explanations · ${info.workedExamples} worked examples`;
}

export function questionLine(item) {
  const attempts = item.attempts.length;
  const evidence = item.transfer ? ` · transfer ${item.transfer.correct ? 'correct' : 'incorrect'}` : '';
  const aids = item.support.length ? ` · opened ${item.support.join(', ')}` : '';
  return `${item.id} ${item.prompt} — ${labels[item.status]}${attempts ? ` · ${attempts} original ${attempts === 1 ? 'attempt' : 'attempts'}` : ''}${aids}${evidence}`;
}

export function reportText(report) {
  const lines = [
    `The Christmas Case Files · ${report.code} · ${report.date}`,
    `Approximate active time: ${Math.round(report.activeSeconds / 60)} min`,
    '', `Main investigations — ${countsLine(report.core)}`,
    `Operation Save Christmas — ${countsLine(report.final)}`,
    `Expert Detective — ${countsLine(report.expert)}`,
    '', 'SKILLS AND NEXT STEPS',
  ];
  for (const skill of report.perSkill) {
    lines.push(`${skill.name} — ${countsLine(skill)}`, `Next step: ${skill.recommendation}`);
  }
  lines.push('', 'CASE LOG');
  for (const file of report.cases) {
    lines.push(`${file.title} — ${file.complete ? 'Completed' : file.started ? 'Started' : 'Not started'} · ${file.finished}/${file.total} resolved`);
    for (const item of file.questions) lines.push(questionLine(item));
  }
  return lines.join('\n');
}
