const MONATE = [
  'Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
  'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember',
]

const MONATE_KURZ = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']

export function formatDatum(d: Date): string {
  return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`
}

export function parseDatum(s: string): Date | null {
  const parts = s.split('.')
  if (parts.length !== 3) return null
  const [d, m, y] = parts.map(Number)
  if (!d || !m || !y) return null
  return new Date(y, m - 1, d)
}

export function sameDay(a: Date, b: Date): boolean {
  return a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function isPastDay(d: Date, today: Date = new Date()): boolean {
  return startOfDay(d) < startOfDay(today)
}

export function mondayOf(d: Date): Date {
  const date = startOfDay(d)
  const offset = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - offset)
  return date
}

export function addDays(d: Date, n: number): Date {
  const copy = new Date(d)
  copy.setDate(copy.getDate() + n)
  return copy
}

// ISO 8601 Kalenderwoche
export function kwNummer(d: Date): number {
  const target = new Date(d.valueOf())
  const dayNr = (d.getDay() + 6) % 7
  target.setDate(target.getDate() - dayNr + 3)
  const firstThursday = target.valueOf()
  target.setMonth(0, 1)
  if (target.getDay() !== 4) {
    target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7)
  }
  return 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000)
}

export const monatName = (m: number): string => MONATE[m] ?? ''
export const monatKurz = (m: number): string => MONATE_KURZ[m] ?? ''

// Europe/Berlin erzwingen, damit Buchungszeiten unabhängig vom Client-TZ konsistent sind.
export function formatBerlinDateTime(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso
  return d.toLocaleString('de-DE', {
    timeZone: 'Europe/Berlin',
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

export function formatBerlinDate(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso) : iso
  return d.toLocaleDateString('de-DE', {
    timeZone: 'Europe/Berlin',
    day: '2-digit', month: '2-digit', year: 'numeric',
  })
}

export function nextMonthFirstLabel(): string {
  const d = new Date()
  const first = new Date(d.getFullYear(), d.getMonth() + 1, 1)
  return first.toLocaleDateString('de-DE', { day: '2-digit', month: 'short' })
}

// Offset von Europe/Berlin (ms) zum Zeitpunkt `utcMs`
function berlinOffsetMs(utcMs: number): number {
  const p = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Berlin', hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric',
  }).formatToParts(new Date(utcMs))
  const n = (t: string) => Number(p.find(x => x.type === t)!.value)
  return Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) - utcMs
}

// Die API liefert Berliner Wanduhrzeit, aber immer mit "+01:00" (auch in der Sommerzeit).
// Daher Offset ignorieren und die Uhrzeit als Europe/Berlin interpretieren.
export function parseBerlinWallClock(iso: string): Date {
  const [y, mo, d, h, mi, s = 0] = iso.match(/\d+/g)!.slice(0, 6).map(Number)
  const naive = Date.UTC(y, mo - 1, d, h, mi, s)
  const guess = naive - berlinOffsetMs(naive)
  return new Date(naive - berlinOffsetMs(guess))
}
