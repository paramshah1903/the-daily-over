import { BALLS_PER_OVER } from '../config'
import { ballSymbol } from '../lib/scoring'
import type { BallResult } from '../types'

interface Props {
  results: BallResult[]
  /** Index of the ball currently being bowled, highlighted. */
  current?: number
}

export function OverTracker({ results, current }: Props) {
  return (
    <ol className="over-tracker" aria-label="This over">
      {Array.from({ length: BALLS_PER_OVER }, (_, i) => {
        const r = results[i]
        const cls = r ? `ball ball-${r.outcome} ball-r${r.runs}` : i === current ? 'ball ball-current' : 'ball'
        return (
          <li key={i} className={cls} aria-label={r ? `Ball ${i + 1}: ${ballSymbol(r)}` : `Ball ${i + 1}`}>
            {r ? ballSymbol(r) : ''}
          </li>
        )
      })}
    </ol>
  )
}
