import { useEffect, useState } from 'react'
import { publicApi } from '../api/publicApi'

// Devis officiel calculé par le backend (tarif week-end, long séjour, options, taxes, disponibilité).
export default function useServerQuote({ accommodation, dates, adults, children, extras }) {
  const [state, setState] = useState({ data: null, loading: false, error: null })
  const id = accommodation?.id
  const ci = dates?.[0]?.format?.('YYYY-MM-DD')
  const co = dates?.[1]?.format?.('YYYY-MM-DD')
  const key = JSON.stringify([id, ci, co, adults, children, [...(extras || [])].sort()])

  useEffect(() => {
    if (!id || !ci || !co || co <= ci) {
      setState({ data: null, loading: false, error: null })
      return undefined
    }
    let alive = true
    setState((s) => ({ ...s, loading: true }))
    const t = setTimeout(() => {
      publicApi
        .quote({ accommodation_id: id, check_in: ci, check_out: co, adults: adults || 1, children: children || 0, extras: extras || [] })
        .then((data) => alive && setState({ data, loading: false, error: null }))
        .catch((error) => alive && setState({ data: null, loading: false, error }))
    }, 250)
    return () => {
      alive = false
      clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  return state
}
