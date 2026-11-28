import { useEffect, useRef, useState } from 'react'
import { ANSWER_MS, BALLS_PER_OVER, REVEAL_MS } from '../config'
import { matchAnswer } from '../lib/match'
import type { Answer, Prompt } from '../types'

interface Props {
  prompt: Prompt
  ball: number
  onSubmit: (input: string, answer: Answer | null) => void
}

/**
 * One delivery: a read-only reveal, then the answer clock. A close-but-not-exact answer
 * asks the player to confirm what they meant; the clock keeps running while they decide.
 * Remount (via `key`) per ball.
 */
export function BallScreen({ prompt, ball, onSubmit }: Props) {
  const [startedAt] = useState(() => Date.now())
  const [now, setNow] = useState(startedAt)
  const [input, setInput] = useState('')
  const [suggestions, setSuggestions] = useState<Answer[] | null>(null)
  const submitted = useRef(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const clockStart = startedAt + REVEAL_MS
  const deadline = clockStart + ANSWER_MS
  const revealing = now < clockStart
  const remaining = Math.max(0, deadline - now)
  const seconds = Math.ceil(remaining / 1000)

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!revealing) inputRef.current?.focus()
  }, [revealing])

  const finish = (value: string, answer: Answer | null) => {
    if (submitted.current) return
    submitted.current = true
    onSubmit(value, answer)
  }

  const playShot = () => {
    const match = matchAnswer(prompt, input)
    if (match.kind === 'exact') finish(input, match.answer)
    else if (match.kind === 'suggest') setSuggestions(match.answers)
    else finish(input, null)
  }

  // Out of time: an exact answer still counts; anything unconfirmed is a dot ball.
  useEffect(() => {
    if (remaining > 0) return
    const match = matchAnswer(prompt, input)
    if (match.kind === 'exact') finish(input, match.answer)
    else finish('', null)
  })

  return (
    <section className="card ball-screen">
      <div className="ball-meta">
        <span className="pill">
          Ball {ball} of {BALLS_PER_OVER}
        </span>
        <span className="category">{prompt.category}</span>
      </div>

      <h2 className="prompt">{prompt.text}</h2>

      {revealing ? (
        <div className="run-up">
          <span className="run-up-count" key={Math.ceil((clockStart - now) / 1000)}>
            {Math.ceil((clockStart - now) / 1000)}
          </span>
          <span>Bowler running in…</span>
        </div>
      ) : (
        <div className={`timer${seconds <= 5 ? ' timer-low' : ''}`} aria-label={`${seconds} seconds left`}>
          <div className="timer-bar" style={{ width: `${(remaining / ANSWER_MS) * 100}%` }} />
          <span>{seconds}s</span>
        </div>
      )}

      {suggestions ? (
        <div className="confirm">
          <p className="confirm-title">
            Did you mean{suggestions.length > 1 ? ' one of these' : ''}?
          </p>
          <div className="confirm-options">
            {suggestions.map((a, i) => (
              <button
                key={a.name}
                className={i === 0 ? 'primary' : 'secondary'}
                autoFocus={i === 0}
                onClick={() => finish(input, a)}
              >
                ✓ {a.name}
              </button>
            ))}
          </div>
          <button className="ghost" onClick={() => finish(input, null)}>
            No, I meant “{input.trim()}”
          </button>
        </div>
      ) : (
        <form
          className="answer-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (input.trim()) playShot()
          }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={revealing}
            placeholder={revealing ? 'Wait for it…' : 'Type your answer'}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="words"
            spellCheck={false}
            enterKeyHint="go"
            aria-label="Your answer"
          />
          <button className="primary" type="submit" disabled={revealing || !input.trim()}>
            Play shot
          </button>
        </form>
      )}
    </section>
  )
}
