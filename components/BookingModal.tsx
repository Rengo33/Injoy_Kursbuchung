'use client'

import { useEffect, useRef, useState } from 'react'
import type { Kurs } from '@/lib/kurs-service'
import { berechneTargetZeitpunkt } from '@/lib/kurs-service'
import { useEscape, onOverlayClick } from '@/lib/use-modal-dismiss'
import { formatBerlinDateTime } from '@/lib/datum'

interface Props {
  kurs: Kurs
  autoBook: boolean
  istWarteliste: boolean
  onClose: () => void
  onSuccess: () => void
}

interface FormState {
  vorname: string
  nachname: string
  email: string
  telefon: string
  notiz: string
}

function submitLabel(args: {
  loading: boolean
  istWarteliste: boolean
  autoBook: boolean
}): string {
  if (args.loading) return 'Wird gebucht'
  if (args.istWarteliste) return 'Auf Warteliste setzen'
  if (args.autoBook) return 'Auto-Book aktivieren'
  return 'Jetzt buchen'
}

export function BookingModal({ kurs, autoBook, istWarteliste, onClose, onSuccess }: Props) {
  const [form, setForm] = useState<FormState>({
    vorname: '',
    nachname: '',
    email: '',
    telefon: '',
    notiz: '',
  })
  const [status, setStatus] = useState<{ type: 'erfolg' | 'fehler'; message: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const successTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEscape(onClose)

  useEffect(() => () => {
    if (successTimer.current) clearTimeout(successTimer.current)
  }, [])

  const target = autoBook ? berechneTargetZeitpunkt(kurs.course_date) : null
  const targetInZukunft = !!(target && target > new Date())

  const bind = (key: keyof FormState) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm(f => ({ ...f, [key]: e.target.value }))
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setStatus(null)

    try {
      const response = await fetch('/api/buchen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course_id: kurs.course_id,
          course_date: kurs.course_date,
          autoBook,
          ...form,
        }),
      })

      const data = await response.json()

      if (!data.success) {
        setStatus({ type: 'fehler', message: data.message || data.error || 'Buchung fehlgeschlagen' })
        return
      }

      setStatus({ type: 'erfolg', message: data.message })
      const delay = data.scheduled ? 4000 : 1500
      successTimer.current = setTimeout(() => { onSuccess() }, delay)
    } catch (err) {
      setStatus({ type: 'fehler', message: 'Netzwerkfehler' })
    } finally {
      setLoading(false)
    }
  }

  const titel = autoBook ? <>Auto-<em>Book</em></> : <>Kurs <em>buchen</em></>

  return (
    <div className="modal-overlay" onClick={onOverlayClick(onClose)}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-titel">
        <div className="modal-header">
          <h2 id="modal-titel">{titel}</h2>
        </div>

        <div className="modal-kurs-info">
          <strong>{kurs.name}</strong>
          <p>{kurs.wochentag}, {kurs.datum} um {kurs.uhrzeit}</p>
          {autoBook && targetInZukunft && target && (
            <p className="info-geplant">
              Wird automatisch gebucht am <b>{formatBerlinDateTime(target)}</b>
            </p>
          )}
          {istWarteliste && (
            <p className="warnung">Der Kurs ist voll. Du kommst auf die Warteliste.</p>
          )}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="vorname">Vorname *</label>
                <input id="vorname" type="text" required autoFocus autoComplete="given-name" {...bind('vorname')} />
              </div>
              <div className="form-group">
                <label htmlFor="nachname">Nachname *</label>
                <input id="nachname" type="text" required autoComplete="family-name" {...bind('nachname')} />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">E-Mail *</label>
              <input id="email" type="email" required autoComplete="email" placeholder="deine@email.de" {...bind('email')} />
            </div>

            <div className="form-group">
              <label htmlFor="telefon">Telefon</label>
              <input id="telefon" type="tel" autoComplete="tel" placeholder="Optional" {...bind('telefon')} />
            </div>

            <div className="form-group">
              <label htmlFor="notiz">Notiz</label>
              <input id="notiz" type="text" placeholder="Optional" {...bind('notiz')} />
            </div>

            {/* Platz ist immer reserviert, damit die Buttons nicht springen. */}
            <div className="nachricht-platz" role="status">
              {status && <div className={`nachricht ${status.type}`}>{status.message}</div>}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn secondary" onClick={onClose}>
              Abbrechen
            </button>
            <button type="submit" className="btn book" disabled={loading}>
              {submitLabel({ loading, istWarteliste, autoBook })}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
