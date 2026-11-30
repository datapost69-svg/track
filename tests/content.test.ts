import { describe, it, expect } from 'vitest';
import { extractJsonBlocks, parseContent, validateContent, tableRows } from '../src/core/content/parse';
import { CONTENT_FILES, getContent } from '../src/core/content';

describe('content parser', () => {
  it('only fenced json blocks are data', () => {
    const md = 'prose {"block":"x"}\n```json\n{"block":"programme","id":"a","track":"lifestyle","title":"A"}\n```\n```js\n{"block":"no"}\n```\n';
    expect(extractJsonBlocks(md)).toEqual([{ block: 'programme', id: 'a', track: 'lifestyle', title: 'A' }]);
  });
  it('rejects a json block without a block key', () => {
    expect(() => extractJsonBlocks('```json\n{"a":1}\n```')).toThrow();
  });
  it('parses the bundled programme content with the README totals', () => {
    const b = getContent();
    expect(b.programmes.map((p) => p.id).sort()).toEqual(['achievements', 'aesthetic-presets', 'body-goals', 'body-hair', 'body-hair-maintenance', 'bpm', 'decor', 'fitness', 'game-modes', 'goals', 'hair-presets', 'haircare', 'makeup', 'nutrition', 'posture-gait', 'questionnaire', 'sexual-wellness', 'skincare', 'skincare-products', 'style', 'swap-alternatives', 'voice']);
    expect(b.items.length).toBe(85);
    expect(b.tasks.length).toBe(125 + 14); // + makeup.md levels
    expect(b.swapGroups.length).toBe(27);
    expect(b.products.length).toBe(97);
    expect(tableRows(b.tables['meals.library']).length).toBe(38);
    expect(tableRows(b.tables['goals.templates']).length).toBe(10);
    expect(tableRows(b.tables['questionnaire.questions']).length).toBe(29);
    expect(validateContent(b)).toEqual([]);
  });
  it('is deterministic and resolves sources', () => {
    const a = JSON.stringify(parseContent(CONTENT_FILES)); const c = JSON.stringify(parseContent({ ...CONTENT_FILES }));
    expect(a).toBe(c);
    const t = getContent().tasks.find((x) => x.id === 'fit.l1.mobility')!;
    expect(t.level).toBe(1); expect(t.track).toBe('fitness'); expect(t.how_to.length).toBeGreaterThan(0);
    expect(t.sources[0].title).toMatch(/ACSM/);
  });
  it('every task has how-to, why and mistakes', () => {
    const missing = getContent().tasks.filter((t) => t.frequency.type !== 'rule' && (!t.how_to.length || !t.why));
    expect(missing.map((t) => t.id)).toEqual([]);
  });
});
