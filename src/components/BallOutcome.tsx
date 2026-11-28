import { useEffect } from 'react'
import { BALLS_PER_OVER } from '../config'
import { matchAnswer } from '../lib/match'
import { TIERS, TIER_ORDER } from '../lib/scoring'
import type { BallResult, Prompt } from '../types'

interface Props {
  prompt: Prompt
  result: BallResult
  ball: number
  onNext: () => void
}

function headline(r: BallResult): string {
  if (r.outcome === 'wicket') return 'OUT!'
  if (r.outcome === 'dot') return 'Dot ball'
  if (r.tier === 'six') return 'SIX!'
  if (r.tier === 'four') return 'FOUR!'
  return `${r.runs} run${r.runs > 1 ? 's' : ''}`
}

const VIBRATION: Partial<Record<string, number[]>> = { six: [40, 60, 40, 60, 80], four: [40, 60, 40], wicket: [250] }

export function BallOutcome({ prompt, result, ball, onNext }: Props) {
  const mood = result.tier ?? result.outcome

  useEffect(() => {
    const pattern = VIBRATION[mood]
    if (pattern) navigator.vibrate?.(pattern)
  }, [mood])

  const rarest = TIER_ORDER.find((t) => prompt.answers.some((a) => a.tier === t))!
  const gems = prompt.answers.filter((a) => a.tier === rarest).map((a) => a.name)
  const obvious = prompt.answers.filter((a) => a.tier === 'single').map((a) => a.name)
  // Only worth mentioning when the answer was a confirmed correction, not an exact alias.
  const corrected = result.outcome === 'runs' && matchAnswer(prompt, result.input).kind !== 'exact'

  return (
    <section className={`card outcome mood-${mood}`}>
      <p className="eyebrow">
        Ball {ball} of {BALLS_PER_OVER} · {prompt.category}
      </p>
      <h2 className="headline">{headline(result)}</h2>
      <p className="your-answer">
        {result.outcome === 'runs' && (
          <>
            <strong>{result.answer}</strong>
            <span className="muted">
              {TIERS[result.tier!].blurb}
              {corrected && ` · you typed “${result.input}”`}
            </span>
          </>
        )}
        {result.outcome === 'wicket' && (
          <>
            <strong>“{result.input}”</strong>
            <span className="muted">isn't a valid answer here.</span>
          </>
        )}
        {result.outcome === 'dot' && <span className="muted">Time ran out. Left alone outside off stump.</span>}
      </p>

      <div className="question-recap">{prompt.text}</div>
      <dl className="reveal">
        <div>
          <dt>Out of the ground ({TIERS[rarest].runs})</dt>
          <dd>{gems.join(', ')}</dd>
        </div>
        <div>
          <dt>Everyone said (1)</dt>
          <dd>{obvious.join(', ')}</dd>
        </div>
        <div>
          <dt>Valid answers</dt>
          <dd>{prompt.answers.length}</dd>
        </div>
      </dl>

      <button className="primary big" onClick={onNext} autoFocus>
        {ball < BALLS_PER_OVER ? 'Next ball →' : 'See your scorecard →'}
      </button>
    </section>
  )
}
