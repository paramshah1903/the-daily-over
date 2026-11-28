# The Daily Over

A daily cricket trivia game inspired by Krillion. Six balls (prompts) a day; each has many
correct answers, and rarer answers score more runs.

| Answer rarity | Runs |
|---|---|
| Everyone's first thought | 1 |
| Solid | 2 |
| Uncommon | 3 |
| Deep cut | 4 |
| The gem | 6 |

Wrong answer = wicket. No answer in 25s = dot ball. Perfect over = 36.

## Develop

```sh
npm install
npm run dev     # http://localhost:5173
npm test        # logic + prompt-bank validation
npm run build
```

## Layout

- `src/config.ts` – name, timings, launch date
- `src/data/prompts.ts` – the prompt bank (answers, aliases, tiers)
- `src/lib/` – matching, scoring, daily selection, storage, share text
- `src/components/` – intro, ball, outcome and summary screens

## Adding prompts

Add an entry to `src/data/prompts.ts`. List **every** valid answer, since anything unlisted is
given out. Set `people: true` to accept unique surnames, and `asOf` for lists that can still
grow. `npm test` checks for ambiguous aliases and that each prompt has a 1-run and a 6-run answer.
