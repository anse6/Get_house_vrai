import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Card, Descriptions, Drawer, Form, Input, Modal, Skeleton, Space, Table, Tag, Upload } from 'antd'
import {
  ArrowLeftOutlined, CalendarOutlined, CrownFilled, DeleteOutlined, EditOutlined, IdcardOutlined, PhoneOutlined, StopOutlined, UploadOutlined, WhatsAppOutlined,
} from '@ant-design/icons'
import { api, fileUrl } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useAction } from '../utils/hooks'
import { date, dateShort, money, num } from '../utils/format'
import { Ref, Cols, Kpi, PageHeader, PayStatus, ResStatus, UserAvatar } from '../components/ui'
import { useBO } from '../components/AppLayout'
import AvatarWithPopover from '../components/AvatarWithPopover'
import { ClientForm } from './Clients'
import { T } from '../i18n'

export default function ClientDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isGerant, canEdit } = useAuth()
  const { openReservation, refreshKey } = useBO()
  const [c, setC] = useState(null)
  const [edit, setEdit] = useState(false)
  const [form] = Form.useForm()
  const [run, busy] = useAction()

  const load = () => api.get(`/clients/${id}`).then(setC)
  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, refreshKey])

  if (!c) return <Skeleton active paragraph={{ rows: 12 }} style={{ marginTop: 24 }} />

  const save = async (v) => {
    await run(() => api.put(`/clients/${id}`, v))
    setEdit(false)
    load()
  }
  const blacklist = () => {
    if (c.is_blacklisted) return run(() => api.patch(`/clients/${id}/blacklist`, { is_blacklisted: false })).then(load)
    let reason = ''
    Modal.confirm({
      title: T("Ajouter à la liste noire"),
      content: <Input.TextArea rows={3} placeholder={T("Motif (visible par le personnel)")} onChange={(e) => (reason = e.target.value)} />,
      okButtonProps: { danger: true },
      okText: T("Ajouter"),
      onOk: () => run(() => api.patch(`/clients/${id}/blacklist`, { is_blacklisted: true, reason })).then(load),
    })
  }
  const remove = () =>
    Modal.confirm({
      title: T("Supprimer ce client ?"),
      okButtonProps: { danger: true },
      onOk: () => run(() => api.del(`/clients/${id}`)).then(() => navigate('/app/clients')),
    })

  const s = c.stats
  return (
    <>
      <PageHeader
        eyebrow={<a onClick={() => navigate('/app/clients')}><ArrowLeftOutlined />{" "}{T("Clients")}</a>}
        title={
          <Space>
            <AvatarWithPopover name={c.full_name} email={c.email} phone={c.phone} size={48} />
            {c.full_name}
            {c.is_vip && <CrownFilled style={{ color: '#e2a507', fontSize: 20 }} />}
          </Space>
        }
        subtitle={<Space wrap>{c.phone}{c.email && <span>· {c.email}</span>}{c.is_blacklisted && <Tag color="red"><StopOutlined />{" "}{T("Liste noire :")}{" "}{c.blacklist_reason}</Tag>}</Space>}
        actions={
          <>
            <Button icon={<PhoneOutlined />} href={`tel:${c.phone}`}>{T("Appeler")}</Button>
            <Button icon={<WhatsAppOutlined />} href={`https://wa.me/${c.phone.replace(/\D/g, '')}`} target="_blank">{T("WhatsApp")}</Button>
            {canEdit && <Button icon={<EditOutlined />} onClick={() => { form.setFieldsValue(c); setEdit(true) }}>{T("Modifier")}</Button>}
            {isGerant && <Button danger={!c.is_blacklisted} icon={<StopOutlined />} onClick={blacklist}>{c.is_blacklisted ? T("Retirer de la liste noire") : T("Liste noire")}</Button>}
            {isGerant && s.total_reservations === 0 && <Button danger icon={<DeleteOutlined />} onClick={remove} />}
          </>
        }
      />
      <Cols style={{ marginTop: 0 }}>
        <Kpi label={T("Séjours")} value={num(s.stays)} hint={T("{0} réservation(s) au total", [s.total_reservations])} icon={<CalendarOutlined />} />
        <Kpi label={T("Nuitées")} value={num(s.nights)} tone="#2a78d6" />
        <Kpi label={T("Total dépensé")} value={money(s.total_spent)} tone="#138a52" />
        <Kpi label={T("Solde dû")} value={money(s.balance_due)} tone="#c92a2a" hint={T("{0} annulation(s)", [s.cancellations])} />
      </Cols>
      <Cols kind="main">
        <Card title={T("Historique des réservations")} styles={{ body: { padding: 0 } }}>
          <Table childrenColumnName="__rows"
            className="bo-clickable-rows"
            rowKey="id"
            dataSource={c.reservations}
            pagination={{ pageSize: 8, hideOnSinglePage: true }}
            onRow={(r) => ({ onClick: () => openReservation(r.id) })}
            scroll={{ x: 600 }}
            columns={[
              { title: T("Réf."), dataIndex: 'reference', render: (v) => <Ref>{v}</Ref> },
              { title: T("Hébergement"), dataIndex: 'accommodation_code' },
              { title: T("Séjour"), render: (_, r) => T("{0} → {1} ({2} n.)", [dateShort(r.check_in), dateShort(r.check_out), r.nights]) },
              { title: T("Statut"), dataIndex: 'status', render: (v) => <ResStatus value={v} /> },
              { title: T("Paiement"), dataIndex: 'payment_status', render: (v) => <PayStatus value={v} /> },
              { title: T("Total"), dataIndex: 'total_amount', align: 'right', render: (v) => <b>{money(v)}</b> },
            ]}
          />
        </Card>
        <Card title={<span><IdcardOutlined />{" "}{T("Fiche d’identité")}</span>}>
          <Descriptions column={1} size="small" colon={false} styles={{ label: { color: '#6b6880', width: 130 } }}>
            <Descriptions.Item label={T("Pièce")}>{c.id_type ? `${c.id_type} n° ${c.id_number || '—'}` : '—'}</Descriptions.Item>
            <Descriptions.Item label={T("Expire le")}>{date(c.id_expiry_date)}</Descriptions.Item>
            <Descriptions.Item label={T("Nationalité")}>{c.nationality || '—'}</Descriptions.Item>
            <Descriptions.Item label={T("Né(e) le")}>{date(c.date_of_birth)}</Descriptions.Item>
            <Descriptions.Item label={T("Profession")}>{c.profession || '—'}</Descriptions.Item>
            <Descriptions.Item label={T("Entreprise")}>{c.company_name || '—'}</Descriptions.Item>
            <Descriptions.Item label={T("Adresse")}>{[c.address, c.city, c.country].filter(Boolean).join(', ') || '—'}</Descriptions.Item>
            <Descriptions.Item label={T("Notes")}>{c.notes || '—'}</Descriptions.Item>
          </Descriptions>
          <div style={{ marginTop: 12 }}>
            {c.id_document_url && <Button type="link" href={fileUrl(c.id_document_url)} target="_blank" style={{ paddingLeft: 0 }}>{T("Voir le scan de la pièce")}</Button>}
            <Upload
              accept="image/*,.pdf"
              showUploadList={false}
              beforeUpload={(f) => {
                run(() => api.upload(`/clients/${id}/id-document`, f)).then(load)
                return false
              }}
            >
              <Button icon={<UploadOutlined />} disabled={!canEdit}>{c.id_document_url ? T("Remplacer le scan") : T("Joindre le scan de la pièce")}</Button>
            </Upload>
          </div>
        </Card>
      </Cols>
      <Drawer forceRender open={edit} onClose={() => setEdit(false)} size={620} title={T("Modifier le client")} extra={<Button type="primary" loading={busy} onClick={() => form.submit()}>{T("Enregistrer")}</Button>}>
        <Form form={form} layout="vertical" onFinish={({ date_of_birth, id_issue_date, id_expiry_date, ...v }) => save(v)} requiredMark={false}>
          <ClientForm />
        </Form>
      </Drawer>
    </>
  )
}
