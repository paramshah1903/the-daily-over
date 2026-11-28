import { APP_NAME } from '../config'
import type { BallResult } from '../types'
import { totals } from './scoring'

const EMOJI: Record<number, string> = { 1: '1️⃣', 2: '2️⃣', 3: '3️⃣', 4: '4️⃣', 6: '6️⃣' }

export function shareText(day: number, results: BallResult[], url: string): string {
  const { runs, wickets } = totals(results)
  const balls = results
    .map((r) => (r.outcome === 'wicket' ? '🔴' : r.outcome === 'dot' ? '⚪' : EMOJI[r.runs]))
    .join(' ')
  return `${APP_NAME} #${day}\n🏏 ${runs}/${wickets}\n${balls}\n${url}`
}
