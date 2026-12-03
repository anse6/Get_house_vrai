import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button, Result, Spin } from 'antd'
import { ArrowLeftOutlined, PrinterOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import logo from '../assets/logo.png'
import Seo from '../components/common/Seo'
import { getCategory } from '../data/accommodations'
import { useCatalog } from '../data/catalog'
import { SITE, formatPrice } from '../data/site'
import { getReservation, modificationDeadline, isActive } from '../utils/reservations'
import { quoteStay } from '../utils/pricing'
import { countryName } from '../utils/countries'
import { useLang } from '../i18n/LanguageContext'

// Bon de réservation imprimable (ou enregistrable en PDF via la boîte d'impression du navigateur)
export default function ReservationPrint() {
  const { ref } = useParams()
  const navigate = useNavigate()
  const { t, tr, lang } = useLang()
  const { get: getAccommodation } = useCatalog()
  const [r, setR] = useState(undefined)
  useEffect(() => {
    getReservation(ref).then(setR)
  }, [ref])

  if (r === undefined) return <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}><Spin size="large" /></div>
  if (!r) {
    return (
      <Result
        status="404"
        title={ref}
        subTitle={t('print.notFound')}
        extra={<Button type="primary" onClick={() => navigate('/reservations')}>{t('nav.reservations')}</Button>}
      />
    )
  }

  const acc = getAccommodation(r.accommodation)
  const cat = acc && getCategory(acc.category)
  const quote = quoteStay({
    accommodation: acc,
    checkIn: dayjs(r.checkIn),
    checkOut: dayjs(r.checkOut),
    adults: r.adults ?? r.guests,
    children: r.children ?? 0,
    extras: r.extras,
  })
  const { checkIn: hourIn, checkOut: hourOut, freeCancellationHours: h } = SITE.policies
  const fmt = (d) => dayjs(d).format('DD/MM/YYYY')
  const deadline = modificationDeadline(r)

  return (
    <div className="print-page">
      <Seo title={`${t('print.title')} ${r.ref}`} />

      <div className="print-toolbar no-print">
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/reservations')}>{t('print.back')}</Button>
        <Button type="primary" size="large" icon={<PrinterOutlined />} onClick={() => window.print()}>
          {t('print.button')}
        </Button>
      </div>

      <article className="voucher">
        <header className="voucher__head">
          <img src={logo} alt={SITE.name} />
          <div className="voucher__org">
            <strong>{SITE.name}</strong>
            <span>{SITE.address}</span>
            <span>{SITE.phones.join(' / ')}</span>
            <span>{SITE.email}</span>
          </div>
        </header>

        <div className="voucher__title">
          <div>
            <h1>{t('print.title')}</h1>
            <p>{t('print.createdAt')} : {dayjs(r.createdAt).format('DD/MM/YYYY HH:mm')}</p>
            {r.modifiedAt && <p>{t('resa.modifiedOn', { date: dayjs(r.modifiedAt).format('DD/MM/YYYY HH:mm') })}</p>}
          </div>
          <div className="voucher__ref">
            <span>{t('print.ref')}</span>
            <strong>{r.ref}</strong>
            <em className={`voucher__status voucher__status--${r.status}`}>{t(`resa.status.${r.status}`)}</em>
          </div>
        </div>

        <div className="voucher__grid">
          <section>
            <h2>{t('print.guest')}</h2>
            <dl>
              <dt>{t('book.fullName')}</dt>
              <dd>{r.firstName} {r.lastName}</dd>
              <dt>{t('book.email')}</dt>
              <dd>{r.email}</dd>
              <dt>{t('book.phone')}</dt>
              <dd>{r.phone}</dd>
              {r.country && (
                <>
                  <dt>{t('book.country')}</dt>
                  <dd>{countryName(r.country, lang)}</dd>
                </>
              )}
            </dl>
          </section>

          <section>
            <h2>{t('print.stay')}</h2>
            <dl>
              <dt>{t('common.accommodation')}</dt>
              <dd>
                {acc ? tr(acc.name) : r.accommodation}
                {cat && <small> · {tr(cat.title)}</small>}
              </dd>
              <dt>{t('common.checkIn')}</dt>
              <dd>{fmt(r.checkIn)} — {t('print.from', { time: hourIn })}</dd>
              <dt>{t('common.checkOut')}</dt>
              <dd>{fmt(r.checkOut)} — {t('print.before', { time: hourOut })}</dd>
              <dt>{t('print.duration')}</dt>
              <dd>{t('common.nightsCount', { n: r.nights })}</dd>
              <dt>{t('book.guests')}</dt>
              <dd>{t('resa.guestsLine', { a: r.adults ?? r.guests, c: r.children ?? 0 })}</dd>
              {r.arrivalTime && (
                <>
                  <dt>{t('book.arrivalTime')}</dt>
                  <dd>{r.arrivalTime}</dd>
                </>
              )}
            </dl>
          </section>
        </div>

        <section>
          <h2>{t('print.price')}</h2>
          <table className="voucher__table">
            <tbody>
              <tr>
                <td>{acc ? tr(acc.name) : r.accommodation} — {formatPrice(acc?.price ?? 0)} × {t('common.nightsCount', { n: r.nights })}</td>
                <td>{formatPrice(r.roomTotal ?? quote.roomTotal)}</td>
              </tr>
              {quote.extraLines.map((l) => (
                <tr key={l.key}>
                  <td>{tr(l.extra.title)} — {formatPrice(l.extra.price)} {t(`services.units.${l.extra.unit}`)}</td>
                  <td>{formatPrice(l.amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>{t('book.total')}</td>
                <td>{formatPrice(r.total)}</td>
              </tr>
            </tfoot>
          </table>
          <p className="voucher__note">{t('book.paymentText')}</p>
        </section>

        {r.requests && (
          <section>
            <h2>{t('book.requests')}</h2>
            <p>{r.requests}</p>
          </section>
        )}

        <section>
          <h2>{t('print.conditions')}</h2>
          <ul className="voucher__list">
            <li>{t('book.policyText', { h })}</li>
            {isActive(r) && <li>{t('print.modifyUntil', { date: deadline.format('DD/MM/YYYY HH:mm') })}</li>}
            <li>{t('print.idRequired')}</li>
            <li>{t('print.pending')}</li>
          </ul>
        </section>

        <footer className="voucher__foot">
          <p>{t('print.present')}</p>
          <p>
            {SITE.name} · {SITE.address} · {SITE.phones[0]} · {SITE.email}
          </p>
          <p>{t('print.generated', { date: dayjs().format('DD/MM/YYYY HH:mm') })}</p>
        </footer>
      </article>
    </div>
  )
}
