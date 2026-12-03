import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Flex, Statistic, Typography, Button, Card, DatePicker, Progress, Select, Skeleton, Space, Table, Tabs, Tag } from 'antd'
import { CoffeeOutlined, DownloadOutlined, FallOutlined, FilterOutlined, RiseOutlined, TrophyOutlined, WarningOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../api/client'
import { useFetch } from '../utils/hooks'
import { EXP_GROUPS, METHODS, CHARGE_CATS, datetime, money, options, pct } from '../utils/format'
import { C, SERIES } from '../theme'
import { Ref, Cols, CardTitle, Kpi, Meter, Money, PageHeader, PeriodPicker, usePeriod } from '../components/ui'
import { Donut, MonthlyChart } from '../components/charts'
import { T } from '../i18n'

function ResultBanner({ label, net, margin, sub }) {
  const tone = label === 'BÉNÉFICE' ? 'profit' : label === 'PERTE' ? 'loss' : 'even'
  return (
    <Card className={`bo-gradient bo-gradient--${tone}`} styles={{ body: { padding: '22px 26px' } }}>
      <Flex align="center" gap={28} wrap>
        <div>
          <Typography.Text strong style={{ fontSize: 12, letterSpacing: '.18em', textTransform: 'uppercase' }}>
            {tone === 'loss' ? <FallOutlined /> : <RiseOutlined />}{" "}{T("Résultat net")}</Typography.Text>
          <div className="bo-result-badge" style={{ marginTop: 6 }}>{T(label)}</div>
        </div>
        <Statistic value={Math.abs(net)} prefix={net >= 0 ? '+' : '−'} suffix={T("FCFA")} groupSeparator=" " precision={0} styles={{ content: { color: '#fff', fontWeight: 700, fontSize: 34 } }} />
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <Statistic title={T("Marge nette")} value={pct(margin)} styles={{ content: { color: '#fff', fontWeight: 800, fontSize: 24 } }} />
          {sub && <Typography.Text style={{ fontSize: 12, opacity: 0.85 }}>{sub}</Typography.Text>}
        </div>
      </Flex>
    </Card>
  )
}

function ProfitLoss() {
  const period = usePeriod('month')
  const { data: d } = useFetch('/accounting/profit-loss', period.params)
  return (
    <>
      <Space wrap style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <PeriodPicker period={period} />
        <Typography.Text type="secondary">{period.label}</Typography.Text>
      </Space>
      {!d ? (
        <Skeleton active />
      ) : (
        <>
          <ResultBanner label={d.result_label} net={d.net_result} margin={d.margin_rate} sub={T("{0} nuitées · occupation {1}", [d.occupancy.nights_sold, pct(d.occupancy.occupancy_rate)])} />
          <Cols>
            <Kpi label={T("Encaissements bruts")} value={money(d.revenue.gross_collected)} tone={C.s1} />
            <Kpi label={T("Remboursements")} value={money(d.revenue.refunds)} tone={C.s2} />
            <Kpi label={T("Recettes nettes")} value={money(d.revenue.net_collected)} tone="#138a52" />
            <Kpi label={T("Dépenses")} value={money(d.expenses.total)} tone={C.bad} />
          </Cols>
          <Cols kind={2}>
            <Card title={<CardTitle>{T("Recettes")}</CardTitle>}>
              <div className="bo-eyebrow">{T("Par mode d’encaissement")}</div>
              {d.revenue.by_method.map((m, i) => (
                <Meter key={m.method} swatch label={`${METHODS[m.method]} (${m.count})`} value={m.amount} max={d.revenue.gross_collected || 1} color={SERIES[i % 6]} />
              ))}
              {Object.keys(d.revenue.services).length > 0 && (
                <>
                  <div className="bo-eyebrow" style={{ marginTop: 18 }}>{T("Dont services annexes facturés")}</div>
                  {Object.entries(d.revenue.services).map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 13 }}>
                      <span>{CHARGE_CATS[k] || k}</span>
                      <b>{money(v)}</b>
                    </div>
                  ))}
                </>
              )}
            </Card>
            <Card title={<CardTitle>{T("Dépenses par groupe")}</CardTitle>}>
              {Object.keys(d.expenses.by_group).length ? (
                <Donut data={Object.entries(d.expenses.by_group).map(([g, v]) => ({ label: EXP_GROUPS[g] || g, amount: v }))} max={6} center={T("Dépenses")} />
              ) : (
                <Typography.Text type="secondary">{T("Aucune dépense")}</Typography.Text>
              )}
            </Card>
          </Cols>
          {d.minibar?.sales_count > 0 && (
            <Card style={{ marginTop: 16 }} title={<CardTitle icon={<CoffeeOutlined />}>{T("Mini-bar")}</CardTitle>} extra={<Typography.Link href="/app/minibar">{T("Gérer le mini-bar")}</Typography.Link>}>
              <Cols style={{ marginTop: 0 }}>
                <Kpi label={T("Ventes ({0})", [d.minibar.sales_count])} value={money(d.minibar.sales)} tone={C.s1} hint={T("dont {0} sur les notes des chambres", [money(d.minibar.room_sales)])} />
                <Kpi label={T("Encaissé comptant")} value={money(d.minibar.cash_sales)} tone={C.s4} />
                <Kpi label={T("Coût d’achat des produits vendus")} value={money(d.minibar.cost_of_goods)} tone={C.bad} />
                <Kpi label={T("Marge brute")} value={money(d.minibar.gross_margin)} tone="#138a52" hint={pct(d.minibar.margin_rate)} />
              </Cols>
            </Card>
          )}
          <Card style={{ marginTop: 16 }} title={T("Détail des dépenses par catégorie")} styles={{ body: { padding: 0 } }}>
            <Table childrenColumnName="__rows"
              size="small"
              rowKey="category_id"
              pagination={false}
              dataSource={d.expenses.by_category}
              columns={[
                { title: T("Catégorie"), dataIndex: 'category', render: (v) => <b>{v}</b> },
                { title: T("Groupe"), dataIndex: 'group', render: (v) => <Tag variant="filled">{EXP_GROUPS[v] || v}</Tag> },
                { title: T("Opérations"), dataIndex: 'count', align: 'center' },
                { title: T("Part"), dataIndex: 'percentage', render: (v) => <Progress percent={v} size="small" strokeColor={C.s2} format={(p) => `${Math.round(p)}%`} style={{ width: 140 }} /> },
                { title: T("Montant"), dataIndex: 'amount', align: 'right', render: (v) => <Money value={v} /> },
              ]}
              summary={() => (
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={4}><b>{T("Total des dépenses")}</b></Table.Summary.Cell>
                  <Table.Summary.Cell index={1} align="right"><b>{money(d.expenses.total)}</b></Table.Summary.Cell>
                </Table.Summary.Row>
              )}
            />
          </Card>
        </>
      )}
    </>
  )
}

function Annual() {
  const [year, setYear] = useState(dayjs().year())
  const { data: d } = useFetch('/accounting/monthly', { year })
  const years = Array.from({ length: 5 }, (_, i) => dayjs().year() - i)
  return (
    <>
      <Space style={{ marginBottom: 16 }}>
        <Select value={year} onChange={setYear} options={years.map((y) => ({ value: y, label: T("Année {0}", [y]) }))} style={{ width: 150 }} />
      </Space>
      {!d ? (
        <Skeleton active />
      ) : (
        <>
          <ResultBanner
            label={d.totals.result_label}
            net={d.totals.net_result}
            margin={d.totals.revenue ? (d.totals.net_result / d.totals.revenue) * 100 : 0}
            sub={T("{0} mois en bénéfice · {1} mois en perte", [d.totals.profitable_months, d.totals.loss_months])}
          />
          <Cols>
            <Kpi label={T("Recettes {0}", [year])} value={money(d.totals.revenue)} tone={C.s1} delta={d.previous_year_comparison.revenue_change_pct} hint={T("vs {0}", [year - 1])} />
            <Kpi label={T("Dépenses {0}", [year])} value={money(d.totals.expenses)} tone={C.s2} />
            <Kpi label={T("Meilleur mois")} value={d.best_month ? d.best_month.label : '—'} icon={<TrophyOutlined />} tone="#138a52" hint={d.best_month && money(d.best_month.net_result)} />
            <Kpi label={T("Mois le plus faible")} value={d.worst_month ? d.worst_month.label : '—'} icon={<WarningOutlined />} tone={C.bad} hint={d.worst_month && money(d.worst_month.net_result)} />
          </Cols>
          <Card style={{ marginTop: 16 }} title={<CardTitle>{T("Évolution mensuelle")}</CardTitle>}>
            <MonthlyChart data={d.months} height={320} />
          </Card>
          <Card style={{ marginTop: 16 }} title={T("Bilan mois par mois")} styles={{ body: { padding: 0 } }}>
            <Table childrenColumnName="__rows"
              size="small"
              rowKey="month"
              pagination={false}
              scroll={{ x: 760 }}
              dataSource={d.months}
              rowClassName={(m) => (!m.revenue && !m.expenses ? 'bo-muted' : '')}
              columns={[
                { title: T("Mois"), dataIndex: 'label', render: (v, m) => <b>{m.month ? dayjs().month(m.month - 1).format('MMMM').replace(/^./, (c) => c.toUpperCase()) : v}</b> },
                { title: T("Recettes"), dataIndex: 'revenue', align: 'right', render: (v) => money(v) },
                { title: T("Dépenses"), dataIndex: 'expenses', align: 'right', render: (v) => money(v) },
                {
                  title: T("Résultat"),
                  dataIndex: 'net_result',
                  align: 'right',
                  render: (v, m) => (!m.revenue && !m.expenses ? '—' : <Money value={v} tone={v >= 0 ? 'good' : 'bad'} />),
                },
                {
                  title: T("Verdict"),
                  key: 'verdict',
                  render: (_, m) => (!m.revenue && !m.expenses ? <Typography.Text type="secondary">—</Typography.Text> : m.net_result >= 0 ? <Tag color="green">{T("Bénéfice")}</Tag> : <Tag color="red">{T("Perte")}</Tag>),
                },
                { title: T("Cumul"), dataIndex: 'cumulative_result', align: 'right', render: (v) => <span className="bo-amount">{money(v)}</span> },
                { title: T("Occupation"), dataIndex: 'occupancy_rate', align: 'right', render: (v) => pct(v, 0) },
                {
                  key: 'pdf',
                  render: (_, m) =>
                    m.revenue || m.expenses ? (
                      <Button size="small" type="text" icon={<DownloadOutlined />} onClick={() => api.file('/accounting/monthly-report.pdf', { year, month: m.month }, { filename: `rapport_${year}_${String(m.month).padStart(2, '0')}.pdf` })}>{T("PDF")}</Button>
                    ) : null,
                },
              ]}
            />
          </Card>
        </>
      )}
    </>
  )
}

function Journal() {
  const [range, setRange] = useState([dayjs().startOf('month'), dayjs()])
  const [method, setMethod] = useState()
  const { data: d, loading } = useFetch('/accounting/journal', { start: range[0].format('YYYY-MM-DD'), end: range[1].format('YYYY-MM-DD'), method })
  return (
    <>
      <Space wrap style={{ marginBottom: 16 }}>
        <DatePicker.RangePicker value={range} onChange={(v) => v && setRange(v)} format="DD/MM/YYYY" allowClear={false} />
        <Select allowClear prefix={<FilterOutlined />} placeholder={T("Mode")} value={method} onChange={setMethod} options={options(METHODS)} style={{ minWidth: 170 }} />
      </Space>
      {d && (
        <Cols kind={3} style={{ marginTop: 0, marginBottom: 16 }}>
          <Kpi label={T("Entrées (crédit)")} value={money(d.total_credit)} tone="#138a52" />
          <Kpi label={T("Sorties (débit)")} value={money(d.total_debit)} tone={C.bad} />
          <Kpi label={T("Solde de la période")} value={money(d.final_balance)} tone={d.final_balance >= 0 ? '#138a52' : C.bad} />
        </Cols>
      )}
      <Card styles={{ body: { padding: 0 } }}>
        <Table childrenColumnName="__rows"
          size="small"
          rowKey={(e, i) => `${e.reference}-${i}`}
          loading={loading}
          dataSource={d?.entries || []}
          pagination={{ pageSize: 25, showSizeChanger: false }}
          scroll={{ x: 900 }}
          columns={[
            { title: T("Date"), dataIndex: 'date', render: (v) => (v.length > 10 ? datetime(v) : dayjs(v).format('DD/MM/YYYY')), width: 140 },
            { title: T("Type"), dataIndex: 'type', render: (v) => <Tag color={v === 'recette' ? 'green' : v === 'depense' ? 'red' : 'volcano'} variant="filled">{v === 'recette' ? T("Recette") : v === 'depense' ? T("Dépense") : T("Remboursement")}</Tag> },
            { title: T("Pièce"), dataIndex: 'reference', render: (v) => <Ref>{v}</Ref> },
            { title: T("Libellé"), dataIndex: 'label' },
            { title: T("Mode"), dataIndex: 'method', render: (v) => METHODS[v] || '—' },
            { title: T("Crédit"), dataIndex: 'credit', align: 'right', render: (v) => (v ? <span className="bo-amount bo-amount--good">{money(v, false)}</span> : '') },
            { title: T("Débit"), dataIndex: 'debit', align: 'right', render: (v) => (v ? <span className="bo-amount bo-amount--bad">{money(v, false)}</span> : '') },
            { title: T("Solde"), dataIndex: 'balance', align: 'right', render: (v) => <b>{money(v, false)}</b> },
          ]}
        />
      </Card>
    </>
  )
}

function Budget() {
  const period = usePeriod('month')
  const { data } = useFetch('/accounting/budget', period.params)
  const rows = (data || []).filter((r) => r.budget || r.spent)
  return (
    <>
      <div style={{ marginBottom: 16 }}><PeriodPicker period={period} /></div>
      <Card styles={{ body: { padding: 0 } }}>
        <Table childrenColumnName="__rows"
          size="small"
          rowKey="category_id"
          dataSource={rows}
          pagination={false}
          locale={{ emptyText: T("Définissez des budgets mensuels dans Dépenses › Catégories & budgets") }}
          columns={[
            { title: T("Catégorie"), dataIndex: 'category', render: (v, r) => <><b>{v}</b>{r.over_budget && <Tag color="red" style={{ marginLeft: 8 }}>{T("Dépassé")}</Tag>}</> },
            { title: T("Budget"), dataIndex: 'budget', align: 'right', render: (v) => (v ? money(v) : <Typography.Text type="secondary">{T("non défini")}</Typography.Text>) },
            { title: T("Dépensé"), dataIndex: 'spent', align: 'right', render: (v) => <b>{money(v)}</b> },
            {
              title: T("Consommation"),
              dataIndex: 'usage_pct',
              width: 220,
              render: (v) => (v === null ? '—' : <Progress percent={Math.min(v, 100)} size="small" status={v > 100 ? 'exception' : v > 85 ? 'active' : 'normal'} strokeColor={v > 100 ? C.bad : v > 85 ? '#d89614' : C.s3} format={() => `${Math.round(v)}%`} />),
            },
            { title: T("Reste"), dataIndex: 'remaining', align: 'right', render: (v, r) => (r.budget ? <Money value={v} tone={v < 0 ? 'bad' : 'good'} /> : '—') },
          ]}
        />
      </Card>
    </>
  )
}

function CashFlow() {
  const period = usePeriod('month')
  const { data } = useFetch('/accounting/cash-flow', period.params)
  return (
    <>
      <div style={{ marginBottom: 16 }}><PeriodPicker period={period} /></div>
      <Card styles={{ body: { padding: 0 } }}>
        <Table childrenColumnName="__rows" scroll={{ x: 520 }}
          rowKey="method"
          dataSource={data || []}
          pagination={false}
          columns={[
            { title: T("Caisse / compte"), dataIndex: 'method', fixed: 'left', width: 120, render: (v) => <b>{METHODS[v] || v}</b> },
            { title: T("Entrées"), dataIndex: 'in', align: 'right', render: (v) => <span className="bo-amount bo-amount--good">{money(v)}</span> },
            { title: T("Sorties"), dataIndex: 'out', align: 'right', render: (v) => <span className="bo-amount bo-amount--bad">{money(v)}</span> },
            { title: T("Solde"), dataIndex: 'net', align: 'right', render: (v) => <Money value={v} tone={v >= 0 ? 'good' : 'bad'} /> },
          ]}
          summary={(rows) => {
            const t = rows.reduce((a, r) => ({ in: a.in + r.in, out: a.out + r.out }), { in: 0, out: 0 })
            return (
              <Table.Summary.Row>
                <Table.Summary.Cell index={0}><b>{T("Total")}</b></Table.Summary.Cell>
                <Table.Summary.Cell index={1} align="right"><b>{money(t.in)}</b></Table.Summary.Cell>
                <Table.Summary.Cell index={2} align="right"><b>{money(t.out)}</b></Table.Summary.Cell>
                <Table.Summary.Cell index={3} align="right"><b>{money(t.in - t.out)}</b></Table.Summary.Cell>
              </Table.Summary.Row>
            )
          }}
        />
      </Card>
    </>
  )
}

export default function Accounting() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'pnl'
  return (
    <>
      <PageHeader
        title={T("Comptabilité")}
        subtitle={T("Savoir chaque mois si l’établissement gagne ou perd de l’argent.")}
        actions={
          <Button type="primary" icon={<DownloadOutlined />} onClick={() => api.file('/accounting/monthly-report.pdf', { year: dayjs().year(), month: dayjs().month() + 1 }, { filename: `rapport_${dayjs().format('YYYY_MM')}.pdf` })}>{T("Rapport du mois (PDF)")}</Button>
        }
      />
      <Tabs
        type="card"
        className="bo-card-tabs bo-card-tabs--page"
        activeKey={tab}
        onChange={(k) => setParams({ tab: k })}
        items={[
          { key: 'pnl', label: T("Compte de résultat"), children: <ProfitLoss /> },
          { key: 'year', label: T("Bilan annuel"), children: <Annual /> },
          { key: 'journal', label: T("Livre de caisse"), children: <Journal /> },
          { key: 'budget', label: T("Budget"), children: <Budget /> },
          { key: 'cash', label: T("Trésorerie"), children: <CashFlow /> },
        ]}
      />
    </>
  )
}
