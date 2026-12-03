import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Typography, Button, Card, Col, DatePicker, Drawer, Form, Input, InputNumber, Popconfirm, Row, Segmented, Select, Space, Switch, Table, Tabs, Tag, Tooltip, Upload,
} from 'antd'
import { FilterOutlined, CheckOutlined, CloseOutlined, DeleteOutlined, DownloadOutlined, EditOutlined, PaperClipOutlined, PlusOutlined, SearchOutlined, SyncOutlined, UploadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { api, fileUrl } from '../api/client'
import { useAction, useDebounced, useFetch, usePaged } from '../utils/hooks'
import { EXP_GROUPS, EXP_STATUS, METHODS, date, money, options } from '../utils/format'
import { FilterBar, ExpStatus, Money, PageHeader } from '../components/ui'
import { PersonCell } from '../components/AvatarWithPopover'
import { useAuth } from '../auth/AuthContext'
import { T } from '../i18n'

function CategoriesTab() {
  const { readOnly } = useAuth()
  const { data: cats, reload } = useFetch('/expenses/categories', { active_only: 'false' })
  const [run] = useAction()
  const [form] = Form.useForm()
  const [editing, setEditing] = useState(null)
  const save = async (v) => {
    await run(() => (editing?.id ? api.put(`/expenses/categories/${editing.id}`, v) : api.post('/expenses/categories', v)))
    setEditing(null)
    reload()
  }
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: 16 }}>
        {!readOnly && <Button icon={<PlusOutlined />} onClick={() => { form.resetFields(); form.setFieldsValue({ group: 'exploitation' }); setEditing({}) }}>{T("Nouvelle catégorie")}</Button>}
      </div>
      <Table childrenColumnName="__rows"
        className="bo-clickable-rows"
        rowKey="id"
        dataSource={cats || []}
        pagination={false}
        onRow={(c) => ({ onClick: () => { if (readOnly) return; form.setFieldsValue(c); setEditing(c) } })}
        columns={[
          { title: T("Catégorie"), dataIndex: 'name', render: (v, c) => <><b>{v}</b>{!c.is_active && <Tag style={{ marginLeft: 8 }}>{T("Inactive")}</Tag>}</> },
          { title: T("Groupe comptable"), dataIndex: 'group', render: (v) => <Tag variant="filled">{EXP_GROUPS[v] || v}</Tag> },
          { title: T("Budget mensuel"), dataIndex: 'monthly_budget', align: 'right', render: (v) => (v ? money(v) : <Typography.Text type="secondary">—</Typography.Text>) },
        ]}
      />
      <Drawer forceRender open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? T("Modifier la catégorie") : T("Nouvelle catégorie")} size={440} extra={<Button type="primary" onClick={() => form.submit()}>{T("Enregistrer")}</Button>}>
        <Form form={form} layout="vertical" onFinish={save} requiredMark={false}>
          <Form.Item name="name" label={T("Nom")} rules={[{ required: true }]}><Input /></Form.Item>
          <Form.Item name="group" label={T("Groupe comptable")}><Select options={options(EXP_GROUPS)} /></Form.Item>
          <Form.Item name="monthly_budget" label={T("Budget mensuel (alerte si dépassé)")}><InputNumber min={0} step={10000} style={{ width: '100%' }} suffix={T("FCFA")} /></Form.Item>
          <Form.Item name="description" label={T("Description")}><Input.TextArea rows={2} /></Form.Item>
          {editing?.id && <Form.Item name="is_active" label={T("Active")} valuePropName="checked"><Switch /></Form.Item>}
        </Form>
      </Drawer>
    </>
  )
}

export default function Expenses() {
  const { readOnly } = useAuth()
  const [params] = useSearchParams()
  const [tab, setTab] = useState('list')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(params.get('status') || 'all')
  const [category, setCategory] = useState()
  const [range, setRange] = useState([dayjs().startOf('month'), dayjs().endOf('month')])
  const [editing, setEditing] = useState(null)
  const [form] = Form.useForm()
  const [run, busy] = useAction()
  const q = useDebounced(search)
  const { data: cats } = useFetch('/expenses/categories')
  const { data: accs } = useFetch('/accommodations', { per_page: 200 })
  const filters = useMemo(
    () => ({
      search: q,
      status: status === 'all' ? undefined : status,
      category_id: category,
      start: range?.[0]?.format('YYYY-MM-DD'),
      end: range?.[1]?.format('YYYY-MM-DD'),
    }),
    [q, status, category, range],
  )
  const { rows, loading, pagination, extra, reload } = usePaged('/expenses', filters, 20)

  const openForm = (x) => {
    form.resetFields()
    form.setFieldsValue(x?.id ? { ...x, expense_date: dayjs(x.expense_date) } : { expense_date: dayjs(), payment_method: 'especes' })
    setEditing(x || {})
  }
  const save = async (v) => {
    const { receipt, ...rest } = v
    const body = { ...rest, expense_date: v.expense_date.format('YYYY-MM-DD') }
    const res = await run(() => (editing?.id ? api.put(`/expenses/${editing.id}`, body) : api.post('/expenses', body)))
    const file = receipt?.[0]?.originFileObj
    if (file) await run(() => api.upload(`/expenses/${res.data.id}/receipt`, file), { silent: true })
    setEditing(null)
    reload()
  }
  const decide = (x, action) => run(() => api.post(`/expenses/${x.id}/${action}`, {})).then(reload)

  const columns = [
    { title: T("Date"), dataIndex: 'expense_date', render: date, width: 105 },
    {
      title: T("Libellé"),
      dataIndex: 'title',
      render: (v, x) => (
        <>
          <Typography.Text strong>{v}</Typography.Text> {x.is_recurring && <Tooltip title={T("Charge récurrente")}><SyncOutlined style={{ color: '#6250d6' }} /></Tooltip>}
          <br />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>{x.supplier || ''} {x.accommodation_name ? `· ${x.accommodation_name}` : ''}</Typography.Text>
        </>
      ),
    },
    { title: T("Catégorie"), dataIndex: 'category_name', render: (v) => <Tag variant="filled">{v}</Tag> },
    { title: T("Mode"), dataIndex: 'payment_method', render: (v) => METHODS[v] || '—' },
    { title: T("Statut"), dataIndex: 'status', render: (v) => <ExpStatus value={v} /> },
    { title: T("Saisie par"), dataIndex: 'created_by_name', responsive: ['xl'], render: (v) => v && <PersonCell name={v} size={28} /> },
    { title: T("Montant"), dataIndex: 'amount', align: 'right', render: (v) => <Money value={v} /> },
    {
      key: 'a',
      width: 150,
      render: (_, x) => (
        <Space size={0} onClick={(e) => e.stopPropagation()}>
          {x.receipt_url && <Tooltip title={T("Justificatif")}><Button type="text" size="small" icon={<PaperClipOutlined />} href={fileUrl(x.receipt_url)} target="_blank" /></Tooltip>}
          {!readOnly && x.status === 'en_attente' && (
            <>
              <Tooltip title={T("Approuver")}><Button type="text" size="small" style={{ color: '#138a52' }} icon={<CheckOutlined />} onClick={() => decide(x, 'approve')} /></Tooltip>
              <Tooltip title={T("Rejeter")}><Button type="text" size="small" danger icon={<CloseOutlined />} onClick={() => decide(x, 'reject')} /></Tooltip>
            </>
          )}
          {!readOnly && (
            <>
              <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openForm(x)} />
              <Popconfirm title={T("Supprimer cette dépense ?")} onConfirm={() => run(() => api.del(`/expenses/${x.id}`)).then(reload)}>
                <Button type="text" size="small" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title={T("Dépenses")}
        subtitle={T("Toutes les charges de l’établissement : elles alimentent automatiquement le bilan mensuel.")}
        actions={
          <>
            <Button icon={<DownloadOutlined />} onClick={() => api.file('/reports/export/expenses', filters)}>{T("Export Excel")}</Button>
            {!readOnly && <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm()}>{T("Nouvelle dépense")}</Button>}
          </>
        }
      />
      <Card styles={{ body: { padding: 0 } }}>
        <Tabs
          activeKey={tab}
          onChange={setTab}
          tabBarStyle={{ padding: '0 16px', marginBottom: 0 }}
          items={[
            {
              key: 'list',
              label: T("Dépenses"),
              children: (
                <>
                  <FilterBar>
                    <Input prefix={<SearchOutlined />} placeholder={T("Libellé, fournisseur, référence…")} value={search} onChange={(e) => setSearch(e.target.value)} allowClear style={{ width: 260 }} />
                    <DatePicker.RangePicker value={range} onChange={setRange} format="DD/MM/YYYY" />
                    <Select allowClear prefix={<FilterOutlined />} placeholder={T("Catégorie")} value={category} onChange={setCategory} style={{ minWidth: 220 }} options={(cats || []).map((c) => ({ value: c.id, label: c.name }))} showSearch optionFilterProp="label" />
                    <Segmented value={status} onChange={setStatus} options={[{ value: 'all', label: T("Toutes") }, ...options(EXP_STATUS)]} />
                    <span style={{ marginLeft: 'auto', fontSize: 15 }}>{T("Total :")}{" "}<b style={{ color: '#c92a2a' }}>{money(extra.total_amount)}</b>
                    </span>
                  </FilterBar>
                  <Table childrenColumnName="__rows" className="bo-clickable-rows" rowKey="id" loading={loading} dataSource={rows} pagination={pagination} columns={columns} scroll={{ x: 900 }} onRow={(x) => ({ onClick: () => !readOnly && openForm(x) })} />
                </>
              ),
            },
            { key: 'cats', label: T("Catégories & budgets"), children: <CategoriesTab /> },
          ]}
        />
      </Card>

      <Drawer forceRender
        open={!!editing}
        onClose={() => setEditing(null)}
        size={560}
        title={editing?.id ? T("Dépense {0}", [editing.reference]) : T("Nouvelle dépense")}
        extra={<Button type="primary" loading={busy} onClick={() => form.submit()}>{T("Enregistrer")}</Button>}
      >
        <Form form={form} layout="vertical" onFinish={save} requiredMark={false}>
          <Row gutter={12}>
            <Col span={24}><Form.Item name="category_id" label={T("Catégorie")} rules={[{ required: true, message: T("Obligatoire") }]}><Select showSearch optionFilterProp="label" options={(cats || []).map((c) => ({ value: c.id, label: `${c.name} · ${EXP_GROUPS[c.group] || c.group}` }))} /></Form.Item></Col>
            <Col span={24}><Form.Item name="title" label={T("Libellé")} rules={[{ required: true, message: T("Obligatoire") }]}><Input placeholder={T("Facture ENEO octobre")} /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="amount" label={T("Montant")} rules={[{ required: true, message: T("Obligatoire") }]}><InputNumber min={1} step={1000} style={{ width: '100%' }} suffix={T("FCFA")} /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="expense_date" label={T("Date")} rules={[{ required: true }]}><DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="payment_method" label={T("Mode de paiement")}><Select allowClear options={options(METHODS).filter((o) => o.value !== 'non_precise')} /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="supplier" label={T("Fournisseur / bénéficiaire")}><Input /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="invoice_number" label={T("N° facture fournisseur")}><Input /></Form.Item></Col>
            <Col xs={24} md={12}><Form.Item name="accommodation_id" label={T("Liée à un hébergement")}><Select allowClear options={(accs || []).map((a) => ({ value: a.id, label: `${a.code} · ${a.name}` }))} /></Form.Item></Col>
            <Col span={24}><Form.Item name="description" label={T("Détails")}><Input.TextArea rows={3} /></Form.Item></Col>
            <Col span={12}><Form.Item name="is_recurring" label={T("Charge récurrente (mensuelle)")} valuePropName="checked"><Switch /></Form.Item></Col>
            <Col span={12}>
              <Form.Item name="receipt" label={T("Justificatif")} valuePropName="fileList" getValueFromEvent={(e) => e?.fileList?.slice(-1)}>
                <Upload beforeUpload={() => false} accept="image/*,.pdf" maxCount={1}>
                  <Button icon={<UploadOutlined />}>{editing?.receipt_url ? T("Remplacer") : T("Joindre (photo / PDF)")}</Button>
                </Upload>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Drawer>
    </>
  )
}
