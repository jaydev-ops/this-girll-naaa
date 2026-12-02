# PRAPTI.EXE — Editorial Report

## Summary

- **Source file:** `PRAPTI_EXE_Responses_Ordered.md`
- **Rewritten library:** `PRAPTI_EXE_Responses_Rewritten.md`
- **Website JSON data:** `src/data/responses.json`
- **Total responses rewritten & imported:** **221** (`R0001`–`R0071` and `R0101`–`R0250`, in ascending order)

## Excluded / Absent IDs

| IDs | Reason |
| --- | --- |
| `R0072` | Excluded because its source content in `PRAPTI_EXE_Responses_Ordered.md` was visibly incomplete (`INFINITE WHILE LOOP\n\nwhile (Prapti.isCute())`). |
| `R0073`–`R0100` | Absent in the supplied source file (28 entries); not fabricated. |

## Editorial & Voice Changes

- Replaced repetitive AI/announcement framing (`BREAKING NEWS`, `The X Department`, `Authorities have confirmed`, `The investigation has been suspended`, `Jayesh.exe has crashed`) with Jayesh's natural WhatsApp texting voice (casual, playful, deadpan sarcasm, affectionate, slightly chaotic, natural Hinglish where it fits).
- Preserved all original response IDs, ascending order, core comedic premises, nicknames (`Sleepyhead`, `Babyy`, `KittyCat`, `Wifey`, `Penguin`, `Princess`, `Malkin`, `My gurl`, `MyGuy`, `Husband`, `Kiddo`, `Lobster`), and inside jokes (Colaba garden, Chocolate Heaven, Naturals ice cream, Maggi, Ujash PR, sneaky calls, headphones, "I do like you... as a friend", "hehe", Mumbai, etc.).
- Removed stray category subtitle lines that were accidentally appended to the end of `R0050`, `R0060`, `R0070`, `R0110`, `R0120`, `R0130`, `R0140`, `R0150`, `R0160`, `R0170`, `R0180`, `R0190`, `R0200`, `R0210`, `R0220`, `R0230`, and `R0240` in the original source.

## Entries Flagged for Human Review

- **`R0019`** (`Ujash PR department` reference): Kept the "Ujash PR assignment" reference as-is; confirm whether "Ujash" is the exact intended spelling.
- **`R0024` & `R0124`** (`airtel` reference): Used "airtel" as a natural local telecom joke in place of generic "telecom department"; swap to your actual carrier if preferred.
- **`R0102`** (`5'10"`): Preserved height from the original source.

## JSON & Markdown Sync Verification

- `src/data/responses.json` was generated directly from `PRAPTI_EXE_Responses_Rewritten.md` via `node scripts/import-responses.mjs`.
- Every ID (`221` total) and exact `text` string in `src/data/responses.json` matches `PRAPTI_EXE_Responses_Rewritten.md` character-for-character, verified by `npm run validate:responses` and a direct Markdown-vs-JSON equality check.
