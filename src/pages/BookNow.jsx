import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Alert,
  App,
  Button,
  Checkbox,
  Col,
  Descriptions,
  Form,
  Input,
  Result,
  Row,
  Select,
  Steps,
} from 'antd'
import { CheckCircleFilled, EditOutlined, PrinterOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import PageHero from '../components/common/PageHero'
import StayFields from '../components/booking/StayFields'
import RequiredLegend from '../components/common/RequiredLegend'
import Seo from '../components/common/Seo'
import { useCatalog } from '../data/catalog'
import useServerQuote from '../utils/useServerQuote'
import { IMG } from '../data/images'
import { SITE, formatPrice } from '../data/site'
import { createReservation } from '../utils/reservations'
import { quoteStay } from '../utils/pricing'
import { countryName, countryOptions, dialCode, fullPhone } from '../utils/countries'
import { useLang } from '../i18n/LanguageContext'

const parseDate = (v) => (v && dayjs(v).isValid() ? dayjs(v) : null)
const parseInt0 = (v, fallback) => (Number.isFinite(parseInt(v, 10)) ? parseInt(v, 10) : fallback)

// Champs validés à chaque étape
const STEP_FIELDS = [
  ['accommodation', 'dates', 'adults', 'children'],
  ['firstName', 'lastName', 'email', 'country', 'phone'],
]

export default function BookNow() {
  const { t, tr, lang } = useLang()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [form] = Form.useForm()
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(null)
  const [sending, setSending] = useState(false)
  const { message } = App.useApp()
  const { list: ACCOMMODATIONS, get: getAccommodation, bookingEnabled, ready } = useCatalog()
  const { freeCancellationHours } = SITE.policies

  const initialValues = useMemo(() => {
    const preset = getAccommodation(params.get('accommodation'))
    const firstOfCat = ACCOMMODATIONS.find((a) => a.category === params.get('category'))
    const checkIn = parseDate(params.get('checkIn'))
    const checkOut = parseDate(params.get('checkOut'))
    return {
      accommodation: preset?.slug ?? firstOfCat?.slug,
      dates: checkIn && checkOut ? [checkIn, checkOut] : undefined,
      adults: parseInt0(params.get('adults'), 1),
      children: parseInt0(params.get('children'), 0),
      extras: [],
      country: 'CM',
    }
  }, [params])

  const values = Form.useWatch([], form) || {}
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
  // Le devis du serveur fait foi (tarifs week-end / long séjour, taxes) ; l'estimation locale s'affiche en attendant.
  const quote = server.data
    ? { ...local, roomTotal: server.data.accommodation_amount, taxes: server.data.tourist_tax_amount, total: server.data.total_amount, available: server.data.available }
    : { ...local, taxes: 0, available: true }
  const countries = useMemo(() => countryOptions(lang), [lang])

  const extraUnit = (e) => t(`services.units.${e.unit}`)

  const goTo = async (target) => {
    if (target > step) {
      try {
        await form.validateFields(STEP_FIELDS.slice(step, target).flat())
      } catch {
        return
      }
    }
    setStep(target)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submit = async () => {
    try {
      await form.validateFields()
    } catch {
      return
    }
    const v = form.getFieldsValue(true)
    const acc = getAccommodation(v.accommodation)
    if (!acc?.id || !bookingEnabled) {
      message.error(t('book.offline'))
      return
    }
    setSending(true)
    try {
      const { reservation } = await createReservation({
        accommodation_id: acc.id,
        check_in: v.dates[0].format('YYYY-MM-DD'),
        check_out: v.dates[1].format('YYYY-MM-DD'),
        adults: v.adults,
        children: v.children,
        extras: v.extras || [],
        first_name: v.firstName.trim(),
        last_name: v.lastName.trim(),
        email: v.email.trim(),
        phone: fullPhone(v.phone, v.country),
        country: countryName(v.country, 'fr'),
        nationality: countryName(v.country, 'fr'),
        special_requests: v.requests || undefined,
        website: v.website, // champ piège anti-robot (invisible)
      })
      setDone(reservation)
      setStep(3)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      message.error(e.message)
    } finally {
      setSending(false)
    }
  }

  const editLink = (target) => (
    <Button type="link" size="small" icon={<EditOutlined />} onClick={() => setStep(target)}>
      {t('book.edit')}
    </Button>
  )

  const priceLines = selected && (
    <dl className="price-lines">
      <dt>
        {quote.nights && quote.roomTotal !== selected.price * quote.nights
          ? `${tr(selected.name)} · ${t('common.nightsCount', { n: quote.nights })}`
          : `${formatPrice(selected.price)} × ${t('common.nightsCount', { n: quote.nights })}`}
      </dt>
      <dd>{formatPrice(quote.roomTotal)}</dd>
      {quote.extraLines.map((l) => (
        <FragmentLine key={l.key} label={`${tr(l.extra.title)} (${formatPrice(l.extra.price)} ${extraUnit(l.extra)})`} value={formatPrice(l.amount)} />
      ))}
      {quote.taxes > 0 && <FragmentLine label={t('book.taxes')} value={formatPrice(quote.taxes)} />}
    </dl>
  )

  return (
    <>
      <Seo title={t('seo.book.title')} description={t('seo.book.description')} />
      <PageHero image={IMG.bookHero} eyebrow={t('book.eyebrow')} title={t('book.title')} subtitle={t('book.subtitle')} />

      <section className="section section--tight">
        <div className="container">
          <Steps
            current={step}
            className="book-steps"
            items={[{ title: t('book.step1') }, { title: t('book.step2') }, { title: t('book.step3') }, { title: t('book.step4') }]}
          />

          {done ? (
            <Result
              status="success"
              title={t('book.successTitle')}
              subTitle={
                <>
                  {t('book.successText')} <strong className="ref-badge">{done.ref}</strong>
                  <br />
                  {t('book.successHint')}
                </>
              }
              extra={[
                <Button
                  key="p"
                  className="btn-gold"
                  icon={<PrinterOutlined />}
                  href={`/reservations/${done.ref}/print`}
                  target="_blank"
                >
                  {t('print.button')}
                </Button>,
                <Button type="primary" key="r" onClick={() => navigate('/reservations')}>{t('book.seeReservations')}</Button>,
                <Button key="h" className="btn-outline" onClick={() => navigate('/')}>{t('book.home')}</Button>,
              ]}
            />
          ) : (
            <div className="book-layout">
              <Form form={form} layout="vertical" initialValues={initialValues} className="book-form">
                {/* Champ piège anti-robot : invisible pour les humains, doit rester vide */}
                <Form.Item name="website" hidden><Input tabIndex={-1} autoComplete="off" /></Form.Item>
                {/* Étape 1 — séjour */}
                <div hidden={step !== 0}>
                  <RequiredLegend />
                  <StayFields />
                  {!quote.available && <Alert type="error" showIcon style={{ marginBottom: 20 }} title={t('book.unavailable')} />}

                  <Button type="primary" size="large" onClick={() => goTo(1)}>{t('common.next')}</Button>
                </div>

                {/* Étape 2 — coordonnées */}
                <div hidden={step !== 1}>
                  <RequiredLegend />
                  <Row gutter={16}>
                    <Col xs={24} md={12}>
                      <Form.Item name="firstName" label={t('book.firstName')} rules={[{ required: true, whitespace: true, message: t('contact.required') }]}>
                        <Input size="large" autoComplete="given-name" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item name="lastName" label={t('book.lastName')} rules={[{ required: true, whitespace: true, message: t('contact.required') }]}>
                        <Input size="large" autoComplete="family-name" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item
                        name="email"
                        label={t('book.email')}
                        rules={[
                          { required: true, message: t('contact.required') },
                          { type: 'email', message: t('contact.invalidEmail') },
                        ]}
                      >
                        <Input size="large" type="email" autoComplete="email" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item name="country" label={t('book.country')} rules={[{ required: true, message: t('contact.required') }]}>
                        <Select size="large" showSearch optionFilterProp="label" options={countries} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={12}>
                      <Form.Item
                        name="phone"
                        label={t('book.phone')}
                        rules={[
                          { required: true, whitespace: true, message: t('contact.required') },
                          { pattern: /^[+\d][\d\s().-]{5,19}$/, message: t('book.invalidPhone') },
                        ]}
                      >
                        <Input
                          size="large"
                          type="tel"
                          autoComplete="tel-national"
                          prefix={dialCode(values.country) ? <span className="phone-dial">{dialCode(values.country)}</span> : null}
                          placeholder={values.country === 'CM' ? '6 XX XX XX XX' : ''}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.Item name="requests" label={t('book.requests')}>
                    <Input.TextArea rows={3} placeholder={t('book.requestsPh')} />
                  </Form.Item>
                  <div className="btn-row">
                    <Button size="large" className="btn-outline" onClick={() => goTo(0)}>{t('common.back')}</Button>
                    <Button size="large" type="primary" onClick={() => goTo(2)}>{t('book.reviewBtn')}</Button>
                  </div>
                </div>

                {/* Étape 3 — vérification */}
                <div hidden={step !== 2}>
                  <h2 className="heading">{t('book.reviewTitle')}</h2>

                  <Descriptions
                    className="review-block"
                    title={t('book.stay')}
                    extra={editLink(0)}
                    column={1}
                    size="small"
                    bordered
                    items={[
                      { key: 'acc', label: t('common.accommodation'), children: selected ? tr(selected.name) : '—' },
                      {
                        key: 'dates',
                        label: t('common.dates'),
                        children: values.dates
                          ? `${values.dates[0].format('DD/MM/YYYY')} → ${values.dates[1].format('DD/MM/YYYY')} · ${t('common.nightsCount', { n: quote.nights })}`
                          : '—',
                      },
                      { key: 'guests', label: t('book.guests'), children: t('resa.guestsLine', { a: values.adults ?? 1, c: values.children ?? 0 }) },
                      {
                        key: 'extras',
                        label: t('book.extras'),
                        children: quote.extraLines.length ? quote.extraLines.map((l) => tr(l.extra.title)).join(', ') : t('book.noExtras'),
                      },
                    ]}
                  />

                  <Descriptions
                    className="review-block"
                    title={t('book.guestDetails')}
                    extra={editLink(1)}
                    column={1}
                    size="small"
                    bordered
                    items={[
                      { key: 'name', label: t('book.fullName'), children: `${values.firstName ?? ''} ${values.lastName ?? ''}` },
                      { key: 'email', label: t('book.email'), children: values.email },
                      { key: 'phone', label: t('book.phone'), children: fullPhone(values.phone, values.country) },
                      { key: 'country', label: t('book.country'), children: values.country ? countryName(values.country, lang) : '—' },
                      ...(values.requests ? [{ key: 'req', label: t('book.requests'), children: values.requests }] : []),
                    ]}
                  />

                  <div className="review-block">
                    <h3 className="review-block__title">{t('book.priceDetails')}</h3>
                    {priceLines}
                    <div className="book-summary__total">
                      <span>{t('book.total')}</span>
                      <strong>{formatPrice(quote.total)}</strong>
                    </div>
                  </div>

                  {!quote.available && <Alert className="review-block" type="error" showIcon title={t('book.unavailable')} />}
                  {ready && !bookingEnabled && <Alert className="review-block" type="warning" showIcon title={t('book.offline')} />}
                  <Alert
                    className="review-block"
                    type="warning"
                    showIcon
                    title={t('book.policyTitle')}
                    description={t('book.policyText', { h: freeCancellationHours })}
                  />

                  <Form.Item
                    name="acceptTerms"
                    valuePropName="checked"
                    rules={[{ validator: (_, v) => (v ? Promise.resolve() : Promise.reject(new Error(t('book.termsRequired')))) }]}
                  >
                    <Checkbox>
                      {t('book.accept1')}{' '}
                      <Link to="/legal/terms" target="_blank">{t('book.termsLink')}</Link> {t('book.accept2')}{' '}
                      <Link to="/legal/cancellation" target="_blank">{t('book.policyLink')}</Link>.
                    </Checkbox>
                  </Form.Item>

                  <div className="btn-row">
                    <Button size="large" className="btn-outline" onClick={() => goTo(1)}>{t('common.back')}</Button>
                    <Button size="large" className="btn-gold" icon={<CheckCircleFilled />} onClick={submit} loading={sending} disabled={!quote.available}>{t('book.send')}</Button>
                  </div>
                </div>
              </Form>

              <aside className="book-summary">
                {selected ? (
                  <>
                    <img src={selected.images[0]} alt={tr(selected.name)} />
                    <div className="book-summary__body">
                      <span className="eyebrow">{selected.patron}</span>
                      <h3 className="heading">{tr(selected.name)}</h3>
                      <dl>
                        <dt>{t('common.checkIn')}</dt>
                        <dd>{values.dates?.[0]?.format('DD/MM/YYYY') ?? '—'}</dd>
                        <dt>{t('common.checkOut')}</dt>
                        <dd>{values.dates?.[1]?.format('DD/MM/YYYY') ?? '—'}</dd>
                        <dt>{t('book.guests')}</dt>
                        <dd>{t('resa.guestsLine', { a: values.adults ?? 1, c: values.children ?? 0 })}</dd>
                      </dl>
                      <div className="book-summary__lines">{priceLines}</div>
                      <div className="book-summary__total">
                        <span>{t('book.total')}</span>
                        <strong>{formatPrice(quote.total)}</strong>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="book-summary__body">
                    <h3 className="heading">{t('book.summary')}</h3>
                    <p className="muted">{t('book.chooseAcc')}</p>
                  </div>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

function FragmentLine({ label, value }) {
  return (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  )
}
