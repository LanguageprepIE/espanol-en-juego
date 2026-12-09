const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit, devices } = require('playwright');
const { missions } = require('../aventuras/operacion-regalo-perdido/missions.js');

const catalogue = process.env.ADVENTURE_BASE_URL ?? 'http://127.0.0.1:8765/aventuras/';
const game = new URL('operacion-regalo-perdido/', catalogue).href;
const testMessage = 'Hola, equipo. La caja azul está en el carro. Nico vuelve a la plaza a las seis y media. Hay que revisar las cartas antes de salir. El carro sale a las siete menos cuarto. ¡Gracias por la ayuda!';
const writing = {
  easy: [
    'Me gusta dibujar con mi hermana. Quiero unos lápices.',
    'En el dormitorio hay un regalo. El regalo está debajo de la cama.',
    'Me levanto a las siete. Después me ducho.',
    'Tengo una perra pequeña. Me gusta escuchar música.',
    'Hay que poner la mesa. Yo saco la basura.',
    'La música empieza a las cinco en la plaza. Después vamos al colegio.',
    'La caja azul está al lado de la puerta. Hay que revisar la caja. El carro sale a las seis y media.',
  ],
  challenge: [
    'Elijo los lápices porque a Ada le gusta dibujar. Ya tiene un balón, pero no tiene lápices.',
    'La caja verde está en el dormitorio, al lado de la cama. La caja roja se queda en el jardín.',
    'Normalmente Nico se levanta a las siete menos cuarto. Hoy se levanta a las siete y cuarto. Samira se acuesta a las diez.',
    'Hola, Celia. Te gusta la historia y dibujas con tu amiga. El regalo es para dibujar con ella.',
    'Yo preparo las cajas. Antes de las seis hay que sacar la basura.',
    'Salimos a las siete menos cuarto porque esperamos a la segunda caja. Llegamos a las siete menos cinco.',
    'La caja roja está al lado de la puerta. Antes de salir hay que revisar las cartas.',
  ],
};
const bonusWriting = {
  0: 'El roscón pequeño se queda en la cocina. Hay que llevar el grande al salón.',
  1: 'Nos vemos en la plaza a las seis menos cuarto. Samira tiene que estar en el almacén a las seis y cuarto.',
  3: 'Gracias por los lápices. Me gusta dibujar con mi amiga.',
  6: 'Normalmente Nico se acuesta a las diez, pero hoy se acuesta a las once.',
};
const easy = [
  [['la guitarra', 'el balón', 'los lápices'], 2, ['gusta'], 2],
  [['la cocina', 'el dormitorio', 'el salón'], 2, ['al lado de'], [1, 2, 0]],
  [[2, 3, 0, 1], ['7:00', '7:30', '8:00'], ['me', 'se'], ['acuesta']],
  [['los lápices', 'la guitarra'], 1, [1, 3]],
  [['poner la mesa', 'dar de comer al gato', 'sacar la basura'], ['poner'], ['doy'], [1, 0, 2]],
  [['la plaza', 'el colegio', 'el ayuntamiento'], 2, [1, 2, 0]],
  [['está', 'en el carro'], ['revisar', 'las cartas'], ['sale', 'a las seis y media'], 1],
];
const challenge = [
  [['la guitarra', 'el balón', 'los lápices'], [1, 2], ['gustan', 'gusta'], [1, 3, 0, 2, 4]],
  [3, [0, 1], ['en el dormitorio', 'al lado del armario']],
  [['6:45', '7:30', '20:00', '22:00'], ['se', 'ducha'], ['se viste a'], ['acuesta']],
  [['los lápices', 'la guitarra'], [0, 2, 3], [3, 1, 0, 2]],
  [['Melchor', 'Nico', 'Samira'], ['hace', 'prepara', 'da'], [2, 1, 3, 0], ['Hay que', 'planchar']],
  [['17:45', '18:15', '18:30'], 2, [0, 2]],
  [testMessage],
];

async function submit(page, answer) {
  const fields = page.locator('#task [name=gap]');
  if (await fields.count()) {
    for (let i = 0; i < answer.length; i++) {
      const field = fields.nth(i);
      if (await field.evaluate(element => element.tagName) === 'SELECT') await field.selectOption(answer[i]);
      else await field.fill(answer[i]);
    }
  } else if (await page.locator('#dispatch').count()) {
    await page.locator('#dispatch').fill(answer);
  } else if (await page.locator('[name=signoff]').count()) {
    await page.locator('[name=signoff]').nth(answer).tap();
  } else {
    for (const choice of [answer].flat()) await page.locator(`[data-option="${choice}"]`).tap();
  }
  await page.locator('#check').tap();
}

async function start(page, name, level) {
  if (name) await page.locator('#player-name').fill(name);
  await page.locator(`[name=level][value=${level}]`).tap();
  await page.getByRole('button', { name: 'Start or resume' }).tap();
}

async function checkFit(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal overflow');
}

async function easyFeedback(page) {
  const wrong = ['los lápices', 'el balón', 'la guitarra'];
  await submit(page, wrong);
  assert.match(await page.locator('#feedback').innerText(), /Try again/);
  await submit(page, wrong);
  assert.match(await page.locator('#feedback').innerText(), /Clue/);
  await page.reload();
  assert.match(await page.locator('#feedback').innerText(), /Clue/);
  await submit(page, wrong);
  assert.match(await page.locator('#feedback').innerText(), /How it works/);
  await submit(page, easy[0][0]);
  assert.match(await page.locator('#feedback').innerText(), /Correct with help/);
}

function sampleAnswer(task, mission, level, item, optional = false) {
  if (task.type === 'write') {
    return optional ? bonusWriting[mission] : mission === 6 && level === 'challenge' && item === 9 ? testMessage : writing[level][mission];
  }
  if (optional && mission === 2) return ['vuelve', '12.45'];
  if (Number.isInteger(Number(task.key)) && !optional) return (level === 'easy' ? easy : challenge)[mission][Number(task.key)];
  return Array.isArray(task.answer) ? task.answer.map(value => [value].flat()[0]) : task.answer;
}

async function fullRoute(page, level) {
  for (const [mission, scene] of missions.entries()) {
    await page.locator(`[data-mission="${mission}"]`).tap();
    assert.equal(await page.locator('#glossary summary').innerText(), 'Spanish–English glossary');
    await checkFit(page);
    const tasks = scene[level].tasks;
    for (const [item, task] of tasks.entries()) {
      if (level === 'easy' && mission === 0 && item === 0) {
        await easyFeedback(page);
      } else {
        if (mission === 0 && item === 1) await page.locator('#glossary summary').tap();
        if (level === 'easy' && mission === 0 && item === 4) {
          await page.locator('#task-bank summary').tap();
          await page.locator('#gap-0').fill('lapi');
          await page.reload();
          assert.equal(await page.locator('#gap-0').inputValue(), 'lapi');
        }
        if (level === 'challenge' && mission === 6 && item === 9) {
          await submit(page, 'Hola.');
          assert.match(await page.locator('#task-error').innerText(), /at least 22 words/);
          await page.reload();
          assert.equal(await page.locator('#dispatch').inputValue(), 'Hola.');
        }
        const response = sampleAnswer(task, mission, level, item);
        if (level === 'easy' && mission === 0 && item === 4) response[0] = 'lapices';
        await submit(page, response);
        const label = ['write', 'guided'].includes(task.type) ? 'Writing saved' : 'Correct first time';
        assert.match(await page.locator('#feedback').innerText(), new RegExp(label), `${level} ${mission + 1}.${item + 1}: ${task.prompt}`);
      }
      await page.locator('#next').tap();
    }
    assert.equal(await page.locator('.gifts .loaded').count(), mission + 1);
    assert.equal(await page.locator('#bonus-section').count(), 0, 'Bonus stays locked before departure');
    await page.locator('#reward-next').tap();
  }
  assert.equal(await page.locator('h1').innerText(), '¡Salen los regalos!');
  assert.equal(await page.locator('#bonus-section button').count(), level === 'easy' ? 3 : 6);
  for (const [mission, scene] of missions.entries()) {
    const bonus = scene[level].bonus;
    if (!bonus) continue;
    await page.locator(`[data-bonus="${mission}"]`).tap();
    for (const [item, task] of bonus.tasks.entries()) {
      await submit(page, sampleAnswer(task, mission, level, item, true));
      assert.match(await page.locator('#feedback').innerText(), /Correct first time|Writing saved/);
      await page.locator('#next').tap();
    }
    assert.match(await page.locator('.board-copy').innerText(), /Bonus complete/i);
    await page.locator('#reward-next').tap();
  }
  assert.match(await page.locator('.badge').innerText(), /Estrella del Reparto Real/);
  await page.locator('#open-report').tap();
  assert.match(await page.locator('.report').innerText(), /7\/7 missions complete/);
  const event = page.waitForEvent('download');
  await page.locator('#download').tap();
  const download = await event;
  const report = await fs.readFile(await download.path(), 'utf8');
  assert.match(report, /7\/7/);
  assert.match(report, level === 'easy' ? /Alicia Demo Ruiz/ : /Ciarán O’Sample/);
  assert.doesNotMatch(page.url(), /Alicia|Ciar/);
  assert.match(report, /Correct first time with glossary/);
  if (level === 'easy') assert.match(report, /Correct first time with word bank/);
  assert.ok(report.includes(writing[level][0]), 'Mid-route writing appears in the report');
  assert.ok(report.includes(bonusWriting[0]), 'Bonus writing appears in the report');
  assert.match(report, level === 'challenge' ? /El carro sale a las siete menos cuarto/ : /La caja roja está en el carro\.\nHay que revisar las cartas\.\nEl carro sale a las seis y media\.\n¡Gracias por la ayuda!/);
  assert.equal(download.suggestedFilename(), `Operacion-Regalo-Perdido-${level === 'easy' ? 'Alicia-Demo-Ruiz' : 'Ciarán-O’Sample'}.txt`);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    window.print = () => { document.body.dataset.printed = 'yes'; };
  });
  await page.locator('#copy').tap();
  assert.match(await page.locator('#manual-copy textarea').inputValue(), /Missions completed: 7\/7/);
  await page.locator('#print').tap();
  assert.equal(await page.locator('body').getAttribute('data-printed'), 'yes');
  await page.locator('#return-report').tap();
  await page.reload();
  assert.equal(await page.locator('h1').innerText(), '¡Salen los regalos!');
}

async function migratedSession(context) {
  const page = await context.newPage();
  const oldMessage = 'Texto anterior que se debe conservar en el primer informe.';
  const oldPlayer = { name: 'Sofía Luna', demo: false };
  const draftPlayer = { name: 'Pablo Río', demo: false };
  const date = '2026-12-09T08:30:00Z';
  const base = { level: 'challenge', created: date, revise: 7, screen: 'final', mission: 6, task: 0, bonus: false };
  const full = {};
  for (const [mission, scene] of missions.entries()) {
    scene.challenge.original.tasks.forEach((task, item) => {
      full[`m${mission}.${item}`] = task.type === 'write'
        ? { attempts: [], outcome: 'writing', writing: oldMessage }
        : { attempts: [task.answer], final: task.answer, outcome: 'first', glossary: false };
    });
  }
  full['b2.0'] = { attempts: [['vuelve', '12:45']], outcome: 'first', final: ['vuelve', '12:45'] };
  const partial = Object.fromEntries(Object.entries(full).filter(([id]) => !id.startsWith('m6') && !id.startsWith('m0')));
  partial['m6.0'] = { ...full['m6.0'], writing: undefined, outcome: null, draft: { text: 'Hola, equipo. Borrador anterior.', checks: [0] } };
  partial['m0.0'] = { attempts: [['la guitarra', 'los lápices', 'el balón']], outcome: null };
  await page.goto(game);
  await page.evaluate(({ base, full, partial, oldPlayer, draftPlayer }) => {
    const prefix = 'espanol-en-juego.operacion-regalo-perdido.v1.';
    const put = (player, records) => localStorage.setItem(prefix + 'name.' + player.name.toLowerCase() + '.challenge',
      JSON.stringify({ ...base, player, records }));
    put(oldPlayer, full);
    put(draftPlayer, partial);
  }, { base, full, partial, oldPlayer, draftPlayer });

  await start(page, oldPlayer.name, 'challenge');
  assert.match(await page.locator('.cart').innerText(), /7 \/ 7/);
  assert.equal(await page.locator('#bonus-section').count(), 0);
  await page.locator('#open-report').tap();
  const event = page.waitForEvent('download');
  await page.locator('#download-legacy').tap();
  const file = await event;
  const text = await fs.readFile(await file.path(), 'utf8');
  assert.match(text, /Missions completed: 7\/7/);
  assert.ok(text.includes(oldMessage));
  assert.match(text, /Bonus 1/);
  await page.locator('#return-report').tap();
  await page.locator('[data-mission="0"]').tap();
  assert.match(await page.locator('.eyebrow').innerText(), /5 \/ 10/);
  await page.locator('#switch').tap();
  await start(page, draftPlayer.name, 'challenge');
  assert.match(await page.locator('.cart').innerText(), /5 \/ 7/);
  await page.locator('[data-mission="0"]').tap();
  assert.match(await page.locator('#feedback').innerText(), /Try again/);
  const moved = await page.evaluate(() => JSON.parse(localStorage.getItem('espanol-en-juego.operacion-regalo-perdido.v1.name.pablo río.challenge')));
  assert.equal(moved.records['m6.e9'].draft.text, 'Hola, equipo. Borrador anterior.');
  assert.equal(moved.records['m6.0'].draft.checks[0], 0);
  await page.close();
}

async function run(name, engine, viewport) {
  const browser = await engine.launch();
  try {
    const context = await browser.newContext({ ...devices['iPad Mini'], viewport, acceptDownloads: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const failedRequests = [];
    const traffic = [];
    page.on('request', request => traffic.push(request.url()));
    page.on('response', response => {
      if (response.status() >= 400) failedRequests.push(response.url());
    });
    await page.goto(catalogue);
    await page.getByRole('link', { name: 'Abrir los expedientes' }).tap();
    await page.locator('h1').waitFor();
    assert.match(await page.locator('body').innerText(), /The Christmas\s+Case Files/);
    await page.goBack();
    await page.getByRole('link', { name: 'Abrir la aventura' }).tap();
    await page.locator('#player-name').waitFor();
    await checkFit(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await checkFit(page);
    await page.setViewportSize(viewport);
    await page.locator('#player-name').fill('Alicia');
    await page.getByRole('button', { name: 'Start or resume' }).tap();
    assert.match(await page.locator('#login-error').innerText(), /Enter your first name and surname/);
    await page.locator('#sound').tap();
    assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'true');
    await page.locator('#sound').tap();
    await start(page, '  Alicia   Demo Ruiz ', 'easy');
    await fullRoute(page, 'easy');
    await page.goto(game + '?demo=1');
    assert.equal(await page.locator('#player-name').count(), 0);
    await start(page, null, 'easy');
    assert.match(await page.locator('.cart').innerText(), /0 \/ 7/);
    await page.locator('[data-mission="0"]').tap();
    const wrong = ['los lápices', 'el balón', 'la guitarra'];
    for (let attempt = 0; attempt < 3; attempt++) await submit(page, wrong);
    await page.locator('#worked').tap();
    assert.match(await page.locator('#feedback').innerText(), /reviewing the model/);
    await page.locator('#next').tap();
    await page.locator('#switch').tap();
    await page.getByRole('button', { name: 'Use student entry' }).tap();
    await start(page, 'Alicia Demo Ruiz', 'easy');
    assert.match(await page.locator('.cart').innerText(), /7 \/ 7/);
    await page.goto(game + '?level=challenge&assign=1');
    assert.equal(await page.locator('[name=level]').count(), 1);
    await start(page, 'Ciarán O’Sample', 'challenge');
    await fullRoute(page, 'challenge');
    await migratedSession(context);
    await page.locator('#switch').tap();
    await page.reload();
    assert.equal(await page.locator('#player-name').inputValue(), '');
    assert.deepEqual(errors, []);
    assert.deepEqual(failedRequests, []);
    assert.ok(traffic.every(url => new URL(url).origin === new URL(game).origin && !/Alicia|Ciar/.test(url)), 'Local names stay out of requests');
    console.log(`${name}: 140 activities, 9 bonus runs, touch, feedback, demo, migration, resume and export passed`);
  } finally {
    await browser.close();
  }
}

const targets = [
  ['Chromium', chromium, { width: 820, height: 1180 }],
  ['WebKit', webkit, { width: 820, height: 1180 }],
];
const selected = targets.filter(([name]) => !process.env.ADVENTURE_ENGINE || name.toLowerCase() === process.env.ADVENTURE_ENGINE);
assert.ok(selected.length, 'Select chromium or webkit');
Promise.all(selected.map(target => run(...target))).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
