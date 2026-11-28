import { ANSWER_MS, BALLS_PER_OVER, REVEAL_MS } from '../config'

interface Props {
  day: number
  ballsPlayed: number
  onStart: () => void
}

export function IntroScreen({ day, ballsPlayed, onStart }: Props) {
  return (
    <section className="card intro">
      <div className="hero-ball" aria-hidden="true" />
      <p className="eyebrow">Over #{day}</p>
      <h2 className="intro-title">
        {BALLS_PER_OVER} balls. One over.
        <br />
        Find the gaps.
      </h2>
      <p className="intro-lede">
        Every ball is a cricket question with lots of right answers. The obvious ones get you a single. The obscure
        ones clear the ropes.
      </p>

      <ol className="steps">
        <li>
          <span className="step-icon">👀</span>
          <strong>{REVEAL_MS / 1000}s</strong> to read the question
        </li>
        <li>
          <span className="step-icon">⏱️</span>
          <strong>{ANSWER_MS / 1000}s</strong> to type one answer
        </li>
        <li>
          <span className="step-icon">🏏</span>
          <strong>Rarer</strong> answers score more runs
        </li>
      </ol>

      <p className="fineprint">
        Not sure of the spelling? Type it how it sounds and we'll ask what you meant. A wrong answer is a wicket; one
        over a day, no second innings.
      </p>

      <button className="primary big" onClick={onStart} autoFocus>
        {ballsPlayed > 0 ? `Resume from ball ${ballsPlayed + 1}` : 'Take guard'}
      </button>
    </section>
  )
}
