import { useCallback, useEffect, useRef, useState } from 'react'
import { App } from 'antd'
import { api } from '../api/client'
import { T } from '../i18n'

// Charge une ressource GET et expose { data, loading, error, reload }.
export function useFetch(path, params, { skip = false } = {}) {
  const [state, setState] = useState({ data: null, loading: !skip, error: null })
  const key = JSON.stringify([path, params])
  const seq = useRef(0)

  const load = useCallback(() => {
    if (skip || !path) return Promise.resolve()
    const id = ++seq.current
    setState((s) => ({ ...s, loading: true, error: null }))
    return api
      .get(path, params)
      .then((data) => id === seq.current && setState({ data, loading: false, error: null }))
      .catch((error) => id === seq.current && setState((s) => ({ ...s, loading: false, error })))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, skip])

  useEffect(() => {
    load()
  }, [load])

  return { ...state, reload: load }
}

// Liste paginée : { rows, total, page, pageSize, loading, reload, setPage, extra }
export function usePaged(path, params, pageSize = 20) {
  const [page, setPage] = useState(1)
  const [size, setSize] = useState(pageSize)
  const [state, setState] = useState({ rows: [], total: 0, loading: true, extra: {} })
  const key = JSON.stringify([path, params])
  const seq = useRef(0)

  useEffect(() => setPage(1), [key])

  const load = useCallback(() => {
    const id = ++seq.current
    setState((s) => ({ ...s, loading: true }))
    return api
      .list(path, { ...params, page, per_page: size })
      .then((json) => {
        if (id !== seq.current) return
        const { data, pagination, success, ...extra } = json
        setState({ rows: data || [], total: pagination?.total ?? (data || []).length, loading: false, extra })
      })
      .catch(() => id === seq.current && setState((s) => ({ ...s, loading: false })))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, page, size])

  useEffect(() => {
    load()
  }, [load])

  return {
    ...state,
    reload: load,
    pagination: {
      current: page,
      pageSize: size,
      total: state.total,
      showSizeChanger: true,
      showTotal: (t) => T("{0} élément{1}", [t, t > 1 ? 's' : '']),
      onChange: (p, s) => {
        setPage(p)
        setSize(s)
      },
    },
  }
}

// Exécute une action API avec message de succès / d'erreur.
export function useAction() {
  const { message } = App.useApp()
  const [busy, setBusy] = useState(false)
  const run = useCallback(
    async (fn, { success, silent } = {}) => {
      setBusy(true)
      try {
        const res = await fn()
        if (!silent) message.success(success || res?.message || T("Opération réussie"))
        return res
      } catch (e) {
        message.error(e.message || T("Une erreur est survenue"))
        throw e
      } finally {
        setBusy(false)
      }
    },
    [message],
  )
  return [run, busy]
}

export function useDebounced(value, delay = 350) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return v
}
