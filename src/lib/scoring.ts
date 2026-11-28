import { BALLS_PER_OVER } from '../config'
import type { Answer, BallResult, Prompt, Tier } from '../types'

export const TIERS: Record<Tier, { runs: number; label: string; blurb: string }> = {
  single: { runs: 1, label: 'Single', blurb: "Everyone's first thought" },
  two: { runs: 2, label: 'Two', blurb: 'Solid answer' },
  three: { runs: 3, label: 'Three', blurb: 'Getting uncommon' },
  four: { runs: 4, label: 'FOUR', blurb: 'A proper deep cut' },
  six: { runs: 6, label: 'SIX', blurb: 'Out of the ground' },
}

export const TIER_ORDER: Tier[] = ['six', 'four', 'three', 'two', 'single']
export const MAX_RUNS = BALLS_PER_OVER * TIERS.six.runs

/**
 * Score a delivery. `answer` is what the input resolved to (directly, or after the player
 * confirmed a suggestion); null means the shot was played and missed.
 */
export function playBall(prompt: Prompt, input: string, answer: Answer | null): BallResult {
  const trimmed = input.trim()
  if (!trimmed) return { promptId: prompt.id, input: '', outcome: 'dot', runs: 0 }
  if (!answer) return { promptId: prompt.id, input: trimmed, outcome: 'wicket', runs: 0 }
  return {
    promptId: prompt.id,
    input: trimmed,
    outcome: 'runs',
    runs: TIERS[answer.tier].runs,
    answer: answer.name,
    tier: answer.tier,
  }
}

export function totals(results: BallResult[]): { runs: number; wickets: number } {
  return {
    runs: results.reduce((sum, r) => sum + r.runs, 0),
    wickets: results.filter((r) => r.outcome === 'wicket').length,
  }
}

export function ballSymbol(r: BallResult): string {
  if (r.outcome === 'wicket') return 'W'
  if (r.outcome === 'dot') return '•'
  return String(r.runs)
}

export function verdict(runs: number): string {
  if (runs >= MAX_RUNS) return 'Six sixes! Yuvraj would be proud.'
  if (runs >= 28) return 'Carnage. The bowler wants to go home.'
  if (runs >= 20) return 'Expensive over. The captain has words with the bowler.'
  if (runs >= 12) return 'Decent over. Kept the scoreboard ticking.'
  if (runs >= 6) return 'Tight bowling. You kept finding the fielders.'
  return 'Nearly a maiden. Tomorrow is another day.'
}
