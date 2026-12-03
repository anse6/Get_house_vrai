import { useEffect, useMemo, useState } from 'react'
import {
  Alert, Badge, Button, Card, Col, DatePicker, Descriptions, Drawer, Empty as AEmpty, Flex, Form, Input, InputNumber, Popconfirm,
  Row, Segmented, Select, Skeleton, Space, Switch, Table, Tabs, Tag, Tooltip, Typography,
} from 'antd'
import {
  CoffeeOutlined, DeleteOutlined, DownloadOutlined, EditOutlined, EyeOutlined, HomeOutlined, InboxOutlined, MinusOutlined,
  PlusOutlined, SearchOutlined, ShoppingCartOutlined, StopOutlined, WalletOutlined, WarningOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../api/client'
import { useAction, useDebounced, useFetch, usePaged } from '../utils/hooks'
import { METHODS, datetime, money, num, options, pct } from '../utils/format'
import { C } from '../theme'
import { Cols, FilterBar, Kpi, Money, PageHeader, PeriodPicker, Ref, Section, Empty, usePeriod } from '../components/ui'
import { DailyBars } from '../components/charts'
import { useAuth } from '../auth/AuthContext'
import { T, tmap } from '../i18n'

const { Text } = Typography

export const MB_CATEGORIES = tmap({
  boisson: 'Boissons / sodas',
  eau: 'Eaux',
  biere: 'Bières',
  vin_spiritueux: 'Vins & spiritueux',
  snack: 'Snacks',
  autre: 'Autre',
})
export const MB_UNITS = tmap({ bouteille: 'Bouteille', canette: 'Canette', verre: 'Verre', paquet: 'Paquet', unite: 'Unité' })
const MOVES = tmap({
  stock_initial: { label: 'Stock initial', color: 'blue' },
  approvisionnement: { label: 'Approvisionnement', color: 'green' },
  vente: { label: 'Vente', color: 'purple' },
  annulation_vente: { label: 'Annulation de vente', color: 'gold' },
  ajustement: { label: 'Ajustement d’inventaire', color: 'cyan' },
  perte: { label: 'Perte / casse', color: 'red' },
})
// Moyens de paiement acceptés au mini-bar
const MB_METHODS = ['especes', 'mtn_momo', 'orange_money']
const methodOptions = () => MB_METHODS.map((m) => ({ value: m, label: METHODS[m] }))
const MODES = tmap({ comptant: 'Payé comptant', chambre: 'Sur la note de la chambre' })

// Largeur des panneaux : jamais plus large que l'écran
const drawerSize = (w) => Math.min(w, typeof window !== 'undefined' ? window.innerWidth : w)

function StockTag({ p }) {
  if (p.out_of_stock) return <Tag color="red">{T("Rupture")}</Tag>
  if (p.low_stock) return <Tag color="orange" icon={<WarningOutlined />}>{num(p.stock_quantity)}</Tag>
  return <Tag color="green">{num(p.stock_quantity)}</Tag>
}

/* ------------------------------------------------------------------ Vente (caisse) */
function SellTab({ products, reloadProducts, onSold }) {
  const { canEdit } = useAuth()
  const [cart, setCart] = useState({})
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState('all')
  const [form] = Form.useForm()
  const mode = Form.useWatch('mode', form) || 'comptant'
  const { data: opts } = useFetch('/minibar/options')
  const [run, busy] = useAction()

  const visible = (products || []).filter(
    (p) => (cat === 'all' || p.category === cat) && (!search || p.name.toLowerCase().includes(search.toLowerCase())),
  )
  const lines = Object.entries(cart)
    .map(([id, q]) => ({ p: (products || []).find((x) => x.id === Number(id)), q }))
    .filter((l) => l.p)
  const total = lines.reduce((s, l) => s + l.p.sale_price * l.q, 0)
  const setQty = (p, q) =>
    setCart((c) => {
      const next = { ...c }
      if (q <= 0) delete next[p.id]
      else next[p.id] = Math.min(q, p.stock_quantity)
      return next
    })

  const submit = async (v) => {
    const body = { ...v, items: lines.map((l) => ({ product_id: l.p.id, quantity: l.q })) }
    const res = await run(() => api.post('/minibar/sales', body))
    setCart({})
    form.resetFields()
    reloadProducts()
    onSold?.(res.data)
  }

  if (!canEdit) return <Alert type="info" showIcon style={{ margin: 16 }} title={T("Consultation seulement : les ventes sont enregistrées par le gérant et la réception.")} />

  return (
    <Row gutter={[16, 16]} style={{ padding: 16 }}>
      <Col xs={24} lg={15} xl={16}>
        <Flex gap={10} wrap style={{ marginBottom: 14 }}>
          <Input prefix={<SearchOutlined />} placeholder={T("Rechercher un produit…")} value={search} onChange={(e) => setSearch(e.target.value)} allowClear style={{ flex: '1 1 200px' }} />
          <Segmented value={cat} onChange={setCat} options={[{ value: 'all', label: T("Tous") }, ...options(MB_CATEGORIES)]} />
        </Flex>
        {!products ? (
          <Skeleton active />
        ) : visible.length === 0 ? (
          <Empty>{T("Aucun produit. Ajoutez vos produits dans l’onglet « Produits & stock ».")}</Empty>
        ) : (
          <div className="bo-mb-grid">
            {visible.map((p) => {
              const q = cart[p.id] || 0
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`bo-mb-product${q ? ' is-selected' : ''}`}
                  disabled={p.out_of_stock}
                  onClick={() => setQty(p, q + 1)}
                >
                  {q > 0 && <Badge count={q} className="bo-mb-product__badge" />}
                  <span className="bo-mb-product__name">{p.name}</span>
                  <span className="bo-mb-product__cat">{MB_CATEGORIES[p.category]} · {MB_UNITS[p.unit]}</span>
                  <span className="bo-mb-product__price">{money(p.sale_price)}</span>
                  <span className={`bo-mb-product__stock${p.low_stock ? ' is-low' : ''}`}>
                    {p.out_of_stock ? T("Rupture de stock") : T("Stock : {0}", [p.stock_quantity])}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </Col>
      <Col xs={24} lg={9} xl={8}>
        <Card className="bo-mb-cart" title={<Space><ShoppingCartOutlined />{T("Vente en cours")}</Space>} extra={lines.length > 0 && <Button type="link" size="small" onClick={() => setCart({})}>{T("Vider")}</Button>}>
          {lines.length === 0 ? (
            <AEmpty image={AEmpty.PRESENTED_IMAGE_SIMPLE} description={T("Touchez un produit pour l’ajouter")} />
          ) : (
            lines.map(({ p, q }) => (
              <Flex key={p.id} align="center" gap={8} wrap className="bo-mb-line">
                <div className="bo-mb-line__name">
                  <Text strong ellipsis style={{ display: 'block' }}>{p.name}</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>{money(p.sale_price)}</Text>
                </div>
                <Space.Compact size="small">
                  <Button color="danger" variant="solid" icon={<MinusOutlined />} onClick={() => setQty(p, q - 1)} aria-label={T("Retirer")} />
                  <InputNumber min={1} max={p.stock_quantity} value={q} onChange={(v) => setQty(p, v || 0)} style={{ width: 52 }} controls={false} />
                  <Button color="green" variant="solid" icon={<PlusOutlined />} disabled={q >= p.stock_quantity} onClick={() => setQty(p, q + 1)} aria-label={T("Ajouter")} />
                </Space.Compact>
                <Text strong className="bo-mb-line__total">{money(p.sale_price * q)}</Text>
              </Flex>
            ))
          )}
          <Flex justify="space-between" align="center" className="bo-mb-total">
            <span>{T("Total")}</span>
            <strong>{money(total)}</strong>
          </Flex>
          <Form form={form} layout="vertical" onFinish={submit} requiredMark={false} initialValues={{ mode: 'comptant', payment_method: 'especes' }}>
            <Form.Item name="mode" label={T("Règlement")}>
              <Segmented block options={[{ value: 'comptant', label: T("Comptant"), icon: <WalletOutlined /> }, { value: 'chambre', label: T("Sur la chambre"), icon: <HomeOutlined /> }]} />
            </Form.Item>
            {mode === 'comptant' ? (
              <>
                <Form.Item name="payment_method" label={T("Mode de paiement")} rules={[{ required: true, message: T("Obligatoire") }]}>
                  <Select options={methodOptions()} />
                </Form.Item>
                <Form.Item name="customer_name" label={T("Client (facultatif)")}>
                  <Input placeholder={T("Nom du client")} />
                </Form.Item>
              </>
            ) : (
              <Form.Item name="reservation_id" label={T("Séjour à débiter")} rules={[{ required: true, message: T("Choisissez le séjour") }]} extra={T("Le montant est ajouté à la note : il sera encaissé avec le séjour.")}>
                <Select
                  showSearch
                  optionFilterProp="label"
                  placeholder={T("Client en séjour…")}
                  notFoundContent={T("Aucun client en séjour")}
                  options={(opts?.reservations || []).map((r) => ({ value: r.id, label: `${r.accommodation_name} · ${r.client_name} (${r.reference})` }))}
                />
              </Form.Item>
            )}
            <Button type="primary" size="large" block htmlType="submit" loading={busy} disabled={!lines.length} icon={<ShoppingCartOutlined />}>
              {T("Valider la vente")} {lines.length > 0 && `· ${money(total)}`}
            </Button>
          </Form>
        </Card>
      </Col>
    </Row>
  )
}

/* ------------------------------------------------------------------ Produits & stock */
function ProductsTab({ products, summary, loading, reload }) {
  const { isGerant } = useAuth()
  const [editing, setEditing] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [stocking, setStocking] = useState(null)
  const [search, setSearch] = useState('')
  const [form] = Form.useForm()
  const [stockForm] = Form.useForm()
  const stockKind = Form.useWatch('kind', stockForm)
  const [run, busy] = useAction()
  const { data: detail, reload: reloadDetail } = useFetch(viewing ? `/minibar/products/${viewing}` : null, null, { skip: !viewing })

  const rows = (products || []).filter((p) => !search || p.name.toLowerCase().includes(search.toLowerCase()))

  const openForm = (p) => {
    form.resetFields()
    form.setFieldsValue(p?.id ? p : { category: 'boisson', unit: 'bouteille', alert_threshold: 5, stock_quantity: 0, purchase_price: 0 })
    setEditing(p || {})
  }
  const save = async (v) => {
    await run(() => (editing?.id ? api.put(`/minibar/products/${editing.id}`, v) : api.post('/minibar/products', v)))
    setEditing(null)
    reload()
    if (viewing) reloadDetail()
  }
  const remove = (p) =>
    run(() => api.del(`/minibar/products/${p.id}`)).then(() => {
      setViewing(null)
      reload()
    })
  const openStock = (p, kind = 'approvisionnement') => {
    stockForm.resetFields()
    stockForm.setFieldsValue({ kind, unit_cost: p.purchase_price, record_expense: true, payment_method: 'especes' })
    setStocking(p)
  }
  const saveStock = async (v) => {
    await run(() => api.post(`/minibar/products/${stocking.id}/stock`, v))
    setStocking(null)
    reload()
    if (viewing) reloadDetail()
  }

  const columns = [
    {
      title: T("Produit"),
      dataIndex: 'name',
      render: (v, p) => (
        <>
          <Text strong>{v}</Text> {!p.is_active && <Tag>{T("Archivé")}</Tag>}
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>{MB_CATEGORIES[p.category]} · {MB_UNITS[p.unit]}</Text>
        </>
      ),
    },
    { title: T("Prix d’achat"), dataIndex: 'purchase_price', align: 'right', responsive: ['md'], render: (v) => money(v) },
    { title: T("Prix de vente"), dataIndex: 'sale_price', align: 'right', render: (v) => <Money value={v} /> },
    { title: T("Marge"), dataIndex: 'unit_margin', align: 'right', responsive: ['lg'], render: (v, p) => <span>{money(v)} <Text type="secondary" style={{ fontSize: 12 }}>({pct(p.margin_rate, 0)})</Text></span> },
    { title: T("Stock"), dataIndex: 'stock_quantity', align: 'center', render: (_, p) => <StockTag p={p} /> },
    { title: T("Valeur du stock"), dataIndex: 'stock_value', align: 'right', responsive: ['xl'], render: (v) => money(v) },
    {
      key: 'a',
      width: isGerant ? 150 : 50,
      render: (_, p) => (
        <Space size={0} onClick={(e) => e.stopPropagation()}>
          <Tooltip title={T("Voir les détails")}><Button type="text" size="small" icon={<EyeOutlined />} onClick={() => setViewing(p.id)} /></Tooltip>
          {isGerant && (
            <>
              <Tooltip title={T("Approvisionner")}><Button type="text" size="small" style={{ color: '#138a52' }} icon={<InboxOutlined />} onClick={() => openStock(p)} /></Tooltip>
              <Tooltip title={T("Modifier")}><Button type="text" size="small" icon={<EditOutlined />} onClick={() => openForm(p)} /></Tooltip>
              <Popconfirm title={T("Supprimer ce produit ?")} description={T("S’il a déjà été vendu, il sera archivé.")} onConfirm={() => remove(p)}>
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
      <FilterBar>
        <Input prefix={<SearchOutlined />} placeholder={T("Rechercher un produit…")} value={search} onChange={(e) => setSearch(e.target.value)} allowClear style={{ width: 240, maxWidth: '100%' }} />
        {summary && (
          <Space size={16} wrap style={{ marginLeft: 'auto', fontSize: 13 }}>
            <span>{T("Unités en stock :")} <b>{num(summary.stock_units)}</b></span>
            <span>{T("Valeur (achat) :")} <b>{money(summary.stock_value)}</b></span>
            {summary.low_stock > 0 && <Tag color="orange" icon={<WarningOutlined />}>{T("{0} à réapprovisionner", [summary.low_stock])}</Tag>}
          </Space>
        )}
        {isGerant && <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm()}>{T("Nouveau produit")}</Button>}
      </FilterBar>
      <Table childrenColumnName="__rows" className="bo-clickable-rows" rowKey="id" loading={loading} dataSource={rows} columns={columns} pagination={false} scroll={{ x: 560 }} onRow={(p) => ({ onClick: () => setViewing(p.id) })} />

      {/* Formulaire produit */}
      <Drawer forceRender open={!!editing} onClose={() => setEditing(null)} size={drawerSize(520)} title={editing?.id ? T("Modifier « {0} »", [editing.name]) : T("Nouveau produit")} extra={<Button type="primary" loading={busy} onClick={() => form.submit()}>{T("Enregistrer")}</Button>}>
        <Form form={form} layout="vertical" onFinish={save} requiredMark={false}>
          <Form.Item name="name" label={T("Nom du produit")} rules={[{ required: true, message: T("Obligatoire") }]}><Input placeholder={T("Coca-Cola 33 cl")} /></Form.Item>
          <Row gutter={12}>
            <Col xs={24} sm={12}><Form.Item name="category" label={T("Catégorie")}><Select options={options(MB_CATEGORIES)} /></Form.Item></Col>
            <Col xs={24} sm={12}><Form.Item name="unit" label={T("Unité")}><Select options={options(MB_UNITS)} /></Form.Item></Col>
            <Col xs={24} sm={12}><Form.Item name="purchase_price" label={T("Prix d’achat unitaire")}><InputNumber min={0} step={50} style={{ width: '100%' }} suffix={T("FCFA")} /></Form.Item></Col>
            <Col xs={24} sm={12}><Form.Item name="sale_price" label={T("Prix de vente unitaire")} rules={[{ required: true, message: T("Obligatoire") }]}><InputNumber min={1} step={50} style={{ width: '100%' }} suffix={T("FCFA")} /></Form.Item></Col>
            {!editing?.id && <Col xs={24} sm={12}><Form.Item name="stock_quantity" label={T("Stock initial")}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item></Col>}
            <Col xs={24} sm={12}><Form.Item name="alert_threshold" label={T("Alerte stock bas à")} extra={T("Alerte quand le stock atteint ce seuil")}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item></Col>
          </Row>
          <Form.Item name="description" label={T("Description")}><Input.TextArea rows={2} /></Form.Item>
          {editing?.id && <Form.Item name="is_active" label={T("En vente")} valuePropName="checked"><Switch /></Form.Item>}
          {editing?.id && <Text type="secondary" style={{ fontSize: 12.5 }}>{T("Le stock se modifie avec « Approvisionner » ou « Ajuster le stock » (chaque mouvement est tracé).")}</Text>}
        </Form>
      </Drawer>

      {/* Mouvement de stock */}
      <Drawer forceRender open={!!stocking} onClose={() => setStocking(null)} size={drawerSize(480)} title={stocking && T("Stock : {0}", [stocking.name])} extra={<Button type="primary" loading={busy} onClick={() => stockForm.submit()}>{T("Enregistrer")}</Button>}>
        {stocking && <Alert type="info" showIcon style={{ marginBottom: 16 }} title={T("Stock actuel : {0}", [stocking.stock_quantity])} />}
        <Form form={stockForm} layout="vertical" onFinish={saveStock} requiredMark={false}>
          <Form.Item name="kind" label={T("Type de mouvement")}>
            <Segmented block options={[{ value: 'approvisionnement', label: T("Entrée") }, { value: 'ajustement', label: T("Inventaire") }, { value: 'perte', label: T("Perte") }]} />
          </Form.Item>
          <Form.Item name="quantity" label={stockKind === 'ajustement' ? T("Correction (+ ou −)") : T("Quantité")} rules={[{ required: true, message: T("Obligatoire") }]} extra={stockKind === 'ajustement' ? T("Ex. −2 si l’inventaire compte 2 unités de moins") : null}>
            <InputNumber min={stockKind === 'ajustement' ? undefined : 1} style={{ width: '100%' }} />
          </Form.Item>
          {stockKind === 'approvisionnement' && (
            <>
              <Form.Item name="unit_cost" label={T("Prix d’achat unitaire")}><InputNumber min={0} step={50} style={{ width: '100%' }} suffix={T("FCFA")} /></Form.Item>
              <Form.Item name="supplier" label={T("Fournisseur")}><Input /></Form.Item>
              <Form.Item name="record_expense" label={T("Enregistrer la dépense en comptabilité")} valuePropName="checked"><Switch /></Form.Item>
              <Form.Item noStyle dependencies={['record_expense']}>
                {({ getFieldValue }) => getFieldValue('record_expense') && (
                  <Form.Item name="payment_method" label={T("Payé par")}><Select options={methodOptions()} /></Form.Item>
                )}
              </Form.Item>
            </>
          )}
          <Form.Item name="note" label={T("Note")}><Input.TextArea rows={2} /></Form.Item>
        </Form>
      </Drawer>

      {/* Détails produit */}
      <Drawer open={!!viewing} onClose={() => setViewing(null)} size={drawerSize(620)} title={detail?.name || T("Produit")}
        extra={isGerant && detail && (
          <Space wrap>
            <Button icon={<InboxOutlined />} onClick={() => openStock(detail)}>{T("Approvisionner")}</Button>
            <Button onClick={() => openStock(detail, 'ajustement')}>{T("Ajuster le stock")}</Button>
            <Button type="primary" icon={<EditOutlined />} onClick={() => openForm(detail)}>{T("Modifier")}</Button>
          </Space>
        )}
      >
        {!detail ? <Skeleton active /> : (
          <>
            <Descriptions size="small" column={{ xs: 1, sm: 2 }} bordered items={[
              { label: T("Catégorie"), children: MB_CATEGORIES[detail.category] },
              { label: T("Unité"), children: MB_UNITS[detail.unit] },
              { label: T("Prix d’achat"), children: money(detail.purchase_price) },
              { label: T("Prix de vente"), children: <b>{money(detail.sale_price)}</b> },
              { label: T("Marge unitaire"), children: `${money(detail.unit_margin)} (${pct(detail.margin_rate, 0)})` },
              { label: T("Stock"), children: <StockTag p={detail} /> },
              { label: T("Alerte à"), children: num(detail.alert_threshold) },
              { label: T("Valeur du stock"), children: money(detail.stock_value) },
              { label: T("Statut"), children: detail.is_active ? <Tag color="green">{T("En vente")}</Tag> : <Tag>{T("Archivé")}</Tag> },
              detail.description && { label: T("Description"), children: detail.description, span: 2 },
            ].filter(Boolean)} />
            <Row gutter={[12, 12]} style={{ marginTop: 16 }}>
              {[
                [T("Unités vendues"), num(detail.stats.units_sold)],
                [T("Chiffre d’affaires"), money(detail.stats.revenue)],
                [T("Marge brute"), money(detail.stats.margin)],
              ].map(([l, v]) => (
                <Col key={l} xs={24} sm={8}><Card size="small"><Text type="secondary" style={{ fontSize: 12 }}>{l}</Text><div style={{ fontWeight: 700, fontSize: 17 }}>{v}</div></Card></Col>
              ))}
            </Row>
            <div className="bo-eyebrow" style={{ margin: '20px 0 8px' }}>{T("Historique du stock")}</div>
            <Table size="small" rowKey="id" pagination={{ pageSize: 10, hideOnSinglePage: true }} dataSource={detail.movements} scroll={{ x: 480 }} columns={[
              { title: T("Date"), dataIndex: 'created_at', render: datetime, width: 130 },
              { title: T("Mouvement"), dataIndex: 'kind', render: (v, m) => <><Tag color={MOVES[v]?.color}>{MOVES[v]?.label || v}</Tag>{m.sale_reference && <Text type="secondary" style={{ fontSize: 11.5 }}>{m.sale_reference}</Text>}</> },
              { title: T("Qté"), dataIndex: 'quantity', align: 'right', render: (v) => <Text strong type={v < 0 ? 'danger' : 'success'}>{v > 0 ? `+${v}` : v}</Text> },
              { title: T("Stock"), dataIndex: 'stock_after', align: 'right' },
              { title: T("Par"), dataIndex: 'user_name', render: (v, m) => <><span>{v || '—'}</span>{m.note && <><br /><Text type="secondary" style={{ fontSize: 11.5 }}>{m.note}</Text></>}</> },
            ]} />
            {isGerant && (
              <Popconfirm title={T("Supprimer ce produit ?")} description={T("S’il a déjà été vendu, il sera archivé.")} onConfirm={() => remove(detail)}>
                <Button danger icon={<DeleteOutlined />} style={{ marginTop: 16 }}>{T("Supprimer")}</Button>
              </Popconfirm>
            )}
          </>
        )}
      </Drawer>
    </>
  )
}

/* ------------------------------------------------------------------ Ventes */
export function SaleDrawer({ id, onClose, onChanged }) {
  const { isGerant } = useAuth()
  const { data: s, reload } = useFetch(id ? `/minibar/sales/${id}` : null, null, { skip: !id })
  const [reason, setReason] = useState('')
  const [run, busy] = useAction()
  const cancel = async () => {
    await run(() => api.post(`/minibar/sales/${id}/cancel`, { reason }))
    setReason('')
    reload()
    onChanged?.()
  }
  return (
    <Drawer open={!!id} onClose={onClose} size={drawerSize(540)} title={s ? T("Vente {0}", [s.reference]) : T("Vente")}>
      {!s ? <Skeleton active /> : (
        <>
          {s.status === 'annulee' && <Alert type="error" showIcon style={{ marginBottom: 16 }} title={T("Vente annulée")} description={`${s.cancel_reason || ''} — ${s.cancelled_by_name || ''} · ${datetime(s.cancelled_at)}`} />}
          <Descriptions size="small" column={1} bordered items={[
            { label: T("Date"), children: datetime(s.sold_at) },
            { label: T("Règlement"), children: MODES[s.mode] },
            s.mode === 'comptant' && { label: T("Mode de paiement"), children: METHODS[s.payment_method] },
            s.reservation_reference && { label: T("Séjour"), children: `${s.accommodation_name} · ${s.reservation_reference}` },
            s.client_name && { label: T("Client"), children: s.client_name },
            { label: T("Vendu par"), children: s.sold_by_name },
            s.notes && { label: T("Note"), children: s.notes },
          ].filter(Boolean)} />
          <Table size="small" rowKey="id" style={{ marginTop: 16 }} pagination={false} dataSource={s.items} columns={[
            { title: T("Produit"), dataIndex: 'product_name' },
            { title: T("Qté"), dataIndex: 'quantity', align: 'center' },
            { title: T("P.U."), dataIndex: 'unit_price', align: 'right', render: (v) => money(v) },
            { title: T("Total"), dataIndex: 'total', align: 'right', render: (v) => <b>{money(v)}</b> },
          ]} summary={() => (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={3}><b>{T("Total")}</b></Table.Summary.Cell>
              <Table.Summary.Cell index={1} align="right"><b>{money(s.total_amount)}</b></Table.Summary.Cell>
            </Table.Summary.Row>
          )} />
          {isGerant && (
            <Flex justify="space-between" style={{ marginTop: 12, fontSize: 13 }}>
              <Text type="secondary">{T("Coût d’achat : {0}", [money(s.cost_amount)])}</Text>
              <Text strong style={{ color: '#138a52' }}>{T("Marge : {0}", [money(s.margin)])}</Text>
            </Flex>
          )}
          {isGerant && s.status === 'validee' && (
            <Card size="small" style={{ marginTop: 20 }} title={T("Annuler la vente")}>
              <Text type="secondary" style={{ fontSize: 12.5 }}>{T("Les produits sont remis en stock et le montant est retiré des recettes (ou de la note de la chambre).")}</Text>
              <Input.TextArea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={T("Motif de l’annulation")} style={{ margin: '10px 0' }} />
              <Popconfirm title={T("Annuler cette vente ?")} onConfirm={cancel} disabled={!reason.trim()}>
                <Button danger icon={<StopOutlined />} loading={busy} disabled={!reason.trim()}>{T("Annuler la vente")}</Button>
              </Popconfirm>
            </Card>
          )}
        </>
      )}
    </Drawer>
  )
}

function SalesTab({ refreshKey }) {
  const { isManager } = useAuth()
  const [search, setSearch] = useState('')
  const [mode, setMode] = useState('all')
  const [range, setRange] = useState([dayjs().startOf('month'), dayjs()])
  const [open, setOpen] = useState(null)
  const q = useDebounced(search)
  const filters = useMemo(() => ({
    search: q, mode: mode === 'all' ? undefined : mode,
    start: range?.[0]?.format('YYYY-MM-DD'), end: range?.[1]?.format('YYYY-MM-DD'), _k: refreshKey,
  }), [q, mode, range, refreshKey])
  const { rows, loading, pagination, extra, reload } = usePaged('/minibar/sales', filters, 20)

  return (
    <>
      <FilterBar>
        <Input prefix={<SearchOutlined />} placeholder={T("Référence, produit, client…")} value={search} onChange={(e) => setSearch(e.target.value)} allowClear style={{ width: 230, maxWidth: '100%' }} />
        <DatePicker.RangePicker value={range} onChange={setRange} format="DD/MM/YYYY" />
        <Segmented value={mode} onChange={setMode} options={[{ value: 'all', label: T("Toutes") }, { value: 'comptant', label: T("Comptant") }, { value: 'chambre', label: T("Sur la chambre") }]} />
        <span style={{ marginLeft: 'auto', fontSize: 14 }}>{T("Total :")} <b style={{ color: '#138a52' }}>{money(extra.totals?.amount)}</b>
          {isManager && <Text type="secondary" style={{ marginLeft: 10 }}>{T("marge {0}", [money(extra.totals?.margin)])}</Text>}
        </span>
        {isManager && <Button icon={<DownloadOutlined />} onClick={() => api.file('/reports/export/minibar', { start: filters.start, end: filters.end })}>{T("Export Excel")}</Button>}
      </FilterBar>
      <Table childrenColumnName="__rows" className="bo-clickable-rows" rowKey="id" loading={loading} dataSource={rows} pagination={pagination} scroll={{ x: 760 }} onRow={(s) => ({ onClick: () => setOpen(s.id) })} columns={[
        { title: T("Date"), dataIndex: 'sold_at', render: datetime, width: 135 },
        { title: T("Référence"), dataIndex: 'reference', render: (v) => <Ref>{v}</Ref>, responsive: ['md'] },
        { title: T("Produits"), dataIndex: 'summary', render: (v, s) => <><Text>{v}</Text>{s.status === 'annulee' && <Tag color="red" style={{ marginLeft: 6 }}>{T("Annulée")}</Tag>}</> },
        { title: T("Règlement"), dataIndex: 'mode', render: (v, s) => (v === 'chambre' ? <Tag color="purple" icon={<HomeOutlined />}>{s.accommodation_name || T("Chambre")}</Tag> : <Tag color="green">{METHODS[s.payment_method]}</Tag>) },
        { title: T("Vendeur"), dataIndex: 'sold_by_name', responsive: ['lg'] },
        { title: T("Montant"), dataIndex: 'total_amount', align: 'right', render: (v, s) => <Text strong delete={s.status === 'annulee'} style={{ whiteSpace: 'nowrap' }}>{money(v)}</Text> },
      ]} />
      <SaleDrawer id={open} onClose={() => setOpen(null)} onChanged={reload} />
    </>
  )
}

/* ------------------------------------------------------------------ Statistiques */
function StatsTab({ refreshKey }) {
  const period = usePeriod('month')
  const { data: d } = useFetch('/minibar/stats', { ...period.params, _k: refreshKey })
  return (
    <div style={{ padding: 16 }}>
      <Space wrap style={{ marginBottom: 8, justifyContent: 'space-between', width: '100%' }}>
        <PeriodPicker period={period} />
        <Text type="secondary">{period.label}</Text>
      </Space>
      {!d ? <Skeleton active /> : (
        <>
          <Cols>
            <Kpi label={T("Ventes minibar")} value={money(d.revenue)} tone={C.s1} hint={T("{0} vente(s) · {1} article(s)", [d.sales_count, d.units_sold])} />
            <Kpi label={T("Coût d’achat des produits vendus")} value={money(d.cost_of_goods)} tone={C.bad} />
            <Kpi label={T("Marge brute")} value={money(d.gross_margin)} tone="#138a52" hint={pct(d.margin_rate)} />
            <Kpi label={T("Valeur du stock (achat)")} value={money(d.stock.value)} tone={C.s2} hint={T("{0} unité(s)", [num(d.stock.units)])} />
          </Cols>
          <Cols kind="main">
            <Section icon={<CoffeeOutlined />} title={T("Ventes par jour")}>
              <DailyBars data={d.by_day} keys={[{ key: 'amount', name: T("Ventes"), color: C.s1 }]} />
            </Section>
            <Section icon={<WalletOutlined />} title={T("Encaissement")}>
              <Flex justify="space-between" style={{ padding: '6px 0' }}><span>{T("Payé comptant")}</span><b>{money(d.cash_collected)}</b></Flex>
              <Flex justify="space-between" style={{ padding: '6px 0' }}><span>{T("Ajouté aux notes des chambres")}</span><b>{money(d.billed_to_rooms)}</b></Flex>
              {d.by_method.map((m) => (
                <Flex key={m.method} justify="space-between" style={{ padding: '3px 0 3px 12px', fontSize: 13 }}><Text type="secondary">{METHODS[m.method]}</Text><span>{money(m.amount)}</span></Flex>
              ))}
              {d.restock_expenses !== null && d.restock_expenses !== undefined && (
                <Flex justify="space-between" style={{ padding: '10px 0 0', marginTop: 8, borderTop: '1px solid #efedf5' }}><span>{T("Achats de stock (dépenses)")}</span><b style={{ color: C.bad }}>{money(d.restock_expenses)}</b></Flex>
              )}
            </Section>
          </Cols>
          <Cols kind={2}>
            <Section icon={<ShoppingCartOutlined />} title={T("Produits les plus vendus")} flush>
              <Table size="small" rowKey="product_id" pagination={false} dataSource={d.top_products} scroll={{ x: 420 }} locale={{ emptyText: T("Aucune vente sur la période") }} columns={[
                { title: T("Produit"), dataIndex: 'name', render: (v) => <b>{v}</b> },
                { title: T("Qté"), dataIndex: 'quantity', align: 'center' },
                { title: T("Ventes"), dataIndex: 'revenue', align: 'right', render: (v) => money(v) },
                { title: T("Marge"), dataIndex: 'margin', align: 'right', render: (v) => <Text style={{ color: '#138a52' }}>{money(v)}</Text> },
              ]} />
            </Section>
            <Section icon={<WarningOutlined />} title={T("Stock bas / rupture")} flush>
              <Table size="small" rowKey="id" pagination={false} dataSource={d.stock.low_stock} locale={{ emptyText: T("Aucun produit en alerte") }} columns={[
                { title: T("Produit"), dataIndex: 'name' },
                { title: T("Stock"), dataIndex: 'stock_quantity', align: 'center', render: (_, p) => <StockTag p={p} /> },
                { title: T("Alerte à"), dataIndex: 'alert_threshold', align: 'center' },
              ]} />
            </Section>
          </Cols>
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ Page */
export default function Minibar() {
  const { isManager } = useAuth()
  const [tab, setTab] = useState('sell')
  const [refreshKey, setRefreshKey] = useState(0)
  const [lastSale, setLastSale] = useState(null)
  const { data, loading, reload } = useFetch('/minibar/products', { active: 'true' })
  const { data: all, reload: reloadAll, loading: loadingAll } = useFetch('/minibar/products', { active: 'all' })
  const [summary, setSummary] = useState(null)
  // Résumé du stock (le serveur le renvoie à côté de la liste)
  useEffect(() => {
    api.list('/minibar/products', { active: 'true' }).then((j) => setSummary(j.summary)).catch(() => {})
  }, [refreshKey])
  const refresh = () => {
    reload()
    reloadAll()
    setRefreshKey((k) => k + 1)
  }

  return (
    <>
      <PageHeader
        eyebrow={T("Services")}
        title={T("Mini-bar")}
        subtitle={T("Produits, stock et ventes du mini-bar : chaque vente alimente automatiquement la caisse et la comptabilité.")}
      />
      {summary?.low_stock > 0 && (
        <Alert type="warning" showIcon style={{ marginBottom: 16 }} title={T("{0} produit(s) en stock bas ou en rupture", [summary.low_stock])} action={<Button size="small" onClick={() => setTab('products')}>{T("Voir")}</Button>} />
      )}
      <Card styles={{ body: { padding: 0 } }}>
        <Tabs
          type="card"
          className="bo-card-tabs"
          activeKey={tab}
          onChange={setTab}
          tabBarStyle={{ padding: '14px 16px 0', marginBottom: 0 }}
          items={[
            { key: 'sell', label: <Space size={6}><ShoppingCartOutlined />{T("Vendre")}</Space>, children: <SellTab products={data} reloadProducts={refresh} onSold={(s) => setLastSale(s.id)} /> },
            { key: 'products', label: <Space size={6}><InboxOutlined />{T("Produits & stock")}</Space>, children: <ProductsTab products={all} summary={summary} loading={loading || loadingAll} reload={refresh} /> },
            { key: 'sales', label: <Space size={6}><WalletOutlined />{T("Ventes")}</Space>, children: <SalesTab refreshKey={refreshKey} /> },
            isManager && { key: 'stats', label: <Space size={6}><CoffeeOutlined />{T("Statistiques")}</Space>, children: <StatsTab refreshKey={refreshKey} /> },
          ].filter(Boolean)}
        />
      </Card>
      <SaleDrawer id={lastSale} onClose={() => setLastSale(null)} onChanged={refresh} />
    </>
  )
}
