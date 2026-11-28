import { BALLS_PER_OVER, LAUNCH_DATE } from '../config'
import { PROMPTS } from '../data/prompts'
import type { Prompt } from '../types'

const DAY_MS = 86_400_000

/** Puzzle number for a date (1 on launch day), based on the local calendar date. */
export function dayNumber(date: Date = new Date()): number {
  const start = Date.UTC(LAUNCH_DATE.getFullYear(), LAUNCH_DATE.getMonth(), LAUNCH_DATE.getDate())
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.max(1, Math.floor((today - start) / DAY_MS) + 1)
}

export function msUntilNextDay(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return next.getTime() - now.getTime()
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const MAX_PER_CATEGORY = 2

/**
 * Deal the whole bank into overs for one cycle: every prompt is used once before any
 * repeats, and no over gets more than MAX_PER_CATEGORY prompts from one category.
 */
function dealCycle(cycle: number, bank: Prompt[], count: number): Prompt[][] {
  const rand = mulberry32(Math.imul(cycle + 1, 2654435761))
  const pool = [...bank].sort((a, b) => a.id.localeCompare(b.id))
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const overs: Prompt[][] = []
  for (let d = 0; d < Math.floor(bank.length / count); d++) {
    const over: Prompt[] = []
    while (over.length < count) {
      const perCategory = (c: string) => over.filter((p) => p.category === c).length
      const i = pool.findIndex((p) => perCategory(p.category) < MAX_PER_CATEGORY)
      over.push(...pool.splice(Math.max(i, 0), 1))
    }
    overs.push(over)
  }
  return overs
}

/** Same day, same over, for every player. */
export function promptsForDay(day: number, bank: Prompt[] = PROMPTS, count = BALLS_PER_OVER): Prompt[] {
  if (bank.length < count) throw new Error(`Need at least ${count} prompts, have ${bank.length}`)
  const daysPerCycle = Math.floor(bank.length / count)
  const index = Math.max(0, day - 1)
  return dealCycle(Math.floor(index / daysPerCycle), bank, count)[index % daysPerCycle]
}

/** How many days the bank lasts before any prompt repeats. */
export const daysBeforeRepeat = (bank: Prompt[] = PROMPTS, count = BALLS_PER_OVER) => Math.floor(bank.length / count)
