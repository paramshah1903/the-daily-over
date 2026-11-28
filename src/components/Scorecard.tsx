import { BALLS_PER_OVER } from '../config'
import { TIERS, ballSymbol } from '../lib/scoring'
import type { BallResult, Prompt } from '../types'

interface Props {
  prompts: Prompt[]
  results: BallResult[]
  /** Ball currently being bowled; its prompt stays hidden here. */
  current?: number
}

function detail(r: BallResult): string {
  if (r.outcome === 'runs') return `${r.answer} · ${TIERS[r.tier!].label}`
  if (r.outcome === 'wicket') return `“${r.input}” · out`
  return 'No shot offered'
}

export function Scorecard({ prompts, results, current }: Props) {
  return (
    <section className="panel scorecard">
      <h3>Scorecard</h3>
      <ol>
        {Array.from({ length: BALLS_PER_OVER }, (_, i) => {
          const r = results[i]
          return (
            <li key={i} className={r ? 'played' : i === current ? 'on-strike' : 'to-come'}>
              <span className={r ? `ball ball-${r.outcome} ball-r${r.runs}` : 'ball ball-empty'}>
                {r ? ballSymbol(r) : `0.${i + 1}`}
              </span>
              <span className="scorecard-text">
                {r ? (
                  <>
                    <span className="scorecard-prompt">{prompts[i]?.text}</span>
                    <span className="scorecard-detail">{detail(r)}</span>
                  </>
                ) : (
                  <span className="scorecard-detail">{i === current ? 'On strike…' : 'Yet to face'}</span>
                )}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
