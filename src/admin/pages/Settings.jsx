import { useEffect, useState } from 'react'
import { Button, Card, Col, Form, Input, InputNumber, Rate, Row, Skeleton, Switch, Tabs, TimePicker, Upload } from 'antd'
import { SaveOutlined, UploadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { api, fileUrl } from '../api/client'
import { useAction } from '../utils/hooks'
import { useAuth } from '../auth/AuthContext'
import { PageHeader } from '../components/ui'
import { T } from '../i18n'

const TIME_FIELDS = ['check_in_time', 'check_out_time']

export default function Settings() {
  const [form] = Form.useForm()
  const [company, setCompany] = useState(null)
  const [run, busy] = useAction()
  const { readOnly } = useAuth()

  const fill = (c) => setCompany(c)
  // Remplit le formulaire une fois qu'il est affiché
  useEffect(() => {
    if (!company) return
    const v = { ...company }
    TIME_FIELDS.forEach((f) => (v[f] = company[f] ? dayjs(company[f], 'HH:mm') : null))
    form.setFieldsValue(v)
  }, [company, form])
  useEffect(() => {
    api.get('/company').then(fill)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const save = async (v) => {
    const body = { ...v }
    TIME_FIELDS.forEach((f) => (body[f] = v[f] ? v[f].format('HH:mm') : null))
    const res = await run(() => api.put('/company', body))
    fill(res.data)
  }
  const upload = (field) => (file) => {
    run(() => api.upload(`/company/${field}`, file)).then((res) => fill(res.data))
    return false
  }

  if (!company) return <Skeleton active paragraph={{ rows: 12 }} style={{ marginTop: 24 }} />
  const Field = (name, label, span = 12, props = {}) => (
    <Col xs={24} md={span}>
      <Form.Item name={name} label={T(label)} {...props}>
        <Input />
      </Form.Item>
    </Col>
  )

  return (
    <>
      <PageHeader
        title={T("Paramètres de l’établissement")}
        subtitle={T("Ces informations apparaissent sur les factures, les reçus et le site.")}
        actions={!readOnly && <Button type="primary" icon={<SaveOutlined />} loading={busy} onClick={() => form.submit()}>{T("Enregistrer")}</Button>}
      />
      <Card>
        {/* Paramètres modifiés par le gérant ; l'administrateur les consulte */}
        <Form form={form} layout="vertical" onFinish={save} requiredMark={false} disabled={readOnly}>
          <Tabs
            items={[
              {
                key: 'id',
                label: T("Identité"),
                forceRender: true,
                children: (
                  <Row gutter={16}>
                    <Col xs={24} md={6}>
                      <div className="bo-eyebrow">{T("Logo")}</div>
                      <div style={{ width: 140, height: 140, borderRadius: 16, border: '1px dashed #d8d5e6', display: 'grid', placeItems: 'center', overflow: 'hidden', marginBottom: 10, background: '#faf9fd' }}>
                        {company.logo_url ? <img src={fileUrl(company.logo_url)} alt="" style={{ maxWidth: '90%', maxHeight: '90%' }} /> : <span className="bo-muted">{T("Aucun logo")}</span>}
                      </div>
                      <Upload accept="image/*" showUploadList={false} beforeUpload={upload('logo')}>
                        <Button icon={<UploadOutlined />}>{T("Changer le logo")}</Button>
                      </Upload>
                    </Col>
                    <Col xs={24} md={18}>
                      <Row gutter={16}>
                        {Field('name', 'Nom commercial', 12, { rules: [{ required: true }] })}
                        {Field('legal_name', 'Raison sociale')}
                        {Field('slogan', 'Slogan', 24)}
                        <Col span={24}><Form.Item name="description" label={T("Présentation")}><Input.TextArea rows={3} /></Form.Item></Col>
                        <Col xs={24} md={8}><Form.Item name="stars" label={T("Classement")}><Rate /></Form.Item></Col>
                        {Field('tax_id', 'NIU', 8)}
                        {Field('trade_register', 'RCCM', 8)}
                      </Row>
                    </Col>
                  </Row>
                ),
              },
              {
                key: 'contact',
                label: T("Coordonnées"),
                forceRender: true,
                children: (
                  <Row gutter={16}>
                    {Field('phone', 'Téléphone', 8)}
                    {Field('phone2', 'Téléphone 2', 8)}
                    {Field('whatsapp', 'WhatsApp', 8)}
                    {Field('email', 'E-mail', 12, { rules: [{ type: 'email' }] })}
                    {Field('website', 'Site web')}
                    {Field('address', 'Adresse', 24)}
                    {Field('city', 'Ville', 8)}
                    {Field('region', 'Région', 8)}
                    {Field('country', 'Pays', 8)}
                    {Field('facebook', 'Facebook', 8)}
                    {Field('instagram', 'Instagram', 8)}
                    {Field('tiktok', 'TikTok', 8)}
                  </Row>
                ),
              },
              {
                key: 'ops',
                label: T("Exploitation & réservations"),
                forceRender: true,
                children: (
                  <Row gutter={16}>
                    <Col xs={12} md={6}><Form.Item name="check_in_time" label={T("Heure d’arrivée")}><TimePicker format="HH:mm" minuteStep={15} style={{ width: '100%' }} /></Form.Item></Col>
                    <Col xs={12} md={6}><Form.Item name="check_out_time" label={T("Heure de départ")}><TimePicker format="HH:mm" minuteStep={15} style={{ width: '100%' }} /></Form.Item></Col>
                    <Col xs={12} md={6}><Form.Item name="deposit_percentage" label={T("Acompte demandé (%)")}><InputNumber min={0} max={100} style={{ width: '100%' }} /></Form.Item></Col>
                    <Col xs={12} md={6}><Form.Item name="currency_symbol" label={T("Symbole monétaire")}><Input /></Form.Item></Col>
                    <Col xs={24} md={12}><Form.Item name="online_booking_enabled" label={T("Réservation en ligne activée")} valuePropName="checked"><Switch /></Form.Item></Col>
                    <Col xs={24} md={12}><Form.Item name="online_booking_auto_confirm" label={T("Confirmer automatiquement les réservations en ligne")} valuePropName="checked"><Switch /></Form.Item></Col>
                    <Col span={24}><Form.Item name="cancellation_policy" label={T("Conditions d’annulation")}><Input.TextArea rows={3} /></Form.Item></Col>
                    <Col span={24}><Form.Item name="house_rules" label={T("Règlement intérieur")}><Input.TextArea rows={3} /></Form.Item></Col>
                  </Row>
                ),
              },
              {
                key: 'billing',
                label: T("Facturation & taxes"),
                forceRender: true,
                children: (
                  <Row gutter={16}>
                    <Col xs={12} md={6}><Form.Item name="tax_rate" label={T("TVA (%)")}><InputNumber min={0} max={100} step={0.25} style={{ width: '100%' }} /></Form.Item></Col>
                    <Col xs={12} md={6}><Form.Item name="prices_include_tax" label={T("Prix affichés TTC")} valuePropName="checked"><Switch /></Form.Item></Col>
                    <Col xs={12} md={6}><Form.Item name="tourist_tax_per_night" label={T("Taxe de séjour / pers. / nuit")}><InputNumber min={0} step={100} style={{ width: '100%' }} /></Form.Item></Col>
                    {Field('invoice_prefix', 'Préfixe des factures', 6)}
                    {Field('bank_name', 'Banque')}
                    {Field('bank_account', 'N° de compte')}
                    {Field('mobile_money_numbers', 'Numéros Mobile Money', 24)}
                    <Col span={24}><Form.Item name="invoice_footer" label={T("Pied de facture")}><Input.TextArea rows={2} /></Form.Item></Col>
                  </Row>
                ),
              },
            ]}
          />
        </Form>
      </Card>
    </>
  )
}
