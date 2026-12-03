import { useMemo, useState } from 'react'
import { Alert, App, Form, Input, Modal } from 'antd'
import dayjs from 'dayjs'
import RequiredLegend from '../common/RequiredLegend'
import StayFields from './StayFields'
import { formatPrice } from '../../data/site'
import { modificationDeadline, updateReservation } from '../../utils/reservations'
import { quoteStay } from '../../utils/pricing'
import useServerQuote from '../../utils/useServerQuote'
import { useCatalog } from '../../data/catalog'
import { useLang } from '../../i18n/LanguageContext'

// Modification d'une réservation par le client (dates, hébergement, personnes, options, demandes)
// avec affichage du nouveau prix et de la différence avant validation (EC-07 / EC-08).
export default function EditReservationModal({ reservation: r, open, onClose, onSaved }) {
  const { t } = useLang()
  const [form] = Form.useForm()
  const [saving, setSaving] = useState(false)
  const { message } = App.useApp()
  const { get: getAccommodation } = useCatalog()

  const initialValues = useMemo(
    () =>
      r && {
        accommodation: r.accommodation,
        dates: [dayjs(r.checkIn), dayjs(r.checkOut)],
        adults: r.adults ?? r.guests ?? 1,
        children: r.children ?? 0,
        extras: r.extras || [],
        requests: r.requests || '',
      },
    [r],
  )

  const values = Form.useWatch([], form) || initialValues || {}
  const selected = getAccommodation(values.accommodation)
  const local = quoteStay({
    accommodation: selected,
    checkIn: values.dates?.[0],
    checkOut: values.dates?.[1],
    adults: values.adults,
    children: values.children,
    extras: values.extras,
  })
  const server = useServerQuote({ accommodation: selected, dates: values.dates, adults: values.adults, children: values.children, extras: values.extras })
  const quote = server.data ? { ...local, total: server.data.total_amount } : local

  if (!r) return null
  const diff = quote.total - (r.total || 0)

  const save = async () => {
    try {
      await form.validateFields()
    } catch {
      return
    }
    const v = form.getFieldsValue(true)
    setSaving(true)
    try {
      const { reservation } = await updateReservation(r, {
        accommodation_id: getAccommodation(v.accommodation)?.id,
        check_in: v.dates[0].format('YYYY-MM-DD'),
        check_out: v.dates[1].format('YYYY-MM-DD'),
        adults: v.adults,
        children: v.children,
        extras: v.extras || [],
        special_requests: v.requests || '',
      })
      onSaved(reservation)
    } catch (e) {
      message.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      onOk={save}
      okText={t('resa.save')}
      confirmLoading={saving}
      okButtonProps={{ disabled: server.data && !server.data.available }}
      cancelText={t('resa.no')}
      title={t('resa.modifyTitle', { ref: r.ref })}
      width={760}
      destroyOnHidden
      centered
      className="edit-resa-modal"
    >
      <Alert
        type="info"
        showIcon
        className="edit-resa__deadline"
        title={t('resa.modifiableUntil', { date: modificationDeadline(r).format('DD/MM/YYYY HH:mm') })}
        description={t('resa.modifyInfo')}
      />

      <Form form={form} layout="vertical" initialValues={initialValues} className="book-form">
        <RequiredLegend />
        <StayFields size="middle" own={r && { accommodation: r.accommodation, start: r.checkIn, end: r.checkOut }} />
        <Form.Item name="requests" label={t('book.requests')}>
          <Input.TextArea rows={2} placeholder={t('book.requestsPh')} />
        </Form.Item>
      </Form>

      <div className="price-compare">
        <div>
          <span>{t('resa.oldTotal')}</span>
          <strong>{formatPrice(r.total || 0)}</strong>
        </div>
        <div>
          <span>{t('resa.newTotal')}</span>
          <strong>{formatPrice(quote.total)}</strong>
        </div>
        <div className={diff > 0 ? 'is-up' : diff < 0 ? 'is-down' : ''}>
          <span>{t('resa.difference')}</span>
          <strong>
            {diff === 0 ? t('resa.noChange') : `${diff > 0 ? '+' : '−'} ${formatPrice(Math.abs(diff))}`}
          </strong>
          {diff !== 0 && <small>{diff > 0 ? t('resa.toPay') : t('resa.lower')}</small>}
        </div>
      </div>
    </Modal>
  )
}
