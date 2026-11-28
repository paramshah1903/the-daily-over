import { useEffect, useState } from 'react'
import { msUntilNextDay } from '../lib/daily'
import { MAX_RUNS, totals, verdict } from '../lib/scoring'
import { shareText } from '../lib/share'
import type { Stats } from '../lib/storage'
import type { BallResult } from '../types'
import { OverTracker } from './OverTracker'

interface Props {
  day: number
  results: BallResult[]
  stats: Stats
}

function formatCountdown(ms: number): string {
  const s = Math.floor(ms / 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
}

export function SummaryScreen({ day, results, stats }: Props) {
  const { runs, wickets } = totals(results)
  const [copied, setCopied] = useState(false)
  const [countdown, setCountdown] = useState(msUntilNextDay)

  useEffect(() => {
    const id = setInterval(() => setCountdown(msUntilNextDay()), 1000)
    return () => clearInterval(id)
  }, [])

  const share = async () => {
    const text = shareText(day, results, location.origin)
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ text })
        return
      }
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      // User cancelled the share sheet, or clipboard is blocked.
    }
  }

  return (
    <section className="card summary">
      <p className="eyebrow">Over #{day} · Innings complete</p>
      <p className="score">
        {runs}
        <span className="score-wkts">/{wickets}</span>
      </p>
      <div className="score-meter" aria-label={`${runs} of a possible ${MAX_RUNS}`}>
        <div style={{ width: `${(runs / MAX_RUNS) * 100}%` }} />
      </div>
      <p className="muted">out of a possible {MAX_RUNS}</p>
      <OverTracker results={results} />
      <p className="verdict">{verdict(runs)}</p>

      <button className="primary big" onClick={share}>
        {copied ? '✓ Copied! Paste it anywhere' : 'Share your over'}
      </button>

      <dl className="stats">
        <div>
          <dt>Played</dt>
          <dd>{stats.played}</dd>
        </div>
        <div>
          <dt>Best</dt>
          <dd>{stats.best}</dd>
        </div>
        <div>
          <dt>Streak</dt>
          <dd>{stats.streak}</dd>
        </div>
      </dl>
      <p className="next-over">
        Next over in <strong>{formatCountdown(countdown)}</strong>
      </p>
      {import.meta.env.DEV && (
        <button
          className="ghost"
          onClick={() => {
            localStorage.clear()
            location.reload()
          }}
        >
          Replay today's over (dev only)
        </button>
      )}
    </section>
  )
}
