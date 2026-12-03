// Réservations du client, enregistrées dans le backend (API publique).
// Le navigateur ne garde que la liste « référence + e-mail » des réservations faites sur cet appareil,
// pour les réafficher dans « Mes réservations ».
import dayjs from 'dayjs'
import { publicApi } from '../api/publicApi'
import { slugForCode } from '../data/catalog'

const KEY = 'sms-my-reservations'

const STATUS = {
  en_attente: 'pending',
  confirmee: 'confirmed',
  en_cours: 'inhouse',
  terminee: 'completed',
  annulee: 'cancelled',
  no_show: 'cancelled',
}

const readKeys = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
const writeKeys = (list) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    /* stockage indisponible */
  }
}
const remember = (ref, contact) => writeKeys([{ ref, contact }, ...readKeys().filter((k) => k.ref !== ref)].slice(0, 20))
const contactFor = (ref) => readKeys().find((k) => k.ref === ref)?.contact

// Réservation backend -> format utilisé par les pages du site
export function toSite(r, contact) {
  const [firstName, ...rest] = (r.client?.full_name || r.client_name || '').split(' ')
  const updates = (r.history || []).filter((h) => h.action === 'update')
  return {
    ref: r.reference,
    id: r.id,
    accommodation: slugForCode(r.accommodation_code),
    accommodationId: r.accommodation_id,
    accommodationName: r.accommodation_name,
    checkIn: r.check_in,
    checkOut: r.check_out,
    nights: r.nights,
    adults: r.adults,
    children: r.children,
    guests: r.adults + r.children,
    extras: r.extras || [],
    firstName,
    lastName: rest.join(' '),
    email: r.client?.email || '',
    phone: r.client?.phone || '',
    arrivalTime: r.expected_arrival_time || '',
    requests: r.special_requests || '',
    status: STATUS[r.status] || 'pending',
    rawStatus: r.status,
    roomTotal: r.accommodation_amount,
    extrasTotal: r.charges_amount,
    taxes: (r.tourist_tax_amount || 0),
    total: r.total_amount,
    amountPaid: r.amount_paid,
    balance: r.balance,
    nightlyRate: r.nightly_rate,
    createdAt: r.created_at,
    modifiedAt: updates.length ? updates[updates.length - 1].at : null,
    history: r.history || [],
    canModify: !!r.can_modify,
    deadline: r.modification_deadline,
    contact: contact || r.client?.email || r.client?.phone,
  }
}

export async function createReservation(payload) {
  const json = await publicApi.book(payload)
  const r = json.data.reservation
  remember(r.reference, payload.email || payload.phone)
  return { reservation: toSite(r, payload.email || payload.phone), message: json.message, payment: json.data.payment_instructions }
}

export async function findReservation(ref, contact) {
  const reference = ref.trim().toUpperCase()
  const r = await publicApi.lookup({ reference, email: contact.trim() })
  remember(r.reference, contact.trim())
  return toSite(r, contact.trim())
}

// Réservation déjà consultée sur cet appareil (page d'impression)
export async function getReservation(ref) {
  const contact = contactFor(ref)
  if (!contact) return null
  try {
    return toSite(await publicApi.lookup({ reference: ref, email: contact }), contact)
  } catch {
    return null
  }
}

export async function listReservations() {
  const keys = readKeys()
  const results = await Promise.all(
    keys.map((k) => publicApi.lookup({ reference: k.ref, email: k.contact }).then((r) => toSite(r, k.contact)).catch(() => null)),
  )
  return results.filter(Boolean).sort((a, b) => dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf())
}

export async function cancelReservation(r) {
  const json = await publicApi.cancel({ reference: r.ref, email: r.contact })
  return toSite(json.data, r.contact)
}

export async function updateReservation(r, changes) {
  const json = await publicApi.modify({ reference: r.ref, email: r.contact, ...changes })
  return { reservation: toSite(json.data, r.contact), message: json.message }
}

export const modificationDeadline = (r) => dayjs(r.deadline || r.checkIn)
export const isActive = (r) => r.status === 'pending' || r.status === 'confirmed'
export const canModify = (r) => r.canModify
