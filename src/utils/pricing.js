import { getExtra } from '../data/extras'

export const nightsBetween = (checkIn, checkOut) =>
  checkIn && checkOut ? Math.max(checkOut.startOf('day').diff(checkIn.startOf('day'), 'day'), 0) : 0

// Estimation instantanée affichée pendant la saisie (hébergement + options).
// Le montant définitif (tarifs week-end / long séjour, taxes) est calculé par le backend : voir useServerQuote.
export function quoteStay({ accommodation: acc, checkIn, checkOut, adults = 1, children = 0, extras = [] }) {
  const nights = nightsBetween(checkIn, checkOut)
  const persons = (adults || 0) + (children || 0)
  const roomTotal = acc ? acc.price * nights : 0

  const extraLines = (extras || [])
    .map(getExtra)
    .filter(Boolean)
    .map((e) => {
      const qty = e.unit === 'personNight' ? persons * nights : e.unit === 'night' ? nights : 1
      return { key: e.key, extra: e, qty, amount: e.price * qty }
    })
  const extrasTotal = extraLines.reduce((sum, l) => sum + l.amount, 0)

  return { nights, persons, roomTotal, extraLines, extrasTotal, total: roomTotal + extrasTotal }
}
