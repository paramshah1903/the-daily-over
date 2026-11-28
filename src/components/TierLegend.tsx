import { TIER_ORDER, TIERS } from '../lib/scoring'

export function TierLegend() {
  return (
    <ul className="tier-legend">
      {TIER_ORDER.map((t) => (
        <li key={t}>
          <span className={`ball ball-runs ball-r${TIERS[t].runs}`}>{TIERS[t].runs}</span>
          <span>
            <strong>{TIERS[t].label}</strong>
            <span className="muted">{TIERS[t].blurb}</span>
          </span>
        </li>
      ))}
      <li>
        <span className="ball ball-wicket">W</span>
        <span>
          <strong>Wicket</strong>
          <span className="muted">Not a valid answer</span>
        </span>
      </li>
      <li>
        <span className="ball ball-dot">•</span>
        <span>
          <strong>Dot ball</strong>
          <span className="muted">Clock ran out</span>
        </span>
      </li>
    </ul>
  )
}
