import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api, getSession, loadSession, onSessionExpired, saveSession } from '../api/client'
import { T, tmap } from '../i18n'

const AuthContext = createContext(null)
const IDLE_MINUTES = 30 // US-06 : déconnexion après 30 min d'inactivité

export const ROLES = tmap({
  superadmin: { label: 'Administrateur', short: 'Admin', color: 'gold', level: 3 },
  admin: { label: 'Gérant', short: 'Gérant', color: 'purple', level: 2 },
  receptionist: { label: 'Réceptionniste', short: 'Réception', color: 'cyan', level: 1 },
})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadSession()?.user ?? null)
  const [ready, setReady] = useState(false)
  const [expiredReason, setExpiredReason] = useState(null)
  const idleTimer = useRef(null)

  const clear = useCallback((reason) => {
    saveSession(null)
    setUser(null)
    setExpiredReason(reason || null)
  }, [])

  // Vérifie la session au démarrage
  useEffect(() => {
    if (!getSession()) {
      setReady(true)
      return
    }
    api
      .get('/auth/me')
      .then((me) => {
        setUser(me)
        saveSession({ ...getSession(), user: me }, !!localStorage.getItem('gh-session'))
      })
      .catch(() => clear())
      .finally(() => setReady(true))
  }, [clear])

  useEffect(() => onSessionExpired(() => clear(T("Votre session a expiré. Reconnectez-vous."))), [clear])

  // Déconnexion automatique après inactivité
  useEffect(() => {
    if (!user) return undefined
    const reset = () => {
      clearTimeout(idleTimer.current)
      idleTimer.current = setTimeout(() => {
        api.post('/auth/logout').catch(() => {})
        clear(T("Déconnecté après {0} minutes d’inactivité.", [IDLE_MINUTES]))
      }, IDLE_MINUTES * 60 * 1000)
    }
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }))
    reset()
    return () => {
      clearTimeout(idleTimer.current)
      events.forEach((e) => window.removeEventListener(e, reset))
    }
  }, [user, clear])

  const login = useCallback(async (email, password, remember) => {
    const { data } = await api.post('/auth/login', { email, password })
    saveSession(data, remember)
    setExpiredReason(null)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      /* jeton déjà invalide */
    }
    clear()
  }, [clear])

  const refreshUser = useCallback(async () => {
    const me = await api.get('/auth/me')
    setUser(me)
    saveSession({ ...getSession(), user: me }, !!localStorage.getItem('gh-session'))
    return me
  }, [])

  const value = useMemo(() => {
    const role = user?.role
    return {
      user,
      ready,
      expiredReason,
      login,
      logout,
      refreshUser,
      role,
      isOwner: role === 'superadmin',
      // isManager : peut CONSULTER les pages de direction (finances, journal...) — administrateur et gérant
      isManager: role === 'superadmin' || role === 'admin',
      // isGerant : gère tout (hébergements, paramètres, finances, remises, remboursements)
      isGerant: role === 'admin',
      isReceptionist: role === 'receptionist',
      // L'administrateur consulte tout mais ne gère que les utilisateurs
      readOnly: role === 'superadmin',
      canEdit: role === 'admin' || role === 'receptionist',
      can: (...roles) => roles.includes(role),
    }
  }, [user, ready, expiredReason, login, logout, refreshUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
