import { useState } from 'react'
import { BallOutcome } from './components/BallOutcome'
import { BallScreen } from './components/BallScreen'
import { IntroScreen } from './components/IntroScreen'
import { OverTracker } from './components/OverTracker'
import { Scorecard } from './components/Scorecard'
import { SummaryScreen } from './components/SummaryScreen'
import { TierLegend } from './components/TierLegend'
import { APP_NAME, BALLS_PER_OVER } from './config'
import { dayNumber, promptsForDay } from './lib/daily'
import { playBall, totals } from './lib/scoring'
import { loadDay, loadStats, recordCompletedOver, saveDay } from './lib/storage'
import type { Answer, BallResult, Prompt } from './types'

type Screen = 'intro' | 'ball' | 'outcome' | 'summary'

/**
 * Load today's progress. A ball whose prompt was shown but never answered (the page was
 * reloaded mid-delivery) counts as a dot, so refreshing can't buy extra thinking time.
 */
function restoreProgress(day: number, prompts: Prompt[]): BallResult[] {
  const { results, pending } = loadDay(day)
  if (pending === undefined || pending !== results.length || pending >= prompts.length) return results
  const next = [...results, playBall(prompts[pending], '', null)]
  saveDay(day, { results: next })
  return next
}

export default function App() {
  const [day] = useState(() => dayNumber())
  const [prompts] = useState(() => promptsForDay(day))
  const [results, setResults] = useState(() => restoreProgress(day, prompts))
  const [stats, setStats] = useState(() =>
    results.length >= BALLS_PER_OVER ? recordCompletedOver(day, totals(results).runs) : loadStats(),
  )
  const [screen, setScreen] = useState<Screen>(results.length >= BALLS_PER_OVER ? 'summary' : 'intro')

  const ball = results.length

  const startBall = () => {
    saveDay(day, { results, pending: ball })
    setScreen('ball')
  }

  const submit = (input: string, answer: Answer | null) => {
    const next = [...results, playBall(prompts[ball], input, answer)]
    setResults(next)
    saveDay(day, { results: next })
    if (next.length >= BALLS_PER_OVER) setStats(recordCompletedOver(day, totals(next).runs))
    setScreen('outcome')
  }

  const { runs, wickets } = totals(results)

  return (
    <div className={`app screen-${screen}`}>
      <header className="scoreboard">
        <div className="scoreboard-inner">
          <div className="brand">
            <span className="logo-ball" aria-hidden="true" />
            <h1>{APP_NAME}</h1>
          </div>
          <div className="board">
            <div className="board-cell">
              <span className="board-label">Over</span>
              <span className="board-value">#{day}</span>
            </div>
            <div className="board-cell board-score">
              <span className="board-label">Score</span>
              <span className="board-value">
                {runs}/{wickets}
              </span>
            </div>
            <div className="board-cell board-balls">
              <OverTracker results={results} current={screen === 'ball' ? ball : undefined} />
            </div>
          </div>
        </div>
      </header>

      <div className="layout">
        <main className="stage">
          {screen === 'intro' && <IntroScreen day={day} ballsPlayed={ball} onStart={startBall} />}
          {screen === 'ball' && <BallScreen key={ball} prompt={prompts[ball]} ball={ball + 1} onSubmit={submit} />}
          {screen === 'outcome' && (
            <BallOutcome
              prompt={prompts[ball - 1]}
              result={results[ball - 1]}
              ball={ball}
              onNext={() => (ball >= BALLS_PER_OVER ? setScreen('summary') : startBall())}
            />
          )}
          {screen === 'summary' && <SummaryScreen day={day} results={results} stats={stats} />}
        </main>

        <aside className="sidebar">
          <Scorecard prompts={prompts} results={results} current={screen === 'ball' ? ball : undefined} />
          <section className="panel">
            <h3>Run values</h3>
            <TierLegend />
          </section>
        </aside>
      </div>

      <footer className="footer">A new over every day at midnight · Inspired by Krillion</footer>
    </div>
  )
}
