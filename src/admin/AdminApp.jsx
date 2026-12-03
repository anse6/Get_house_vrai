import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { App as AntApp, ConfigProvider, Result, Button, Spin } from 'antd'
import frFR from 'antd/locale/fr_FR'
import enUS from 'antd/locale/en_US'
import dayjs from 'dayjs'
import 'dayjs/locale/fr'
import { adminTheme } from './theme'
import { AuthProvider, useAuth } from './auth/AuthContext'
import AppLayout from './components/AppLayout'
import Login from './pages/Login'
import ForgotPassword from './pages/ForgotPassword'
import './admin.css'
import { useLang } from '../i18n/LanguageContext'
import { setAdminLang, T } from './i18n'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Reservations = lazy(() => import('./pages/Reservations'))
const Planning = lazy(() => import('./pages/Planning'))
const Accommodations = lazy(() => import('./pages/Accommodations'))
const AccommodationForm = lazy(() => import('./pages/AccommodationForm'))
const Clients = lazy(() => import('./pages/Clients'))
const ClientDetail = lazy(() => import('./pages/ClientDetail'))
const Payments = lazy(() => import('./pages/Payments'))
const DailyReport = lazy(() => import('./pages/DailyReport'))
const Expenses = lazy(() => import('./pages/Expenses'))
const Accounting = lazy(() => import('./pages/Accounting'))
const Reports = lazy(() => import('./pages/Reports'))
const Users = lazy(() => import('./pages/Users'))
const Settings = lazy(() => import('./pages/Settings'))
const ActivityLogs = lazy(() => import('./pages/ActivityLogs'))
const Profile = lazy(() => import('./pages/Profile'))
const ReceiptPrint = lazy(() => import('./pages/ReceiptPrint'))
const Messages = lazy(() => import('./pages/Messages'))
const Minibar = lazy(() => import('./pages/Minibar'))

const Loader = () => (
  <div className="bo" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
    <Spin size="large" />
  </div>
)

function RequireAuth({ children }) {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <Loader />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return children
}

function ManagersOnly({ children }) {
  const { isManager } = useAuth()
  if (isManager) return children
  return (
    <Result
      status="403"
      title={T("Accès réservé")}
      subTitle={T("Cette page est réservée à l’administrateur et au gérant.")}
      extra={<Button type="primary" href="/app">{T("Retour au tableau de bord")}</Button>}
    />
  )
}

const M = (el) => <ManagersOnly>{el}</ManagersOnly>

export default function AdminApp({ section = 'app' }) {
  const { lang } = useLang()
  // Doit précéder le rendu des pages : tous les textes T(...) lisent cette langue
  setAdminLang(lang)
  dayjs.locale(lang === 'en' ? 'en' : 'fr')
  return (
    <ConfigProvider theme={adminTheme} locale={lang === 'en' ? enUS : frFR}>
      <AntApp>
        <AuthProvider>
          <Suspense fallback={<Loader />}>
            {section === 'login' ? (
              <Login />
            ) : section === 'forgot' ? (
              <ForgotPassword />
            ) : (
            <Routes>
              {/* Reçu imprimable : page seule, sans menu */}
              <Route path="recu/:id" element={<RequireAuth><ReceiptPrint /></RequireAuth>} />
              <Route
                element={
                  <RequireAuth>
                    <div className="bo">
                      <AppLayout />
                    </div>
                  </RequireAuth>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="reservations" element={<Reservations />} />
                <Route path="planning" element={<Planning />} />
                <Route path="clients" element={<Clients />} />
                <Route path="clients/:id" element={<ClientDetail />} />
                <Route path="hebergements" element={<Accommodations />} />
                <Route path="messages" element={<Messages />} />
                <Route path="hebergements/nouveau" element={M(<AccommodationForm />)} />
                <Route path="hebergements/:id" element={<AccommodationForm />} />
                <Route path="minibar" element={<Minibar />} />
                <Route path="encaissements" element={<Payments />} />
                <Route path="rapport-journalier" element={<DailyReport />} />
                <Route path="depenses" element={M(<Expenses />)} />
                <Route path="comptabilite" element={M(<Accounting />)} />
                <Route path="rapports" element={M(<Reports />)} />
                <Route path="utilisateurs" element={M(<Users />)} />
                <Route path="parametres" element={M(<Settings />)} />
                <Route path="journal" element={M(<ActivityLogs />)} />
                <Route path="profil" element={<Profile />} />
                <Route path="*" element={<Result status="404" title={T("Page introuvable")} extra={<Button href="/app">{T("Tableau de bord")}</Button>} />} />
              </Route>
            </Routes>
            )}
          </Suspense>
        </AuthProvider>
      </AntApp>
    </ConfigProvider>
  )
}
