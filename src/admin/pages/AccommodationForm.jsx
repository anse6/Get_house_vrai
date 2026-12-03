import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Flex, Typography,
  Alert, Button, Card, Checkbox, Col, Form, Image, Input, InputNumber, Modal, Popconfirm, Radio, Row, Select, Skeleton, Space, Switch, Tabs, Tag, Upload,
} from 'antd'
import {
  ArrowLeftOutlined, CalendarOutlined, DeleteOutlined, InboxOutlined, SaveOutlined, StarFilled, StarOutlined,
} from '@ant-design/icons'
import { api, fileUrl } from '../api/client'
import List from '../components/RowList'
import { useAuth } from '../auth/AuthContext'
import { useAction } from '../utils/hooks'
import { ACC_STATUS, ACC_TYPES, AMENITIES, dateShort, money, options } from '../utils/format'
import { Ref, Cols, AccStatus, CardTitle, PageHeader, ResStatus } from '../components/ui'
import { useBO } from '../components/AppLayout'
import StatusTag from '../components/StatusTag'
import { AvatarInitiales, PersonCell } from '../components/AvatarWithPopover'
import { T } from '../i18n'

const CATEGORIES = {
  chambre: ['standard', 'confort', 'superieure', 'deluxe', 'suite', 'familiale'],
  studio: ['standard', 'confort', 'superieur'],
  appartement: ['T1', 'T2', 'T3', 'T4', 'duplex', 'villa'],
}

export default function AccommodationForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const { isGerant, canEdit } = useAuth()
  const { openReservation, openNewReservation } = useBO()
  const [form] = Form.useForm()
  const [acc, setAcc] = useState(null)
  const [run, busy] = useAction()
  const type = Form.useWatch('type', form)
  const readOnly = !isGerant // seul le gérant crée et modifie les hébergements

  const load = () =>
    api.get(`/accommodations/${id}`).then((a) => {
      setAcc(a)
      form.setFieldsValue({ ...a, amenities: Object.keys(AMENITIES).filter((k) => a[k]) })
    })

  useEffect(() => {
    if (isNew) {
      form.setFieldsValue({
        type: 'chambre', max_adults: 2, max_children: 0, bedrooms: 1, bathrooms: 1, double_beds: 1, single_beds: 0, min_nights: 1,
        is_active: true, is_bookable_online: true, status: 'disponible', amenities: ['has_drinking_water', 'has_hot_water', 'has_air_conditioning', 'has_tv'],
      })
    } else load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const submit = async (v) => {
    const { amenities = [], ...rest } = v
    const body = { ...rest }
    Object.keys(AMENITIES).forEach((k) => (body[k] = amenities.includes(k)))
    const res = await run(() => (isNew ? api.post('/accommodations', body) : api.put(`/accommodations/${id}`, body)))
    if (isNew) navigate(`/app/hebergements/${res.data.id}`, { replace: true })
    else load()
  }

  const uploadImages = async ({ fileList }) => {
    const files = fileList.map((f) => f.originFileObj).filter(Boolean)
    if (!files.length) return
    await run(() => api.upload(`/accommodations/${id}/images`, files, 'files'))
    load()
  }

  const archive = () =>
    Modal.confirm({
      title: T("Archiver / supprimer cet hébergement ?"),
      content: T("S’il a un historique de réservations, il sera archivé (retiré de la vente) au lieu d’être supprimé."),
      okButtonProps: { danger: true },
      okText: T("Confirmer"),
      onOk: () => run(() => api.del(`/accommodations/${id}`)).then(() => navigate('/app/hebergements')),
    })

  if (!isNew && !acc) return <Skeleton active paragraph={{ rows: 14 }} style={{ marginTop: 24 }} />

  const general = (
    <Row gutter={16}>
      <Col xs={24} md={8}>
        <Form.Item name="type" label={T("Type")} rules={[{ required: true }]}>
          <Radio.Group optionType="button" buttonStyle="solid" options={options(ACC_TYPES)} />
        </Form.Item>
      </Col>
      <Col xs={12} md={8}>
        <Form.Item name="code" label={T("Code")} rules={[{ required: true, message: T("Code obligatoire") }]} extra={T("Ex. : CH-3, STU-3, APP-3")}>
          <Input style={{ textTransform: 'uppercase' }} />
        </Form.Item>
      </Col>
      <Col xs={12} md={8}>
        <Form.Item name="category" label={T("Catégorie")}>
          <Select allowClear options={(CATEGORIES[type] || []).map((c) => ({ value: c, label: c }))} />
        </Form.Item>
      </Col>
      <Col span={24}>
        <Form.Item name="name" label={T("Nom affiché")} rules={[{ required: true, message: T("Nom obligatoire") }]}>
          <Input placeholder={T("Studio St. Rita")} />
        </Form.Item>
      </Col>
      <Col span={24}>
        <Form.Item name="short_description" label={T("Accroche (site web)")}>
          <Input maxLength={255} showCount />
        </Form.Item>
      </Col>
      <Col span={24}>
        <Form.Item name="description" label={T("Description complète")}>
          <Input.TextArea rows={4} />
        </Form.Item>
      </Col>
      <Col xs={12} md={6}><Form.Item name="building" label={T("Bâtiment")}><Input /></Form.Item></Col>
      <Col xs={12} md={6}><Form.Item name="floor" label={T("Étage")}><InputNumber style={{ width: '100%' }} /></Form.Item></Col>
      <Col xs={12} md={6}><Form.Item name="view" label={T("Vue")}><Input placeholder={T("jardin, ville…")} /></Form.Item></Col>
      <Col xs={12} md={6}><Form.Item name="surface_m2" label={T("Surface (m²)")}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item></Col>
    </Row>
  )

  const capacity = (
    <Row gutter={16}>
      {[
        ['bedrooms', T("Chambres"), 0], ['bathrooms', T("Salles de bain"), 0],
        ['living_rooms', T("Salons"), 0], ['kitchens', T("Cuisines"), 0], ['double_beds', T("Lits doubles"), 0], ['single_beds', T("Lits simples"), 0],
      ].map(([n, l, min]) => (
        <Col key={n} xs={12} md={6}><Form.Item name={n} label={l}><InputNumber min={min} style={{ width: '100%' }} /></Form.Item></Col>
      ))}
      <Col xs={12} md={6}>
        <Form.Item name="bed_type" label={T("Type de lit")}>
          <Select allowClear options={['simple', 'double', 'queen', 'king', 'superposes'].map((v) => ({ value: v, label: v }))} />
        </Form.Item>
      </Col>
      <Col xs={12} md={6}><Form.Item name="extra_bed_available" label={T("Lit supplémentaire")} valuePropName="checked"><Switch /></Form.Item></Col>
      <Col xs={12} md={6}><Form.Item name="extra_bed_price" label={T("Prix lit supp. / nuit")}><InputNumber min={0} step={1000} style={{ width: '100%' }} /></Form.Item></Col>
      <Col span={24}>
        <Form.Item name="amenities" label={T("Équipements")}>
          <Checkbox.Group style={{ width: '100%' }}>
            <Row gutter={[8, 8]}>
              {Object.entries(AMENITIES).map(([k, l]) => (
                <Col key={k} xs={12} md={8} lg={6}><Checkbox value={k}>{l}</Checkbox></Col>
              ))}
            </Row>
          </Checkbox.Group>
        </Form.Item>
      </Col>
      <Col span={24}><Form.Item name="other_amenities" label={T("Autres équipements")}><Select mode="tags" placeholder={T("Fer à repasser, sèche-cheveux…")} /></Form.Item></Col>
    </Row>
  )

  const pricing = (
    <Row gutter={16}>
      <Col span={24}><Alert type="info" showIcon style={{ marginBottom: 16 }} title={T("Le tarif week-end s’applique aux nuits de vendredi et samedi. Les tarifs semaine (7 nuits+) et mois (30 nuits+) sont appliqués automatiquement s’ils sont plus avantageux. Les réservations existantes conservent leur prix.")} /></Col>
      <Col xs={24} md={8}><Form.Item name="price_per_night" label={T("Prix par nuit")} rules={[{ required: true, message: T("Obligatoire") }]}><InputNumber min={0} step={5000} style={{ width: '100%' }} suffix={T("FCFA")} /></Form.Item></Col>
      <Col xs={24} md={8}><Form.Item name="weekend_price" label={T("Prix nuit week-end")}><InputNumber min={0} step={5000} style={{ width: '100%' }} suffix={T("FCFA")} /></Form.Item></Col>
      <Col xs={24} md={8}><Form.Item name="hourly_price" label={T("Prix à l’heure (repos)")}><InputNumber min={0} step={1000} style={{ width: '100%' }} suffix={T("FCFA")} /></Form.Item></Col>
      <Col xs={24} md={8}><Form.Item name="price_per_week" label={T("Prix à la semaine")}><InputNumber min={0} step={10000} style={{ width: '100%' }} suffix={T("FCFA")} /></Form.Item></Col>
      <Col xs={24} md={8}><Form.Item name="price_per_month" label={T("Prix au mois")}><InputNumber min={0} step={50000} style={{ width: '100%' }} suffix={T("FCFA")} /></Form.Item></Col>
      <Col xs={24} md={8}><Form.Item name="caution_amount" label={T("Caution")}><InputNumber min={0} step={10000} style={{ width: '100%' }} suffix={T("FCFA")} /></Form.Item></Col>
      <Col xs={12} md={8}><Form.Item name="min_nights" label={T("Séjour minimum (nuits)")}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item></Col>
      <Col xs={12} md={8}><Form.Item name="max_nights" label={T("Séjour maximum (nuits)")}><InputNumber min={1} style={{ width: '100%' }} /></Form.Item></Col>
    </Row>
  )

  const visibility = (
    <Row gutter={16}>
      <Col xs={24} md={8}><Form.Item name="status" label={T("Statut actuel")}><Select options={options(ACC_STATUS)} /></Form.Item></Col>
      <Col xs={8} md={5}><Form.Item name="is_active" label={T("Actif")} valuePropName="checked"><Switch /></Form.Item></Col>
      <Col xs={8} md={5}><Form.Item name="is_bookable_online" label={T("Réservable sur le site")} valuePropName="checked"><Switch /></Form.Item></Col>
      <Col xs={8} md={6}><Form.Item name="is_featured" label={T("Mis en avant")} valuePropName="checked"><Switch /></Form.Item></Col>
      <Col span={24}><Form.Item name="internal_notes" label={T("Notes internes (non visibles par les clients)")}><Input.TextArea rows={4} /></Form.Item></Col>
    </Row>
  )

  return (
    <>
      <PageHeader
        eyebrow={<a onClick={() => navigate('/app/hebergements')}><ArrowLeftOutlined />{" "}{T("Hébergements")}</a>}
        title={isNew ? T("Nouvel hébergement") : acc.name}
        subtitle={!isNew && <Space><Ref>{acc.code}</Ref><AccStatus value={acc.status} />{!acc.is_active && <Tag color="red">{T("Archivé")}</Tag>}</Space>}
        actions={
          <>
            {!isNew && canEdit && <Button icon={<CalendarOutlined />} onClick={() => openNewReservation({ accommodation_id: acc.id })}>{T("Réserver")}</Button>}
            {!isNew && isGerant && <Button danger icon={<DeleteOutlined />} onClick={archive}>{T("Archiver")}</Button>}
            {isGerant && <Button type="primary" icon={<SaveOutlined />} loading={busy} onClick={() => form.submit()}>{T("Enregistrer")}</Button>}
          </>
        }
      />
      {readOnly && <Alert type="info" showIcon style={{ marginBottom: 16 }} title={T("Consultation uniquement : seuls l’administrateur et le gérant modifient les hébergements.")} />}

      <Cols kind="main" style={{ marginTop: 0 }}>
        <Card>
          <Form form={form} layout="vertical" onFinish={submit} requiredMark={false} disabled={readOnly}>
            <Tabs
              items={[
                { key: 'g', label: T("Général"), children: general, forceRender: true },
                { key: 'c', label: T("Capacité & équipements"), children: capacity, forceRender: true },
                { key: 'p', label: T("Tarifs"), children: pricing, forceRender: true },
                { key: 'v', label: T("Statut & visibilité"), children: visibility, forceRender: true },
              ]}
            />
          </Form>
        </Card>

        <Flex vertical gap={16}>
          {!isNew && (
            <Card title={<CardTitle>{T("Photos (")}{acc.images.length})</CardTitle>}>
              <Image.PreviewGroup>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 12 }}>
                  {acc.images.map((img) => (
                    <div key={img.id} style={{ position: 'relative' }}>
                      <Image src={fileUrl(img.url)} style={{ aspectRatio: '1', objectFit: 'cover', borderRadius: 10 }} />
                      {isGerant && (
                        <Space size={2} style={{ position: 'absolute', top: 4, right: 4 }}>
                          <Button
                            size="small"
                            shape="circle"
                            icon={img.is_cover ? <StarFilled style={{ color: '#e2a507' }} /> : <StarOutlined />}
                            title={T("Photo principale")}
                            onClick={() => run(() => api.patch(`/accommodations/${id}/images/${img.id}`, { is_cover: true })).then(load)}
                          />
                          <Popconfirm title={T("Supprimer cette photo ?")} onConfirm={() => run(() => api.del(`/accommodations/${id}/images/${img.id}`)).then(load)}>
                            <Button size="small" shape="circle" danger icon={<DeleteOutlined />} />
                          </Popconfirm>
                        </Space>
                      )}
                    </div>
                  ))}
                </div>
              </Image.PreviewGroup>
              {isGerant && (
                <Upload.Dragger multiple accept="image/*" beforeUpload={() => false} showUploadList={false} onChange={uploadImages} fileList={[]}>
                  <p className="ant-upload-drag-icon"><InboxOutlined /></p>
                  <p className="ant-upload-text">{T("Glissez des photos ou cliquez")}</p>
                  <p className="ant-upload-hint">{T("JPG, PNG, WEBP · 10 Mo max")}</p>
                </Upload.Dragger>
              )}
            </Card>
          )}
          {!isNew && (
            <Card title={<CardTitle icon={<CalendarOutlined />}>{T("Occupation")}</CardTitle>}>
              {acc.current_reservation ? (
                <Alert
                  type="success"
                  showIcon
                  style={{ marginBottom: 12, cursor: 'pointer' }}
                  onClick={() => openReservation(acc.current_reservation.id)}
                  title={<Flex align="center" gap={8}><AvatarInitiales name={acc.current_reservation.client_name} size={24} />{T("Occupé par")}{" "}{acc.current_reservation.client_name}</Flex>}
                  description={T("Départ le {0}", [dateShort(acc.current_reservation.check_out)])}
                />
              ) : (
                <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>{T("Aucun client en séjour actuellement.")}</Typography.Text>
              )}
              <div className="bo-eyebrow">{T("Prochaines réservations")}</div>
              <List
                size="small"
                dataSource={acc.upcoming_reservations}
                locale={{ emptyText: T("Aucune réservation à venir") }}
                renderItem={(r) => (
                  <List.Item style={{ cursor: 'pointer', paddingInline: 0 }} onClick={() => openReservation(r.id)} extra={<StatusTag kind="reservation" value={r.status} />}>
                    <PersonCell name={r.client_name} phone={r.client_phone} size={30} subtitle={`${dateShort(r.check_in)} → ${dateShort(r.check_out)} · ${money(r.total_amount)}`} />
                  </List.Item>
                )}
              />
            </Card>
          )}
          {isNew && (
            <Card>
              <Typography.Text type="secondary">{T("Les photos pourront être ajoutées juste après l’enregistrement.")}</Typography.Text>
            </Card>
          )}
        </Flex>
      </Cols>
    </>
  )
}
