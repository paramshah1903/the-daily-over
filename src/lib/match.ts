import type { Answer, Prompt } from '../types'

export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '')
}

/**
 * Collapse spelling variants that sound alike, so "Jaywardhane" lands near "Jayawardene"
 * and "Wankede" near "Wankhede". Only used for suggestions, never for exact matches.
 */
export function phonetic(s: string): string {
  return normalize(s)
    .replace(/ph/g, 'f')
    .replace(/ck/g, 'k')
    .replace(/q/g, 'k')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/c/g, 'k')
    .replace(/([bdgjkpst])h/g, '$1')
    .replace(/w/g, 'v')
    .replace(/z/g, 's')
    .replace(/ee|ea|ie/g, 'i')
    .replace(/oo|ou/g, 'u')
    .replace(/y/g, 'i')
    .replace(/(.)\1+/g, '$1')
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
    }
    prev = cur
  }
  return prev[b.length]
}

/** Edits tolerated before two (phonetic) strings stop being "close". */
function tolerance(length: number): number {
  if (length <= 3) return 0
  if (length <= 5) return 1
  return Math.floor(length * 0.3)
}

const tokens = (name: string) => name.split(/[\s-]+/).filter(Boolean)

export interface Candidate {
  key: string
  answer: Answer
}

/** Keys that score immediately: names, aliases, and (for people) a surname nobody else shares. */
export function exactKeys(prompt: Prompt): Candidate[] {
  const out: Candidate[] = []
  for (const answer of prompt.answers) {
    for (const text of [answer.name, ...(answer.aliases ?? [])]) {
      out.push({ key: normalize(text), answer })
    }
  }
  if (prompt.people) {
    const counts = new Map<string, number>()
    for (const a of prompt.answers) {
      for (const t of new Set(tokens(a.name).map(normalize))) counts.set(t, (counts.get(t) ?? 0) + 1)
    }
    for (const a of prompt.answers) {
      const surname = normalize(tokens(a.name).at(-1) ?? '')
      if (surname.length >= 3 && counts.get(surname) === 1 && !out.some((c) => c.key === surname)) {
        out.push({ key: surname, answer: a })
      }
    }
  }
  return out
}

/** Everything a misspelling may be compared against, including every part of a person's name. */
function fuzzyTexts(prompt: Prompt, answer: Answer): string[] {
  const texts = [answer.name, ...(answer.aliases ?? [])]
  if (prompt.people) texts.push(...tokens(answer.name).filter((t) => normalize(t).length >= 3))
  return texts
}

export type MatchResult =
  | { kind: 'exact'; answer: Answer }
  | { kind: 'suggest'; answers: Answer[] }
  | { kind: 'none' }

const MAX_SUGGESTIONS = 2

export function matchAnswer(prompt: Prompt, input: string): MatchResult {
  const key = normalize(input)
  if (!key) return { kind: 'none' }

  const exact = exactKeys(prompt).find((c) => c.key === key)
  if (exact) return { kind: 'exact', answer: exact.answer }
  if (key.length < 3) return { kind: 'none' }

  const sound = phonetic(input)
  const scored: { answer: Answer; distance: number }[] = []
  for (const answer of prompt.answers) {
    let best = Infinity
    for (const text of fuzzyTexts(prompt, answer)) {
      const target = phonetic(text)
      const distance = levenshtein(sound, target)
      if (distance <= tolerance(Math.max(sound.length, target.length))) best = Math.min(best, distance)
    }
    if (best < Infinity) scored.push({ answer, distance: best })
  }
  if (!scored.length) return { kind: 'none' }

  scored.sort((a, b) => a.distance - b.distance)
  const answers = scored
    .filter((s) => s.distance <= scored[0].distance + 1)
    .slice(0, MAX_SUGGESTIONS)
    .map((s) => s.answer)
  return { kind: 'suggest', answers }
}
