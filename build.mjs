import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const indexPath = join(root, 'index.html');
const componentsRoot = join(root, 'components');

const slots = {
  'flow-window': 'flow-window.html',
  'kanban-window': 'kanban-window.html',
  'stats-strip': 'stats-strip.html',
  'agents-window': 'agents-window.html',
  'bottom-strip': 'bottom-strip.html',
  'project-modal': 'project-modal.html',
  'restore-tray': 'restore-tray.html',
  'layout-drawer': 'layout-drawer.html'
};

async function resolveIncludes(filePath, stack = []) {
  const absolute = resolve(filePath);
  if (stack.includes(absolute)) {
    throw new Error(`Zirkuläres Include: ${[...stack, absolute].map(x => relative(root, x)).join(' -> ')}`);
  }

  let html = await readFile(absolute, 'utf8');
  const includePattern = /<!--\s*@include\s+([^\s]+)\s*-->/g;
  const includes = [...html.matchAll(includePattern)];

  for (const match of includes) {
    const childPath = resolve(dirname(absolute), match[1]);
    const childHtml = await resolveIncludes(childPath, [...stack, absolute]);
    html = html.replace(match[0], childHtml.trim());
  }

  return html.trim();
}

function indentHtml(html, indent) {
  return html.split(/\r?\n/).map(line => line ? `${indent}${line}` : line).join('\n');
}

let index = await readFile(indexPath, 'utf8');

for (const [slot, componentFile] of Object.entries(slots)) {
  const component = await resolveIncludes(join(componentsRoot, componentFile));
  const marker = new RegExp(`^([ \\t]*)<!-- @slot ${slot}:start -->[\\s\\S]*?^[ \\t]*<!-- @slot ${slot}:end -->`, 'm');
  if (!marker.test(index)) throw new Error(`Slot fehlt in index.html: ${slot}`);
  index = index.replace(marker, (_, indent) => `${indent}<!-- @slot ${slot}:start -->\n${indentHtml(component, indent)}\n${indent}<!-- @slot ${slot}:end -->`);
}

if (/<!--\s*@include\s+/.test(index)) throw new Error('Nicht aufgelöste Komponenten-Includes gefunden.');

await writeFile(indexPath, index, 'utf8');
console.log(`Dashboard gebaut: ${relative(process.cwd(), indexPath)}`);
