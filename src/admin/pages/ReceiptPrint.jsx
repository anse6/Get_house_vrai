import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { Button, Result, Spin } from 'antd'
import { PrinterOutlined } from '@ant-design/icons'
import { api, fileUrl } from '../api/client'
import siteLogo from '../../assets/logo.png'
import { METHODS, date, datetime, money } from '../utils/format'
import { T, tmap, adminLang } from '../i18n'

// Ouvre le reçu dans un nouvel onglet (impression automatique). paymentId absent = récapitulatif des paiements.
// eslint-disable-next-line react-refresh/only-export-components
export const openReceipt = (reservationId, paymentId) =>
  window.open(`/app/recu/${reservationId}${paymentId ? `?p=${paymentId}` : ''}`, '_blank')

// Après un encaissement : proposer d'imprimer le reçu (clic utilisateur = pas de blocage de fenêtre)
// eslint-disable-next-line react-refresh/only-export-components
export function askPrintReceipt(modal, r, paymentId) {
  const label = r.payment_status === 'paye' ? T("payée en totalité") : T("partiellement payée")
  modal.confirm({
    title: T("Paiement enregistré"),
    icon: <PrinterOutlined style={{ color: '#138a52' }} />,
    content: T("Réservation {0} {1}. Imprimez le reçu pour le client.", [r.reference, label]),
    okText: T("Imprimer le reçu"),
    cancelText: T("Plus tard"),
    onOk: () => openReceipt(r.id, paymentId),
  })
}

// ---- Montant en lettres (francs CFA) ----
// i18n-ignore-start (mots français utilisés pour le calcul ; version anglaise dans amountInWordsEn)
const UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze',
  'treize', 'quatorze', 'quinze', 'seize']
const TENS = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt']

function below100(n) {
  if (n <= 16) return UNITS[n]
  if (n < 20) return `dix-${UNITS[n - 10]}`
  const t = Math.floor(n / 10)
  let u = n % 10
  if (t === 7 || t === 9) u += 10 // soixante-dix, quatre-vingt-dix
  if (u === 0) return t === 8 ? 'quatre-vingts' : TENS[t]
  if ((u === 1 || u === 11) && t < 8) return `${TENS[t]} et ${UNITS[u]}`
  return `${TENS[t]}-${below100(u)}`
}

function below1000(n) {
  const h = Math.floor(n / 100)
  const r = n % 100
  if (!h) return below100(r)
  const head = h === 1 ? 'cent' : `${UNITS[h]} cent${r === 0 ? 's' : ''}`
  return r ? `${head} ${below100(r)}` : head
}

function amountInWordsFr(value) {
  let n = Math.round(Math.abs(Number(value) || 0))
  if (n === 0) return 'zéro franc CFA'
  const parts = []
  for (const [size, one, many] of [[1e9, 'un milliard', 'milliards'], [1e6, 'un million', 'millions']]) {
    const q = Math.floor(n / size)
    if (q) parts.push(q === 1 ? one : `${below1000(q)} ${many}`)
    n %= size
  }
  const k = Math.floor(n / 1000)
  if (k) parts.push(k === 1 ? 'mille' : `${below1000(k).replace(/cents$/, 'cent')} mille`)
  n %= 1000
  if (n) parts.push(below1000(n))
  const txt = parts.join(' ')
  return `${txt.charAt(0).toUpperCase()}${txt.slice(1)} francs CFA`
}

// i18n-ignore-end

// ---- Amount in words (CFA francs), English version ----
// i18n-ignore-start
const EN_UNITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
  'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']
function enBelow1000(n) {
  const h = Math.floor(n / 100)
  const r = n % 100
  const tail = r < 20 ? EN_UNITS[r] : `${EN_TENS[Math.floor(r / 10)]}${r % 10 ? `-${EN_UNITS[r % 10]}` : ''}`
  if (!h) return tail
  return r ? `${EN_UNITS[h]} hundred and ${tail}` : `${EN_UNITS[h]} hundred`
}
function amountInWordsEn(value) {
  let n = Math.round(Math.abs(Number(value) || 0))
  if (n === 0) return 'Zero CFA francs'
  const parts = []
  for (const [size, word] of [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']]) {
    const q = Math.floor(n / size)
    if (q) parts.push(`${enBelow1000(q)} ${word}`)
    n %= size
  }
  if (n) parts.push(enBelow1000(n))
  const txt = parts.join(' ')
  return `${txt.charAt(0).toUpperCase()}${txt.slice(1)} CFA franc${Math.round(Math.abs(Number(value) || 0)) === 1 ? '' : 's'}`
}

// i18n-ignore-end

/** Montant en toutes lettres, dans la langue du back-office. */
export function amountInWords(value) {
  return adminLang() === 'en' ? amountInWordsEn(value) : amountInWordsFr(value)
}

const PAY_STATUS = tmap({
  paye: { label: 'PAYÉ', cls: 'is-paid' },
  partiel: { label: 'PARTIELLEMENT PAYÉ', cls: 'is-partial' },
  impaye: { label: 'NON PAYÉ', cls: 'is-unpaid' },
  rembourse: { label: 'REMBOURSÉ', cls: 'is-unpaid' },
})

export default function ReceiptPrint() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const paymentId = Number(params.get('p')) || null
  const [state, setState] = useState({ loading: true })

  useEffect(() => {
    Promise.all([api.get(`/reservations/${id}`), api.get('/company').catch(() => ({}))])
      .then(([r, company]) => setState({ loading: false, r, company }))
      .catch((e) => setState({ loading: false, error: e.message }))
  }, [id])

  useEffect(() => {
    if (!state.r) return undefined
    document.title = T("Reçu {0}", [state.r.reference])
    const t = setTimeout(() => window.print(), 600) // laisse le temps au logo de se charger
    return () => clearTimeout(t)
  }, [state.r])

  if (state.loading) return <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}><Spin size="large" /></div>
  if (state.error) return <Result status="error" title={T("Reçu introuvable")} subTitle={state.error} />

  const { r, company: c } = state
  const payments = (r.payments || []).filter((p) => !p.is_refund)
  const current = paymentId ? payments.find((p) => p.id === paymentId) : null
  const shown = current ? [current] : payments
  const amount = current ? current.amount : r.amount_paid
  // Reçu d'un paiement : situation AU MOMENT de ce paiement (paiements antérieurs + celui-ci, remboursements compris)
  const order = (p) => [p.paid_at, p.id]
  const before = (p) => {
    const [a, b] = [order(p), order(current)]
    return a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1])
  }
  const paidAt = current
    ? (r.payments || []).filter(before).reduce((t, p) => t + Number(p.amount), 0)
    : Number(r.amount_paid)
  const rest = Math.max(Number(r.total_amount) - paidAt, 0)
  const status = current
    ? PAY_STATUS[rest <= 0 ? 'paye' : paidAt > 0 ? 'partiel' : 'impaye']
    : PAY_STATUS[r.payment_status] || PAY_STATUS.impaye
  const place = [c.address, c.city && !(c.address || '').includes(c.city) ? c.city : null].filter(Boolean).join(', ')
  const number = current ? current.receipt_number : T("RÉCAP-{0}", [r.reference])

  return (
    <div className="bo-receipt-page">
      <div className="bo-receipt-toolbar">
        <Button type="primary" icon={<PrinterOutlined />} onClick={() => window.print()}>{T("Imprimer le reçu")}</Button>
        <Button onClick={() => window.close()}>{T("Fermer")}</Button>
      </div>

      <article className="bo-receipt">
        <header className="bo-receipt__head">
          <div className="bo-receipt__brand">
            <img src={c.logo_url ? fileUrl(c.logo_url) : siteLogo} alt="" />
            <div>
              <strong>{c.name || T("St. Michael’s")}</strong>
              {c.slogan && <small>{c.slogan}</small>}
              <span>{place}</span>
              <span>{[c.phone, c.phone2].filter(Boolean).join(' / ')}{c.email ? ` · ${c.email}` : ''}</span>
            </div>
          </div>
          <div className="bo-receipt__title">
            <h1>{current ? T("Reçu de paiement") : T("Récapitulatif des paiements")}</h1>
            <span className="bo-receipt__no">{T("N°")}{" "}{number}</span>
            <span>{T("Le")}{" "}{datetime(current ? current.paid_at : new Date().toISOString())}</span>
          </div>
        </header>

        <section className="bo-receipt__grid">
          <div>
            <h2>{T("Client")}</h2>
            <p><strong>{r.client_name}</strong></p>
            {r.client_phone && <p>{T("Tél. :")}{" "}{r.client_phone}</p>}
            {r.client?.id_number && <p>{T("Pièce :")}{" "}{r.client.id_number}</p>}
          </div>
          <div>
            <h2>{T("Séjour")}</h2>
            <p><strong>{r.accommodation_name}</strong></p>
            <p>{T("Du")}{" "}{date(r.check_in)}{" "}{T("au")}{" "}{date(r.check_out)} · {r.nights}{" "}{T("nuit")}{r.nights > 1 ? 's' : ''}</p>
            <p>{T("Réservation :")}{" "}<strong>{r.reference}</strong></p>
          </div>
        </section>

        <table className="bo-receipt__table">
          <thead>
            <tr><th>{T("Reçu")}</th><th>{T("Date")}</th><th>{T("Mode de paiement")}</th><th>{T("Référence")}</th><th className="num">{T("Montant")}</th></tr>
          </thead>
          <tbody>
            {shown.length ? shown.map((p) => (
              <tr key={p.id}>
                <td>{p.receipt_number}</td>
                <td>{datetime(p.paid_at)}</td>
                <td>{METHODS[p.method] || p.method}</td>
                <td>{p.transaction_reference || '—'}</td>
                <td className="num">{money(p.amount)}</td>
              </tr>
            )) : (
              <tr><td colSpan={5} style={{ textAlign: 'center' }}>{T("Aucun paiement enregistré")}</td></tr>
            )}
          </tbody>
        </table>

        <div className="bo-receipt__words">
          {current ? T("Reçu la somme de") : T("Total reçu à ce jour")}{T(" : ")}<strong>{amountInWords(amount)}</strong>
        </div>

        <section className="bo-receipt__totals">
          <div className={`bo-receipt__status ${status.cls}`}>{status.label}</div>
          <dl>
            <dt>{T("Total du séjour")}</dt><dd>{money(r.total_amount)}</dd>
            {current && <><dt>{T("Ce paiement")}</dt><dd>{money(current.amount)}</dd></>}
            <dt>{current ? T("Total payé à cette date") : T("Total payé")}</dt><dd>{money(paidAt)}</dd>
            <dt className="strong">{T("Reste à payer")}</dt><dd className="strong">{money(rest)}</dd>
          </dl>
        </section>

        <footer className="bo-receipt__sign">
          <div>
            <span>{T("Reçu par")}</span>
            <strong>{current?.received_by_name || '—'}</strong>
            <i>{T("Signature et cachet")}</i>
          </div>
          <div>
            <span>{T("Client")}</span>
            <strong>{r.client_name}</strong>
            <i>{T("Signature")}</i>
          </div>
        </footer>
        <p className="bo-receipt__thanks">{T("Merci pour votre confiance. Ce reçu tient lieu de justificatif de paiement.")}</p>
      </article>
    </div>
  )
}
