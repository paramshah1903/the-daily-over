import { describe, expect, it } from 'vitest'
import { PROMPTS } from '../data/prompts'
import type { Prompt } from '../types'
import { dayNumber, daysBeforeRepeat, promptsForDay } from './daily'
import { exactKeys, matchAnswer } from './match'
import { playBall, totals } from './scoring'
import { shareText } from './share'

const byId = (id: string) => PROMPTS.find((p) => p.id === id)!

const exact = (p: Prompt, input: string) => {
  const m = matchAnswer(p, input)
  return m.kind === 'exact' ? m.answer.name : null
}
const suggested = (p: Prompt, input: string) => {
  const m = matchAnswer(p, input)
  return m.kind === 'suggest' ? m.answers.map((a) => a.name) : []
}

describe('matchAnswer', () => {
  const captains = byId('odi-wc-winning-captains')
  const fielding = byId('fielding-positions')
  const triple = byId('test-350-plus')

  it('accepts names and aliases ignoring case, spaces and punctuation', () => {
    expect(exact(captains, 'ms dhoni')).toBe('MS Dhoni')
    expect(exact(captains, 'M.S. DHONI')).toBe('MS Dhoni')
    expect(exact(captains, 'Punter')).toBe('Ricky Ponting')
    expect(exact(fielding, 'mid off')).toBe('Mid-off')
    expect(exact(fielding, 'silly mid on')).toBe('Silly mid-on')
  })

  it('accepts a correctly spelt unique surname for people prompts', () => {
    expect(exact(captains, 'Border')).toBe('Allan Border')
    expect(exact(triple, 'jayawardene')).toBe('Mahela Jayawardene')
  })

  it('does not apply surname shortcuts to non-people prompts', () => {
    expect(exact(fielding, 'leg')).toBeNull()
  })

  it('suggests the intended player for misspelt names, to be confirmed', () => {
    expect(suggested(triple, 'jaywardhane')).toEqual(['Mahela Jayawardene'])
    expect(suggested(triple, 'Mahela Jaywardhane')).toEqual(['Mahela Jayawardene'])
    expect(suggested(triple, 'mahela')).toEqual(['Mahela Jayawardene'])
    expect(suggested(triple, 'Hyden')).toEqual(['Matthew Hayden'])
    expect(suggested(captains, 'Ranatunge')).toEqual(['Arjuna Ranatunga'])
    expect(suggested(captains, 'Ponteng')).toEqual(['Ricky Ponting'])
    expect(suggested(byId('ten-wickets-test-innings'), 'kumbley')).toEqual(['Anil Kumble'])
    expect(suggested(byId('odi-wc-final-venues'), 'wankede')).toEqual(['Wankhede Stadium'])
  })

  it('includes fact-checked answers', () => {
    const sixes = byId('six-sixes-in-an-over')
    expect(exact(sixes, 'Ravi Shastri')).toBe('Ravi Shastri')
    expect(exact(sixes, 'shastri')).toBe('Ravi Shastri')
    expect(exact(triple, 'Mulder')).toBe('Wiaan Mulder')
    // "Singh" is shared by two answers, so the player is asked which one they meant.
    expect(suggested(sixes, 'Singh').sort()).toEqual(['Dipendra Singh Airee', 'Yuvraj Singh'])
  })

  it('offers both when a typo sits between two answers', () => {
    expect(suggested(fielding, 'mid of')).toContain('Mid-off')
  })

  it('rejects answers that are nowhere close', () => {
    expect(matchAnswer(captains, 'Virat Kohli').kind).toBe('none')
    expect(matchAnswer(captains, '').kind).toBe('none')
    expect(matchAnswer(triple, 'ab').kind).toBe('none')
  })
})

describe('playBall', () => {
  const prompt = byId('odi-wc-winning-teams')
  const answer = (name: string) => prompt.answers.find((a) => a.name === name)!

  it('scores runs by tier', () => {
    expect(playBall(prompt, 'India', answer('India'))).toMatchObject({ outcome: 'runs', runs: 1 })
    expect(playBall(prompt, 'Shri Lanka', answer('Sri Lanka'))).toMatchObject({ outcome: 'runs', runs: 6 })
  })

  it('treats a missed shot as a wicket and no answer as a dot', () => {
    expect(playBall(prompt, 'Kenya', null)).toMatchObject({ outcome: 'wicket', runs: 0 })
    expect(playBall(prompt, '   ', null)).toMatchObject({ outcome: 'dot', runs: 0 })
  })

  it('totals runs and wickets', () => {
    const r = [
      playBall(prompt, 'Sri Lanka', answer('Sri Lanka')),
      playBall(prompt, 'Kenya', null),
      playBall(prompt, 'England', answer('England')),
    ]
    expect(totals(r)).toEqual({ runs: 8, wickets: 1 })
    expect(shareText(5, r, 'https://example.com')).toContain('🏏 8/1\n6️⃣ 🔴 2️⃣')
  })
})

describe('daily selection', () => {
  it('numbers days from launch in local time', () => {
    expect(dayNumber(new Date(2026, 10, 28, 23, 59))).toBe(1)
    expect(dayNumber(new Date(2026, 10, 29, 0, 1))).toBe(2)
    expect(dayNumber(new Date(2027, 0, 1))).toBe(35)
  })

  it('gives everyone the same six distinct prompts for a day', () => {
    const a = promptsForDay(42)
    expect(a.map((p) => p.id)).toEqual(promptsForDay(42).map((p) => p.id))
    expect(new Set(a.map((p) => p.id)).size).toBe(6)
  })

  it('never repeats a prompt until the bank is used up', () => {
    const days = daysBeforeRepeat()
    const seen = Array.from({ length: days }, (_, d) => promptsForDay(d + 1)).flat().map((p) => p.id)
    expect(new Set(seen).size).toBe(days * 6)
  })

  it('starts a fresh shuffle each cycle', () => {
    const days = daysBeforeRepeat()
    expect(promptsForDay(days + 1).map((p) => p.id)).not.toEqual(promptsForDay(1).map((p) => p.id))
    expect(promptsForDay(days * 2 + 1)).toHaveLength(6)
  })

  it('keeps each over varied across categories', () => {
    for (let d = 1; d <= daysBeforeRepeat(); d++) {
      const counts = new Map<string, number>()
      for (const p of promptsForDay(d)) counts.set(p.category, (counts.get(p.category) ?? 0) + 1)
      // The rule can only be broken when the leftover pool has no other category left.
      expect(Math.max(...counts.values())).toBeLessThanOrEqual(3)
    }
  })
})

describe('prompt bank', () => {
  it('has unique ids and enough prompts for an over', () => {
    expect(new Set(PROMPTS.map((p) => p.id)).size).toBe(PROMPTS.length)
    expect(PROMPTS.length).toBeGreaterThanOrEqual(6)
  })

  it.each(PROMPTS.map((p): [string, Prompt] => [p.id, p]))('%s has no ambiguous answer keys', (_, prompt) => {
    const owner = new Map<string, string>()
    for (const { key, answer } of exactKeys(prompt)) {
      expect(owner.get(key) ?? answer.name, `"${key}" maps to two answers`).toBe(answer.name)
      owner.set(key, answer.name)
    }
  })

  it.each(PROMPTS.map((p): [string, Prompt] => [p.id, p]))('%s has an obvious and a gem answer', (_, prompt) => {
    expect(prompt.answers.some((a) => a.tier === 'single')).toBe(true)
    expect(prompt.answers.some((a) => a.tier === 'six')).toBe(true)
  })
})
