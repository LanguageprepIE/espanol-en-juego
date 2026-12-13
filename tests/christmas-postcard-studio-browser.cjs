const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { chromium, webkit, devices } = require('playwright');

const root = path.resolve(__dirname,'..');
const basePath = '/aventuras/christmas-postcard-studio/';
const by = (page,action) => page.locator(`[data-action="${action}"]`);
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css'};

async function serve() {
  const server = http.createServer(async (req,res)=>{
    const url = new URL(req.url,'http://localhost');
    const file = path.join(root,url.pathname,url.pathname.endsWith('/')?'index.html':'');
    try {
      const content=await fs.readFile(file);
      res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});
      res.end(content);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  return server;
}

async function answerPractice(page,stage) {
  const practice=page.locator('.practice');
  const questions=await page.evaluate(i=>exercises[i],stage);
  for (const q of questions) {
    if (q.parts) {
      const position=part=>(' '+q.answer+' ').indexOf(' '+part+' ');
      const ordered=[...q.parts].sort((a,b)=>position(a)-position(b));
      for (const part of ordered) {
        await practice.locator(`[data-action="fragment"][data-index="${q.parts.indexOf(part)}"]`).click();
      }
      await practice.locator('[data-action="check-order"]').click();
    } else {
      await practice.getByRole('button',{name:q.answer,exact:true}).click();
    }
  }
}

async function addBank(page,i) {
  await page.locator(`[data-action="pick-bank"][data-index="${i}"]`).click();
  await by(page,'add-line').click();
}

async function finishReview(page) {
  for (const checkbox of await page.locator('[data-review]').all()) await checkbox.check();
  const meaning=await page.evaluate(()=>reflectionItems().map(r=>r[1]));
  for (let i=0;i<meaning.length;i++) await page.locator('#reflect'+i).selectOption(meaning[i]);
  await by(page,'next').click();
  await page.locator('#design-format').waitFor();
}

async function png(page,selector) {
  const promise=page.waitForEvent('download');
  await page.locator(selector).click();
  const item=await promise;
  const data=await fs.readFile(await item.path());
  assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a');
  assert(data.readUInt32BE(16)>=740);
  return {width:data.readUInt32BE(16),height:data.readUInt32BE(20),data};
}

async function run(browser,url,contextOptions={}) {
  const context=await browser.newContext({acceptDownloads:true,...contextOptions});
  const page=await context.newPage();
  page.setDefaultTimeout(6000);
  const errors=[];
  const outside=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{if (!req.url().startsWith(new URL(url).origin)) outside.push(req.url());});
  await page.goto(url.replace(basePath,'/aventuras/'));
  await page.locator('a[href="christmas-postcard-studio/"]').click();
  const support=page.locator('#support-language');
  assert.equal(await support.inputValue(),'en');
  assert.deepEqual(await support.locator('option').allTextContents(),['English','Srpski','Română']);
  await support.selectOption('ro');
  assert.equal(await page.locator('html').getAttribute('lang'),'ro');
  assert.match(await page.locator('main').innerText(),/Scrie o felicitare în spaniolă/);
  await by(page,'start').click();
  assert.match(await page.locator('.lesson').innerText(),/Gândește-te la cineva/);
  await by(page,'hint').click();
  assert.match(await page.locator('.practice .feedback').innerText(),/Uită-te la terminație/);
  await support.selectOption('sr-Latn');
  assert.match(await page.locator('.practice .feedback').innerText(),/Pogledaj završetak/);
  assert.equal(await page.locator('html').getAttribute('lang'),'sr-Latn');
  await support.selectOption('en');
  await by(page,'next').click();
  assert.match(await page.locator('#notice').innerText(),/Finish the practice/);
  const missed=page.getByRole('button',{name:'Mamá',exact:true});
  for (let i=0;i<2;i++) await missed.click();
  await by(page,'model').click();
  await page.getByRole('button',{name:'Srta. Walsh',exact:true}).click();
  await page.locator('#recipient').selectOption('teacher');
  await page.locator('#teacherTitle').selectOption('Srta.');
  await page.locator('#subject').selectOption({label:'Español — Spanish'});
  await page.locator('#name').fill('Walsh');
  await by(page,'next').click();

  await answerPractice(page,1);
  await page.locator('#greeting').selectOption('Estimado');
  await by(page,'next').click();
  assert.match(await page.locator('#notice').innerText(),/Match the greeting/);
  await page.locator('#greeting').selectOption('Estimada');
  assert.match(await page.locator('#live-message').innerText(),/Estimada Srta\. Walsh:/);
  await by(page,'next').click();

  await answerPractice(page,2);
  await addBank(page,3);
  await page.locator('[data-action="mode"][data-value="build"]').click();
  await page.locator('#part').selectOption('0');
  assert.match(await page.locator('#assembled').innerText(),/Le deseo mucha felicidad/);
  await support.selectOption('sr-Latn');
  assert.match(await page.locator('#assembled').innerText(),/Le deseo mucha felicidad.*Želim vam puno sreće/s);
  await support.selectOption('ro');
  assert.equal(await page.locator('#part').inputValue(),'0');
  assert.match(await page.locator('#assembled').innerText(),/Le deseo mucha felicidad.*Vă doresc multă fericire/s);
  await support.selectOption('en');
  await by(page,'add-line').click();
  await by(page,'next').click();

  await answerPractice(page,3);
  assert.match(await page.locator('.bank').innerText(),/expresarme en español/);
  await addBank(page,0);
  await page.locator('[data-action="mode"][data-value="write"]').click();
  await page.locator('#draft').fill('Este año he leído mi primer libro en español.');
  await page.locator('.composer details summary').first().click();
  await support.selectOption('sr-Latn');
  assert.equal(await page.locator('#draft').inputValue(),'Este año he leído mi primer libro en español.');
  assert.match(await page.locator('.bank').innerText(),/sigurnije izražavam na španskom/);
  await support.selectOption('ro');
  assert.match(await page.locator('.bank').innerText(),/exprim cu mai multă încredere în spaniolă/);
  await by(page,'add-line').click();
  await by(page,'next').click();
  await support.selectOption('en');

  await answerPractice(page,4);
  await addBank(page,1);
  await page.locator('[data-action="mode"][data-value="build"]').click();
  assert.equal(await page.locator('#part option').count(),47);
  await page.locator('#starter').selectOption('4');
  await page.locator('#category').selectOption('Travel & outdoors');
  await page.locator('#part').selectOption({label:'pasear por el parque — go for a walk in the park'});
  await page.locator('#connector').selectOption('porque');
  await page.locator('#nextPart').selectOption('0');
  assert.match(await page.locator('#assembled').innerText(),/I am looking forward to going for a walk/);
  await support.selectOption('ro');
  assert.match(await page.locator('#assembled').innerText(),/Abia aștept să mă plimb prin parc pentru că mă ajută să mă relaxez/);
  await support.selectOption('sr-Latn');
  assert.match(await page.locator('#assembled').innerText(),/Jedva čekam da prošetam parkom jer mi pomaže da se opustim/);
  await support.selectOption('en');
  await by(page,'add-line').click();
  await by(page,'next').click();

  await answerPractice(page,5);
  await addBank(page,0);
  await by(page,'next').click();
  await answerPractice(page,6);
  await page.locator('#closing').selectOption('Un saludo,');
  await page.locator('#signType').selectOption('initials');
  await page.locator('#signature').fill('XY');
  await by(page,'next').click();
  await page.locator('[data-action="move-line"][data-index="1"][data-value="-1"]').click();
  assert.match(await page.locator('.sentence-list li').first().innerText(),/Le deseo mucha felicidad/);
  await page.locator('[data-action="edit-line"][data-index="3"]').click();
  await page.locator('#draft').fill('Este año he leído mi primer libro en español con mi hermana.');
  await by(page,'add-line').click();
  await page.locator('[data-action="stage"][data-index="7"]').click();
  assert.match(await page.locator('#live-message').innerText(),/con mi hermana/);
  assert.match(await page.locator('.sentence-list').innerText(),/Your own wording/);
  await page.locator('[data-review="0"]').check();
  const savedMeaning=await page.evaluate(()=>reflectionItems()[0][1]);
  await page.locator('#reflect0').selectOption(savedMeaning);
  await support.selectOption('ro');
  assert.equal(await page.locator('[data-review="0"]').isChecked(),true);
  assert.equal(await page.locator('#reflect0').inputValue(),savedMeaning);
  assert.match(await page.locator('#reflect0 option:checked').innerText(),/Vă doresc multă fericire/);
  await finishReview(page);
  assert.match(await page.locator('[data-action="download"]').innerText(),/Descarcă PNG/);
  const renderedCard=await page.locator('#postcard-canvas').evaluate(canvas=>canvas.toDataURL());
  await support.selectOption('en');
  assert.equal(await page.locator('#postcard-canvas').evaluate(canvas=>canvas.toDataURL()),renderedCard);

  const hashes=new Set();
  for (let i=0;i<8;i++) {
    await page.locator('#design-theme').selectOption(String(i));
    hashes.add(await page.locator('#postcard-canvas').evaluate(canvas=>canvas.toDataURL()));
  }
  assert.equal(hashes.size,8);
  const single=await png(page,'[data-action="download"][data-value="all"]');
  await support.selectOption('sr-Latn');
  assert.match(await by(page,'new').innerText(),/Napravi još jednu razglednicu/);
  await by(page,'new').click();
  assert.match(await by(page,'adapt-card').innerText(),/Prilagodi ovu razglednicu/);
  await support.selectOption('en');
  await by(page,'adapt-card').click();
  await page.locator('#recipient').selectOption('friend');
  await page.locator('#name').fill('Alex');
  await by(page,'next').click();
  assert.equal(await page.locator('.practice').getAttribute('open'),null);
  await page.locator('#greeting').selectOption('Hola');
  assert.match(await page.locator('#live-message').innerText(),/Te deseo mucha felicidad/);
  await page.locator('[data-action="stage"][data-index="7"]').click();
  await finishReview(page);
  await page.locator('#design-format').selectOption('double');
  await page.locator('#design-title').fill('Un nuevo comienzo');
  await page.locator('#design-layout').selectOption('center');
  await page.locator('#design-palette').selectOption('2');
  await page.locator('#design-font').selectOption('1');
  await page.locator('#design-background').selectOption('dark');
  await page.locator('#design-decor').selectOption('light');

  // Record the text sent to the export canvas, including the last line of a tall message.
  await page.evaluate(()=>{
    const draw=CanvasRenderingContext2D.prototype.fillText;
    window.drawn=[];
    CanvasRenderingContext2D.prototype.fillText=function(text,...coords) {
      window.drawn.push([text,...coords,this.canvas.height]);
      return draw.call(this,text,...coords);
    };
    card.lines.push({stage:5,row:[('Aquí empieza otra idea para el próximo año. ').repeat(28)+'Última palabra: ilusión.',null]});
  });
  const front=await png(page,'[data-action="download"][data-value="front"]');
  const combined=await png(page,'[data-action="download"][data-value="all"]');
  assert(combined.height>front.height && combined.height>single.height);
  const drawn=await page.evaluate(()=>window.drawn);
  assert(drawn.some(([text])=>text.includes('Un nuevo comienzo')));
  assert(drawn.some(([text,,y,height])=>text.includes('ilusión.') && y<height));
  assert(drawn.some(([text])=>text.includes('Hola, Alex:')));
  const back=await png(page,'[data-action="again"][data-value="back"]');
  assert(back.height<combined.height);

  await by(page,'quiz').click();
  for (const answer of await page.evaluate(()=>extension.map(q=>q.answer))) {
    await page.getByRole('button',{name:answer,exact:true}).click();
  }
  assert.match(await page.locator('.exercise-content').innerText(),/Practice complete/);
  await by(page,'celebrate').click();
  await page.locator('#utilities [data-action="gallery"]').click();
  assert.equal(await by(page,'edit-card').count(),2);
  assert.match(await page.locator('.gallery').innerText(),/Walsh[\s\S]*Alex/);
  await png(page,'[data-action="gallery-download"][data-card="1"][data-value="all"]');
  await by(page,'new').click();
  await by(page,'start-scratch').click();
  await page.locator('#recipient').selectOption('other');
  await page.locator('#name').fill('Sol');
  await by(page,'next').click();
  await page.locator('#greeting').selectOption('Hola');
  await page.locator('#utilities [data-action="gallery"]').click();
  await by(page,'edit-draft').click();
  assert.match(await page.locator('#live-message').innerText(),/Hola, Sol/);
  await page.locator('[data-action="stage"][data-index="2"]').click();
  await page.locator('[data-action="mode"][data-value="write"]').click();
  await page.locator('#draft').fill('Que disfrutes del invierno.');
  await by(page,'back').click();
  await by(page,'next').click();
  assert.equal(await page.locator('#draft').inputValue(),'Que disfrutes del invierno.');
  await by(page,'add-line').click();
  await by(page,'delete-line').click();
  assert.doesNotMatch(await page.locator('#live-message').innerText(),/disfrutes/);
  assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
  const other=await context.newPage();
  await other.goto(url);
  assert.equal(await by(other,'start').count(),1);
  await page.reload();
  assert.equal(await by(page,'start').count(),1);
  await by(page,'start').click();
  page.once('dialog',dialog=>dialog.accept());
  await by(page,'end').click();
  assert.equal(await by(page,'start').count(),1);
  assert.deepEqual(errors,[]);
  assert.deepEqual(outside,[]);
  await context.close();
  console.log(`PASS ${browser.browserType().name()} (English, Srpski and Română): 19 learning exercises, 3 vocabulary exercises, destinations and register, all 8 designs, short/long PNGs, collection, editing and session isolation`);
}

(async()=>{
  const server=await serve();
  const url=process.env.POSTCARD_URL || `http://127.0.0.1:${server.address().port}${basePath}`;
  const runner=process.env.POSTCARD_WEBKIT ? webkit : chromium;
  let browser;
  try {
    const executablePath=process.env.POSTCARD_WEBKIT ? process.env.POSTCARD_WEBKIT_EXECUTABLE : process.env.POSTCARD_CHROMIUM;
    browser=await runner.launch({...(executablePath ? {executablePath} : {}),...(process.env.POSTCARD_WEBKIT ? {} : {args:['--no-sandbox']})});
    await run(browser,url,process.env.POSTCARD_WEBKIT ? devices['iPad Mini'] : {});
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
