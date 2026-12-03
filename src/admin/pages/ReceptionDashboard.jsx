import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Badge, Button, Card, Col, Row, Segmented, Skeleton, Space, Statistic, Tabs, Tag, Typography } from 'antd'
import {
  BarChartOutlined, CalendarOutlined, CheckOutlined, ClockCircleOutlined, FileTextOutlined, GlobalOutlined, HomeOutlined, LoginOutlined,
  LogoutOutlined, PlusOutlined, TeamOutlined, WalletOutlined, WarningOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import List from '../components/RowList'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useAction, useFetch } from '../utils/hooks'
import { METHODS, dateShort, fromNow, money } from '../utils/format'
import { SERIES } from '../theme'
import { Cols, Empty, Meter, Section } from '../components/ui'
import StatusTag from '../components/StatusTag'
import { PersonCell } from '../components/AvatarWithPopover'
import { Spark } from '../components/charts'
import RoomGrid from '../components/RoomGrid'
import { useBO } from '../components/AppLayout'
import { T } from '../i18n'

const { Title, Text, Paragraph } = Typography

function ActionList({ rows, empty, render }) {
  const { openReservation } = useBO()
  return (
    <List
      dataSource={rows || []}
      locale={{ emptyText: <Empty>{empty}</Empty> }}
      renderItem={(r) => (
        <List.Item extra={render ? render(r) : <StatusTag kind="reservation" value={r.status} />}>
          <div style={{ cursor: 'pointer', minWidth: 0 }} onClick={() => openReservation(r.id)}>
            <PersonCell
              name={r.client_name}
              phone={r.client_phone}
              subtitle={
                <>
                  <Tag variant="filled" style={{ marginRight: 6 }}>{r.accommodation_code}</Tag>
                  {dateShort(r.check_in)} → {dateShort(r.check_out)}
                  {r.expected_arrival_time && T(" · arrivée {0}", [r.expected_arrival_time])}
                  {r.balance > 0 && <Text type="danger">{" "}{T("· reste")}{" "}{money(r.balance)}</Text>}
                </>
              }
            />
          </div>
        </List.Item>
      )}
    />
  )
}

export default function ReceptionDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { openReservation, openNewReservation, refreshKey, refresh } = useBO()
  const [range, setRange] = useState('today')
  const [run] = useAction()
  const { data: d, reload } = useFetch('/dashboard/receptionist', { _r: refreshKey })

  if (!d) return <Skeleton active paragraph={{ rows: 12 }} style={{ marginTop: 24 }} />
  const c = d.counters
  const me = d.my_stats[range]
  const hour = dayjs().hour()
  const hello = hour < 12 ? T("Bonjour") : hour < 18 ? T("Bon après-midi") : T("Bonsoir")
  const confirm = (r) => run(() => api.post(`/reservations/${r.id}/confirm`)).then(refresh)
  const myCashTotal = d.my_cash_today.by_method.reduce((s, m) => s + m.amount, 0)

  const heroStats = [
    { label: T("Arrivées"), icon: <LoginOutlined />, value: c.arrivals },
    { label: T("Départs"), icon: <LogoutOutlined />, value: c.departures + c.late_checkouts },
    { label: T("En séjour"), icon: <TeamOutlined />, value: c.in_house, suffix: T("· {0} pers.", [c.guests_in_house]) },
    { label: T("Libres ce soir"), icon: <HomeOutlined />, value: c.available_tonight },
  ]

  return (
    <>
      <Card className="bo-gradient bo-gradient--brand" style={{ marginTop: 14 }} styles={{ body: { padding: 28 } }}>
        <Text strong style={{ color: '#eac75f', fontSize: 11, letterSpacing: '.16em', textTransform: 'uppercase' }}>{dayjs().format('dddd D MMMM YYYY')}</Text>
        <Title level={2} style={{ color: '#fff', margin: '6px 0' }}>{hello} {user.first_name} 👋</Title>
        <Paragraph style={{ color: 'rgba(255,255,255,.8)', margin: 0 }}>{T("Voici votre journée à la réception. Les actions urgentes sont en haut.")}</Paragraph>
        <Space wrap style={{ marginTop: 18 }}>
          <Button size="large" icon={<PlusOutlined />} onClick={() => openNewReservation()}>{T("Nouvelle réservation")}</Button>
          <Button size="large" ghost icon={<CalendarOutlined />} onClick={() => navigate('/app/planning')}>{T("Planning")}</Button>
          <Button size="large" ghost icon={<FileTextOutlined />} onClick={() => navigate('/app/rapport-journalier')}>{T("Ma caisse du jour")}</Button>
        </Space>
        <Row gutter={[12, 12]} style={{ marginTop: 22 }}>
          {heroStats.map((s) => (
            <Col key={s.label} xs={12} lg={6}>
              <Card size="small" className="bo-glass" styles={{ body: { padding: '14px 16px' } }}>
                <Statistic title={<Space size={6}>{s.icon}{s.label}</Space>} value={s.value} suffix={s.suffix && <Text style={{ fontSize: 13, opacity: 0.75 }}>{s.suffix}</Text>} styles={{ content: { fontWeight: 700, fontSize: 26 } }} />
              </Card>
            </Col>
          ))}
        </Row>
      </Card>

      {(d.late_checkouts.length > 0 || d.possible_no_shows.length > 0 || d.pending_online_reservations.length > 0) && (
        <Cols kind={3}>
          {d.pending_online_reservations.length > 0 && <Alert type="warning" showIcon icon={<GlobalOutlined />} title={T("{0} réservation(s) du site à valider", [d.pending_online_reservations.length])} description={T("Confirmez-les rapidement, le client attend.")} />}
          {d.late_checkouts.length > 0 && <Alert type="error" showIcon icon={<ClockCircleOutlined />} title={T("{0} départ(s) en retard", [d.late_checkouts.length])} description={d.late_checkouts.map((r) => r.accommodation_code).join(', ')} />}
          {d.possible_no_shows.length > 0 && <Alert type="info" showIcon icon={<WarningOutlined />} title={T("{0} client(s) non arrivé(s)", [d.possible_no_shows.length])} description={T("Date d’arrivée dépassée : check-in ou no-show ?")} />}
        </Cols>
      )}

      <Cols kind={2}>
        <Section icon={<LoginOutlined />} title={T("Arrivées du jour")} extra={<Badge count={d.arrivals.length} showZero color="#3a1d9e" />} style={{ height: '100%' }}>
          <ActionList rows={d.arrivals} empty={T("Aucune arrivée prévue aujourd’hui")} render={(r) => <Button type="primary" style={{ background: '#138a52' }} icon={<LoginOutlined />} onClick={() => openReservation(r.id)}>{T("Check-in")}</Button>} />
        </Section>
        <Section icon={<LogoutOutlined />} title={T("Départs du jour")} extra={<Badge count={d.departures.length + d.late_checkouts.length} showZero color="#3a1d9e" />} style={{ height: '100%' }}>
          <ActionList rows={[...d.late_checkouts, ...d.departures]} empty={T("Aucun départ prévu aujourd’hui")} render={(r) => <Button type="primary" icon={<LogoutOutlined />} onClick={() => openReservation(r.id)}>{T("Check-out")}</Button>} />
        </Section>
      </Cols>

      <Cols kind="main">
        <Section icon={<GlobalOutlined />} title={T("À traiter")} style={{ height: '100%' }}>
          <Tabs
            size="small"
            items={[
              {
                key: 'online',
                label: T("À valider ({0})", [d.pending_online_reservations.length]),
                children: (
                  <ActionList
                    rows={d.pending_online_reservations}
                    empty={T("Aucune réservation en attente 🎉")}
                    render={(r) => (
                      <Space>
                        <Text type="secondary" style={{ fontSize: 12 }}>{fromNow(r.created_at)}</Text>
                        <Button type="primary" icon={<CheckOutlined />} onClick={() => confirm(r)}>{T("Confirmer")}</Button>
                      </Space>
                    )}
                  />
                ),
              },
              { key: 'unpaid', label: T("Soldes à encaisser ({0})", [d.unpaid_in_house.length]), children: <ActionList rows={d.unpaid_in_house} empty={T("Tous les clients présents sont à jour")} render={(r) => <Text strong type="danger">{money(r.balance)}</Text>} /> },
              { key: 'upcoming', label: T("7 prochains jours ({0})", [d.upcoming_arrivals.length]), children: <ActionList rows={d.upcoming_arrivals} empty={T("Aucune arrivée prévue")} /> },
              { key: 'inhouse', label: T("En séjour ({0})", [d.in_house.length]), children: <ActionList rows={d.in_house} empty={T("Aucun client en séjour")} /> },
              { key: 'noshow', label: T("Non arrivés ({0})", [d.possible_no_shows.length]), children: <ActionList rows={d.possible_no_shows} empty={T("Aucun")} /> },
            ]}
          />
        </Section>
        <Section icon={<WalletOutlined />} title={T("Ma caisse du jour")} extra={<Button type="link" onClick={() => navigate('/app/rapport-journalier')}>{T("Détail")}</Button>} style={{ height: '100%' }}>
          <Statistic title={T("Total encaissé par moi aujourd’hui")} value={d.my_cash_today.total} groupSeparator=" " precision={0} suffix={T("FCFA")} styles={{ content: { fontWeight: 800, fontSize: 30 } }} />
          <div style={{ marginTop: 8 }}>
            {d.my_cash_today.by_method.length ? (
              d.my_cash_today.by_method.map((m, i) => <Meter key={m.method} swatch label={`${METHODS[m.method]} · ${m.count}`} value={m.amount} max={myCashTotal} color={SERIES[i]} />)
            ) : (
              <Empty>{T("Aucun encaissement pour l’instant")}</Empty>
            )}
          </div>
          <Text type="secondary" style={{ fontSize: 12, display: 'block', margin: '14px 0 4px' }}>{T("Mes 7 derniers jours")}</Text>
          <Spark data={d.my_last_7_days} />
        </Section>
      </Cols>

      <Cols kind="main">
        <Section icon={<HomeOutlined />} title={T("Hébergements")} extra={<Text type="secondary" style={{ fontSize: 12 }}>{T("Cliquez pour signaler « nettoyé » ou une panne")}</Text>} style={{ height: '100%' }}>
          <RoomGrid rooms={d.accommodations} onChanged={reload} />
        </Section>
        <Section
          icon={<BarChartOutlined />}
          title={T("Mes statistiques")}
          extra={<Segmented size="small" value={range} onChange={setRange} options={[{ value: 'today', label: T("Jour") }, { value: 'week', label: T("Semaine") }, { value: 'month', label: T("Mois") }]} />}
          style={{ height: '100%' }}
        >
          <Row gutter={[10, 10]}>
            {[
              [T("Réservations créées"), me.reservations_created],
              [T("Nuitées vendues"), me.nights_sold],
              [T("Check-in réalisés"), me.check_ins],
              [T("Check-out réalisés"), me.check_outs],
              [T("Annulations"), me.cancellations],
              [T("Encaissé"), me.collected, T("FCFA")],
            ].map(([l, v, suffix]) => (
              <Col span={12} key={l}>
                <Card size="small" style={{ background: '#f8f7fc', boxShadow: 'none' }}>
                  <Statistic title={l} value={v} suffix={suffix} groupSeparator=" " precision={0} styles={{ content: { fontWeight: 800, fontSize: 20 } }} />
                </Card>
              </Col>
            ))}
          </Row>
        </Section>
      </Cols>
    </>
  )
}
