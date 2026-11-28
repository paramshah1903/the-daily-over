export type Tier = 'single' | 'two' | 'three' | 'four' | 'six'

export interface Answer {
  name: string
  aliases?: string[]
  tier: Tier
}

export interface Prompt {
  id: string
  text: string
  category: string
  /** Answers are people: a unique surname alone is accepted (e.g. "Kumble"). */
  people?: boolean
  /** Date the answer list was last verified, for lists that can still grow. */
  asOf?: string
  answers: Answer[]
}

export type Outcome = 'runs' | 'wicket' | 'dot'

export interface BallResult {
  promptId: string
  input: string
  outcome: Outcome
  runs: number
  answer?: string
  tier?: Tier
}
