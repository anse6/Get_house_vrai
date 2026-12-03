import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, App, Button, Empty, Form, Input, Popconfirm, Skeleton, Tag, Timeline } from 'antd'
import { EditOutlined, PhoneOutlined, PrinterOutlined, WhatsAppOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import PageHero from '../components/common/PageHero'
import Seo from '../components/common/Seo'
import EditReservationModal from '../components/booking/EditReservationModal'
import { useCatalog } from '../data/catalog'
import { getExtra } from '../data/extras'
import { IMG } from '../data/images'
import { SITE, formatPrice, whatsappLink } from '../data/site'
import {
  canModify,
  cancelReservation,
  findReservation,
  isActive,
  listReservations,
  modificationDeadline,
} from '../utils/reservations'
import { useLang } from '../i18n/LanguageContext'

const STATUS_COLOR = { pending: 'gold', confirmed: 'green', inhouse: 'blue', completed: 'default', cancelled: 'default' }

function ReservationItem({ r, onCancel, onEdit }) {
  const { t, tr, lang } = useLang()
  const { get: getAccommodation } = useCatalog()
  const acc = getAccommodation(r.accommodation)
  const active = isActive(r)
  const editable = canModify(r)
  const deadline = modificationDeadline(r).format('DD/MM/YYYY HH:mm')
  const lateCancel = active && !editable
  const extras = (r.extras || []).map(getExtra).filter(Boolean)

  return (
    <div className="resa-item">
      {acc && <img src={acc.images[0]} alt="" />}
      <div className="resa-item__body">
        <div className="resa-item__top">
          <strong className="ref-badge">{r.ref}</strong>
          <Tag color={STATUS_COLOR[r.status]}>{t(`resa.status.${r.status}`)}</Tag>
          {r.modifiedAt && <Tag>{t('resa.modifiedOn', { date: dayjs(r.modifiedAt).format('DD/MM/YYYY') })}</Tag>}
        </div>
        <h3 className="heading">{acc ? tr(acc.name) : r.accommodationName}</h3>
        <p className="muted">
          {dayjs(r.checkIn).format('DD/MM/YYYY')} → {dayjs(r.checkOut).format('DD/MM/YYYY')} · {t('common.nightsCount', { n: r.nights })} ·{' '}
          {r.adults != null ? t('resa.guestsLine', { a: r.adults, c: r.children ?? 0 }) : `${r.guests} ${t('common.persons')}`}
        </p>
        {extras.length > 0 && (
          <p className="muted">
            {t('book.extras')} : {extras.map((e) => tr(e.title)).join(', ')}
          </p>
        )}
        <p className="muted">{r.firstName} {r.lastName} · {r.email || r.phone}</p>
        {r.amountPaid > 0 && (
          <p className="muted">
            {lang === 'fr' ? 'Payé' : 'Paid'} : {formatPrice(r.amountPaid)} · {lang === 'fr' ? 'Reste' : 'Balance'} : {formatPrice(r.balance)}
          </p>
        )}
        {r.history.length > 1 && (
          <Timeline
            style={{ marginTop: 12 }}
            items={r.history.map((h) => ({
              color: h.action === 'cancel' ? 'red' : h.action === 'update' ? 'blue' : h.action === 'confirm' ? 'green' : 'gray',
              content: <span className="muted" style={{ fontSize: 12 }}>{dayjs(h.at).format('DD/MM/YYYY HH:mm')} — {t(`resa.history.${h.action}`)}</span>,
            }))}
          />
        )}

        {editable && <p className="resa-item__deadline">{t('resa.modifiableUntil', { date: deadline })}</p>}
        {lateCancel && (
          <div className="resa-item__late">
            <span>{t('resa.tooLate', { h: SITE.policies.freeCancellationHours })}</span>
            <span className="resa-item__late-actions">
              <Button size="small" className="btn-whatsapp" icon={<WhatsAppOutlined />} href={whatsappLink(`${t('whatsapp.message')} (${r.ref})`)} target="_blank">
                WhatsApp
              </Button>
              <Button size="small" icon={<PhoneOutlined />} href={`tel:${SITE.phones[0].replace(/\s/g, '')}`}>
                {t('resa.call')}
              </Button>
            </span>
          </div>
        )}
      </div>

      <div className="resa-item__side">
        <strong>{formatPrice(r.total)}</strong>
        <div className="resa-item__actions">
          <Button size="small" icon={<PrinterOutlined />} href={`/reservations/${r.ref}/print`} target="_blank">
            {t('resa.print')}
          </Button>
          {editable && (
            <Button size="small" type="primary" icon={<EditOutlined />} onClick={() => onEdit(r)}>
              {t('resa.modify')}
            </Button>
          )}
          {active && (
            <Popconfirm
              title={t('resa.cancelConfirm')}
              description={lateCancel ? t('resa.cancelLateWarn', { h: SITE.policies.freeCancellationHours }) : undefined}
              okText={t('resa.yes')}
              cancelText={t('resa.no')}
              onConfirm={() => onCancel(r)}
            >
              <Button danger size="small">{t('resa.cancel')}</Button>
            </Popconfirm>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Reservations() {
  const { t } = useLang()
  const navigate = useNavigate()
  const { message } = App.useApp()
  const [list, setList] = useState(null)
  const [result, setResult] = useState(undefined)
  const [editing, setEditing] = useState(null)
  const [searching, setSearching] = useState(false)

  const loadList = useCallback(() => listReservations().then(setList).catch(() => setList([])), [])
  useEffect(() => {
    loadList()
  }, [loadList])

  const replace = (updated) => {
    setResult((cur) => (cur && cur.ref === updated.ref ? updated : cur))
    loadList()
  }

  const onSearch = async ({ ref, email }) => {
    setSearching(true)
    try {
      setResult(await findReservation(ref, email))
      loadList()
    } catch {
      setResult(null)
    } finally {
      setSearching(false)
    }
  }

  const onCancel = async (r) => {
    try {
      replace(await cancelReservation(r))
      message.success(t('resa.cancelled'))
    } catch (e) {
      message.error(e.message)
    }
  }

  const onSaved = (updated) => {
    setEditing(null)
    replace(updated)
    message.success(t('resa.modified'))
  }

  return (
    <>
      <Seo title={t('seo.reservations.title')} description={t('seo.reservations.description')} />
      <PageHero image={IMG.heroLobby} title={t('resa.title')} subtitle={t('resa.subtitle')} />

      <section className="section section--tight">
        <div className="container container--mid">
          <div className="resa-search">
            <Form layout="vertical" requiredMark={false} onFinish={onSearch} className="resa-search__form">
              <Form.Item name="ref" label={t('resa.ref')} rules={[{ required: true, message: t('contact.required') }]}>
                <Input size="large" placeholder="RES-2611-XXXXXX" />
              </Form.Item>
              <Form.Item
                name="email"
                label={t('resa.email')}
                rules={[{ required: true, message: t('contact.required') }, { type: 'email', message: t('contact.invalidEmail') }]}
              >
                <Input size="large" />
              </Form.Item>
              <Form.Item label=" ">
                <Button htmlType="submit" type="primary" size="large" loading={searching}>{t('resa.search')}</Button>
              </Form.Item>
            </Form>
            {result === null && <Alert type="warning" showIcon title={t('resa.notFound')} />}
            {result && <ReservationItem r={result} onCancel={onCancel} onEdit={setEditing} />}
          </div>

          <h2 className="heading" style={{ margin: '48px 0 20px' }}>{t('resa.onDevice')}</h2>
          {list === null ? (
            <Skeleton active />
          ) : list.length ? (
            <div className="resa-list">
              {list.map((r) => (
                <ReservationItem key={r.ref} r={r} onCancel={onCancel} onEdit={setEditing} />
              ))}
            </div>
          ) : (
            <Empty description={t('resa.empty')}>
              <Button className="btn-gold" onClick={() => navigate('/book')}>{t('resa.makeBooking')}</Button>
            </Empty>
          )}
        </div>
      </section>

      {editing && (
        <EditReservationModal reservation={editing} open onClose={() => setEditing(null)} onSaved={onSaved} />
      )}
    </>
  )
}
