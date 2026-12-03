import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button, Card, DatePicker, Flex, Input, Segmented, Select, Space, Table, Tag, Typography } from 'antd'
import { DownloadOutlined, FilterOutlined, PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useDebounced, usePaged } from '../utils/hooks'
import { ACC_TYPES, SOURCES, dateShort, datetime, money, options } from '../utils/format'
import { Money, PageHeader, Ref } from '../components/ui'
import StatusTag, { statusOptions } from '../components/StatusTag'
import { PersonCell } from '../components/AvatarWithPopover'
import { useBO } from '../components/AppLayout'
import { T, tmap } from '../i18n'

const { Text } = Typography

const VIEWS = tmap([
  { value: 'all', label: 'Toutes', status: undefined },
  { value: 'pending', label: 'À valider', status: 'en_attente' },
  { value: 'upcoming', label: 'Confirmées', status: 'confirmee' },
  { value: 'inhouse', label: 'En séjour', status: 'en_cours' },
  { value: 'done', label: 'Terminées', status: 'terminee' },
  { value: 'cancelled', label: 'Annulées', status: 'annulee,no_show' },
])

export default function Reservations() {
  const { isManager, canEdit } = useAuth()
  const { openReservation, openNewReservation, refreshKey } = useBO()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('search') || '')
  const [view, setView] = useState(VIEWS.find((v) => v.status === params.get('status'))?.value || 'all')
  const [source, setSource] = useState()
  const [type, setType] = useState()
  const [payment, setPayment] = useState(params.get('payment_status') || undefined)
  const [range, setRange] = useState(null)
  const [mine, setMine] = useState(false)
  const q = useDebounced(search)

  useEffect(() => setSearch(params.get('search') || ''), [params])

  const filters = useMemo(
    () => ({
      search: q,
      status: VIEWS.find((v) => v.value === view)?.status,
      source,
      type,
      payment_status: payment,
      check_in_from: range?.[0]?.format('YYYY-MM-DD'),
      check_in_to: range?.[1]?.format('YYYY-MM-DD'),
      mine: mine ? 'true' : undefined,
      sort: view === 'upcoming' || view === 'pending' ? 'check_in' : '-created',
      _r: refreshKey,
    }),
    [q, view, source, type, payment, range, mine, refreshKey],
  )
  const { rows, loading, pagination } = usePaged('/reservations', filters, 15)

  const columns = [
    { title: T("Client"), dataIndex: 'client_name', render: (v, r) => <PersonCell name={v} phone={r.client_phone} subtitle={r.client_phone} />, width: 230 },
    { title: T("Référence"), dataIndex: 'reference', render: (v, r) => <><Ref>{v}</Ref><br /><Text type="secondary" style={{ fontSize: 12 }}>{SOURCES[r.source]}</Text></> },
    { title: T("Hébergement"), dataIndex: 'accommodation_code', render: (v, r) => <><Text strong>{v}</Text><br /><Text type="secondary" style={{ fontSize: 12 }}>{ACC_TYPES[r.accommodation_type]}</Text></> },
    {
      title: T("Séjour"),
      key: 'stay',
      render: (_, r) => (
        <>
          <Text strong>{dateShort(r.check_in)} → {dateShort(r.check_out)}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>{r.nights}{" "}{T("nuit")}{r.nights > 1 ? 's' : ''} · {r.adults + r.children}{" "}{T("pers.")}</Text>
        </>
      ),
    },
    { title: T("Statut"), dataIndex: 'status', render: (v) => <StatusTag kind="reservation" value={v} /> },
    {
      title: T("Paiement"),
      dataIndex: 'payment_status',
      render: (v, r) => (
        <Space orientation="vertical" size={2}>
          <StatusTag kind="payment" value={v} />
          {r.balance > 0 && <Text type="secondary" style={{ fontSize: 12 }}>{T("reste")}{" "}{money(r.balance)}</Text>}
        </Space>
      ),
    },
    { title: T("Total"), dataIndex: 'total_amount', align: 'right', render: (v) => <Money value={v} /> },
    { title: T("Créée"), dataIndex: 'created_at', responsive: ['xxl'], render: (v, r) => <><Text style={{ fontSize: 12.5 }}>{datetime(v)}</Text><br /><Text type="secondary" style={{ fontSize: 12 }}>{r.created_by_name || <Tag variant="filled" color="purple">{T("Site web")}</Tag>}</Text></> },
  ]

  return (
    <>
      <PageHeader
        title={T("Réservations")}
        subtitle={T("Toutes les réservations : comptoir, téléphone, WhatsApp et site web.")}
        actions={
          <>
            {isManager && <Button icon={<DownloadOutlined />} onClick={() => api.file('/reports/export/reservations', { year: new Date().getFullYear() })}>{T("Export Excel")}</Button>}
            {canEdit && <Button type="primary" icon={<PlusOutlined />} onClick={() => openNewReservation()}>{T("Nouvelle réservation")}</Button>}
          </>
        }
      />
      <Card styles={{ body: { padding: 0 } }}>
        <Flex vertical gap={12} style={{ padding: 16, borderBottom: '1px solid #f0eff5' }}>
          <div style={{ overflowX: 'auto' }}>
            <Segmented value={view} onChange={(v) => { setView(v); setParams({}) }} options={VIEWS.map(({ value, label }) => ({ value, label }))} />
          </div>
          <Flex gap={10} wrap align="center">
            <Flex align="center" gap={8}>
              <span className="bo-icon-chip" style={{ width: 28, height: 28 }}><FilterOutlined /></span>
              <Typography.Text strong>{T("Filtres")}</Typography.Text>
            </Flex>
            <Input prefix={<SearchOutlined />} placeholder={T("Référence, nom, téléphone, code…")} value={search} onChange={(e) => setSearch(e.target.value)} allowClear style={{ width: 280 }} />
            <DatePicker.RangePicker value={range} onChange={setRange} format="DD/MM/YY" placeholder={[T("Arrivée du"), 'au']} />
            <Select allowClear prefix={<FilterOutlined />} placeholder={T("Canal")} value={source} onChange={setSource} options={options(SOURCES)} style={{ minWidth: 160 }} />
            <Select allowClear prefix={<FilterOutlined />} placeholder={T("Type")} value={type} onChange={setType} options={options(ACC_TYPES)} style={{ minWidth: 140 }} />
            <Select allowClear prefix={<FilterOutlined />} placeholder={T("Paiement")} value={payment} onChange={setPayment} options={statusOptions('payment').filter((o) => o.value !== 'rembourse')} style={{ minWidth: 140 }} />
            <Segmented value={mine ? 'mine' : 'all'} onChange={(v) => setMine(v === 'mine')} options={[{ value: 'all', label: T("Toutes") }, { value: 'mine', label: T("Créées par moi") }]} />
          </Flex>
        </Flex>
        <Table childrenColumnName="__rows"
          className="bo-clickable-rows"
          rowKey="id"
          columns={columns}
          dataSource={rows}
          loading={loading}
          pagination={pagination}
          scroll={{ x: 1000 }}
          onRow={(r) => ({ onClick: () => openReservation(r.id) })}
          locale={{ emptyText: T("Aucune réservation ne correspond à ces filtres") }}
        />
      </Card>
    </>
  )
}
