import { Button, Card, Col, Row, Skeleton, Table, Tag } from 'antd'
import { CoffeeOutlined,
  CalendarOutlined, DollarOutlined, DownloadOutlined, FileExcelOutlined, GlobalOutlined, HomeOutlined, PercentageOutlined, ShoppingOutlined, TeamOutlined, UserOutlined,
} from '@ant-design/icons'
import { api } from '../api/client'
import { ROLES } from '../auth/AuthContext'
import { useFetch } from '../utils/hooks'
import { money, num, pct } from '../utils/format'
import { SERIES } from '../theme'
import { Cols, CardTitle, Kpi, Meter, Money, PageHeader, PeriodPicker, usePeriod } from '../components/ui'
import { OccupancyArea } from '../components/charts'
import { PersonCell } from '../components/AvatarWithPopover'
import { T, tmap } from '../i18n'

const EXPORTS = tmap([
  { kind: 'reservations', label: 'Réservations', icon: <CalendarOutlined />, text: 'Référence, client, séjour, statut, montants' },
  { kind: 'payments', label: 'Encaissements', icon: <DollarOutlined />, text: 'Reçus, modes, références, caissier' },
  { kind: 'expenses', label: 'Dépenses', icon: <ShoppingOutlined />, text: 'Catégories, fournisseurs, montants' },
  { kind: 'clients', label: 'Clients', icon: <TeamOutlined />, text: 'Fichier clients complet' },
  { kind: 'minibar', label: 'Ventes mini-bar', icon: <CoffeeOutlined />, text: 'Produits vendus, règlement, marge' },
])

export default function Reports() {
  const period = usePeriod('month')
  const { data: occ } = useFetch('/reports/occupancy', period.params)
  const { data: accs } = useFetch('/reports/accommodations', period.params)
  const { data: staff } = useFetch('/reports/staff', period.params)
  const { data: clients } = useFetch('/reports/clients', period.params)
  const { data: resa } = useFetch('/reports/reservations', period.params)

  const nat = clients ? Object.entries(clients.by_nationality).sort((a, b) => b[1] - a[1]) : []
  const natTotal = nat.reduce((s, [, n]) => s + n, 0)
  const loyal = clients ? clients.top_clients.filter((c) => c.reservations > 1).length : 0

  return (
    <>
      <PageHeader
        title={T("Rapports & exports")}
        subtitle={T("Analyse de la période : {0}", [period.label])}
        actions={
          <>
            <PeriodPicker period={period} />
            <Button icon={<DownloadOutlined />} onClick={() => api.file('/accounting/monthly-report.pdf', { year: period.year, month: period.month || new Date().getMonth() + 1 }, { filename: `rapport_${period.year}_${String(period.month || new Date().getMonth() + 1).padStart(2, '0')}.pdf` })}>{T("Rapport PDF")}</Button>
          </>
        }
      />

      <Row gutter={[16, 16]}>
        {EXPORTS.map((e) => (
          <Col key={e.kind} xs={24} sm={12} lg={8} xxl={8}>
            <Card hoverable onClick={() => api.file(`/reports/export/${e.kind}`, period.params)}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span className="bo-icon-chip bo-icon-chip--lg" style={{ background: '#e7f6ee', color: '#138a52' }}><FileExcelOutlined /></span>
                <div style={{ flex: 1 }}>
                  <b>{e.label}</b>
                  <div className="bo-muted" style={{ fontSize: 12 }}>{e.text}</div>
                </div>
                <DownloadOutlined />
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {occ && (
        <Cols>
          <Kpi label={T("Taux d’occupation")} value={pct(occ.global.occupancy_rate)} icon={<PercentageOutlined />} tone={SERIES[0]} hint={T("{0} / {1} nuitées", [num(occ.global.nights_sold), num(occ.global.available_nights)])} />
          <Kpi label={T("Prix moyen (ADR)")} value={money(occ.global.adr)} icon={<DollarOutlined />} tone={SERIES[4]} />
          <Kpi label={T("RevPAR")} value={money(occ.global.revpar)} icon={<HomeOutlined />} tone={SERIES[2]} hint={T("Revenu par hébergement disponible")} />
          <Kpi label={T("Réservations créées")} value={num(resa?.created || 0)} icon={<CalendarOutlined />} tone={SERIES[3]} hint={resa ? T("{0} annulée(s) · {1} no-show", [resa.by_status.annulee, resa.by_status.no_show]) : ''} />
        </Cols>
      )}

      <Card style={{ marginTop: 16 }} title={<CardTitle icon={<PercentageOutlined />}>{T("Occupation jour par jour")}</CardTitle>}>
        {occ ? <OccupancyArea data={occ.daily} /> : <Skeleton active />}
      </Card>

      <Card style={{ marginTop: 16 }} title={<CardTitle icon={<HomeOutlined />}>{T("Rentabilité par hébergement")}</CardTitle>} styles={{ body: { padding: 0 } }}>
        <Table childrenColumnName="__rows"
          size="small"
          rowKey="accommodation_id"
          loading={!accs}
          dataSource={accs || []}
          pagination={false}
          scroll={{ x: 760 }}
          columns={[
            { title: T("Hébergement"), dataIndex: 'code', render: (v, r) => <><b>{v}</b><div className="bo-cell-sub">{r.name}</div></> },
            { title: T("Réservations"), dataIndex: 'reservations', align: 'center' },
            { title: T("Nuitées"), dataIndex: 'nights_sold', align: 'center' },
            { title: T("Occupation"), dataIndex: 'occupancy_rate', render: (v) => <Meter label="" value={v} max={100} right={pct(v, 0)} color={SERIES[0]} /> , width: 180 },
            { title: T("Chiffre d’affaires"), dataIndex: 'revenue', align: 'right', render: (v) => money(v) },
            { title: T("Dépenses directes"), dataIndex: 'direct_expenses', align: 'right', render: (v) => money(v) },
            { title: T("Marge"), dataIndex: 'margin', align: 'right', render: (v) => <Money value={v} tone={v >= 0 ? 'good' : 'bad'} /> },
          ]}
        />
      </Card>

      <Cols kind={2}>
        <Card title={<CardTitle icon={<UserOutlined />}>{T("Performance du personnel")}</CardTitle>} styles={{ body: { padding: 0 } }}>
          <Table childrenColumnName="__rows"
            size="small"
            rowKey="user_id"
            loading={!staff}
            dataSource={(staff || []).filter((s) => s.is_active)}
            pagination={false}
            columns={[
              { title: T("Membre"), dataIndex: 'name', render: (v, s) => <PersonCell name={v} subtitle={ROLES[s.role]?.label} size={30} /> },
              { title: T("Résa."), dataIndex: 'reservations_created', align: 'center' },
              { title: T("Check-in"), dataIndex: 'check_ins', align: 'center' },
              { title: T("Encaissé"), dataIndex: 'collected', align: 'right', render: (v) => <b>{money(v)}</b> },
            ]}
          />
        </Card>
        <Card title={<CardTitle icon={<GlobalOutlined />}>{T("Provenance des clients")}</CardTitle>}>
          {nat.slice(0, 7).map(([k, n], i) => (
            <Meter key={k} swatch label={k} value={n} max={natTotal} right={`${n} · ${Math.round((n / natTotal) * 100)}%`} color={SERIES[i % 6]} />
          ))}
          <div className="bo-muted" style={{ fontSize: 12, marginTop: 10 }}>{loyal}{" "}{T("client(s) fidèle(s) (plus d’un séjour) parmi les meilleurs clients de la période.")}</div>
        </Card>
      </Cols>

      <Card style={{ marginTop: 16 }} title={<CardTitle icon={<TeamOutlined />}>{T("Meilleurs clients de la période")}</CardTitle>} styles={{ body: { padding: 0 } }}>
        <Table childrenColumnName="__rows"
          size="small"
          rowKey={(r) => r.client.id}
          loading={!clients}
          dataSource={clients?.top_clients || []}
          pagination={{ pageSize: 10, hideOnSinglePage: true }}
          columns={[
            { title: T("Client"), render: (_, r) => <PersonCell name={r.client.full_name} email={r.client.email} phone={r.client.phone} subtitle={r.client.phone} extra={r.client.is_vip && <Tag color="gold">{T("VIP")}</Tag>} /> },
            { title: T("Nationalité"), render: (_, r) => r.client.nationality || '—' },
            { title: T("Séjours"), dataIndex: 'reservations', align: 'center' },
            { title: T("Nuitées"), dataIndex: 'nights', align: 'center' },
            { title: T("Payé"), dataIndex: 'spent', align: 'right', render: (v) => <b>{money(v)}</b> },
          ]}
        />
      </Card>
    </>
  )
}
