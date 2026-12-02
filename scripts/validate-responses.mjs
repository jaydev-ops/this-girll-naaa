import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const RESPONSES_PATH = resolve(process.cwd(), 'src/data/responses.json');
const EXCLUDED_IDS = new Set(['R0072']);

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

async function main() {
  const raw = await readFile(RESPONSES_PATH, 'utf8');
  const data = JSON.parse(raw);

  if (!Array.isArray(data)) {
    console.error('FAIL: responses.json must contain a JSON array.');
    process.exit(1);
  }

  if (data.length === 0) {
    console.error('FAIL: responses.json is empty. Run `node scripts/import-responses.mjs` first.');
    process.exit(1);
  }

  const errors = [];
  const seenIds = new Set();
  const seenPremiseIds = new Set();

  data.forEach((item, index) => {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      errors.push(`[${index}] Entry must be a plain object.`);
      return;
    }

    if (!isNonEmptyString(item.id)) {
      errors.push(`[${index}] Missing or invalid "id".`);
    } else {
      if (EXCLUDED_IDS.has(item.id)) {
        errors.push(`[${index}] Excluded incomplete entry present: ${item.id}`);
      }
      const num = Number.parseInt(item.id.slice(1), 10);
      if (item.id.startsWith('R') && num >= 73 && num <= 100) {
        errors.push(`[${index}] Absent range entry R0073-R0100 must not be present: ${item.id}`);
      }
      if (seenIds.has(item.id)) {
        errors.push(`[${index}] Duplicate "id": ${item.id}`);
      } else {
        seenIds.add(item.id);
      }
    }

    if (!isNonEmptyString(item.category)) {
      errors.push(`[${index}] Missing or invalid "category".`);
    }

    if (!isNonEmptyString(item.premiseId)) {
      errors.push(`[${index}] Missing or invalid "premiseId".`);
    } else if (seenPremiseIds.has(item.premiseId)) {
      errors.push(`[${index}] Duplicate "premiseId": ${item.premiseId}`);
    } else {
      seenPremiseIds.add(item.premiseId);
    }

    if (!isNonEmptyString(item.text)) {
      errors.push(`[${index}] Missing or invalid "text".`);
    } else if (item.text.includes('_Not present in the supplied source file._')) {
      errors.push(`[${index}] Markdown placeholder leaked into text for ${item.id}`);
    }
  });

  if (errors.length > 0) {
    console.error(`FAIL: ${errors.length} validation error(s) found:`);
    for (const err of errors.slice(0, 25)) {
      console.error(`  - ${err}`);
    }
    if (errors.length > 25) {
      console.error(`  ... and ${errors.length - 25} more.`);
    }
    process.exit(1);
  }

  console.log(`PASS: Validated ${data.length} unique usable responses (R0072 and R0073-R0100 excluded).`);
}

main().catch((err) => {
  console.error('FAIL: Could not validate responses.json:', err);
  process.exit(1);
});
