import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const STICKERS_PATH = resolve(process.cwd(), 'src/data/stickers.json');
const PUBLIC_DIR = resolve(process.cwd(), 'public');

const VALID_CATEGORIES = new Set(['chaotic', 'wholesome', 'funny', 'dramatic']);
const VALID_RARITIES = new Set(['common', 'rare', 'legendary']);
const VALID_ANIMATIONS = new Set(['pop', 'bounce', 'float', 'spin-drop', 'peek']);

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

async function main() {
  const allowEmpty = process.argv.includes('--allow-empty');
  const raw = await readFile(STICKERS_PATH, 'utf8');
  const data = JSON.parse(raw);

  if (!Array.isArray(data)) {
    console.error('FAIL: stickers.json must contain a JSON array.');
    process.exit(1);
  }

  if (data.length === 0) {
    if (allowEmpty) {
      console.log('PASS (empty sticker registry): stickers.json is [].');
      return;
    }
    console.log('PASS: stickers.json is currently empty []. Add sticker entries to enable STICKER ATTACK.exe.');
    return;
  }

  const errors = [];
  const seenIds = new Set();

  for (let i = 0; i < data.length; i += 1) {
    const item = data[i];
    if (typeof item !== 'object' || item === null || Array.isArray(item)) {
      errors.push(`[${i}] Entry must be an object.`);
      continue;
    }

    if (!isNonEmptyString(item.id)) {
      errors.push(`[${i}] Missing or invalid "id".`);
    } else if (seenIds.has(item.id)) {
      errors.push(`[${i}] Duplicate "id": ${item.id}`);
    } else {
      seenIds.add(item.id);
    }

    if (!isNonEmptyString(item.src)) {
      errors.push(`[${i}] Missing or invalid "src".`);
    } else if (item.src.startsWith('/')) {
      const assetPath = resolve(PUBLIC_DIR, item.src.slice(1));
      try {
        await access(assetPath);
      } catch {
        errors.push(`[${i}] Asset file not found at public${item.src}`);
      }
    }

    if (!VALID_CATEGORIES.has(item.category)) {
      errors.push(`[${i}] Invalid "category": ${item.category}`);
    }

    if (item.rarity !== undefined && !VALID_RARITIES.has(item.rarity)) {
      errors.push(`[${i}] Invalid "rarity": ${item.rarity}`);
    }

    if (item.animationStyle !== undefined && !VALID_ANIMATIONS.has(item.animationStyle)) {
      errors.push(`[${i}] Invalid "animationStyle": ${item.animationStyle}`);
    }
  }

  if (errors.length > 0) {
    console.error(`FAIL: ${errors.length} sticker validation error(s):`);
    for (const err of errors.slice(0, 25)) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`PASS: Validated ${data.length} sticker(s).`);
}

main().catch((err) => {
  console.error('FAIL: Could not validate stickers.json:', err);
  process.exit(1);
});
