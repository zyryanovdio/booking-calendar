import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getMonthMatrix, dateKey, takenTimes, isTaken } from './calendar.mjs'

test('six full Monday-first weeks, including February 29', () => {
  const days = getMonthMatrix(2024, 1)
  assert.equal(days.length, 42)
  assert.equal(dateKey(days[0].date), '2024-01-29')
  assert.equal(dateKey(days.at(-1).date), '2024-03-10')
  assert.equal(days.filter(day => day.currentMonth).length, 29)
})

test('calendar dates stay contiguous across changes of year and local time', () => {
  for (let month = 0; month < 12; month++) {
    const days = getMonthMatrix(2025, month)
    assert.equal(days[0].date.getDay(), 1)
    assert.equal(new Set(days.map(d => dateKey(d.date))).size, 42)
    for (const [i, {date}] of days.entries()) assert.equal(date.getDay(), (i + 1) % 7)
  }
})

test('cancelled slots can be booked again', () => {
  const reservations = [
    {dateKey:'2025-05-30', time:'10:00', status:'pending'},
    {dateKey:'2025-05-30', time:'12:00', status:'cancelled'},
    {dateKey:'2025-05-31', time:'12:00', status:'confirmed'},
  ]
  assert.deepEqual(takenTimes(reservations, '2025-05-30'), ['10:00'])
  assert.equal(isTaken(reservations, '2025-05-30', '12:00'), false)
})
