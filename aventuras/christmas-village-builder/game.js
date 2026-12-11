import { missions, bonus } from './missions.js';
import { startVillage } from './village-engine.js';

startVillage({
  missions,
  bonus,
  allowModelAnswers: true,
  key: 'espanol-en-juego:christmas-village-builder:v1',
  levels: { easy: 'Easy · Route A', intermediate: 'Intermediate · Routes B and C' }
});
