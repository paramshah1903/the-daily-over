import { STORAGE_PREFIX } from '../config'
import type { BallResult } from '../types'

export interface DayProgress {
  results: BallResult[]
  /** Index of a ball whose prompt has been shown but not yet answered. */
  pending?: number
}

export interface Stats {
  played: number
  best: number
  streak: number
  lastCompletedDay: number | null
}

const EMPTY_STATS: Stats = { played: 0, best: 0, streak: 0, lastCompletedDay: null }

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}:${key}`)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}:${key}`, JSON.stringify(value))
  } catch {
    // Storage full or disabled: the game still works, it just won't persist.
  }
}

export const loadDay = (day: number): DayProgress => read(`day:${day}`, { results: [] })
export const saveDay = (day: number, progress: DayProgress): void => write(`day:${day}`, progress)
export const loadStats = (): Stats => read('stats', EMPTY_STATS)

/** Idempotent: recording the same day twice changes nothing. */
export function recordCompletedOver(day: number, runs: number): Stats {
  const stats = loadStats()
  if (stats.lastCompletedDay === day) return stats
  const next: Stats = {
    played: stats.played + 1,
    best: Math.max(stats.best, runs),
    streak: stats.lastCompletedDay === day - 1 ? stats.streak + 1 : 1,
    lastCompletedDay: day,
  }
  write('stats', next)
  return next
}
