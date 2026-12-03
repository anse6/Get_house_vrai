import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  App, Badge, Button, Card, Descriptions, Drawer, Flex, Input, Popconfirm, Segmented, Space, Table, Tooltip, Typography,
} from 'antd'
import {
  CheckOutlined, DeleteOutlined, InboxOutlined, MailOutlined, PhoneOutlined, SearchOutlined, UndoOutlined, WhatsAppOutlined,
} from '@ant-design/icons'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useAction, useDebounced, useFetch, usePaged } from '../utils/hooks'
import { datetime, fromNow } from '../utils/format'
import { FilterBar, PageHeader } from '../components/ui'
import StatusTag from '../components/StatusTag'
import { AvatarInitiales } from '../components/AvatarWithPopover'
import { useBO } from '../components/AppLayout'
import { T, tmap } from '../i18n'

const { Text, Paragraph } = Typography

const FILTERS = tmap([
  { value: 'open', label: 'À traiter' },
  { value: 'nouveau', label: 'Nouveaux' },
  { value: 'lu', label: 'Lus' },
  { value: 'repondu', label: 'Répondus' },
  { value: 'archive', label: 'Archivés' },
  { value: 'all', label: 'Tous' },
])

const waNumber = (p = '') => {
  const d = p.replace(/\D/g, '')
  return d.length === 9 ? `237${d}` : d // numéro camerounais saisi sans indicatif
}

// Messages reçus par le formulaire de contact du site : lecture, réponse (téléphone, WhatsApp, e-mail), suivi.
export default function Messages() {
  const { canEdit, isGerant } = useAuth()
  const { refreshKey, refresh } = useBO()
  const [params, setParams] = useSearchParams()
  const [status, setStatus] = useState(params.get('status') || 'open')
  const [search, setSearch] = useState('')
  const [openId, setOpenId] = useState(null)
  const q = useDebounced(search)
  const { rows, loading, pagination, reload } = usePaged(
    '/contact-messages',
    { status: status === 'all' ? undefined : status, search: q, _r: refreshKey },
    20,
  )
  const { data: stats, reload: reloadStats } = useFetch('/contact-messages/stats', { _r: refreshKey })

  const changed = () => {
    reload()
    reloadStats()
    refresh() // met à jour le compteur du menu
  }

  const columns = [
    {
      title: T("Expéditeur"),
      dataIndex: 'full_name',
      render: (v, m) => (
        <Flex gap={12} align="center">
          <Badge dot={m.status === 'nouveau'} offset={[-4, 4]}>
            <AvatarInitiales name={v} size={38} />
          </Badge>
          <div style={{ minWidth: 0 }}>
            <Text strong={m.status === 'nouveau'} style={{ display: 'block' }}>{v}</Text>
            <Text type="secondary" style={{ fontSize: 12.5 }}>{[m.phone, m.email].filter(Boolean).join(' · ')}</Text>
          </div>
        </Flex>
      ),
    },
    {
      title: T("Message"),
      dataIndex: 'message',
      render: (v, m) => (
        <div style={{ maxWidth: 460 }}>
          <Text strong={m.status === 'nouveau'} style={{ display: 'block' }}>{m.subject || T("Sans objet")}</Text>
          <Text type="secondary" ellipsis style={{ display: 'block', fontSize: 12.5 }}>{v}</Text>
        </div>
      ),
    },
    { title: T("Reçu"), dataIndex: 'created_at', width: 140, render: (v) => <Tooltip title={datetime(v)}>{fromNow(v)}</Tooltip> },
    { title: T("Statut"), dataIndex: 'status', width: 130, render: (v) => <StatusTag kind="contact" value={v} /> },
  ]

  const count = (k) => (stats ? stats[k] : 0)
  return (
    <>
      <PageHeader
        title={T("Messages")}
        subtitle={T("Demandes envoyées depuis la page Contact du site. Répondez par téléphone, WhatsApp ou e-mail, puis marquez le message comme répondu.")}
      />
      <Card styles={{ body: { padding: 0 } }}>
        <FilterBar>
          <Segmented
            value={status}
            onChange={(v) => {
              setStatus(v)
              setParams(v === 'open' ? {} : { status: v })
            }}
            options={FILTERS.map((f) => ({
              value: f.value,
              label: (
                <span>
                  {f.label}
                  {f.value === 'nouveau' && count('nouveau') > 0 && <Badge count={count('nouveau')} size="small" style={{ marginLeft: 6 }} />}
                </span>
              ),
            }))}
          />
          <Input prefix={<SearchOutlined />} placeholder={T("Nom, téléphone, e-mail, texte…")} value={search} onChange={(e) => setSearch(e.target.value)} allowClear style={{ width: 280 }} />
        </FilterBar>
        <Table
          childrenColumnName="__rows"
          className="bo-clickable-rows"
          rowKey="id"
          loading={loading}
          dataSource={rows}
          columns={columns}
          pagination={pagination}
          scroll={{ x: 760 }}
          onRow={(m) => ({ onClick: () => setOpenId(m.id) })}
          locale={{ emptyText: <Flex vertical align="center" gap={6} style={{ padding: 28 }}><InboxOutlined style={{ fontSize: 30, color: '#b9b4d6' }} /><Text type="secondary">{T("Aucun message")}</Text></Flex> }}
        />
      </Card>
      <MessageDrawer id={openId} onClose={() => setOpenId(null)} onChanged={changed} canEdit={canEdit} canDelete={isGerant} />
    </>
  )
}

function MessageDrawer({ id, onClose, onChanged, canEdit, canDelete }) {
  const { message: toast } = App.useApp()
  const [m, setM] = useState(null)
  const [notes, setNotes] = useState('')
  const [run, busy] = useAction()

  useEffect(() => {
    if (!id) return
    setM(null)
    api.get(`/contact-messages/${id}`).then((msg) => {
      setM(msg)
      setNotes(msg.internal_notes || '')
      // ouvrir un nouveau message le marque comme lu
      if (canEdit && msg.status === 'nouveau') {
        api.patch(`/contact-messages/${id}`, { status: 'lu' }).then((r) => { setM(r.data); onChanged() }).catch(() => {})
      }
    }).catch((e) => toast.error(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const update = (body, success) =>
    run(() => api.patch(`/contact-messages/${id}`, body), { success }).then((r) => {
      setM(r.data)
      onChanged()
    })

  const replySubject = m ? T("Re: {0}", [m.subject || 'Votre message à St. Michael’s GUEST HOME']) : ''
  return (
    <Drawer open={!!id} onClose={onClose} size={600} title={T("Message")} destroyOnHidden>
      {!m ? null : (
        <>
          <Flex gap={14} align="center" style={{ marginBottom: 18 }}>
            <AvatarInitiales name={m.full_name} size={54} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <Text strong style={{ fontSize: 17, display: 'block' }}>{m.full_name}</Text>
              <Text type="secondary">{T("Reçu le")}{" "}{datetime(m.created_at)} · {fromNow(m.created_at)}</Text>
            </div>
            <StatusTag kind="contact" value={m.status} />
          </Flex>

          <Space wrap style={{ marginBottom: 18 }}>
            {m.phone && <Button icon={<PhoneOutlined />} href={`tel:${m.phone.replace(/\s/g, '')}`}>{T("Appeler")}</Button>}
            {m.phone && (
              <Button icon={<WhatsAppOutlined />} href={`https://wa.me/${waNumber(m.phone)}?text=${encodeURIComponent(`Bonjour ${m.full_name}, merci pour votre message à St. Michael’s GUEST HOME. `)}`} target="_blank">{T("WhatsApp")}</Button>
            )}
            {m.email && (
              <Button icon={<MailOutlined />} href={`mailto:${m.email}?subject=${encodeURIComponent(replySubject)}`}>{T("Répondre par e-mail")}</Button>
            )}
          </Space>

          <Card size="small" title={m.subject || T("Sans objet")} style={{ marginBottom: 18 }}>
            <Paragraph style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{m.message}</Paragraph>
          </Card>

          <Descriptions
            size="small"
            column={1}
            bordered
            style={{ marginBottom: 18 }}
            items={[
              { key: 'p', label: T("Téléphone"), children: m.phone || '—' },
              { key: 'e', label: 'E-mail', children: m.email || '—' },
              { key: 'l', label: T("Langue"), children: m.language === 'en' ? T("Anglais") : T("Français") },
              m.handled_by_name && { key: 'h', label: T("Traité par"), children: `${m.handled_by_name} · ${datetime(m.handled_at)}` },
            ].filter(Boolean)}
          />

          <Text strong>{T("Notes internes")}</Text>
          <Input.TextArea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={T("Ex. : rappelé le 26/11, souhaite St Ann du 20 au 23 décembre")}
            disabled={!canEdit}
            style={{ margin: '6px 0 8px' }}
          />
          {canEdit && (
            <Button size="small" onClick={() => update({ internal_notes: notes }, T("Notes enregistrées"))} disabled={notes === (m.internal_notes || '')} loading={busy}>{T("Enregistrer les notes")}</Button>
          )}

          {canEdit && (
            <Flex gap={8} wrap style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid #efedf5' }}>
              {m.status !== 'repondu' && (
                <Button type="primary" icon={<CheckOutlined />} loading={busy} onClick={() => update({ status: 'repondu' }, T("Marqué comme répondu"))}>{T("Marquer comme répondu")}</Button>
              )}
              {m.status !== 'archive' && (
                <Button icon={<InboxOutlined />} onClick={() => update({ status: 'archive' }, T("Message archivé"))}>{T("Archiver")}</Button>
              )}
              {m.status !== 'nouveau' && (
                <Button icon={<UndoOutlined />} onClick={() => update({ status: 'nouveau' }, T("Marqué comme non lu"))}>{T("Marquer non lu")}</Button>
              )}
              {canDelete && (
                <Popconfirm
                  title={T("Supprimer ce message ?")}
                  okButtonProps={{ danger: true }}
                  okText={T("Supprimer")}
                  onConfirm={() => run(() => api.del(`/contact-messages/${id}`)).then(() => { onChanged(); onClose() })}
                >
                  <Button danger icon={<DeleteOutlined />} style={{ marginLeft: 'auto' }} />
                </Popconfirm>
              )}
            </Flex>
          )}
        </>
      )}
    </Drawer>
  )
}
