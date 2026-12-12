/**
 * Copy the repository's markdown docs into the plugin as the skills' references.
 *
 * Each package's README and `docs/` folder is the one place it is documented. A plugin is installed
 * from this folder alone, so the pages have to be inside it. This writes:
 *
 *   README.md                             -> references/overview.md
 *   packages/<name>/README.md             -> references/<name>.md
 *   packages/<name>/docs/<page>.md        -> references/<name>-<page>.md
 *   demos/<name>/README.md                -> references/<name>.md
 *
 * with the links between them turned into links between the copies. The skills share that one
 * folder. A package or a page added later gets its copy without a change here.
 *
 *   node tools/sync-docs.ts           write the references
 *   node tools/sync-docs.ts --check   fail if they differ from the sources
 *
 * The output is formatted here, with the repository's prettier settings, so `pnpm fix` leaves it
 * as written.
 */

import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { basename, join, posix } from 'node:path';
import * as prettier from 'prettier';

const projectDir = join(import.meta.dirname, '..');
const repoDir = join(projectDir, '..', '..');
const referencesDir = join(projectDir, 'references');

/** Where a link to a file that is not a page goes: the file on GitHub. */
const REPO_URL = 'https://github.com/cpangular/cp-theming/blob/main';

/** A source page and the reference page it becomes. */
interface Page {
  /** The source, from the repository root: `packages/theme-core/docs/apply.md`. */
  readonly source: string;
  /** The reference file: `theme-core-apply.md`. */
  readonly name: string;
}

async function isFile(path: string): Promise<boolean> {
  return stat(path).then(
    (s) => s.isFile(),
    () => false,
  );
}

async function folders(parent: string): Promise<string[]> {
  const entries = await readdir(join(repoDir, parent), { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
}

/** The repository's README, every package's README and docs but this project's own, and the demos' READMEs. */
async function findPages(): Promise<Page[]> {
  const pages: Page[] = [{ source: 'README.md', name: 'overview.md' }];
  for (const parent of ['packages', 'demos']) {
    for (const folder of await folders(parent)) {
      if (parent === 'packages' && folder === basename(projectDir)) continue;
      if (await isFile(join(repoDir, parent, folder, 'README.md'))) {
        pages.push({ source: `${parent}/${folder}/README.md`, name: `${folder}.md` });
      }
      const docs = await readdir(join(repoDir, parent, folder, 'docs')).catch(() => [] as string[]);
      for (const doc of docs.filter((d) => d.endsWith('.md')).sort()) {
        pages.push({ source: `${parent}/${folder}/docs/${doc}`, name: `${folder}-${doc}` });
      }
    }
  }
  const names = pages.map((p) => p.name);
  const twice = names.filter((name, i) => names.indexOf(name) !== i);
  if (twice.length > 0) {
    throw new Error(`Two sources would be written to the same reference: ${twice.join(', ')}`);
  }
  return pages;
}

/**
 * A page with its relative links repointed: a link to another page (`docs/apply.md`,
 * `../theme-core/README.md`, or a folder that has a README) becomes a link to that page's copy, and
 * a link to any other file in the repository becomes its address on GitHub. Web addresses and
 * links within the page stay.
 */
function relink(markdown: string, page: Page, pages: readonly Page[]): string {
  const bySource = new Map(pages.map((p) => [p.source, p.name]));
  const from = posix.dirname(page.source);
  return markdown.replace(/\]\(([^)\s]+)\)/g, (whole, target: string) => {
    if (/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(target)) return whole;
    const [path, anchor = ''] = target.split(/(?=#)/, 2);
    const resolved = posix.normalize(posix.join(from, path)).replace(/\/$/, '');
    const name =
      bySource.get(resolved) ??
      bySource.get(resolved === '.' ? 'README.md' : `${resolved}/README.md`);
    return name ? `](${name}${anchor})` : `](${REPO_URL}/${resolved}${anchor})`;
  });
}

async function render(page: Page, pages: readonly Page[]): Promise<string> {
  const source = await readFile(join(repoDir, page.source), 'utf-8');
  const header = `<!-- Copied from ${page.source} by tools/sync-docs.ts. Edit that file, then run the sync. -->\n\n`;
  const options = await prettier.resolveConfig(join(referencesDir, page.name));
  return prettier.format(header + relink(source, page, pages), { ...options, parser: 'markdown' });
}

async function existing(): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  const names = await readdir(referencesDir).catch(() => [] as string[]);
  for (const name of names) {
    found.set(name, await readFile(join(referencesDir, name), 'utf-8'));
  }
  return found;
}

const check = process.argv.includes('--check');
const pages = await findPages();

const wanted = new Map<string, string>();
for (const page of pages) {
  wanted.set(page.name, await render(page, pages));
}

const current = await existing();
const stale = [
  ...[...wanted].filter(([name, text]) => current.get(name) !== text).map(([name]) => name),
  ...[...current.keys()].filter((name) => !wanted.has(name)),
];

if (check) {
  if (stale.length > 0) {
    console.error(
      `The skills' references differ from the docs:\n` +
        stale.map((name) => `  ${name}`).join('\n') +
        `\nRun: pnpm sync.skills`,
    );
    process.exit(1);
  }
  console.log(`${wanted.size} reference pages match the docs.`);
} else {
  await rm(referencesDir, { recursive: true, force: true });
  await mkdir(referencesDir, { recursive: true });
  for (const [name, text] of wanted) {
    await writeFile(join(referencesDir, name), text);
  }
  console.log(`Wrote ${wanted.size} reference pages (${stale.length} changed).`);
}
