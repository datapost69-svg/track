import { parseContent, type ContentBundle } from './parse';
// Bundled as text (esbuild loader / vitest plugin). Content is local; nothing is fetched.
import aesthetic from '../../../content/programme/aesthetic-presets.md';
import bodyGoals from '../../../content/programme/body-goals.md';
import bodyHair from '../../../content/programme/body-hair.md';
import bodyHairMaint from '../../../content/programme/body-hair-maintenance.md';
import decor from '../../../content/programme/decor.md';
import fitness from '../../../content/programme/fitness.md';
import goals from '../../../content/programme/goals.md';
import haircare from '../../../content/programme/haircare.md';
import hairTutorials from '../../../content/programme/hair-tutorials.md';
import makeup from '../../../content/programme/makeup.md';
import meals from '../../../content/programme/meals.md';
import posture from '../../../content/programme/posture-gait.md';
import questionnaire from '../../../content/programme/questionnaire.md';
import sexual from '../../../content/programme/sexual-wellness.md';
import bpm from '../../../content/programme/bpm.md';
import gameModes from '../../../content/programme/game-modes.md';
import achievements from '../../../content/programme/achievements.md';
import skincare from '../../../content/programme/skincare.md';
import skincareProducts from '../../../content/programme/skincare-products.md';
import style from '../../../content/programme/style.md';
import swaps from '../../../content/programme/swap-alternatives.md';
import voice from '../../../content/programme/voice.md';

export const CONTENT_FILES: Record<string, string> = {
  'aesthetic-presets.md': aesthetic, 'body-goals.md': bodyGoals, 'body-hair.md': bodyHair, 'body-hair-maintenance.md': bodyHairMaint, 'decor.md': decor,
  'fitness.md': fitness, 'goals.md': goals, 'haircare.md': haircare, 'hair-tutorials.md': hairTutorials, 'makeup.md': makeup, 'meals.md': meals,
  'posture-gait.md': posture, 'questionnaire.md': questionnaire, 'sexual-wellness.md': sexual, 'bpm.md': bpm, 'game-modes.md': gameModes, 'achievements.md': achievements, 'skincare.md': skincare, 'skincare-products.md': skincareProducts,
  'style.md': style, 'swap-alternatives.md': swaps, 'voice.md': voice,
};
/** Data-only content files: their programme block names the data set, they are not user-selectable programmes. */
export const DATA_PROGRAMMES = ['aesthetic-presets', 'body-goals', 'hair-presets', 'skincare-products', 'swap-alternatives', 'goals', 'questionnaire', 'bpm', 'game-modes', 'achievements'];
let cached: ContentBundle | null = null;
export function getContent(): ContentBundle { return (cached ??= parseContent(CONTENT_FILES)); }
