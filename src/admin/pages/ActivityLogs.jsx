import { useState } from 'react'
import { Typography, Card, DatePicker, Select, Table, Tag } from 'antd'
import { FilterOutlined } from '@ant-design/icons'
import { usePaged, useFetch } from '../utils/hooks'
import { ACTIONS, datetime, fromNow } from '../utils/format'
import { FilterBar, PageHeader } from '../components/ui'
import { PersonCell } from '../components/AvatarWithPopover'
import StatusTag from '../components/StatusTag'
import { T, tmap } from '../i18n'

const ENTITIES = tmap({
  reservation: 'Réservation', accommodation: 'Hébergement', user: 'Utilisateur', client: 'Client', expense: 'Dépense',
  payment: 'Paiement', charge: 'Service', company: 'Entreprise',
})
const COLORS = { delete: 'red', cancel: 'red', refund: 'volcano', payment: 'green', check_in: 'cyan', check_out: 'blue', create: 'purple', login: 'default', lock: 'red' }

export default function ActivityLogs() {
  const [range, setRange] = useState(null)
  const [entity, setEntity] = useState()
  const [action, setAction] = useState()
  const [userId, setUserId] = useState()
  const { data: staff } = useFetch('/users', { per_page: 100 })
  const { rows, loading, pagination } = usePaged(
    '/activity-logs',
    { entity, action, user_id: userId, start: range?.[0]?.format('YYYY-MM-DD'), end: range?.[1]?.format('YYYY-MM-DD') },
    25,
  )
  return (
    <>
      <PageHeader title={T("Journal d’audit")} subtitle={T("Qui a fait quoi, et quand. Rien ne se supprime en silence.")} />
      <Card styles={{ body: { padding: 0 } }}>
        <FilterBar>
          <DatePicker.RangePicker value={range} onChange={setRange} format="DD/MM/YYYY" />
          <Select allowClear prefix={<FilterOutlined />} placeholder={T("Élément")} value={entity} onChange={setEntity} options={Object.entries(ENTITIES).map(([value, label]) => ({ value, label }))} />
          <Select allowClear prefix={<FilterOutlined />} placeholder={T("Action")} value={action} onChange={setAction} options={Object.entries(ACTIONS).map(([value, label]) => ({ value, label }))} />
          <Select allowClear prefix={<FilterOutlined />} placeholder={T("Utilisateur")} value={userId} onChange={setUserId} style={{ minWidth: 200 }} options={(staff || []).map((u) => ({ value: u.id, label: u.full_name }))} />
        </FilterBar>
        <Table childrenColumnName="__rows"
          
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={pagination}
          scroll={{ x: 760 }}
          columns={[
            { title: T("Quand"), dataIndex: 'created_at', width: 170, render: (v) => <>{datetime(v)}<br /><Typography.Text type="secondary" style={{ fontSize: 12 }}>{fromNow(v)}</Typography.Text></> },
            { title: T("Utilisateur"), dataIndex: 'user_name', render: (v) => <PersonCell name={v} size={28} /> },
            { title: T("Action"), dataIndex: 'action', render: (v) => <StatusTag kind="action" value={v} /> },
            { title: T("Élément"), dataIndex: 'entity', render: (v) => ENTITIES[v] || v },
            { title: T("Description"), dataIndex: 'description' },
            { title: T("IP"), dataIndex: 'ip_address', responsive: ['xl'], render: (v) => <Typography.Text type="secondary">{v}</Typography.Text> },
          ]}
        />
      </Card>
    </>
  )
}
