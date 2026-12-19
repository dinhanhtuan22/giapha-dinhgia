import { describe, expect, test } from 'bun:test'

import { familyMonth } from './familyMonth'

const member = {
  id: 'one', full_name: 'Đinh An',
  birth_year: 1980, birth_month: 12, birth_day: 3, is_deceased: false,
  death_year: null, death_month: null, death_day: null,
  death_lunar_year: null, death_lunar_month: null, death_lunar_day: null
}
const today = new Date(2026, 11, 19)

describe('family month calendar', () => {
  test('includes days earlier this month with the correct relative day', () => {
    const events = familyMonth([member], [], today, today, 'all', false)
    expect(events).toHaveLength(1)
    expect(events[0].daysUntil).toBe(-16)
  })
  test('supports navigation across years without mixing adjacent months', () => {
    const events = familyMonth([member], [], new Date(2029, 11, 1), today, 'birthday', false)
    expect(events[0].nextOccurrence.getFullYear()).toBe(2029)
    expect(familyMonth([member], [], new Date(2030, 0, 1), today, 'all', false)).toHaveLength(0)
  })
  test('does not show birthdays before birth', () => {
    expect(familyMonth([member], [], new Date(1979, 11, 1), today, 'all', false)).toHaveLength(0)
  })
  test('respects the deceased birthday switch and type filter', () => {
    const people = [{ ...member, is_deceased: true }]
    expect(familyMonth(people, [], today, today, 'all', false)).toHaveLength(0)
    expect(familyMonth(people, [], today, today, 'birthday', true)).toHaveLength(1)
    expect(familyMonth(people, [], today, today, 'custom_event', true)).toHaveLength(0)
  })
  test('preserves leap days and multiple members with the same name', () => {
    const leap = { ...member, birth_month: 2, birth_day: 29 }
    const events = familyMonth([leap, { ...leap, id: 'two' }], [], new Date(2028, 1, 1), today, 'all', false)
    expect(events).toHaveLength(2)
    expect(events[0].nextOccurrence.getDate()).toBe(29)
  })
})
