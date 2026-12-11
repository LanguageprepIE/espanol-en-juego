import { languageSupport } from './language-support.js';
import { missions, bonus } from './missions.js';
import { startVillage } from '../christmas-village-builder/village-engine.js';

startVillage({
  missions,
  bonus,
  languageSupport,
  allowModelAnswers: true,
  allowWordOrderHelp: true,
  key: 'espanol-en-juego:christmas-village-builder-jc:v1',
  levels: { easy: 'Guided', intermediate: 'Challenge' }
});
