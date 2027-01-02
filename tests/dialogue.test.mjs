import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dialogue } from '../src/dialogue.ts'

test('Barney holds the setup, waits for it, then finishes the line', () => {
  assert.deepEqual(
    dialogue.map((line) => line.text),
    [
      'You watch, Ted, tonight is going to be legen—',
      'Wait for it…',
      'You watch, Ted, tonight is going to be legen—dary!',
    ],
  )
  assert.ok(dialogue.every((line) => line.speaker === 'Barney'))
  assert.ok(dialogue[1].duration >= 800)
})
