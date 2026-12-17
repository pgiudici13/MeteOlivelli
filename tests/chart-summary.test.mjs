import assert from 'node:assert/strict'
import test from 'node:test'
import { summarizeChart } from '../src/chart-summary.ts'

const point = (time, value) => ({ id: String(time), time, value, label: '', source: 'live' })

test('statistiche assenti quando non esistono osservazioni', () => {
  assert.equal(summarizeChart([]), null)
})

test('media dei singoli campioni e variazione cronologica', () => {
  assert.deepEqual(summarizeChart([point(20, 20), point(10, 10)]), {
    minimum: 10, maximum: 20, average: 15, change: 10, samples: 2,
  })
})

test('una sola osservazione non produce una variazione fittizia', () => {
  assert.equal(summarizeChart([point(10, 12)])?.change, null)
})
