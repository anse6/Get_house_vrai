import { Checkbox, Col, DatePicker, Form, InputNumber, Row, Select } from 'antd'
import { useCatalog } from '../../data/catalog'
import { EXTRAS } from '../../data/extras'
import { SITE, formatPrice } from '../../data/site'
import { useLang } from '../../i18n/LanguageContext'
import { AvailabilityHint, useAvailability } from '../../data/availability'

// Champs « séjour » communs à la réservation (BookNow) et à la modification (Mes réservations) :
// hébergement, dates, adultes / enfants (sans limite) et options.
// own : séjour modifié (Mes réservations) dont les nuits restent libres pour lui-même
export default function StayFields({ size = 'large', own }) {
  const { t, tr } = useLang()
  const form = Form.useFormInstance()
  const { checkIn: hourIn, checkOut: hourOut } = SITE.policies
  const { categories, byCategory, get: getAccommodation } = useCatalog()
  const accSlug = Form.useWatch('accommodation', form)
  const accItem = getAccommodation(accSlug)
  const availability = useAvailability(accItem?.id, own && own.accommodation === accSlug ? own : null)

  // Les dates choisies ne doivent pas chevaucher une réservation existante
  const availabilityRule = () => ({
    validator(_, v) {
      if (v?.[0] && v?.[1] && availability.rangeConflict(v[0], v[1])) return Promise.reject(new Error(t('avail.conflict')))
      return Promise.resolve()
    },
  })

  const accOptions = categories.map((c) => ({
    label: tr(c.title),
    options: byCategory(c.key).map((a) => ({
      value: a.slug,
      label: `${tr(a.name)} — ${formatPrice(a.price)} ${t('common.perNight')}`,
    })),
  }))

  return (
    <>
      <Form.Item name="accommodation" label={t('book.chooseAcc')} rules={[{ required: true, message: t('book.accRequired') }]}>
        <Select
          options={accOptions}
          size={size}
          placeholder={t('book.chooseAcc')}
          onChange={() => {
            if (form.getFieldValue('dates')) setTimeout(() => form.validateFields(['dates']).catch(() => {}), 600)
          }}
        />
      </Form.Item>
      <Form.Item
        name="dates"
        label={`${t('common.checkIn')} — ${t('common.checkOut')}`}
        rules={[{ required: true, message: t('book.datesRequired') }, availabilityRule]}
        dependencies={['accommodation']}
        extra={
          <>
            {t('book.hours', { in: hourIn, out: hourOut })}
            <AvailabilityHint availability={availability} onPick={(d) => form.setFieldValue('dates', d) || form.validateFields(['dates']).catch(() => {})} />
          </>
        }
      >
        <DatePicker.RangePicker
          size={size}
          format="DD/MM/YYYY"
          style={{ width: '100%' }}
          disabledDate={availability.disabledDate}
          cellRender={availability.cellRender}
          placeholder={[t('common.checkIn'), t('common.checkOut')]}
          classNames={{ popup: { root: 'booking-range-popup' } }}
        />
      </Form.Item>
      <Row gutter={16}>
        <Col xs={12}>
          <Form.Item
            name="adults"
            label={t('book.adults')}
            rules={[{ required: true, message: t('contact.required') }]}
          >
            <InputNumber size={size} min={1} mode="spinner" style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col xs={12}>
          <Form.Item name="children" label={t('book.children')} rules={[{ required: true, message: t('contact.required') }]}>
            <InputNumber size={size} min={0} mode="spinner" style={{ width: '100%' }} />
          </Form.Item>
        </Col>
      </Row>

      {EXTRAS.length > 0 && (
      <Form.Item name="extras" label={t('book.extras')} extra={t('book.extrasHint')}>
        <Checkbox.Group className="extras">
          {EXTRAS.map((e) => (
            <Checkbox key={e.key} value={e.key} className="extra">
              <span className="extra__title">{tr(e.title)}</span>
              <span className="extra__text">{tr(e.text)}</span>
              <span className="extra__price">
                {formatPrice(e.price)} {t(`services.units.${e.unit}`)}
              </span>
            </Checkbox>
          ))}
        </Checkbox.Group>
      </Form.Item>
      )}
    </>
  )
}
