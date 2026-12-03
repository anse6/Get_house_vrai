import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { ACCOMMODATIONS, CATEGORIES } from './accommodations'
import { SITE } from './site'
import { mediaUrl, publicApi } from '../api/publicApi'

// Catalogue du site alimenté par le backend : hébergements, prix, photos, équipements et coordonnées
// viennent de l'application de gestion. Les textes bilingues de data/accommodations.js servent de
// complément (traduction anglaise) et de secours si l'API est injoignable.

// Code backend -> slug historique du site (garde les anciennes URL valides)
const SLUG_BY_CODE = {
  'APP-1': 'apartment-1',
  'APP-2': 'apartment-2',
  'STD-1': 'standard-room-1',
  'STD-2': 'standard-room-2',
  'AUT-1': 'self-contained-room-1',
  'AUT-2': 'self-contained-room-2',
}
export const slugForCode = (code = '') => SLUG_BY_CODE[code] || code.toLowerCase()

const BED = { simple: '90 x 190', double: '140 x 190', queen: '160 x 200', king: '180 x 200', superposes: '2 x 90' }
const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 10"><rect width="16" height="10" fill="#ece8fb"/></svg>')

function categoryFor(acc, stat) {
  if (stat) return stat.category
  if (CATEGORIES.some((c) => c.key === acc.category)) return acc.category
  return { appartement: 'apartments', studio: 'studios' }[acc.type] || 'rooms'
}

export function toSiteAccommodation(acc) {
  const slug = slugForCode(acc.code)
  const stat = ACCOMMODATIONS.find((a) => a.slug === slug)
  const [base, patron] = (acc.name || '').split('·').map((s) => s.trim())
  const images = acc.images?.length ? acc.images.map((i) => mediaUrl(i.url)) : stat?.images || [PLACEHOLDER]
  return {
    id: acc.id,
    code: acc.code,
    slug,
    category: categoryFor(acc, stat),
    type: acc.type,
    patron: patron || stat?.patron || '',
    name: { fr: base || acc.name, en: stat?.name.en || base || acc.name },
    description: {
      fr: acc.description || stat?.description.fr || acc.short_description || '',
      en: stat?.description.en || acc.description || acc.short_description || '',
    },
    price: Number(acc.price_per_night),
    weekendPrice: acc.weekend_price ? Number(acc.weekend_price) : null,
    images,
    minNights: acc.min_nights || 1,
    videos: stat?.videos || [],
    amenities: {
      surface: acc.surface_m2 ? `${acc.surface_m2} m²` : stat?.amenities.surface || '—',
      occupancy: acc.capacity ?? (acc.max_adults || 0) + (acc.max_children || 0),
      maxAdults: acc.max_adults,
      bed: BED[acc.bed_type] || stat?.amenities.bed || '—',
      drinkingWater: acc.has_drinking_water ?? stat?.amenities.drinkingWater ?? false,
      parking: acc.has_parking,
      balcony: acc.has_balcony || acc.has_terrace,
      aircon: acc.has_air_conditioning,
      tv: acc.has_tv,
      kitchen: acc.has_kitchen_equipped,
      generator: acc.has_generator,
      hotWater: acc.has_hot_water,
    },
  }
}

// Secours hors ligne : données statiques (non réservables tant que l'API ne répond pas)
const FALLBACK = ACCOMMODATIONS.map((a) => ({ ...a, id: null }))

const CatalogContext = createContext(null)

function applyCompany(c) {
  if (!c) return
  const phones = [c.phone, c.phone2].filter(Boolean)
  if (phones.length) SITE.phones = phones
  if (c.email) SITE.email = c.email
  if (c.address) SITE.address = [c.address, c.city, c.country].filter(Boolean).join(' — ')
  if (c.whatsapp) {
    SITE.whatsapp = c.whatsapp.replace(/\D/g, '')
    SITE.socials.whatsapp = `https://wa.me/${SITE.whatsapp}`
  }
  if (c.facebook) SITE.socials.facebook = c.facebook
  if (c.instagram) SITE.socials.instagram = c.instagram
  if (c.check_in_time) SITE.policies.checkIn = c.check_in_time
  if (c.check_out_time) SITE.policies.checkOut = c.check_out_time
  if (c.currency_symbol) SITE.currency = c.currency_symbol
}

export function CatalogProvider({ children }) {
  const [state, setState] = useState({ list: FALLBACK, company: null, ready: false, online: false, error: null })

  useEffect(() => {
    let alive = true
    Promise.all([publicApi.accommodations(), publicApi.company().catch(() => null)])
      .then(([accs, company]) => {
        if (!alive) return
        applyCompany(company)
        setState({ list: accs.map(toSiteAccommodation), company, ready: true, online: true, error: null })
      })
      .catch((error) => alive && setState((s) => ({ ...s, ready: true, online: false, error })))
    return () => {
      alive = false
    }
  }, [])

  const value = useMemo(() => {
    const { list } = state
    const byCategory = (key) => list.filter((a) => a.category === key)
    return {
      ...state,
      categories: CATEGORIES.map((c) => ({ ...c, units: byCategory(c.key).length })).filter((c) => c.units || !state.online),
      get: (slug) => list.find((a) => a.slug === slug),
      getById: (id) => list.find((a) => a.id === id),
      byCategory,
      minPrice: (key) => {
        const prices = byCategory(key).map((a) => a.price)
        return prices.length ? Math.min(...prices) : 0
      },
      bookingEnabled: state.online && state.company?.online_booking_enabled !== false,
    }
  }, [state])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useCatalog = () => useContext(CatalogContext)
