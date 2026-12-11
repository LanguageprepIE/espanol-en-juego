export const groups = [
  ['trees', 'Christmas trees', ['Classic fir','Snowy fir','Pink Christmas tree','Golden fir','Blue Christmas tree','Potted fir','Alpine fir','Silver tree','Ribbon tree']],
  ['buildings', 'Buildings', ['Gingerbread house','Log cabin','Church','Toy shop','Bakery','Townhouse','Red barn','Schoolhouse','Cottage']],
  ['characters', 'Characters', ['Santa','Mrs Claus','Green elf','Red elf','Snowman','Snowwoman','Ice skater','Nutcracker','Gingerbread person']],
  ['animals', 'Animals', ['Reindeer','Penguin','Robin','Snowy owl','Polar bear','Arctic fox','Hare','Red squirrel','Seal']],
  ['nature', 'Nature', ['Mountain peak','Rocky ridge','Bare birch','Snowy shrub','Pine sapling','Holly sprig','Snowy stone','Snowy log','Frozen pond']],
  ['decorations', 'Decorations', ['Gold star','Red present','Stack of presents','Golden bell','Wreath','Ribbon bow','Garland','Blue bauble','Snowflake ornament']],
  ['lights', 'Lights', ['Streetlamp','Copper lantern','Candle holder','Fairy lights','Tealight','Red candle','Star lantern','Paper lantern','Candle bridge']],
  ['objects', 'Christmas objects', ['Sleigh','Postbox','Teddy bear','Candy cane','Toy train','Ice skates','Skis','Snow shovel','Gift basket']]
];

export const catalog = Object.fromEntries(groups.flatMap(([group, , names]) =>
  names.map((name, index) => {
    const id = group + '-' + index;
    return [id, { id, group, index, name }];
  })
));

export const themes = {
  'Winter Blue': ['#b2ccdf', '#edf5fa'],
  'Christmas Glow': ['#ead4a6', '#fff5dd'],
  'Frosted Forest': ['#b4c8b3', '#eff5e9'],
  'Winter Twilight': ['#c0b3d5', '#f4edf7'],
  'Rosy Christmas': ['#ddb9c5', '#fff0f2']
};

export const bases = {
  Walnut: ['#98624b', '#55352e'],
  Gold: ['#dcb674', '#85602f'],
  Silver: ['#b0c1cb', '#536c80']
};

export const globe = { x: 470, y: 365, r: 273 };
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function insideGlobe(x, y) {
  const dx = x - globe.x;
  const dy = y - globe.y;
  const factor = Math.min(1, (globe.r - 3) / Math.hypot(dx, dy));
  return {x: globe.x + dx * factor, y: globe.y + dy * factor};
}

export function readDesign(state) {
  const saved = state.globe;
  const items = (Array.isArray(saved?.items) ? saved.items : []).filter(item =>
    item && Object.prototype.hasOwnProperty.call(catalog, item.asset) && Number.isFinite(item.x) && Number.isFinite(item.y)
  ).slice(0, 180).map(item => ({
    asset: item.asset, ...insideGlobe(item.x,item.y),
    size: clamp(Number(item.size) || 100, 24, 450),
    angle: Number.isFinite(item.angle) ? item.angle % (2 * Math.PI) : 0,
    flip: !!item.flip
  }));
  return {
    items,
    theme: Object.prototype.hasOwnProperty.call(themes, saved?.theme) ? saved.theme : 'Winter Blue',
    base: Object.prototype.hasOwnProperty.call(bases,saved?.base) ? saved.base : 'Walnut',
    snow: !!saved?.snow
  };
}
