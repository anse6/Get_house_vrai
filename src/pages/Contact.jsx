import { useState } from 'react'
import { Alert, App, Button, Col, Form, Input, Row } from 'antd'
import { ArrowRightOutlined, EnvironmentOutlined } from '@ant-design/icons'
import RequiredLegend from '../components/common/RequiredLegend'
import Seo from '../components/common/Seo'
import { publicApi } from '../api/publicApi'
import { SITE } from '../data/site'
import { useLang } from '../i18n/LanguageContext'

// Page Contact : bandeau titre, carte « Préparons votre séjour » (coordonnées) et formulaire.
// Les messages sont enregistrés par l'API et traités dans l'espace de gestion (menu « Messages »).
export default function Contact() {
  const { t, lang } = useLang()
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const onFinish = async (v) => {
    setBusy(true)
    setError(null)
    try {
      await publicApi.contact({ ...v, language: lang })
      message.success(t('contact.success'))
      form.resetFields()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const required = [{ required: true, whitespace: true, message: t('contact.required') }]
  // au moins un moyen de répondre : e-mail ou téléphone
  const reachRule = ({ getFieldValue }) => ({
    validator() {
      return getFieldValue('email') || getFieldValue('phone')
        ? Promise.resolve()
        : Promise.reject(new Error(t('contact.reachRequired')))
    },
  })
  const tel = (p) => `tel:${p.replace(/\s/g, '')}`

  return (
    <>
      <Seo title={t('seo.contact.title')} description={t('seo.contact.description')} />

      <section className="contact-hero">
        <div className="container fade-up">
          <h1 className="heading heading--italic">{t('contact.title')}</h1>
          <p>{t('contact.subtitle')}</p>
        </div>
      </section>

      <section className="section contact-page">
        <div className="container contact-page__grid">
          <aside className="contact-plan reveal">
            <h2>{t('contact.planTitle')}</h2>
            <p className="contact-plan__text">{t('contact.planText')}</p>
            <hr />
            <dl>
              <dt>{t('contact.callUs')}</dt>
              <dd>
                {SITE.phones.map((p) => (
                  <a key={p} href={tel(p)}>{p}</a>
                ))}
              </dd>
              <dt>{t('contact.emailRes')}</dt>
              <dd><a href={`mailto:${SITE.email}`}>{SITE.email}</a></dd>
              <dt>{t('contact.findUs')}</dt>
              <dd>
                <a href={SITE.mapsUrl} target="_blank" rel="noreferrer">
                  {SITE.location}
                  <br />
                  Cameroun
                </a>
              </dd>
            </dl>
            <div className="contact-plan__foot">{t('contact.tagline')}</div>
          </aside>

          <div className="contact-form reveal">
            <h2>{t('contact.sendTitle')}</h2>
            {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} />}
            <Form form={form} layout="vertical" onFinish={onFinish}>
              <RequiredLegend />
              <Form.Item name="full_name" label={t('contact.fullName')} rules={required}>
                <Input autoComplete="name" />
              </Form.Item>
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item name="phone" label={t('contact.phoneNumber')} dependencies={['email']} rules={[reachRule]}>
                    <Input autoComplete="tel" inputMode="tel" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="email"
                    label={t('contact.emailAddress')}
                    dependencies={['phone']}
                    rules={[{ type: 'email', message: t('contact.invalidEmail') }, reachRule]}
                  >
                    <Input autoComplete="email" inputMode="email" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="subject" label={t('contact.subjectLabel')}>
                <Input maxLength={150} />
              </Form.Item>
              <Form.Item
                name="message"
                label={t('contact.messageLabel')}
                rules={[...required, { min: 5, message: t('contact.tooShort') }]}
              >
                <Input.TextArea rows={5} maxLength={4000} />
              </Form.Item>
              <Button htmlType="submit" block size="large" className="contact-form__submit" loading={busy}>
                {t('contact.sendBtn')} <ArrowRightOutlined />
              </Button>
            </Form>
          </div>
        </div>

        <div className="container">
          <div className="contact-map reveal">
            <div className="contact-map__text">
              <span className="eyebrow">{t('contact.location')}</span>
              <h2 className="heading">{t('contact.mapTitle')}</h2>
              <p className="muted">{t('contact.mapText')}</p>
              <a href={SITE.mapsUrl} target="_blank" rel="noreferrer" className="link-arrow link-arrow--underline">
                <EnvironmentOutlined /> {t('footer.directions')}
              </a>
            </div>
            <iframe
              title={t('contact.mapTitle')}
              src={SITE.mapsEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </>
  )
}
