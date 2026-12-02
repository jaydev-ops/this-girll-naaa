# PRAPTI.EXE — Editorial Report

## Summary

- **Source file:** `PRAPTI_EXE_Responses_Ordered.md`
- **Rewritten library:** `PRAPTI_EXE_Responses_Rewritten.md`
- **Website JSON data:** `src/data/responses.json`
- **Total responses rewritten & imported:** **670** (`R0001`–`R0071`, `R0101`–`R0451`, `R0453`–`R0700` in ascending order)

## Excluded / Absent IDs

| IDs | Reason |
| --- | --- |
| `R0072` | Excluded because its source content in `PRAPTI_EXE_Responses_Ordered.md` was visibly incomplete (`INFINITE WHILE LOOP\n\nwhile (Prapti.isCute())`). |
| `R0073`–`R0100`, `R0452` | Absent in the supplied source files; not fabricated. |

## Editorial & Voice Changes

- Rewrote all 221 entries into **natural Hinglish** (Roman-script Hindi + English mixed organically within sentences, using Jayesh's actual WhatsApp abbreviations and rhythm: `u`, `ur`, `ik`, `idk`, `rn`, `cus`, `thn`, `wht`, `sm`, `smtg`, `yk`, `ofc`, `fr`, `btw`, `tbh`, `nhi`, `haa`, `toh`, `kya`, `kyu`/`kyun`, `kr`, `rhi`, `hai`/`h`, `m`, `hu`, `mt`, `bht`, `abhi`, `baadme`, `pehle`, `yrr`, `arre`, `acha`, `waise`, `bass`, `itta`, `kaise`, `kaha`).
- Preserved all original response IDs, ascending order, core comedic premises, nicknames (`Sleepyhead`, `Babyy`, `KittyCat`, `Wifey`, `Penguin`, `Princess`, `Malkin`, `My gurl`, `MyGuy`, `Husband`, `Kiddo`, `Lobster`), and inside jokes (Colaba garden, Chocolate Heaven, Naturals ice cream, Maggi, Ujash PR, sneaky calls, headphones, "I do like you... as a friend", "hehe", Mumbai, etc.).
- Removed stray category subtitle lines that were accidentally appended to the end of `R0050`, `R0060`, `R0070`, `R0110`, `R0120`, `R0130`, `R0140`, `R0150`, `R0160`, `R0170`, `R0180`, `R0190`, `R0200`, `R0210`, `R0220`, `R0230`, and `R0240` in the original source.

## Entries Flagged for Human Review

- **`R0019`** (`Ujash PR department` reference): Kept the "Ujash PR assignment" reference as-is; confirm whether "Ujash" is the exact intended spelling.
- **`R0024` & `R0124`** (`airtel` reference): Used "airtel" as a natural local telecom joke in place of generic "telecom department"; swap to your actual carrier if preferred.
- **`R0102`** (`5'10"`): Preserved height from the original source.

## JSON & Markdown Sync Verification

- `src/data/responses.json` was generated directly from `PRAPTI_EXE_Responses_Rewritten.md` via `node scripts/import-responses.mjs`.
- Every ID (`221` total) and exact `text` string in `src/data/responses.json` matches `PRAPTI_EXE_Responses_Rewritten.md` character-for-character, verified by `npm run validate:responses` and a direct Markdown-vs-JSON equality check.

## Language Consistency Audit (First-Person Pronouns)

- Audited all `520` responses in `PRAPTI_EXE_Responses_Rewritten.md` and `src/data/responses.json` (plus `PRAPTI_EXE_Responses_Ordered.md`, which had `0` occurrences).
- Corrected `85` entries containing standalone `m` used as a first-person pronoun:
  - Replaced with `main` in Hindi/Hinglish clause contexts (`R0001`–`R0248`, `R0372`, `R0379`, `R0391`).
  - Replaced with `I` / `I'm` in English clause contexts (`R0252`–`R0544`).
- Preserved `R0306` (`"M word"`, referring to "Marriage") untouched.
- Preserved all response IDs, ascending order, Hinglish structure, abbreviations (`u`, `ur`, `ik`, `idk`, `rn`, `cus`, etc.), emojis, and jokes.
