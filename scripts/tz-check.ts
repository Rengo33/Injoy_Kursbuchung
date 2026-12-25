import assert from 'node:assert'
import { parseBerlinWallClock as p } from '../lib/datum'
assert.equal(p('2026-10-13T09:00:00+01:00').toISOString(), '2026-10-13T07:00:00.000Z') // Sommerzeit
assert.equal(p('2026-12-01T09:00:00+01:00').toISOString(), '2026-12-01T08:00:00.000Z') // Winterzeit
assert.equal(p('2026-03-29T10:00:00+01:00').toISOString(), '2026-03-29T08:00:00.000Z') // Tag der Umstellung
assert.equal(p('2026-10-25T10:00:00+01:00').toISOString(), '2026-10-25T09:00:00.000Z')
console.log('ok')
