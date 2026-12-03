import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Col, Divider, Flex, Result, Row, Skeleton, Space, Statistic, Table, Tabs, Tag, Timeline, Tooltip, Typography } from 'antd'
import {
  AlertOutlined, ArrowRightOutlined, BankOutlined, CalendarOutlined, ClockCircleOutlined, CoffeeOutlined, DollarOutlined, FallOutlined,
  FilePdfOutlined, GlobalOutlined, HomeOutlined, LineChartOutlined, LoginOutlined, LogoutOutlined, PercentageOutlined, PrinterOutlined,
  RiseOutlined, ShoppingOutlined, TeamOutlined, ThunderboltOutlined, TrophyOutlined, UserOutlined, WalletOutlined, DownloadOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import List from '../components/RowList'
import { api } from '../api/client'
import { ROLES, useAuth } from '../auth/AuthContext'
import { useFetch } from '../utils/hooks'
import { METHODS, SOURCES, dateShort, fromNow, money, num, pct } from '../utils/format'
import { C, SERIES } from '../theme'
import { Cols, Empty, Kpi, Meter, Money, PageHeader, PeriodPicker, Ref, Section, usePeriod } from '../components/ui'
import StatusTag from '../components/StatusTag'
import { PersonCell } from '../components/AvatarWithPopover'
import { DailyBars, Donut, MonthlyChart } from '../components/charts'
import RoomGrid from '../components/RoomGrid'
import PrintHeader from '../components/PrintHeader'
import { useBO } from '../components/AppLayout'
import { T, adminLang } from '../i18n'

const { Text, Title } = Typography

function ResultCard({ k, period }) {
  const tone = k.result_label === 'BÉNÉFICE' ? 'profit' : k.result_label === 'PERTE' ? 'loss' : 'even'
  return (
    <Card className={`bo-gradient bo-gradient--${tone}`} style={{ height: '100%' }} styles={{ body: { padding: 24, height: '100%', display: 'flex', flexDirection: 'column', gap: 14 } }}>
      <Text strong style={{ color: '#fff', opacity: 0.9, fontSize: 12, letterSpacing: '.18em', textTransform: 'uppercase' }}>
        {tone === 'loss' ? <FallOutlined /> : <RiseOutlined />}{" "}{T("Résultat ·")}{" "}{period}
      </Text>
      <span className="bo-result-badge">{T(k.result_label)}</span>
      <Statistic
        value={Math.abs(k.net_result)}
        prefix={k.net_result >= 0 ? '+' : '−'}
        suffix={T("FCFA")}
        groupSeparator=" " precision={0}
        styles={{ content: { color: '#fff', fontWeight: 700, fontSize: 34, letterSpacing: '-.03em' } }}
      />
      <Space wrap>
        <Tag style={{ background: 'rgba(255,255,255,.18)', color: '#fff', border: 0, fontWeight: 700 }}>{T("Marge")}{" "}{pct(k.margin_rate)}</Tag>
        {k.net_result_change_pct !== null && (
          <Text style={{ color: 'rgba(255,255,255,.9)' }}>
            {k.net_result_change_pct >= 0 ? '▲' : '▼'} {Math.abs(k.net_result_change_pct).toFixed(1).replace('.', ',')}{" "}{T("% vs période précédente")}</Text>
        )}
      </Space>
      <Row gutter={10} style={{ marginTop: 'auto' }}>
        <Col span={12}>
          <Card size="small" className="bo-glass">
            <Statistic title={T("Recettes encaissées")} value={k.revenue} groupSeparator=" " precision={0} suffix={T("FCFA")} styles={{ content: { fontSize: 16, fontWeight: 700 } }} />
          </Card>
        </Col>
        <Col span={12}>
          <Card size="small" className="bo-glass">
            <Statistic title={T("Dépenses approuvées")} value={k.expenses} groupSeparator=" " precision={0} suffix={T("FCFA")} styles={{ content: { fontSize: 16, fontWeight: 700 } }} />
          </Card>
        </Col>
      </Row>
    </Card>
  )
}

function ReservationList({ rows, empty, action }) {
  const { openReservation } = useBO()
  return (
    <List
      dataSource={rows?.slice(0, 8) || []}
      locale={{ emptyText: <Empty>{empty}</Empty> }}
      renderItem={(r) => (
        <List.Item style={{ cursor: 'pointer' }} onClick={() => openReservation(r.id)} extra={action ? action(r) : <StatusTag kind="reservation" value={r.status} />}>
          <PersonCell
            name={r.client_name}
            phone={r.client_phone}
            subtitle={
              <>
                <Tag variant="filled" style={{ marginRight: 6 }}>{r.accommodation_code}</Tag>
                {dateShort(r.check_in)} → {dateShort(r.check_out)} · {r.nights}{" "}{T("nuit")}{r.nights > 1 ? 's' : ''}
                {r.balance > 0 && <Text type="danger">{" "}{T("· reste")}{" "}{money(r.balance)}</Text>}
              </>
            }
          />
        </List.Item>
      )}
    />
  )
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { refreshKey, openReservation } = useBO()
  const period = usePeriod('month')
  const { data: d, loading, reload, error } = useFetch('/dashboard/admin', { ...period.params, _r: refreshKey })
  const { data: budget } = useFetch('/accounting/budget', period.params)

  const alerts = useMemo(() => {
    if (!d) return []
    const k = d.kpis
    const a = []
    if (!k.is_profitable) a.push({ type: 'error', icon: <FallOutlined />, title: T("Période en perte"), text: T("Les dépenses dépassent les recettes de {0}.", [money(-k.net_result)]), to: '/app/comptabilite' })
    if (d.today.pending_online_reservations)
      a.push({ type: 'warning', icon: <GlobalOutlined />, title: T("{0} réservation(s) du site à valider", [d.today.pending_online_reservations]), text: T("Le client attend une confirmation."), to: '/app/reservations?status=en_attente' })
    if (d.today.late_checkouts) a.push({ type: 'error', icon: <ClockCircleOutlined />, title: T("{0} départ(s) en retard", [d.today.late_checkouts]), text: T("Clients encore présents après la date prévue."), to: '/app/reservations?status=en_cours' })
    if (d.outstanding_balances.count)
      a.push({ type: 'warning', icon: <WalletOutlined />, title: T("{0} de soldes à encaisser", [money(d.outstanding_balances.total)]), text: T("{0} séjour(s) avec un reste à payer.", [d.outstanding_balances.count]), to: '/app/reservations?payment_status=partiel' })
    if (d.pending_expenses.count) a.push({ type: 'info', icon: <ShoppingOutlined />, title: T("{0} dépense(s) à approuver", [d.pending_expenses.count]), text: T("Total {0}.", [money(d.pending_expenses.total)]), to: '/app/depenses?status=en_attente' })
    const over = (budget || []).filter((b) => b.over_budget)
    if (over.length) a.push({ type: 'error', icon: <AlertOutlined />, title: T("Budget dépassé : {0}{1}", [over.map((o) => o.category).slice(0, 2).join(', '), over.length > 2 ? '…' : '']), text: T("{0} catégorie(s) au-dessus du budget.", [over.length]), to: '/app/comptabilite?tab=budget' })
    if (k.occupancy_rate < 35) a.push({ type: 'warning', icon: <PercentageOutlined />, title: T("Occupation faible ({0})", [pct(k.occupancy_rate)]), text: T("Pensez à une promotion ou aux plateformes."), to: '/app/planning' })
    if (d.today.to_clean) a.push({ type: 'info', icon: <CoffeeOutlined />, title: T("{0} hébergement(s) à nettoyer", [d.today.to_clean]), text: d.operations.to_clean.map((x) => x.code).join(', '), to: '/app/hebergements' })
    return a
  }, [d, budget, adminLang()]) // eslint-disable-line react-hooks/exhaustive-deps

  if (error && !d) return <Result status="warning" title={T("Impossible de charger le tableau de bord")} subTitle={error.message} extra={<Button onClick={reload}>{T("Réessayer")}</Button>} />
  if (!d) {
    return (
      <>
        <PageHeader title={T("Bonjour {0}", [user.first_name])} subtitle={T("Chargement du tableau de bord…")} />
        <Cols>{[1, 2, 3, 4].map((i) => <Card key={i}><Skeleton active paragraph={{ rows: 2 }} /></Card>)}</Cols>
      </>
    )
  }

  const k = d.kpis
  const t = d.today
  const res = d.reservations
  const totalByMethod = d.charts.revenue_by_method.reduce((s, m) => s + m.amount, 0)
  const sources = Object.entries(d.charts.reservations_by_source).map(([s, n]) => ({ label: SOURCES[s] || s, amount: n })).sort((a, b) => b.amount - a.amount)
  const sourceTotal = sources.reduce((s, x) => s + x.amount, 0)
  const cancelRate = res.created ? ((res.by_status.annulee + res.by_status.no_show) / res.created) * 100 : 0
  const collectRate = k.invoiced_amount ? (k.revenue / k.invoiced_amount) * 100 : null
  const breakEven = k.adr ? Math.ceil(k.expenses / k.adr) : null

  const todayItems = [
    { label: T("Arrivées"), icon: <LoginOutlined />, tone: '#1a9a5b', value: t.arrivals, hint: T("prévues aujourd’hui"), to: '/app/reservations?status=confirmee' },
    { label: T("Départs"), icon: <LogoutOutlined />, tone: '#2a78d6', value: t.departures, hint: t.late_checkouts ? T("{0} en retard", [t.late_checkouts]) : T("prévus aujourd’hui"), to: '/app/reservations?status=en_cours' },
    { label: T("En séjour"), icon: <TeamOutlined />, tone: '#6250d6', value: t.in_house, hint: T("{0} personne(s)", [t.guests_in_house]), to: '/app/reservations?status=en_cours' },
    { label: T("Libres ce soir"), icon: <HomeOutlined />, tone: '#0e7490', value: t.available_tonight, hint: T("sur {0} hébergements", [d.inventory.accommodations_total]), to: '/app/planning' },
    { label: T("À valider"), icon: <GlobalOutlined />, tone: '#d89614', value: t.pending_online_reservations, hint: T("réservations du site"), to: '/app/reservations?status=en_attente' },
    { label: T("Encaissé aujourd’hui"), icon: <WalletOutlined />, tone: '#138a52', value: t.revenue_today, unit: 'FCFA', hint: T("tous modes confondus"), to: '/app/rapport-journalier' },
  ]

  return (
    <>
      <PrintHeader title={T("Tableau de bord")} subtitle={T("Période analysée : {0}", [period.label])} meta={`${T("Imprimé le")} ${dayjs().format('DD/MM/YYYY HH:mm')}`} />
      <PageHeader
        eyebrow={dayjs().format('dddd D MMMM YYYY')}
        title={T("Bonjour {0}, voici votre établissement", [user.first_name])}
        subtitle={T("Période analysée : {0}", [period.label])}
        actions={
          <>
            <PeriodPicker period={period} />
            <Tooltip title={T("Télécharger le rapport financier du mois (PDF)")}>
              <Button icon={<DownloadOutlined />} onClick={() => api.file('/accounting/monthly-report.pdf', { year: period.year, month: period.month || dayjs().month() + 1 }, { filename: `rapport_${period.year}_${String(period.month || dayjs().month() + 1).padStart(2, '0')}.pdf` })}>{T("PDF")}</Button>
            </Tooltip>
            <Tooltip title={T("Imprimer le tableau de bord")}>
              <Button icon={<PrinterOutlined />} onClick={() => window.print()} />
            </Tooltip>
          </>
        }
      />

      {/* Zone A — la journée en un coup d'œil */}
      <Row gutter={[16, 16]}>
        {todayItems.map((i) => (
          <Col key={i.label} xs={12} md={8} xxl={4}>
            <Kpi label={i.label} value={i.value} unit={i.unit} icon={i.icon} tone={i.tone} hint={i.hint} onClick={() => navigate(i.to)} />
          </Col>
        ))}
      </Row>

      {/* Zone B/C — indicateurs */}
      <Cols>
        <Kpi label={T("Recettes encaissées")} value={k.revenue} unit={T("FCFA")} icon={<DollarOutlined />} tone={C.s1} delta={k.revenue_change_pct} hint={T("vs période préc.")} />
        <Kpi label={T("Dépenses")} value={k.expenses} unit={T("FCFA")} icon={<ShoppingOutlined />} tone={C.s2} delta={k.expenses_change_pct} deltaInverse hint={T("vs période préc.")} />
        <Kpi label={T("Taux d’occupation")} value={pct(k.occupancy_rate)} icon={<PercentageOutlined />} tone="#1a9a5b" delta={k.occupancy_change_pts} deltaUnit=" pts" hint={T("{0} nuitées vendues", [num(k.nights_sold)])} />
        <Kpi label={T("Prix moyen / nuit (ADR)")} value={Math.round(k.adr)} unit={T("FCFA")} icon={<LineChartOutlined />} tone="#2a78d6" hint={T("RevPAR {0}", [money(k.revpar)])} />
      </Cols>

      <Cols kind="main">
        <Section icon={<BankOutlined />} title={T("Recettes, dépenses et résultat · {0}", [period.year])} extra={<Button type="link" onClick={() => navigate('/app/comptabilite?tab=year')}>{T("Comptabilité")}{" "}<ArrowRightOutlined /></Button>} style={{ height: '100%' }}>
          <MonthlyChart data={d.charts.monthly} />
        </Section>
        <ResultCard k={k} period={period.label} />
      </Cols>

      <Cols>
        <Kpi label={T("Montant facturé (séjours)")} value={Math.round(k.invoiced_amount)} unit={T("FCFA")} icon={<FilePdfOutlined />} tone={C.primary} hint={collectRate !== null ? T("Recouvrement {0}", [pct(Math.min(collectRate, 999))]) : undefined} />
        <Kpi label={T("Réservations créées")} value={num(res.created)} icon={<CalendarOutlined />} tone="#2a78d6" hint={T("Annulation / no-show {0}", [pct(cancelRate)])} />
        <Kpi label={T("Soldes à encaisser")} value={Math.round(d.outstanding_balances.total)} unit={T("FCFA")} icon={<WalletOutlined />} tone={C.bad} hint={T("{0} séjour(s)", [d.outstanding_balances.count])} onClick={() => navigate('/app/reservations?payment_status=partiel')} />
        <Kpi
          label={T("Point mort du mois")}
          value={breakEven !== null ? T("{0} nuitées", [num(breakEven)]) : '—'}
          icon={<ThunderboltOutlined />}
          tone="#d89614"
          hint={breakEven ? (k.nights_sold >= breakEven ? T("✓ atteint") : T("{0} à vendre", [num(breakEven - k.nights_sold)])) : undefined}
        />
      </Cols>

      <Cols kind="main">
        <Section icon={<HomeOutlined />} title={T("Hébergements en temps réel")} extra={<Text type="secondary" style={{ fontSize: 12 }}>{T("Cliquez pour changer un statut")}</Text>} style={{ height: '100%' }}>
          <RoomGrid rooms={t.accommodations} onChanged={reload} />
        </Section>
        <Section icon={<AlertOutlined />} title={T("Alertes")} extra={<Tag variant="filled" color={alerts.length ? 'red' : 'green'}>{alerts.length}</Tag>} style={{ height: '100%' }}>
          {alerts.length === 0 ? (
            <Alert type="success" showIcon icon={<TrophyOutlined />} title={T("Tout est sous contrôle")} description={T("Aucune alerte pour le moment.")} />
          ) : (
            <Flex vertical gap={8}>
              {alerts.map((a) => (
                <Alert
                  key={a.title}
                  type={a.type}
                  showIcon
                  icon={a.icon}
                  title={a.title}
                  description={a.text}
                  action={<Button size="small" type="text" icon={<ArrowRightOutlined />} onClick={() => navigate(a.to)} />}
                />
              ))}
            </Flex>
          )}
        </Section>
      </Cols>

      <Cols kind={2}>
        <Section icon={<CalendarOutlined />} title={T("Aujourd’hui à la réception")} style={{ height: '100%' }}>
          <Tabs
            size="small"
            items={[
              { key: 'a', label: T("Arrivées ({0})", [d.operations.arrivals.length]), children: <ReservationList rows={d.operations.arrivals} empty={T("Aucune arrivée prévue aujourd’hui")} /> },
              { key: 'd', label: T("Départs ({0})", [d.operations.departures.length]), children: <ReservationList rows={d.operations.departures} empty={T("Aucun départ prévu aujourd’hui")} /> },
              { key: 'l', label: T("En retard ({0})", [d.operations.late_checkouts.length]), children: <ReservationList rows={d.operations.late_checkouts} empty={T("Aucun départ en retard")} /> },
              { key: 'o', label: T("À valider ({0})", [d.operations.pending_online_reservations.length]), children: <ReservationList rows={d.operations.pending_online_reservations} empty={T("Aucune réservation du site en attente")} /> },
            ]}
          />
        </Section>
        <Section icon={<ShoppingOutlined />} title={T("Dépenses par catégorie")} extra={<Button type="link" onClick={() => navigate('/app/depenses')}>{T("Détail")}{" "}<ArrowRightOutlined /></Button>} style={{ height: '100%' }}>
          {d.charts.expenses_by_category.length ? <Donut data={d.charts.expenses_by_category.map((c) => ({ label: c.category, amount: c.amount }))} center={T("Dépenses")} /> : <Empty>{T("Aucune dépense sur la période")}</Empty>}
        </Section>
      </Cols>

      <Cols kind={3}>
        <Section icon={<WalletOutlined />} title={T("Encaissements par mode")} style={{ height: '100%' }}>
          {d.charts.revenue_by_method.length ? (
            [...d.charts.revenue_by_method].sort((a, b) => b.amount - a.amount).map((m, i) => <Meter key={m.method} swatch label={`${METHODS[m.method] || m.method} · ${m.count}`} value={m.amount} max={totalByMethod} color={SERIES[i % SERIES.length]} />)
          ) : (
            <Empty>{T("Aucun encaissement")}</Empty>
          )}
        </Section>
        <Section icon={<GlobalOutlined />} title={T("Réservations par canal")} style={{ height: '100%' }}>
          {sources.length ? sources.map((s, i) => <Meter key={s.label} swatch label={s.label} value={s.amount} max={sourceTotal} color={SERIES[i % SERIES.length]} right={`${s.amount} · ${Math.round((s.amount / sourceTotal) * 100)} %`} />) : <Empty>{T("Aucune réservation créée")}</Empty>}
        </Section>
        <Section icon={<PercentageOutlined />} title={T("Occupation par type")} style={{ height: '100%' }}>
          {Object.entries(d.occupancy_by_type).map(([type, o], i) => (
            <div key={type} style={{ marginBottom: 10 }}>
              <Meter swatch label={`${{ chambre: T("Chambres"), studio: T("Studios"), appartement: T("Appartements") }[type] || type} (${o.accommodations})`} value={o.occupancy_rate} max={100} color={SERIES[i]} right={pct(o.occupancy_rate)} />
              <Text type="secondary" style={{ fontSize: 12 }}>{num(o.nights_sold)}{" "}{T("nuitées · ADR")}{" "}{money(o.adr)}{" "}{T("· CA")}{" "}{money(o.accommodation_revenue)}</Text>
            </div>
          ))}
          <Divider style={{ margin: '10px 0' }} />
          <Text type="secondary" style={{ fontSize: 12 }}>{num(d.inventory.clients_total)}{" "}{T("clients au fichier ·")}{" "}{d.inventory.new_clients}{" "}{T("nouveaux sur la période")}</Text>
        </Section>
      </Cols>

      <Cols kind={2}>
        <Section icon={<LineChartOutlined />} title={T("7 derniers jours")} style={{ height: '100%' }}>
          <DailyBars data={d.charts.last_7_days} />
        </Section>
        <Section icon={<TrophyOutlined />} title={T("Hébergements les plus rentables")} flush style={{ height: '100%' }}>
          <Table childrenColumnName="__rows"
            size="middle"
            rowKey="accommodation_id"
            pagination={false}
            className="bo-clickable-rows"
            dataSource={d.top_accommodations}
            onRow={(r) => ({ onClick: () => navigate(`/app/hebergements/${r.accommodation_id}`) })}
            columns={[
              { title: T("Hébergement"), dataIndex: 'code', render: (v, r) => <><Text strong>{v}</Text><br /><Text type="secondary" style={{ fontSize: 12 }}>{r.name}</Text></> },
              { title: T("Occupation"), dataIndex: 'occupancy_rate', render: (v) => pct(v, 0) },
              { title: T("Nuitées"), dataIndex: 'nights_sold', align: 'center' },
              { title: T("CA"), dataIndex: 'revenue', align: 'right', render: (v) => <Money value={v} /> },
            ]}
          />
        </Section>
      </Cols>

      <Cols kind="main">
        <Section icon={<UserOutlined />} title={T("Performance de l’équipe")} flush style={{ height: '100%' }}>
          <Table childrenColumnName="__rows"
            rowKey="user_id"
            pagination={false}
            dataSource={d.staff_performance.filter((s) => s.is_active)}
            scroll={{ x: 560 }}
            columns={[
              { title: T("Membre"), dataIndex: 'name', render: (v, s) => <PersonCell name={v} subtitle={ROLES[s.role]?.label} /> },
              { title: T("Réservations"), dataIndex: 'reservations_created', align: 'center' },
              { title: T("Check-in"), dataIndex: 'check_ins', align: 'center' },
              { title: T("Encaissé"), dataIndex: 'collected', align: 'right', render: (v) => <Money value={v} /> },
              { title: T("Dernière connexion"), dataIndex: 'last_login_at', render: (v) => <Text type="secondary">{v ? fromNow(v) : T("Jamais")}</Text> },
            ]}
          />
        </Section>
        <Section icon={<ClockCircleOutlined />} title={T("Activité récente")} extra={<Button type="link" onClick={() => navigate('/app/journal')}>{T("Journal")}</Button>} style={{ height: '100%' }}>
          <div style={{ maxHeight: 380, overflowY: 'auto', paddingTop: 8 }}>
            <Timeline
              items={d.recent_activity.map((a) => ({
                color: { delete: 'red', cancel: 'red', payment: 'green', check_in: 'cyan', create: 'purple' }[a.action] || 'gray',
                content: (
                  <>
                    <Text style={{ fontSize: 13 }}>{a.description}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: 11.5 }}>{a.user_name} · {fromNow(a.created_at)}</Text>
                  </>
                ),
              }))}
            />
          </div>
        </Section>
      </Cols>

      <Section icon={<WalletOutlined />} title={T("Soldes clients à encaisser")} flush style={{ marginTop: 16 }}>
        <Table childrenColumnName="__rows"
          rowKey="id"
          className="bo-clickable-rows"
          dataSource={d.outstanding_balances.items}
          pagination={{ pageSize: 6, hideOnSinglePage: true }}
          locale={{ emptyText: <Empty>{T("Aucun solde à encaisser 🎉")}</Empty> }}
          onRow={(r) => ({ onClick: () => openReservation(r.id) })}
          scroll={{ x: 760 }}
          columns={[
            { title: T("Client"), dataIndex: 'client_name', render: (v, r) => <PersonCell name={v} phone={r.client_phone} subtitle={r.client_phone} /> },
            { title: T("Référence"), dataIndex: 'reference', render: (v) => <Ref>{v}</Ref> },
            { title: T("Séjour"), render: (_, r) => `${r.accommodation_code} · ${dateShort(r.check_in)} → ${dateShort(r.check_out)}` },
            { title: T("Statut"), dataIndex: 'status', render: (v) => <StatusTag kind="reservation" value={v} /> },
            { title: T("Total"), dataIndex: 'total_amount', align: 'right', render: (v) => <Money value={v} strong={false} /> },
            { title: T("Reste dû"), dataIndex: 'balance', align: 'right', render: (v) => <Money value={v} tone="bad" /> },
          ]}
        />
      </Section>
      <Title level={5} type="secondary" style={{ textAlign: 'right', fontSize: 12, fontWeight: 400, marginTop: 14 }}>{T("Données calculées en temps réel")}</Title>
    </>
  )
}
