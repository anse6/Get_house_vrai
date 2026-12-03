import { useMemo, useState } from 'react'
import { Button, Card, DatePicker, Segmented, Space, Spin, Tooltip } from 'antd'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { useFetch } from '../utils/hooks'
import { useAuth } from '../auth/AuthContext'
import { ACC_TYPES, options } from '../utils/format'
import { AccStatus, PageHeader } from '../components/ui'
import { useBO } from '../components/AppLayout'
import { AvatarInitiales } from '../components/AvatarWithPopover'
import StatusTag, { statusMeta } from '../components/StatusTag'
import { T } from '../i18n'

const CELL = 58
const STEP = CELL + 1 // largeur de case + bordure

export default function Planning() {
  const { openReservation, openNewReservation, refreshKey } = useBO()
  const { canEdit } = useAuth()
  const [start, setStart] = useState(() => dayjs().subtract(2, 'day').startOf('day'))
  const [days, setDays] = useState(21)
  const [type, setType] = useState('all')
  const { data, loading } = useFetch('/accommodations/planning', {
    start: start.format('YYYY-MM-DD'),
    days,
    type: type === 'all' ? undefined : type,
    _r: refreshKey,
  })

  const cols = useMemo(() => Array.from({ length: days }, (_, i) => start.add(i, 'day')), [start, days])
  const today = dayjs().format('YYYY-MM-DD')
  const stats = useMemo(() => {
    if (!data) return null
    const total = data.accommodations.length * days
    let used = 0
    data.accommodations.forEach((a) =>
      a.reservations.forEach((r) => {
        const s = Math.max(dayjs(r.check_in).diff(start, 'day'), 0)
        const e = Math.min(dayjs(r.check_out).diff(start, 'day'), days)
        used += Math.max(e - s, 0)
      }),
    )
    return { rate: total ? Math.round((used / total) * 100) : 0, used, total }
  }, [data, start, days])

  return (
    <>
      <PageHeader
        title={T("Planning d’occupation")}
        subtitle={T("Cliquez sur une case libre pour créer une réservation, sur une barre pour l’ouvrir.")}
        actions={
          <Space wrap>
            <Segmented value={type} onChange={setType} options={[{ value: 'all', label: T("Tous") }, ...options(ACC_TYPES)]} />
            <Segmented value={days} onChange={setDays} options={[{ value: 14, label: T("2 sem.") }, { value: 21, label: T("3 sem.") }, { value: 31, label: T("Mois") }, { value: 62, label: T("2 mois") }]} />
          </Space>
        }
      />
      <Card styles={{ body: { padding: 0 } }}>
        <div className="bo-toolbar" style={{ justifyContent: 'space-between' }}>
          <Space>
            <Button icon={<LeftOutlined />} onClick={() => setStart((s) => s.subtract(7, 'day'))} aria-label={T("Semaine précédente")} />
            <Button onClick={() => setStart(dayjs().subtract(2, 'day').startOf('day'))}>{T("Aujourd’hui")}</Button>
            <Button icon={<RightOutlined />} onClick={() => setStart((s) => s.add(7, 'day'))} aria-label={T("Semaine suivante")} />
            <DatePicker value={start} onChange={(d) => d && setStart(d.startOf('day'))} format="DD MMM YYYY" allowClear={false} />
          </Space>
          <Space size={14} wrap >
            {['en_attente', 'confirmee', 'en_cours'].map((k) => <StatusTag key={k} kind="reservation" value={k} mode="dot" />)}
            {stats && <b style={{ color: '#1d1b2e' }}>{T("Occupation affichée :")}{" "}{stats.rate} %</b>}
          </Space>
        </div>
        <Spin spinning={loading}>
          <div className="bo-planning">
            <table>
              <thead>
                <tr>
                  <th className="bo-pl-acc">{T("Hébergement")}</th>
                  {cols.map((d) => {
                    const iso = d.format('YYYY-MM-DD')
                    return (
                      <th key={iso} style={{ minWidth: CELL, width: CELL }} className={`${iso === today ? 'is-today' : ''} ${[0, 6].includes(d.day()) ? 'is-weekend' : ''}`}>
                        {d.format('dd')}
                        <span className="bo-pl-day">{d.format('D')}</span>
                        {d.date() === 1 || d.isSame(start, 'day') ? <span style={{ fontSize: 10 }}>{d.format('MMM')}</span> : null}
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {(data?.accommodations || []).map((a) => {
                  // Index des jours occupés pour savoir quelles cases sont libres
                  const busy = new Set()
                  a.reservations.forEach((r) => {
                    for (let d = dayjs(r.check_in); d.isBefore(dayjs(r.check_out)); d = d.add(1, 'day')) busy.add(d.format('YYYY-MM-DD'))
                  })
                  return (
                    <tr key={a.id}>
                      <td className="bo-pl-acc">
                        <div style={{ fontWeight: 700 }}>{a.code}</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className="bo-cell-sub" style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.name}</span>
                        </div>
                        <div style={{ marginTop: 2 }}><AccStatus value={a.status} /></div>
                      </td>
                      {cols.map((d, i) => {
                        const iso = d.format('YYYY-MM-DD')
                        const starting = a.reservations.filter((r) => (i === 0 ? r.check_in <= iso && r.check_out > iso : r.check_in === iso))
                        const free = !busy.has(iso)
                        return (
                          <td
                            key={iso}
                            className={`${iso === today ? 'is-today' : ''} ${free ? 'is-free' : ''}`}
                            onClick={free && canEdit ? () => openNewReservation({ accommodation_id: a.id, check_in: iso, check_out: d.add(1, 'day').format('YYYY-MM-DD') }) : undefined}
                          >
                            <div className="bo-pl-cell">
                              {starting.map((r) => {
                                const s = Math.max(dayjs(r.check_in).diff(start, 'day'), 0)
                                const e = Math.min(dayjs(r.check_out).diff(start, 'day'), days)
                                const clippedLeft = dayjs(r.check_in).isBefore(start)
                                const left = clippedLeft ? 0 : STEP / 2
                                const width = (e - s) * STEP - left + (e < days ? STEP / 2 : 0) - 2
                                return (
                                  <Tooltip
                                    key={r.id}
                                    title={
                                      <>
                                        <b>{r.client_name}</b>
                                        <br />
                                        {dayjs(r.check_in).format('D MMM')} → {dayjs(r.check_out).format('D MMM')} · {statusMeta('reservation', r.status).label}
                                        <br />
                                        {r.reference}
                                      </>
                                    }
                                  >
                                    <div
                                      className="bo-pl-bar"
                                      style={{ left, width: Math.max(width, 24), background: statusMeta('reservation', r.status).hex }}
                                      onClick={(ev) => {
                                        ev.stopPropagation()
                                        openReservation(r.id)
                                      }}
                                    >
                                      <AvatarInitiales name={r.client_name} size={24} style={{ border: '2px solid #fff' }} />
                                      {r.payment_status !== 'paye' && <span>●</span>}
                                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.client_name}</span>
                                    </div>
                                  </Tooltip>
                                )
                              })}
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Spin>
        <div className="bo-muted" style={{ fontSize: 12, padding: '10px 16px' }}>{T("● devant le nom = solde restant à payer. Les barres commencent l’après-midi de l’arrivée et finissent le matin du départ.")}</div>
      </Card>
    </>
  )
}
