import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import Home from './pages/Home'

// Pages secondaires chargées à la demande
const About = lazy(() => import('./pages/About'))
const Accommodations = lazy(() => import('./pages/Accommodations'))
const AccommodationDetail = lazy(() => import('./pages/AccommodationDetail'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Services = lazy(() => import('./pages/Services'))
const Faq = lazy(() => import('./pages/Faq'))
const Legal = lazy(() => import('./pages/Legal'))
const Contact = lazy(() => import('./pages/Contact'))
const BookNow = lazy(() => import('./pages/BookNow'))
const Reservations = lazy(() => import('./pages/Reservations'))
const NotFound = lazy(() => import('./pages/NotFound'))
const ReservationPrint = lazy(() => import('./pages/ReservationPrint'))
// Application de gestion (back-office) : /login et /app/*
const AdminApp = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    <Routes>
      {/* Création de compte retirée : seul l'administrateur crée les utilisateurs */}
      <Route path="creer-un-compte" element={<Navigate to="/login" replace />} />
      {/* Espace de gestion : connexion, mot de passe oublié + application (chargé à la demande, hors gabarit du site) */}
      {[['login', 'login'], ['mot-de-passe-oublie', 'forgot'], ['app/*', 'app']].map(([path, section]) => (
        <Route
          key={path}
          path={path}
          element={
            <Suspense fallback={null}>
              <AdminApp section={section} />
            </Suspense>
          }
        />
      ))}
      {/* Bon de réservation imprimable : hors du gabarit (pas d'en-tête ni de pied de page) */}
      <Route
        path="reservations/:ref/print"
        element={
          <Suspense fallback={null}>
            <ReservationPrint />
          </Suspense>
        }
      />
      <Route element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="accommodations" element={<Accommodations />} />
        <Route path="accommodations/:category" element={<Accommodations />} />
        <Route path="accommodations/:category/:slug" element={<AccommodationDetail />} />
        <Route path="services" element={<Services />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="faq" element={<Faq />} />
        <Route path="legal" element={<Navigate to="/legal/terms" replace />} />
        <Route path="legal/:doc" element={<Legal />} />
        <Route path="contact" element={<Contact />} />
        <Route path="book" element={<BookNow />} />
        <Route path="reservations" element={<Reservations />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
