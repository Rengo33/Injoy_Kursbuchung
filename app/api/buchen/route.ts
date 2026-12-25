import { NextResponse } from 'next/server'
import { bucheKurs, BuchungsData, berechneTargetZeitpunkt } from '@/lib/kurs-service'
import { formatBerlinDateTime } from '@/lib/datum'
import { CONFIG } from '@/lib/config'

interface Payload extends BuchungsData {
  autoBook?: boolean
}

async function scheduleViaQstash(data: Payload, diffMs: number): Promise<void> {
  const qstashUrl = `https://qstash.upstash.io/v2/publish/${CONFIG.APP_URL}/api/buchen/execute`
  const response = await fetch(qstashUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${CONFIG.QSTASH_TOKEN}`,
      'Content-Type': 'application/json',
      'Upstash-Delay': `${Math.ceil(diffMs / 1000)}s`,
      'Upstash-Forward-x-scheduler-secret': CONFIG.SCHEDULER_SECRET,
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`QStash Error: ${response.status} - ${errorText}`)
  }
}

function validate(data: Payload): string | null {
  const required: Array<keyof Payload> = ['course_id', 'course_date', 'vorname', 'nachname', 'email']
  for (const field of required) {
    if (!data[field]) return `Feld "${String(field)}" ist erforderlich`
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(data.email)) return 'Ungültige E-Mail-Adresse'
  return null
}

export async function POST(request: Request) {
  try {
    const data: Payload = await request.json()

    const validationError = validate(data)
    if (validationError) {
      return NextResponse.json({ success: false, error: validationError }, { status: 400 })
    }

    const targetZeit = berechneTargetZeitpunkt(data.course_date)
    const diffMs = targetZeit.getTime() - Date.now()
    // Buchungsfenster noch zu: immer planen, nie sofort buchen
    const sollGeplantWerden = diffMs > 0

    if (sollGeplantWerden) {
      await scheduleViaQstash(data, diffMs)
      return NextResponse.json({
        success: true,
        message: `Auto-Book aktiv: Die Buchung erfolgt am ${formatBerlinDateTime(targetZeit)}.`,
        scheduled: true,
        targetTime: targetZeit.toISOString(),
      })
    }

    const result = await bucheKurs(data)
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json(
      { success: false, error: String(error) },
      { status: 500 }
    )
  }
}
