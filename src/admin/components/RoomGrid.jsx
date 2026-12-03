import { Card, Col, Dropdown, Flex, Row, Space, Typography } from 'antd'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useAction } from '../utils/hooks'
import StatusTag, { STATUSES, statusMeta } from './StatusTag'
import { dateShort } from '../utils/format'
import { Empty } from './ui'
import { T } from '../i18n'

const { Text } = Typography

// Carte des hébergements : une tuile colorée par statut ; clic = changer le statut (ménage, panne…)
export default function RoomGrid({ rooms = [], onChanged }) {
  const { isGerant, canEdit, readOnly } = useAuth()
  const navigate = useNavigate()
  const [run] = useAction()
  if (!rooms.length) return <Empty>{T("Aucun hébergement actif")}</Empty>

  const setStatus = (room, status) =>
    run(() => api.patch(`/accommodations/${room.id}/status`, { status }), { success: `${room.code} : ${statusMeta('accommodation', status).label}` }).then(onChanged)

  return (
    <>
      <Row gutter={[10, 10]}>
        {rooms.map((r) => {
          const s = statusMeta('accommodation', r.status)
          const items = [
            ...(canEdit
              ? [
                  { key: 'h', type: 'group', label: T("{0} — changer le statut", [r.code]) },
                  ...['disponible', 'nettoyage', 'maintenance', ...(isGerant ? ['hors_service'] : [])]
                    .filter((k) => k !== r.status)
                    .map((k) => ({ key: k, icon: STATUSES.accommodation[k].icon, label: STATUSES.accommodation[k].label })),
                  { type: 'divider' },
                ]
              : []),
            ...(r.stay ? [{ key: '__stay', label: T("Voir la réservation {0}", [r.stay.reference]) }] : []),
            { key: '__open', label: readOnly ? T("Voir la fiche (consultation)") : T("Voir la fiche") },
          ]
          return (
            <Col key={r.id} xs={12} sm={8} md={6} xl={8} xxl={6}>
              <Dropdown trigger={['click']} menu={{ items, onClick: ({ key }) => (key === '__open' ? navigate(`/app/hebergements/${r.id}`) : key === '__stay' ? navigate(`/app/reservations?search=${encodeURIComponent(r.stay.reference)}`) : setStatus(r, key)) }}>
                <Card className="bo-room" style={{ background: `${s.hex}12`, borderColor: `${s.hex}40` }}>
                  <Flex vertical gap={6}>
                    <Text strong style={{ fontSize: 15, color: s.hex }}>{r.code}</Text>
                    <Text type="secondary" ellipsis style={{ fontSize: 12 }}>{r.name}</Text>
                    <StatusTag kind="accommodation" value={r.status} tooltip={false} />
                    {r.stay && (
                      <Text style={{ fontSize: 11, lineHeight: 1.35 }} ellipsis={{ tooltip: r.stay.client }}>
                        <Text strong style={{ fontSize: 11 }}>{r.stay.client}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          {dateShort(r.stay.check_in)} → {dateShort(r.stay.check_out)}
                          {r.stay.status !== 'en_cours' && ` · ${T("arrivée attendue")}`}
                        </Text>
                      </Text>
                    )}
                  </Flex>
                </Card>
              </Dropdown>
            </Col>
          )
        })}
      </Row>
      <Space size={[14, 6]} wrap style={{ marginTop: 14 }}>
        {Object.keys(STATUSES.accommodation).map((k) => (
          <StatusTag key={k} kind="accommodation" value={k} mode="dot" />
        ))}
      </Space>
    </>
  )
}
