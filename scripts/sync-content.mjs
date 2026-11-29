// Vendors the programme content into the repo.
// - content/programme/*.md: copied from ../phase-tracker-ideas/content when that folder exists (the repo copy is committed).
// - --pull also copies user-content/sexual-library.txt locally (gitignored) so you can import it from the app; it is never bundled.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// fileURLToPath, not URL.pathname: works with spaces and non-ASCII in the path and with Windows drive letters.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ideas = path.resolve(root, '../phase-tracker-ideas');
const src = path.join(ideas, 'content');
const dst = path.join(root, 'content/programme');
fs.mkdirSync(dst, { recursive: true });
if (process.argv.includes('--pull') && fs.existsSync(src)) {
  for (const f of fs.readdirSync(src).filter((f) => f.endsWith('.md'))) fs.copyFileSync(path.join(src, f), path.join(dst, f));
  const ul = path.join(ideas, 'user-content/sexual-library.txt');
  if (fs.existsSync(ul)) { fs.mkdirSync(path.join(root, 'user-content'), { recursive: true }); fs.copyFileSync(ul, path.join(root, 'user-content/sexual-library.txt')); }
  console.log('pulled content from', ideas);
}
// The user's library is never bundled: it is imported at runtime into the local DB (setup or Settings → Import library file).
// Remove the old generated module if an earlier version left one behind.
const oldGen = path.join(root, 'src/core/content/userLibrary.generated.ts');
if (fs.existsSync(oldGen)) fs.rmSync(oldGen);
console.log(`content: ${fs.readdirSync(dst).length} files`);
