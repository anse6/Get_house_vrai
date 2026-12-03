import { useEffect, useMemo, useState } from 'react'
import {
  Card, Flex, Typography,
  Alert, Button, Col, DatePicker, Divider, Drawer, Form, Input, InputNumber, Radio, Row, Segmented, Select, Space, Spin, Tag,
} from 'antd'
import { CheckCircleFilled, HomeOutlined, SearchOutlined, UserAddOutlined, UserOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { api, fileUrl } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useAction, useDebounced } from '../utils/hooks'
import { ACC_TYPES, METHODS, SOURCES, money, options } from '../utils/format'
import { Empty } from './ui'
import { AvatarInitiales } from './AvatarWithPopover'
import { T } from '../i18n'

export default function NewReservation({ prefill, onClose, onCreated }) {
  const open = !!prefill
  const { isGerant } = useAuth()
  const [form] = Form.useForm()
  const [run, busy] = useAction()
  const [avail, setAvail] = useState({ list: [], loading: false, error: null })
  const [clientMode, setClientMode] = useState('new')
  const [clientSearch, setClientSearch] = useState('')
  const [clientOptions, setClientOptions] = useState([])
  const q = useDebounced(clientSearch)

  const dates = Form.useWatch('dates', form)
  const adults = Form.useWatch('adults', form)
  const children = Form.useWatch('children', form)
  const type = Form.useWatch('type', form)
  const accId = Form.useWatch('accommodation_id', form)
  const discount = Form.useWatch('discount_amount', form) || 0
  const extraBeds = Form.useWatch('extra_beds', form) || 0
  const payMode = Form.useWatch('pay_mode', form) || 'full'
  const payAmount = Form.useWatch('pay_amount', form) || 0

  useEffect(() => {
    if (!open) return
    form.resetFields()
    setClientMode('new')
    const ci = prefill.check_in ? dayjs(prefill.check_in) : dayjs()
    const co = prefill.check_out ? dayjs(prefill.check_out) : ci.add(1, 'day')
    form.setFieldsValue({
      dates: [ci, co],
      adults: 1,
      children: 0,
      type: 'all',
      source: 'comptoir',
      status: 'confirmee',
      extra_beds: 0,
      discount_amount: 0,
      pay_method: 'especes',
      pay_mode: 'full',
      accommodation_id: prefill.accommodation_id,
    })
  }, [open, prefill, form])

  // Disponibilités en temps réel
  useEffect(() => {
    if (!open || !dates?.[0] || !dates?.[1]) return
    let alive = true
    setAvail((s) => ({ ...s, loading: true, error: null }))
    api
      .get('/accommodations/availability', {
        check_in: dates[0].format('YYYY-MM-DD'),
        check_out: dates[1].format('YYYY-MM-DD'),
        adults: adults || 1,
        children: children || 0,
        type: type === 'all' ? undefined : type,
      })
      .then((list) => {
        if (!alive) return
        setAvail({ list, loading: false })
        const cur = form.getFieldValue('accommodation_id')
        if (cur && !list.some((a) => a.id === cur)) form.setFieldValue('accommodation_id', undefined)
      })
      .catch((e) => alive && setAvail({ list: [], loading: false, error: e.message }))
    return () => {
      alive = false
    }
  }, [open, dates, adults, children, type, form])

  useEffect(() => {
    if (clientMode !== 'existing') return
    api
      .list('/clients', { search: q, per_page: 12 })
      .then((j) =>
        setClientOptions(
          j.data.map((c) => ({
            value: c.id,
            label: (
              <span>
                <AvatarInitiales name={c.full_name} size={22} style={{ marginRight: 8 }} />
                {c.full_name} <Typography.Text type="secondary">· {c.phone}</Typography.Text> {c.is_vip && <Tag color="gold">{T("VIP")}</Tag>}
                {c.is_blacklisted && <Tag color="red">{T("Liste noire")}</Tag>}
              </span>
            ),
            disabled: c.is_blacklisted,
          })),
        ),
      )
      .catch(() => {})
  }, [q, clientMode])

  const selected = avail.list.find((a) => a.id === accId)
  const nights = dates?.[0] && dates?.[1] ? dates[1].diff(dates[0], 'day') : 0
  const estimate = useMemo(() => {
    if (!selected) return null
    const beds = (selected.extra_bed_price || 0) * extraBeds * nights
    return Math.max(selected.quote.accommodation_amount + beds - discount, 0)
  }, [selected, extraBeds, nights, discount])

  const submit = async (v) => {
    const body = {
      accommodation_id: v.accommodation_id,
      check_in: v.dates[0].format('YYYY-MM-DD'),
      check_out: v.dates[1].format('YYYY-MM-DD'),
      adults: v.adults,
      children: v.children,
      extra_beds: v.extra_beds,
      source: v.source,
      status: v.status,
      discount_amount: v.discount_amount || 0,
      discount_reason: v.discount_reason,
      purpose: v.purpose,
      special_requests: v.special_requests,
      internal_notes: v.internal_notes,
    }
    if (clientMode === 'existing') body.client_id = v.client_id
    else body.client = { first_name: v.first_name, last_name: v.last_name, phone: v.phone, email: v.email, nationality: v.nationality }
    // Paiement à l'enregistrement : totalité (montant exact calculé par le serveur) ou avance
    if (v.pay_mode === 'full') body.payment = { full: true, method: v.pay_method, transaction_reference: v.pay_ref }
    else if (v.pay_mode === 'partial' && v.pay_amount > 0)
      body.payment = { amount: v.pay_amount, method: v.pay_method, transaction_reference: v.pay_ref }
    const res = await run(() => api.post('/reservations', body))
    onCreated(res.data)
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      size={760}
      title={T("Nouvelle réservation")}
      forceRender
      footer={
        <div className="bo-drawer-footer">
          <div className="bo-drawer-footer__info">
            {selected ? (
              <>
                <div className="ant-typography ant-typography-secondary" style={{ fontSize: 12 }}>
                  {selected.code} · {nights}{" "}{T("nuit")}{nights > 1 ? 's' : ''}{" "}{T("· estimation hors services et taxes")}</div>
                <div style={{ fontSize: 20, fontWeight: 800 }}>{money(estimate)}</div>
              </>
            ) : (
              <span className="ant-typography ant-typography-secondary">{T("Choisissez un hébergement disponible")}</span>
            )}
          </div>
          <div className="bo-drawer-footer__actions">
            <Button onClick={onClose}>{T("Annuler")}</Button>
            <Button type="primary" size="large" loading={busy} onClick={() => form.submit()} disabled={!selected}>{T("Enregistrer la réservation")}</Button>
          </div>
        </div>
      }
    >
      <Form form={form} layout="vertical" onFinish={submit}>
        <p className="required-legend"><span className="required-legend__star">*</span>{" "}{T("Les champs marqués d’une étoile rouge (*) sont obligatoires.")}</p>
        <div className="bo-eyebrow" style={{ marginBottom: 10 }}>{T("1 · Séjour")}</div>
        <Row gutter={12}>
          <Col xs={24} md={12}>
            <Form.Item name="dates" label={T("Arrivée → départ")} rules={[{ required: true, message: T("Dates obligatoires") }]}>
              <DatePicker.RangePicker
                format="ddd DD/MM/YYYY"
                style={{ width: '100%' }}
                allowClear={false}
                disabledDate={(d) => !isGerant && d.isBefore(dayjs().subtract(1, 'day'), 'day')}
              />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item name="adults" label={T("Adultes")}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={12} md={6}>
            <Form.Item name="children" label={T("Enfants")}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, margin: '4px 0 10px' }}>
          <div className="bo-eyebrow" style={{ margin: 0 }}>{T("2 · Hébergement disponible")}{" "}{nights > 0 && <span className="ant-typography ant-typography-secondary" style={{ letterSpacing: 0, textTransform: 'none' }}>({nights}{" "}{T("nuit")}{nights > 1 ? 's' : ''})</span>}
          </div>
          <Form.Item name="type" noStyle>
            <Segmented size="small" options={[{ value: 'all', label: T("Tous") }, ...options(ACC_TYPES)]} />
          </Form.Item>
        </div>
        <Form.Item name="accommodation_id" hidden rules={[{ required: true, message: T("Choisissez un hébergement") }]}>
          <Input />
        </Form.Item>
        <div style={{ marginBottom: 20 }}>
          <Spin spinning={avail.loading}>
            {avail.error && <Alert type="error" title={avail.error} showIcon />}
            {!avail.error && avail.list.length === 0 && !avail.loading && (
              <Empty>{T("Aucun hébergement libre pour ces dates et ce nombre de personnes.")}</Empty>
            )}
            <Row gutter={[10, 10]}>
              {avail.list.map((a) => {
                const on = a.id === accId
                return (
                  <Col key={a.id} xs={12} md={8}>
                    <Card
                      hoverable
                      size="small"
                      onClick={() => form.setFieldValue('accommodation_id', a.id)}
                      style={{ borderColor: on ? '#3a1d9e' : undefined, borderWidth: on ? 2 : 1, background: on ? '#f5f2ff' : undefined, boxShadow: 'none' }}
                      cover={a.cover_image ? <img src={fileUrl(a.cover_image)} alt="" style={{ height: 96, objectFit: 'cover' }} /> : null}
                      styles={{ body: { padding: 10 } }}
                    >
                      <Flex justify="space-between" align="flex-start" gap={6}>
                        <div style={{ minWidth: 0 }}>
                          <Typography.Text strong>{a.code}</Typography.Text>
                          <Typography.Text type="secondary" ellipsis style={{ fontSize: 12, display: 'block' }}>{a.name}</Typography.Text>
                          <Typography.Text strong style={{ color: '#3a1d9e' }}>{money(a.quote.accommodation_amount)}</Typography.Text>
                        </div>
                        {on && <CheckCircleFilled style={{ color: '#3a1d9e', fontSize: 18 }} />}
                      </Flex>
                    </Card>
                  </Col>
                )
              })}
            </Row>
          </Spin>
        </div>

        <Divider style={{ margin: '8px 0 16px' }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div className="bo-eyebrow" style={{ margin: 0 }}>{T("3 · Client")}</div>
          <Segmented
            size="small"
            value={clientMode}
            onChange={setClientMode}
            options={[
              { value: 'new', label: T("Nouveau"), icon: <UserAddOutlined /> },
              { value: 'existing', label: T("Client existant"), icon: <UserOutlined /> },
            ]}
          />
        </div>
        {clientMode === 'existing' ? (
          <Form.Item name="client_id" rules={[{ required: true, message: T("Choisissez le client") }]}>
            <Select
              showSearch
              filterOption={false}
              onSearch={setClientSearch}
              options={clientOptions}
              placeholder={T("Nom, téléphone, e-mail ou n° de pièce…")}
              suffixIcon={<SearchOutlined />}
              notFoundContent={T("Aucun client trouvé")}
            />
          </Form.Item>
        ) : (
          <Row gutter={12}>
            <Col xs={24} md={12}>
              <Form.Item name="first_name" label={T("Prénom")} rules={[{ required: true, message: T("Obligatoire") }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="last_name" label={T("Nom")} rules={[{ required: true, message: T("Obligatoire") }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="phone" label={T("Téléphone")} rules={[{ required: true, message: T("Obligatoire") }]} extra={T("Un client existant avec ce numéro est retrouvé automatiquement.")}>
                <Input placeholder={T("+237 6XX XX XX XX")} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="email" label="E-mail" rules={[{ type: 'email', message: T("E-mail invalide") }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="nationality" label={T("Nationalité")}>
                <Input placeholder={T("Cameroun")} />
              </Form.Item>
            </Col>
          </Row>
        )}

        <Divider style={{ margin: '8px 0 16px' }} />
        <div className="bo-eyebrow" style={{ marginBottom: 10 }}>{T("4 · Détails")}</div>
        <Row gutter={12}>
          <Col xs={24} md={8}>
            <Form.Item name="source" label={T("Canal")}>
              <Select options={options(SOURCES)} />
            </Form.Item>
          </Col>
          <Col xs={24} md={8}>
            <Form.Item name="status" label={T("Statut")}>
              <Radio.Group optionType="button" buttonStyle="solid" options={[{ value: 'confirmee', label: T("Confirmée") }, { value: 'en_attente', label: T("En attente") }]} />
            </Form.Item>
          </Col>
          {selected?.extra_bed_available && (
            <Col xs={12} md={8}>
              <Form.Item name="extra_beds" label={T("Lits supp. ({0}/nuit)", [money(selected.extra_bed_price)])}>
                <InputNumber min={0} max={3} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          )}
          <Col xs={12} md={8}>
            <Form.Item name="discount_amount" label={T("Remise (FCFA)")} extra={!isGerant ? T("Une remise doit être validée par le gérant.") : undefined}>
              <InputNumber min={0} step={1000} style={{ width: '100%' }} disabled={!isGerant} />
            </Form.Item>
          </Col>
          {discount > 0 && (
            <Col xs={24} md={8}>
              <Form.Item name="discount_reason" label={T("Motif de la remise")} rules={[{ required: true, message: T("Motif obligatoire") }]}>
                <Input />
              </Form.Item>
            </Col>
          )}
          <Col xs={24}>
            <Form.Item name="special_requests" label={T("Demandes du client")}>
              <Input.TextArea rows={2} placeholder={T("Lit bébé, arrivée tardive, étage bas…")} />
            </Form.Item>
          </Col>
        </Row>

        <div className="bo-eyebrow" style={{ marginBottom: 10 }}>{T("5 · Paiement")}</div>
        <Form.Item name="pay_mode">
          <Radio.Group
            optionType="button"
            buttonStyle="solid"
            options={[
              { value: 'full', label: T("Payé en totalité") },
              { value: 'partial', label: T("Avance (partiellement payé)") },
              { value: 'none', label: T("Non payé") },
            ]}
          />
        </Form.Item>
        {payMode !== 'none' && (
          <Row gutter={12}>
            <Col xs={24} md={8}>
              {payMode === 'full' ? (
                <Form.Item label={T("Montant encaissé")}>
                  <div className="bo-pay-full">{estimate != null ? money(estimate) : '—'}</div>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>{T("Totalité du séjour")}</Typography.Text>
                </Form.Item>
              ) : (
                <Form.Item
                  name="pay_amount"
                  label={T("Montant de l’avance")}
                  rules={[
                    { required: true, message: T("Saisissez le montant reçu") },
                    {
                      validator: (_, v) =>
                        !v || !estimate || v < estimate
                          ? Promise.resolve()
                          : Promise.reject(new Error(T('Égal ou supérieur au total : choisissez « Payé en totalité »'))),
                    },
                  ]}
                  extra={estimate ? T("Reste à payer : {0}", [money(Math.max(estimate - payAmount, 0))]) : undefined}
                >
                  <InputNumber min={1} step={5000} style={{ width: '100%' }} placeholder={T("Ex. 20 000")} />
                </Form.Item>
              )}
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="pay_method" label={T("Mode de paiement")}>
                <Select options={options(METHODS).filter((o) => o.value !== 'non_precise')} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="pay_ref" label={T("Réf. transaction")}>
                <Input placeholder={T("ID Mobile Money…")} />
              </Form.Item>
            </Col>
          </Row>
        )}
        <Space />
      </Form>
    </Drawer>
  )
}
