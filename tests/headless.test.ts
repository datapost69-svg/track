import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';

describe('screenshot runs never hang on a dialog', () => {
  const main = fs.readFileSync('electron/main.ts', 'utf8');
  it('startup errors go through fatal(), which logs and exits non-zero in headless/screenshot mode', () => {
    expect(main).toMatch(/const HEADLESS = SCREENSHOTS \|\|/);
    expect(main).toMatch(/function fatal\(msg: string, code: number\): void \{\n\s+if \(HEADLESS\) \{ console\.error\(msg\); app\.exit\(code\); return; \}/);
    expect(main).toMatch(/\.catch\(\(e: any\) => fatal\(`Phase Tracker could not start: \$\{e\?\.message \?\? e\}`, 1\)\)/);
    expect(main).toMatch(/if \(HEADLESS\) \{ fatal\(`Data file could not be opened/);
    expect(main).not.toMatch(/\.catch\(\(e: any\) => \{ dialog\.showErrorBox/);
  });
  it("the demo 'Run 5 km' goal has a direction (addGoal refuses goals without one)", () => {
    expect(main).toMatch(/title: 'Run 5 km'[^\n]*direction: 'up'/);
    expect(main).not.toMatch(/'femboy'/);
  });
});
