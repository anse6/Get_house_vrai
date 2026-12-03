import { useMemo, useState } from 'react'
import { Button, Card, DatePicker, Select, Table, Tag } from 'antd'
import { FilterOutlined, DownloadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useFetch, usePaged } from '../utils/hooks'
import { METHODS, datetime, money, options } from '../utils/format'
import { FilterBar, Money, PageHeader, Ref } from '../components/ui'
import { PersonCell } from '../components/AvatarWithPopover'
import { useBO } from '../components/AppLayout'
import { T } from '../i18n'

export default function Payments() {
  const { isManager, isReceptionist } = useAuth()
  const { openReservation, refreshKey } = useBO()
  const [range, setRange] = useState([dayjs().startOf('month'), dayjs()])
  const [method, setMethod] = useState()
  const [userId, setUserId] = useState()
  const [kind, setKind] = useState()
  const { data: staff } = useFetch('/users', { per_page: 100 }, { skip: !isManager })
  const filters = useMemo(
    () => ({
      start: range?.[0]?.format('YYYY-MM-DD'),
      end: range?.[1]?.format('YYYY-MM-DD'),
      method,
      received_by_id: userId,
      is_refund: kind,
      _r: refreshKey,
    }),
    [range, method, userId, kind, refreshKey],
  )
  const { rows, loading, pagination } = usePaged('/payments', filters, 20)
  const pageTotal = rows.reduce((s, p) => s + p.amount, 0)

  return (
    <>
      <PageHeader
        title={isReceptionist ? T("Mes encaissements") : T("Encaissements")}
        subtitle={isReceptionist ? T("Tous les paiements que vous avez reçus.") : T("Tous les paiements reçus : espèces, Mobile Money, carte, virement.")}
        actions={
          isManager && (
            <Button icon={<DownloadOutlined />} onClick={() => api.file('/reports/export/payments', { start: filters.start, end: filters.end })}>{T("Export Excel")}</Button>
          )
        }
      />
      <Card styles={{ body: { padding: 0 } }}>
        <FilterBar>
          <DatePicker.RangePicker value={range} onChange={setRange} format="DD/MM/YYYY" />
          <Select allowClear prefix={<FilterOutlined />} placeholder={T("Mode")} value={method} onChange={setMethod} options={options(METHODS).filter((o) => o.value !== 'non_precise')} />
          <Select allowClear prefix={<FilterOutlined />} placeholder={T("Type")} value={kind} onChange={setKind} options={[{ value: 'false', label: T("Paiements") }, { value: 'true', label: T("Remboursements") }]} />
          {isManager && (
            <Select
              allowClear
              placeholder={T("Reçu par")}
              value={userId}
              onChange={setUserId}
              options={[{ value: undefined, label: T("Tous") }, ...((staff || []).map((u) => ({ value: u.id, label: u.full_name })))].filter((o) => o.value)}
            />
          )}
          <span style={{ marginLeft: 'auto' }} className="ant-typography ant-typography-secondary">{T("Total de la page :")}{" "}<b style={{ color: '#1d1b2e' }}>{money(pageTotal)}</b>
          </span>
        </FilterBar>
        <Table childrenColumnName="__rows"
          className="bo-clickable-rows"
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={pagination}
          scroll={{ x: 760 }}
          onRow={(p) => ({ onClick: () => openReservation(p.reservation_id) })}
          columns={[
            { title: T("Reçu"), dataIndex: 'receipt_number', render: (v, p) => <><Ref>{v}</Ref>{p.is_refund && <Tag color="volcano" style={{ marginLeft: 6 }}>{T("Remboursement")}</Tag>}</> },
            { title: T("Date"), dataIndex: 'paid_at', render: datetime },
            { title: T("Réservation"), dataIndex: 'reservation_reference', render: (v) => <Ref>{v}</Ref> },
            { title: T("Mode"), dataIndex: 'method', render: (v) => <Tag variant="filled">{METHODS[v] || v}</Tag> },
            { title: T("Réf. transaction"), dataIndex: 'transaction_reference', render: (v) => v || '—' },
            { title: T("Reçu par"), dataIndex: 'received_by_name', render: (v) => (v ? <PersonCell name={v} size={28} /> : T("En ligne")) },
            { title: T("Montant"), dataIndex: 'amount', align: 'right', render: (v) => <Money value={v} tone={v < 0 ? 'bad' : 'good'} /> },
          ]}
        />
      </Card>
    </>
  )
}
