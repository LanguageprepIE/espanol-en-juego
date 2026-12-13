const themes = [
  { name:'Traditional Christmas', title:'¡Feliz Navidad!', dark:'#163c32', light:'#f9efdb', accent:'#bd634f', bright:'#f4d297', motif:'holly' },
  { name:'Snowy village', title:'Una postal de invierno', dark:'#294d63', light:'#edf2f2', accent:'#8ab6c4', bright:'#f5d593', motif:'village' },
  { name:'Playful Christmas', title:'¡Felices fiestas!', dark:'#762e47', light:'#fff2df', accent:'#e57a60', bright:'#fbd77b', motif:'gifts' },
  { name:'Elegant Christmas', title:'Mis mejores deseos', dark:'#332937', light:'#f6ede5', accent:'#ba8b64', bright:'#f1d6a5', motif:'orbits' },
  { name:'Christmas tree', title:'¡Feliz Navidad!', dark:'#173e37', light:'#eef3e7', accent:'#649a79', bright:'#e8c775', motif:'tree' },
  { name:'Winter stars', title:'Una noche de invierno', dark:'#202d53', light:'#edf0f8', accent:'#9b96cf', bright:'#f5dd99', motif:'stars' },
  { name:'Minimal', title:'Una postal para ti', dark:'#4b4141', light:'#fcf7ee', accent:'#bb7f70', bright:'#f7d7b1', motif:'stamp' },
  { name:'Happy holidays', title:'¡Felices vacaciones!', dark:'#225355', light:'#eaf4ed', accent:'#db9971', bright:'#f9d996', motif:'sun' }
];
const typefaces = ['Georgia, serif','Arial, sans-serif','Courier New, monospace'];

function defaultDesign() {
  return { theme:0, title:null, palette:0, background:'paper', font:0, decor:'full', layout:'left', format:'single' };
}

function wrapCardText(ctx, text, width) {
  return text.split(/\r?\n/).flatMap(paragraph => {
    const lines = [];
    let line = '';
    for (const word of paragraph.trim().split(/\s+/)) {
      const merged = line ? line + ' ' + word : word;
      if (ctx.measureText(merged).width <= width) {
        line = merged;
        continue;
      }
      if (line) lines.push(line);
      line = '';
      for (const char of word) {
        if (ctx.measureText(line + char).width > width) {
          lines.push(line);
          line = '';
        }
        line += char;
      }
    }
    lines.push(line);
    return lines;
  });
}

function colourSet(theme, design) {
  const selected = [theme, {dark:'#5b2939',light:'#fbede1',accent:'#c27475',bright:'#ffdb99'},
    {dark:'#233d5e',light:'#eaf3f6',accent:'#7db1c5',bright:'#f6e4b3'},
    {dark:'#263f33',light:'#f3f2dc',accent:'#94ad71',bright:'#f5d389'}][design.palette];
  if (design.background === 'dark') return { ...selected, paper:selected.dark, ink:'#fff8e7' };
  return { ...selected, paper:design.background === 'white' ? '#fffdf7' : selected.light, ink:selected.dark };
}

function motif(ctx, type, colours) {
  const {dark, accent, bright} = colours;
  const circle = (x,y,r,fill) => {
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const polygon = (points, fill) => {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const star = (x,y,r) => polygon([[x,y-r],[x+r*.19,y-r*.2],[x+r,y],[x+r*.19,y+r*.2],[x,y+r],[x-r*.19,y+r*.2],[x-r,y],[x-r*.19,y-r*.2]],bright);
  const rect = (x,y,w,h,fill) => { ctx.fillStyle=fill; ctx.fillRect(x,y,w,h); };

  if (type === 'holly') {
    for (const angle of [-1.3,-.7,0,.7,1.3]) {
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0,40);
      ctx.bezierCurveTo(-45,15,-44,-39,0,-72);
      ctx.bezierCurveTo(43,-37,39,12,0,40);
      ctx.fillStyle = angle < 0 ? accent : '#769379';
      ctx.fill();
      ctx.strokeStyle = bright;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0,35); ctx.lineTo(0,-54); ctx.stroke();
      ctx.restore();
    }
    circle(-13,28,10,'#d57866'); circle(11,30,11,'#b95a54'); circle(0,45,11,'#e3876f');
  } else if (type === 'village') {
    circle(42,-54,23,bright);
    polygon([[-125,64],[-89,-26],[-54,24],[-19,-50],[50,35],[91,-14],[128,64]],'#c5d9dd');
    for (const [x,y,s] of [[-74,15,.72],[-21,-6,1],[44,22,.75]]) {
      rect(x,y,43*s,41*s,accent);
      polygon([[x-5*s,y+4*s],[x+22*s,y-26*s],[x+48*s,y+4*s]],dark);
      rect(x+12*s,y+13*s,8*s,9*s,bright);
      rect(x+26*s,y+13*s,8*s,9*s,bright);
    }
  } else if (type === 'gifts') {
    for (const [x,y,s,rotation] of [[-55,18,.75,-.2],[15,6,1,.16],[76,28,.56,.32]]) {
      ctx.save(); ctx.translate(x,y); ctx.rotate(rotation); ctx.scale(s,s);
      rect(-29,-24,58,62,accent); rect(-34,-27,68,12,bright); rect(-4,-27,8,65,bright);
      for (const side of [-1,1]) {
        ctx.beginPath(); ctx.moveTo(0,-26); ctx.quadraticCurveTo(36*side,-64,23*side,-25);
        ctx.strokeStyle=bright; ctx.lineWidth=4; ctx.stroke();
      }
      ctx.restore();
    }
    star(-93,-29,9); star(82,-46,13);
  } else if (type === 'tree') {
    rect(-7,48,14,21,bright);
    for (const [y,w] of [[2,63],[-28,49],[-50,34]]) polygon([[-w,y+45],[0,y-12],[w,y+45]],accent);
    for (const [x,y] of [[-19,12],[17,26],[-38,34],[8,-21],[33,42]]) circle(x,y,3.8,bright);
    star(0,-70,17);
  } else if (type === 'orbits') {
    for (const [x,y,r] of [[-63,-4,27],[1,13,48],[65,-4,29]]) {
      ctx.strokeStyle=bright; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(x,-84); ctx.lineTo(x,y-r); ctx.stroke();
      circle(x,y,r,accent); circle(x,y,r-3,dark); star(x,y,r*.7);
    }
  } else if (type === 'stars') {
    circle(21,-12,48,bright); circle(40,-29,45,dark);
    for (const [x,y,r] of [[-76,-36,17],[-55,32,12],[76,37,16],[89,-42,7],[4,-70,8]]) star(x,y,r);
  } else if (type === 'stamp') {
    ctx.setLineDash([3,4]); ctx.strokeStyle=bright; ctx.lineWidth=2; ctx.strokeRect(-54,-57,108,114); ctx.setLineDash([]);
    rect(-44,-47,88,94,accent);
    star(0,0,34); star(-21,23,9); star(23,-22,9);
  } else {
    circle(0,5,38,bright);
    for (let i=0;i<12;i++) {
      ctx.save(); ctx.rotate(i*Math.PI/6); rect(-1.5,-63,3,16,bright); ctx.restore();
    }
    for (const [x,y] of [[-35,49],[-4,58],[28,49]]) {
      ctx.beginPath(); ctx.moveTo(x-22,y); ctx.quadraticCurveTo(x,y-12,x+24,y);
      ctx.strokeStyle=accent; ctx.lineWidth=3; ctx.stroke();
    }
  }
}

function renderPostcard(canvas, design, paragraphs, side = 'all', preview = false) {
  const theme = themes[design.theme];
  const colour = colourSet(theme,design);
  const font = typefaces[design.font];
  const ctx = canvas.getContext('2d');
  const width = 740;
  const coverHeight = 492;
  const heading = design.title === null ? theme.title : design.title.trim();
  ctx.font = 'bold 38px ' + font;
  const titleLines = heading ? wrapCardText(ctx,heading,width-142) : [];
  ctx.font = '24px ' + font;
  const bodyLines = paragraphs.flatMap((p,i) => [
    ...(i ? [null] : []), ...wrapCardText(ctx,p,width-144)
  ]);
  const bodyHeight = bodyLines.reduce((height,line) => height + (line === null ? 11 : 33),0);
  const double = design.format === 'double';
  const frontOnly = side === 'front';
  const backOnly = side === 'back';
  const cover = frontOnly || (double && !backOnly);
  const letter = !frontOnly;
  const banner = double || backOnly ? 0 : 145 + titleLines.length*45;
  const coverSize = Math.max(coverHeight, 310 + titleLines.length*45);
  const letterSize = Math.max(430, banner + bodyHeight + 122);
  const gap = cover && letter ? 18 : 0;
  const height = (cover ? coverSize : 0) + gap + (letter ? letterSize : 0);
  const scale = Math.min(preview ? .72 : 2, 4096 / height, Math.sqrt(14500000 / (width*height)));
  if (scale < (preview ? .26 : .55)) throw new RangeError('This message is too large for one image. Split it into two postals to keep the text readable.');
  canvas.width = Math.ceil(width*scale);
  canvas.height = Math.ceil(height*scale);
  ctx.scale(scale,scale);
  ctx.fillStyle = colour.paper;
  ctx.fillRect(0,0,width,height);

  function border(y,h,stroke) {
    ctx.strokeStyle=stroke;
    ctx.lineWidth=1.4;
    ctx.strokeRect(22,y+22,width-44,h-44);
    if (design.decor === 'full') ctx.strokeRect(29,y+29,width-58,h-58);
  }

  function bannerArt(y,h,compact) {
    ctx.fillStyle=colour.dark;
    ctx.fillRect(0,y,width,h);
    border(y,h,colour.bright);
    if (design.decor !== 'none') {
      ctx.save();
      ctx.translate(width/2,y+(compact ? 71 : 153));
      ctx.scale(compact ? .46 : 1.2,compact ? .46 : 1.2);
      motif(ctx,theme.motif,colour);
      ctx.restore();
    }
    if (design.decor === 'full') {
      ctx.fillStyle=colour.bright;
      for (let i=0;i<32;i++) {
        const x=42+(i*83)%656;
        if (x>width*.27 && x<width*.73) continue;
        ctx.beginPath(); ctx.arc(x,y+36+(i*47)%(h-74),i%3===0?2.3:1.2,0,Math.PI*2); ctx.fill();
      }
    }
    ctx.textAlign='center';
    ctx.textBaseline='top';
    ctx.font='bold 38px '+font;
    ctx.fillStyle='#fff8e9';
    titleLines.forEach((line,i) => ctx.fillText(line,width/2,y+(compact ? 112 : 275)+i*45));
  }

  if (cover) bannerArt(0,coverSize,false);
  if (!letter) return;
  const y = cover ? coverSize+gap : 0;
  if (banner) bannerArt(y,banner,true);
  if (design.decor !== 'none') border(y+banner,letterSize-banner,colour.accent);
  ctx.font='24px '+font;
  ctx.textAlign=design.layout === 'center' ? 'center' : 'left';
  ctx.textBaseline='top';
  ctx.fillStyle=colour.ink;
  let lineY=y+banner+59;
  for (const line of bodyLines) {
    if (line === null) {
      lineY+=11;
      continue;
    }
    ctx.fillText(line,design.layout === 'center' ? width/2 : 72,lineY);
    lineY+=33;
  }
}
