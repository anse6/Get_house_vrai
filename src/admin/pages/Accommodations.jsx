import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, Col, Dropdown, Empty, Flex, Input, Row, Segmented, Select, Skeleton, Space, Tag, Tooltip, Typography } from 'antd'
import {
  CalendarOutlined, DownOutlined, EditOutlined, EyeInvisibleOutlined, EyeOutlined, ExpandOutlined, HomeOutlined, PlusOutlined,
  SearchOutlined, StarFilled, PictureOutlined, FilterOutlined,
} from '@ant-design/icons'
import { api, fileUrl } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useAction, useDebounced, usePaged } from '../utils/hooks'
import { ACC_TYPES, money, options } from '../utils/format'
import { PageHeader, Ref } from '../components/ui'
import StatusTag, { STATUSES, statusMeta, statusOptions } from '../components/StatusTag'
import { useBO } from '../components/AppLayout'
import { T } from '../i18n'

const { Text } = Typography

export default function Accommodations() {
  const { isManager, isGerant, canEdit } = useAuth()
  const navigate = useNavigate()
  const { refreshKey, refresh, openNewReservation } = useBO()
  const [run] = useAction()

  const changeStatus = (a, value) =>
    run(() => api.patch(`/accommodations/${a.id}/status`, { status: value }), {
      success: `${a.name} : ${statusMeta('accommodation', value).label}`,
    }).then(refresh)

  // Menu d'actions d'un hébergement : modifier, changer le statut, puis « Réserver » en bas
  const actionsMenu = (a) => {
    const statusKeys = ['disponible', 'nettoyage', 'maintenance', ...(isGerant ? ['hors_service'] : [])].filter((k) => k !== a.status)
    const items = [
      isGerant
        ? { key: 'edit', icon: <EditOutlined />, label: T("Modifier l’hébergement") }
        : { key: 'view', icon: <EyeOutlined />, label: T("Voir la fiche") },
    ]
    if (canEdit) {
      items.push(
        { type: 'divider' },
        {
          key: 'status',
          type: 'group',
          label: T("Changer le statut"),
          children: statusKeys.map((k) => ({
            key: `status:${k}`,
            icon: STATUSES.accommodation[k].icon,
            label: k === 'disponible' ? T("Marquer disponible") : k === 'nettoyage' ? T("Mettre en nettoyage") : STATUSES.accommodation[k].label,
          })),
        },
        { type: 'divider' },
        a.status === 'disponible'
          ? { key: 'book', icon: <CalendarOutlined />, label: <strong>{T("Réserver maintenant")}</strong>, className: 'bo-menu-book' }
          : { key: 'book-off', icon: <CalendarOutlined />, label: T("Réserver ({0})", [statusMeta('accommodation', a.status).label.toLowerCase()]), disabled: true },
      )
    }
    return {
      items,
      onClick: ({ key, domEvent }) => {
        domEvent.stopPropagation()
        if (key === 'edit' || key === 'view') navigate(`/app/hebergements/${a.id}`)
        else if (key === 'book') openNewReservation({ accommodation_id: a.id })
        else if (key.startsWith('status:')) changeStatus(a, key.slice(7))
      },
    }
  }
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [status, setStatus] = useState()
  const [active, setActive] = useState('true')
  const q = useDebounced(search)
  const { rows, loading } = usePaged(
    '/accommodations',
    { search: q, type: type === 'all' ? undefined : type, status, is_active: active === 'all' ? undefined : active, _r: refreshKey },
    200,
  )

  return (
    <>
      <PageHeader
        title={T("Hébergements")}
        subtitle={T("Chambres, studios et appartements : statut, tarifs, équipements et photos. Ce qui est actif et « réservable en ligne » apparaît sur le site.")}
        actions={isGerant && <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/app/hebergements/nouveau')}>{T("Nouvel hébergement")}</Button>}
      />
      <Card style={{ marginBottom: 16 }} styles={{ body: { padding: 14 } }}>
        <Flex gap={10} wrap align="center">
          <Flex align="center" gap={8}>
            <span className="bo-icon-chip" style={{ width: 28, height: 28 }}><FilterOutlined /></span>
            <Text strong>{T("Filtres")}</Text>
          </Flex>
          <Input prefix={<SearchOutlined />} placeholder={T("Nom ou code…")} value={search} onChange={(e) => setSearch(e.target.value)} allowClear style={{ width: 240 }} />
          <Segmented value={type} onChange={setType} options={[{ value: 'all', label: T("Tous") }, ...options(ACC_TYPES)]} />
          <Select allowClear prefix={<FilterOutlined />} placeholder={T("Statut")} value={status} onChange={setStatus} options={statusOptions('accommodation')} style={{ minWidth: 160 }} />
          {isManager && <Segmented value={active} onChange={setActive} options={[{ value: 'true', label: T("Actifs") }, { value: 'false', label: T("Archivés") }, { value: 'all', label: T("Tous") }]} />}
        </Flex>
      </Card>

      {loading && !rows.length ? (
        <Row gutter={[16, 16]}>{[1, 2, 3, 4].map((i) => <Col key={i} xs={24} sm={12} xl={8} xxl={6}><Card><Skeleton active /></Card></Col>)}</Row>
      ) : rows.length === 0 ? (
        <Card><Empty description={T("Aucun hébergement")} /></Card>
      ) : (
        <Row gutter={[16, 16]}>
          {rows.map((a) => (
            <Col key={a.id} xs={24} sm={12} xl={8} xxl={6}>
              <Badge.Ribbon text={<><StarFilled />{" "}{T("Mis en avant")}</>} color="gold" style={{ display: a.is_featured ? undefined : 'none' }}>
                <Card
                  hoverable
                  onClick={() => navigate(`/app/hebergements/${a.id}`)}
                  cover={
                    a.cover_image ? (
                      <img className="bo-acc-cover" src={fileUrl(a.cover_image)} alt={a.name} />
                    ) : (
                      <Flex className="bo-acc-cover" align="center" justify="center" vertical gap={6} style={{ background: 'linear-gradient(135deg, #ece8fb, #f8f1de)', color: '#9d94c9' }}>
                        <PictureOutlined style={{ fontSize: 28 }} />
                        <Text type="secondary" style={{ fontSize: 12 }}>{T("Aucune photo")}</Text>
                      </Flex>
                    )
                  }
                  styles={{ body: { padding: 16 } }}
                >
                  <Flex justify="space-between" align="flex-start" gap={8}>
                    <div style={{ minWidth: 0 }}>
                      <Ref>{a.code}</Ref>
                      <Text strong ellipsis style={{ display: 'block', fontSize: 15, marginTop: 4 }}>{a.name}</Text>
                    </div>
                    <StatusTag kind="accommodation" value={a.status} />
                  </Flex>
                  <Space size={12} wrap style={{ margin: '10px 0' }}>
                    <Tag variant="filled" icon={<HomeOutlined />}>{ACC_TYPES[a.type]}</Tag>
                    {a.surface_m2 && <Text type="secondary" style={{ fontSize: 12.5 }}><ExpandOutlined /> {a.surface_m2}{" "}{T("m²")}</Text>}
                    {!a.is_bookable_online && <Tooltip title={T("Non visible sur le site")}><Tag icon={<EyeInvisibleOutlined />}>{T("Hors site")}</Tag></Tooltip>}
                    {!a.is_active && <Tag color="red">{T("Archivé")}</Tag>}
                  </Space>
                  <Flex align="center" gap={6}>
                    <Text strong style={{ fontSize: 19, color: '#3a1d9e' }}>{money(a.price_per_night)}</Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>{T("/ nuit")}</Text>
                    <div style={{ marginLeft: 'auto' }} onClick={(e) => e.stopPropagation()}>
                      <Dropdown trigger={['click']} menu={actionsMenu(a)} placement="bottomRight">
                        <Button size="small" icon={<DownOutlined />} iconPlacement="end">{T("Actions")}</Button>
                      </Dropdown>
                    </div>
                  </Flex>
                </Card>
              </Badge.Ribbon>
            </Col>
          ))}
        </Row>
      )}
    </>
  )
}
