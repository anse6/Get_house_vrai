import { useEffect, useMemo, useState } from 'react'
import dayjs from 'dayjs'
import { publicApi } from '../api/publicApi'
import { useLang } from '../i18n/LanguageContext'

const ISO = 'YYYY-MM-DD'

// Disponibilités publiques d'un hébergement (périodes réservées / libres sur 6 mois).
// own : séjour en cours de modification { start, end } — ses nuits restent sélectionnables.
export function useAvailability(accommodationId, own) {
  const [state, setState] = useState({ loading: false, data: null })
  const ownKey = own ? `${own.start}|${own.end}` : ''

  useEffect(() => {
    if (!accommodationId) {
      setState({ loading: false, data: null })
      return undefined
    }
    let alive = true
    setState((s) => ({ ...s, loading: true }))
    publicApi
      .availability(accommodationId)
      .then((data) => alive && setState({ loading: false, data }))
      .catch(() => alive && setState({ loading: false, data: null })) // hors ligne : pas de blocage côté site
    return () => {
      alive = false
    }
  }, [accommodationId])

  return useMemo(() => {
    const booked = new Set()
    for (const b of state.data?.booked || []) {
      for (let d = dayjs(b.start); d.isBefore(dayjs(b.end), 'day'); d = d.add(1, 'day')) booked.add(d.format(ISO))
    }
    if (own?.start && own?.end) {
      for (let d = dayjs(own.start); d.isBefore(dayjs(own.end), 'day'); d = d.add(1, 'day')) booked.delete(d.format(ISO))
    }
    const isBooked = (d) => booked.has(d.format(ISO))
    // première nuit réservée à partir d'une date
    const firstBookedFrom = (from) => {
      const keys = [...booked].filter((k) => k >= from.format(ISO)).sort()
      return keys.length ? dayjs(keys[0]) : null
    }
    // RangePicker : pas d'arrivée sur une nuit réservée, pas de départ « à travers » une réservation
    const disabledDate = (current, info) => {
      if (current.isBefore(dayjs(), 'day')) return true
      const from = info?.from
      if (from && current.isAfter(from, 'day')) {
        const stop = firstBookedFrom(from)
        return !!stop && current.isAfter(stop, 'day')
      }
      return isBooked(current)
    }
    const rangeConflict = (start, end) => {
      if (!start || !end) return false
      for (let d = start; d.isBefore(end, 'day'); d = d.add(1, 'day')) if (isBooked(d)) return true
      return false
    }
    // périodes libres (en tenant compte du séjour modifié)
    const free = []
    if (state.data) {
      let cursor = null
      for (let d = dayjs(state.data.from); d.isBefore(dayjs(state.data.to), 'day'); d = d.add(1, 'day')) {
        if (!booked.has(d.format(ISO))) {
          if (!cursor) cursor = d
        } else if (cursor) {
          free.push({ start: cursor, end: d })
          cursor = null
        }
      }
      if (cursor) free.push({ start: cursor, end: dayjs(state.data.to), open: true })
    }
    // Calendrier : les nuits déjà réservées sont signalées (barrées, teinte rouge) — différent des jours passés
    const cellRender = (current, info) => {
      if (info.type !== 'date' || !dayjs.isDayjs(current) || !isBooked(current) || current.isBefore(dayjs(), 'day')) {
        return info.originNode
      }
      return (
        <div className="ant-picker-cell-inner avail-booked" title="Déjà réservé / Already booked">
          {current.format('DD')}
        </div>
      )
    }
    return {
      loading: state.loading, ready: !!state.data, minNights: state.data?.min_nights || 1,
      hasBookings: booked.size > 0, isBooked, disabledDate, rangeConflict, free, cellRender,
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, ownKey])
}

// Bloc « Prochaines disponibilités » : clic sur une période = dates préremplies
export function AvailabilityHint({ availability, onPick, max = 4 }) {
  const { t } = useLang()
  if (!availability?.ready) return null
  const fmt = (d) => d.format('DD/MM')
  const periods = availability.free.filter((p) => p.end.diff(p.start, 'day') >= availability.minNights).slice(0, max)
  return (
    <div className="avail-hint">
      <span className="avail-hint__title">{t('avail.next')}</span>
      {!availability.hasBookings ? (
        <p className="avail-hint__text">{t('avail.allFree')}</p>
      ) : (
        <div className="avail-hint__chips">
          {periods.map((p) => (
            <button
              key={p.start.format(ISO)}
              type="button"
              className="avail-chip"
              onClick={() => onPick?.([p.start, p.start.add(Math.max(availability.minNights, 1), 'day')])}
            >
              {p.open
                ? t('avail.from', { date: fmt(p.start) })
                : t('avail.range', { a: fmt(p.start), b: fmt(p.end) })}
            </button>
          ))}
        </div>
      )}
      {availability.hasBookings && <p className="avail-hint__legend">{t('avail.legend')}</p>}
    </div>
  )
}
