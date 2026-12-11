import { el, button } from './dom.js';
import { bases, catalog, clamp, globe, groups, insideGlobe, readDesign, themes } from './studio-catalog.js';
import { handleRadius, handles, height, hits, loadArt, paint, width } from './studio-render.js';

const assetPath = group => './assets/studio/' + group + '.webp';
const clone = value => JSON.parse(JSON.stringify(value));
const limit = 180;

export function openStudio({panel,state,save,unlocked}) {
  let design = readDesign(state);
  let selected = -1;
  let gesture = null;
  const atlases = {};
  const fetching = new Set();
  const unavailable = new Set();
  const past = [], future = [];

  const wrapper = el('div','','globe-editor');
  const view = el('div','','globe-view');
  const tools = el('aside','','globe-tools');
  wrapper.append(view,tools);
  panel.append(wrapper);

  const cv = el('canvas');
  cv.width = width;
  cv.height = height;
  cv.tabIndex = 0;
  cv.setAttribute('aria-label','Snow globe composition. Drag decorations or use the selected decoration controls.');
  const ctx = cv.getContext('2d');
  view.append(cv);
  if (!ctx) {
    view.append(el('p','This browser could not open the editor.'));
    return { unlockChanged() {}, renderPostcard() { throw new Error('Canvas unavailable'); } };
  }
  const mainActions = el('div','','actions globe-actions');
  view.append(mainActions);
  const undo = button('Undo', () => restore(past,future), mainActions);
  const redo = button('Redo', () => restore(future,past), mainActions);
  button('Clear globe', () => {
    if (design.items.length && confirm('Remove all decorations? You can undo this.')) {
      edit(() => { design.items = []; selected = -1; });
    }
  },mainActions);
  const status = el('p','','studio-status');
  status.setAttribute('role','status');
  view.append(status);

  const tabBar = el('div','','globe-categories');
  const cards = el('div','','globe-catalog');
  let group = 'buildings';
  const categoryButtons = groups.map(([id,label]) => button(label,()=>{
    group = id;
    showCatalog();
    if (!atlases[id]) loadCategory(id);
  },tabBar));
  tools.append(el('h2','Decorations'),el('p','Click a decoration to add it. Drag it to move it.'),tabBar,cards);
  showCatalog();

  const selection = el('details','','globe-section');
  selection.append(el('summary','Edit a decoration'),
    el('p','Drag to move. Use the corner handle to resize and the round handle above to rotate.'));
  const layerLabel = el('label','Select decoration');
  const layers = el('select');
  layerLabel.append(layers);
  layers.onchange = () => select(Number(layers.value));
  selection.append(layerLabel);
  const controls = el('div','','actions globe-controls');
  selection.append(controls);
  const modify = change => edit(() => {if (design.items[selected]) change(design.items[selected]);});
  button('Smaller',()=>modify(item=>{item.size=clamp(item.size/1.18,24,450);}),controls);
  button('Larger',()=>modify(item=>{item.size=clamp(item.size*1.18,24,450);}),controls);
  button('Rotate left',()=>modify(item=>{item.angle-=Math.PI/12;}),controls);
  button('Rotate right',()=>modify(item=>{item.angle+=Math.PI/12;}),controls);
  button('Flip',()=>modify(item=>{item.flip=!item.flip;}),controls);
  button('Duplicate',()=>{
    if (design.items.length >= limit) return announce('The globe is full. Remove a decoration to make room.');
    modify(item=>{
      design.items.splice(selected+1,0,{...item,...insideGlobe(item.x+20,item.y+20)});
      selected++;
    });
  },controls);
  const backward = button('Send backward',()=>moveLayer(-1),controls);
  const forward = button('Bring forward',()=>moveLayer(1),controls);
  button('Remove',()=>edit(()=>{
    if (selected < 0) return;
    design.items.splice(selected,1);
    selected=-1;
  }),controls);
  const movement = el('div','','actions globe-controls');
  movement.setAttribute('role','group');
  movement.setAttribute('aria-label','Move decoration');
  const deltas = {ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]};
  function move([dx,dy]) {
    modify(item=>Object.assign(item,insideGlobe(item.x+dx,item.y+dy)));
  }
  for(const [key,delta] of Object.entries(deltas)) button(key.slice(5),()=>move(delta),movement);
  selection.append(movement);
  tools.append(selection);

  const finish = el('details','','globe-section');
  const swatches = el('div','','globe-swatches');
  const swatchButtons = Object.entries(themes).map(([name,[a,b]])=>{
    const node=button('',()=>edit(()=>{design.theme=name;}),swatches);
    const sample=el('span','','globe-swatch');
    sample.style.backgroundImage='linear-gradient('+a+','+b+')';
    node.append(sample,el('span',name));
    return [name,node];
  });
  finish.append(el('summary','Background, base and snow'),swatches);
  const baseLabel = el('label','Base finish');
  const base = el('select');
  for(const name of Object.keys(bases)) base.add(new Option(name,name));
  base.onchange = () => edit(()=>{design.base=base.value;});
  baseLabel.append(base);
  const snowLabel=el('label','');
  snowLabel.className='globe-check';
  const snow=el('input'); snow.type='checkbox';
  snow.onchange=()=>edit(()=>{design.snow=snow.checked;});
  snowLabel.append(snow,el('span','Falling snow'));
  finish.append(baseLabel,snowLabel);
  tools.append(finish);

  function announce(text) { status.textContent=text; }
  function gripSize() { return clamp(15*width/Math.max(1,cv.clientWidth),handleRadius,36); }
  function draw() { paint(ctx,design,atlases,{ name: state.name },design.items[selected],gripSize()); }
  function select(index) {
    selected=index;
    refresh();
  }
  function refresh() {
    undo.disabled=!past.length;
    redo.disabled=!future.length;
    const item=design.items[selected];
    const options=[new Option('Tap a decoration or select it here','-1')];
    design.items.forEach((value,i)=>options.push(new Option((i+1)+'. '+catalog[value.asset].name,i)));
    layers.replaceChildren(...options);
    layers.value=String(selected);
    layers.disabled=!design.items.length;
    for(const node of [...controls.children,...movement.children]) node.disabled=!item;
    backward.disabled=!item || selected===0;
    forward.disabled=!item || selected===design.items.length-1;
    for(const [name,node] of swatchButtons) node.setAttribute('aria-pressed',String(name===design.theme));
    base.value=design.base;
    snow.checked=design.snow;
    draw();
  }

  function showCatalog() {
    const [, , names] = groups.find(([id])=>id===group);
    categoryButtons.forEach((node,i)=>node.setAttribute('aria-pressed',String(groups[i][0]===group)));
    groups.forEach(([id],index) => {
      const count = unlocked(id);
      categoryButtons[index].disabled = count === 0;
      categoryButtons[index].textContent = groups[index][1] + ' · ' + count + '/9';
    });
    cards.replaceChildren();
    const category=group;
    const count = unlocked(category);
    if (!count) {
      cards.append(el('p','Complete the first two activities to unlock decorations.'));
      return;
    }
    const image=atlases[category];
    if (!image) {
      cards.append(el('p',unavailable.has(category)
        ? 'Choose this category again to retry its illustrations.' : 'Loading illustrations…'));
      return;
    }
    names.slice(0,count).forEach((name,index)=>{
      const art=el('span','','globe-thumbnail');
      art.style.backgroundImage='url("'+image.src+'")';
      art.style.backgroundPosition=(index%3*50)+'% '+(Math.floor(index/3)*50)+'%';
      const node=button('',()=>add(category+'-'+index),cards);
      node.append(art,el('span',name));
    });
  }

  function add(asset) {
    if (design.items.length >= limit) return announce('The globe is full. Remove a decoration to make room.');
    const n=design.items.length;
    edit(()=>{
      design.items.push({asset,x:globe.x+(n%5-2)*55,y:globe.y+115-(Math.floor(n/5)%5)*45,
        size:/^(trees|buildings|nature)-/.test(asset)?140:105,angle:0,flip:false});
      selected=design.items.length-1;
    });
    announce(catalog[asset].name+' added.');
  }

  function moveLayer(delta) {
    const target=selected+delta;
    if(selected<0 || target<0 || target>=design.items.length) return;
    edit(()=>{
      const [item]=design.items.splice(selected,1);
      design.items.splice(target,0,item);
      selected=target;
    });
  }

  function snapshot() { return {design:clone(design),selected}; }
  function persist() {
    state.globe=design;
    save();
    refresh();
  }
  function record(before) {
    if(JSON.stringify(before.design)===JSON.stringify(design)) {refresh();return;}
    past.push(before);
    if(past.length>50) past.shift();
    future.length=0;
    persist();
  }
  function edit(update) {
    if(gesture) return;
    const before=snapshot();
    update();
    record(before);
  }
  function restore(from,to) {
    if(gesture || !from.length) return;
    to.push(snapshot());
    ({design,selected}=from.pop());
    persist();
  }

  function point(event) {
    const rect=cv.getBoundingClientRect();
    return {x:(event.clientX-rect.left)*width/rect.width,y:(event.clientY-rect.top)*height/rect.height};
  }
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const angle=(a,b)=>Math.atan2(a.y-b.y,a.x-b.x);
  cv.onpointerdown=event=>{
    if(gesture || !event.isPrimary || event.button!==0) return;
    const pt=point(event);
    const active=design.items[selected];
    const targets=active && handles(active);
    const mode=targets && Object.keys(targets).find(key=>distance(targets[key],pt)<gripSize()+6);
    if(!mode) {
      const within=distance(pt,globe)<=globe.r;
      let index = within ? design.items.length - 1 : -1;
      while (index >= 0 && !hits(design.items[index], pt)) index--;
      select(index);
    }
    const item=design.items[selected];
    if(!item) return;
    gesture={id:event.pointerId,mode:mode||'move',before:snapshot(),start:pt,item:{...item}};
    cv.setPointerCapture(event.pointerId);
  };
  cv.onpointermove=event=>{
    if(gesture?.id!==event.pointerId) return;
    const pt=point(event);
    const item=design.items[selected];
    const {mode,start,item:initial}=gesture;
    if(mode==='size') item.size=clamp(initial.size*distance(pt,initial)/Math.max(1,distance(start,initial)),24,450);
    else if(mode==='rotate') item.angle=initial.angle+angle(pt,initial)-angle(start,initial);
    else Object.assign(item,insideGlobe(initial.x+pt.x-start.x,initial.y+pt.y-start.y));
    draw();
  };
  cv.onpointerup=cv.onlostpointercapture=event=>{
    if(gesture?.id!==event.pointerId) return;
    const {before}=gesture;
    gesture=null;
    record(before);
  };
  cv.onpointercancel=event=>{
    if(gesture?.id!==event.pointerId) return;
    ({design,selected}=gesture.before);
    gesture=null;
    refresh();
  };
  cv.onkeydown=event=>{
    if(selected<0 || !deltas[event.key]) return;
    event.preventDefault();
    move(deltas[event.key]);
  };

  function renderPostcard(metadata) {
    if (gesture || design.items.some(item => !atlases[catalog[item.asset].group])) {
      throw new Error('Decorations are still loading');
    }
    const output = el('canvas');
    const scale = 2;
    output.width = width * scale;
    output.height = height * scale;
    const exportCtx = output.getContext('2d');
    exportCtx.scale(scale, scale);
    paint(exportCtx, design, atlases, metadata);
    return output;
  }

  refresh();
  for (const [id] of groups) loadCategory(id);
  return {
    renderPostcard,
    unlockChanged(rewardGroup) {
      if (rewardGroup) group = rewardGroup;
      showCatalog();
      draw();
    }
  };

  function loadCategory(id) {
    if (fetching.has(id)) return;
    fetching.add(id);
    const retry = unavailable.delete(id);
    if (retry && group===id) showCatalog();
    const reload = retry ? '?retry='+Date.now() : '';
    loadArt(assetPath(id)+reload)
      .then(image=>{
        atlases[id]=image;
        if (group===id) showCatalog();
        if (retry) announce('Illustrations ready.');
        refresh();
      }).catch(()=>{
        unavailable.add(id);
        if (group===id) showCatalog();
        announce('Some illustrations could not load. Choose the affected category to retry.');
      }).finally(()=>fetching.delete(id));
  }
}
