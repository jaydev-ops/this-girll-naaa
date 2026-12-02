import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const SOURCE_PATH = resolve(process.cwd(), 'PRAPTI_EXE_Responses_Rewritten.md');
const OUTPUT_PATH = resolve(process.cwd(), 'src/data/responses.json');

const EXCLUDED_IDS = new Set(['R0072']);
const MISSING_PLACEHOLDER = '_Not present in the supplied source file._';

async function main() {
  const markdown = await readFile(SOURCE_PATH, 'utf8');
  const lines = markdown.split(/\r?\n/);

  const entries = [];
  let currentId = null;
  let buffer = [];

  const flushCurrent = () => {
    if (!currentId) return;

    const text = buffer.join('\n').trim();
    const isExcluded = EXCLUDED_IDS.has(currentId);
    const isPlaceholder = text === MISSING_PLACEHOLDER || text.length === 0;

    if (!isExcluded && !isPlaceholder) {
      entries.push({
        id: currentId,
        category: 'emergency_boyfriend_support',
        premiseId: `premise_${currentId.toLowerCase()}`,
        text,
      });
    }

    currentId = null;
    buffer = [];
  };

  for (const line of lines) {
    const idMatch = line.match(/^###\s+(R\d{4})\s*$/);
    if (idMatch) {
      flushCurrent();
      currentId = idMatch[1];
      continue;
    }

    // Stop collecting current entry if a section heading (e.g., ## R0101–R0150) appears
    if (/^##\s+/.test(line)) {
      flushCurrent();
      continue;
    }

    if (currentId) {
      buffer.push(line);
    }
  }

  flushCurrent();

  await writeFile(OUTPUT_PATH, `${JSON.stringify(entries, null, 2)}\n`, 'utf8');
  console.log(`Imported ${entries.length} valid responses to ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error('Failed to import responses:', err);
  process.exit(1);
});
