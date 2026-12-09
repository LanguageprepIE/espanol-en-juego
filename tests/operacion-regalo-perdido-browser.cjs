const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const { chromium, webkit, devices } = require('playwright');

const catalogue = process.env.ADVENTURE_BASE_URL ?? 'http://127.0.0.1:8765/aventuras/';
const game = new URL('operacion-regalo-perdido/', catalogue).href;
const testMessage = 'Hola, equipo. La caja roja está en el carro. Nico vuelve a la plaza a las seis y cuarto. Hay que revisar las cartas antes de salir. El carro sale a las seis y media. ¡Gracias por la ayuda!';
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

async function fullRoute(page, level) {
  const answers = level === 'easy' ? easy : challenge;
  for (let mission = 0; mission < answers.length; mission++) {
    await page.locator(`[data-mission="${mission}"]`).tap();
    assert.equal(await page.locator('#glossary summary').innerText(), 'Spanish–English glossary');
    await checkFit(page);
    for (let item = 0; item < answers[mission].length; item++) {
      if (level === 'easy' && mission === 0 && item === 0) {
        await easyFeedback(page);
      } else {
        if (mission === 0 && item === 1) await page.locator('#glossary summary').tap();
        if (level === 'challenge' && mission === 6) {
          await page.locator('#dispatch').fill('Hola, equipo.');
          await page.reload();
          assert.equal(await page.locator('#dispatch').inputValue(), 'Hola, equipo.');
        }
        await submit(page, answers[mission][item]);
        const label = (level === 'challenge' && mission === 6) || (level === 'easy' && mission === 6 && item === 3)
          ? 'Writing saved' : 'Correct first time';
        assert.match(await page.locator('#feedback').innerText(), new RegExp(label));
      }
      await page.locator('#next').tap();
    }
    assert.equal(await page.locator('.gifts .loaded').count(), mission + 1);
    if (level === 'challenge' && [2, 5, 6].includes(mission)) {
      await page.locator('#reward-bonus').tap();
      const bonus = mission === 2 ? ['vuelve', '12.45'] : mission === 5 ? 0 : 'Nico se acuesta a las diez normalmente, pero hoy se acuesta a las once.';
      await submit(page, bonus);
      await page.locator('#next').tap();
      assert.match(await page.locator('.board-copy').innerText(), /Bonus complete/i);
      await page.locator('#reward-next').tap();
      if (mission === 6) await page.locator('#final').tap();
    } else await page.locator('#reward-next').tap();
  }
  assert.equal(await page.locator('h1').innerText(), '¡Salen los regalos!');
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
  assert.match(report, level === 'challenge' ? /Nico vuelve a la plaza a las seis y cuarto/ : /La caja roja está en el carro\.\nHay que revisar las cartas\.\nEl carro sale a las seis y media\.\n¡Gracias por la ayuda!/);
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
    await page.locator('#switch').tap();
    await page.reload();
    assert.equal(await page.locator('#player-name').inputValue(), '');
    assert.deepEqual(errors, []);
    assert.deepEqual(failedRequests, []);
    assert.ok(traffic.every(url => new URL(url).origin === new URL(game).origin && !/Alicia|Ciar/.test(url)), 'Local names stay out of requests');
    console.log(`${name}: both levels, 14 missions, 3 bonuses, touch, feedback, demo, resume and export passed`);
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
