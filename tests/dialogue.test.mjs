import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dialogue } from '../src/dialogue.ts'

test('Barney holds the setup briefly and finishes it before Ted replies', () => {
  const [setup, beat, finish, reply] = dialogue
  assert.equal(setup.text, 'You watch, Ted, tonight is going to be legen—')
  assert.equal(beat.text, setup.text)
  assert.ok(beat.pause && beat.duration > 0 && beat.duration < 500)
  assert.equal(finish.text, setup.text + 'dary!')
  assert.deepEqual(
    dialogue.map((line) => line.speaker),
    ['Barney', 'Barney', 'Barney', 'Ted'],
  )
  assert.equal(reply.text, "Barney can we just go inside Brandon's Pub now?")
})
