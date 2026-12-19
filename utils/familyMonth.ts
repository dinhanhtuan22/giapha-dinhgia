import {
  computeEvents,
  daysBetween,
  type EventType,
  filterVisibleEvents
} from './eventHelpers'

// Calculate relative to the start of the requested month so earlier days and
// recurrences outside the dashboard's rolling window are included as well.
export function familyMonth(
  persons: Parameters<typeof computeEvents>[0],
  customEvents: Parameters<typeof computeEvents>[1],
  month: Date,
  today: Date,
  filter: EventType | 'all' | 'past',
  showDeceasedBirthdays: boolean
) {
  const year = month.getFullYear()
  const index = month.getMonth()
  const first = new Date(year, index, 1)
  const events = computeEvents(persons, customEvents, first)
  return filterVisibleEvents(events, { showDeceasedBirthdays })
    .filter(event => event.nextOccurrence.getFullYear() === year
      && event.nextOccurrence.getMonth() === index
      && (filter === 'all' || event.type === filter)
      && !(event.type === 'birthday' && event.originYear && event.originYear > year))
    .map(event => ({ ...event, daysUntil: daysBetween(today, event.nextOccurrence) }))
}
