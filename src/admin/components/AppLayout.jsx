import { createContext, Suspense, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { App, Badge, Button, Drawer, Dropdown, Flex, Grid, Input, Layout, Menu, Popover, Spin, Tag, Tooltip, Typography } from 'antd'
import List from './RowList'
import {
  AppstoreOutlined, AuditOutlined, CoffeeOutlined, BankOutlined, BellOutlined, CalendarOutlined, DashboardOutlined, FileTextOutlined, GlobalOutlined,
  HomeOutlined, LogoutOutlined, MenuFoldOutlined, MenuOutlined, MenuUnfoldOutlined, PieChartOutlined, PlusOutlined, ScheduleOutlined,
  EyeOutlined, MessageOutlined, SearchOutlined, SettingOutlined, ShoppingOutlined, TeamOutlined, UserOutlined, WalletOutlined,
} from '@ant-design/icons'
import logo from '../../assets/logo-emblem.png'
import { ROLES, useAuth } from '../auth/AuthContext'
import { api } from '../api/client'
import { fromNow, money } from '../utils/format'
import { AvatarInitiales } from './AvatarWithPopover'
import ReservationDrawer from './ReservationDrawer'
import NewReservation from './NewReservation'
import ForcePasswordChange from './ForcePasswordChange'
import { askPrintReceipt } from '../pages/ReceiptPrint'
import { T, adminLang } from '../i18n'
import { useLang } from '../../i18n/LanguageContext'

const { Sider, Header, Content } = Layout
const { Text } = Typography

const BOContext = createContext(null)
// eslint-disable-next-line react-refresh/only-export-components
export const useBO = () => useContext(BOContext)

function buildMenu({ isManager, isReceptionist }, newMessages = 0) {
  const items = [
    { type: 'group', label: T("Pilotage"), children: [{ key: '/app', icon: <DashboardOutlined />, label: T("Tableau de bord") }] },
    {
      type: 'group',
      label: T("Réception"),
      children: [
        { key: '/app/reservations', icon: <ScheduleOutlined />, label: T("Réservations") },
        { key: '/app/planning', icon: <CalendarOutlined />, label: T("Planning") },
        { key: '/app/clients', icon: <TeamOutlined />, label: T("Clients") },
        { key: '/app/hebergements', icon: <HomeOutlined />, label: T("Hébergements") },
        {
          key: '/app/messages',
          icon: <MessageOutlined />,
          label: (
            <Flex align="center" justify="space-between" gap={8}>{T("Messages")}{newMessages > 0 && <Badge count={newMessages} size="small" style={{ boxShadow: 'none' }} />}
            </Flex>
          ),
        },
        { key: '/app/minibar', icon: <CoffeeOutlined />, label: T("Mini-bar") },
        { key: '/app/encaissements', icon: <WalletOutlined />, label: isReceptionist ? T("Mes encaissements") : T("Encaissements") },
        { key: '/app/rapport-journalier', icon: <FileTextOutlined />, label: isReceptionist ? T("Ma caisse du jour") : T("Rapport journalier") },
      ],
    },
  ]
  if (isManager) {
    items.push(
      {
        type: 'group',
        label: T("Finances"),
        children: [
          { key: '/app/depenses', icon: <ShoppingOutlined />, label: T("Dépenses") },
          { key: '/app/comptabilite', icon: <BankOutlined />, label: T("Comptabilité") },
          { key: '/app/rapports', icon: <PieChartOutlined />, label: T("Rapports & exports") },
        ],
      },
      {
        type: 'group',
        label: T("Administration"),
        children: [
          { key: '/app/utilisateurs', icon: <UserOutlined />, label: T("Utilisateurs") },
          { key: '/app/parametres', icon: <SettingOutlined />, label: T("Paramètres") },
          { key: '/app/journal', icon: <AuditOutlined />, label: T("Journal d’audit") },
        ],
      },
    )
  }
  return items
}

function Brand({ collapsed }) {
  return (
    <Link to="/app">
      <Flex align="center" gap={12} style={{ padding: collapsed ? '20px 0' : '20px 20px 16px', justifyContent: collapsed ? 'center' : 'flex-start' }}>
        <span className="bo-brand__logo">
          <img src={logo} alt="" />
        </span>
        {!collapsed && (
          <span>
            <span className="bo-brand__name">{T("St. Michael’s")}</span>
            <span className="bo-brand__sub">{T("Gestion hôtelière")}</span>
          </span>
        )}
      </Flex>
    </Link>
  )
}

function Notifications() {
  const { isManager } = useAuth()
  const { openReservation, refreshKey } = useBO()
  const navigate = useNavigate()
  const [items, setItems] = useState({ online: [], expenses: [], messages: [], onlineTotal: 0, expTotal: 0, msgTotal: 0 })
  const [open, setOpen] = useState(false)

  const load = useCallback(() => {
    const calls = [
      api.list('/reservations', { status: 'en_attente', per_page: 6, sort: '-created' }),
      api.list('/contact-messages', { status: 'nouveau', per_page: 4 }),
    ]
    if (isManager) calls.push(api.list('/expenses', { status: 'en_attente', per_page: 5 }))
    Promise.all(calls)
      .then(([r, m, e]) =>
        setItems({
          online: r.data, onlineTotal: r.pagination.total,
          messages: m.data, msgTotal: m.pagination.total,
          expenses: e?.data || [], expTotal: e?.pagination.total || 0,
        }),
      )
      .catch(() => {})
  }, [isManager])

  useEffect(() => {
    load()
    const t = setInterval(load, 60_000)
    return () => clearInterval(t)
  }, [load, refreshKey])

  const go = (fn) => {
    setOpen(false)
    fn()
  }
  const content = (
    <div style={{ width: 360 }}>
      <List
        size="small"
        header={<Text strong>{T("Réservations à valider (")}{items.onlineTotal})</Text>}
        dataSource={items.online}
        locale={{ emptyText: T("Aucune réservation en attente") }}
        renderItem={(r) => (
          <List.Item style={{ cursor: 'pointer', paddingInline: 0 }} onClick={() => go(() => openReservation(r.id))} extra={<Tag variant="filled">{r.accommodation_code}</Tag>}>
            <List.Item.Meta
              avatar={<AvatarInitiales name={r.client_name} size={32} />}
              title={r.client_name}
              description={`${r.check_in} → ${r.check_out} · ${money(r.total_amount)} · ${fromNow(r.created_at)}`}
            />
          </List.Item>
        )}
      />
      {items.messages.length > 0 && (
        <List
          size="small"
          style={{ marginTop: 8 }}
          header={<Text strong>{T("Nouveaux messages (")}{items.msgTotal})</Text>}
          dataSource={items.messages}
          renderItem={(m) => (
            <List.Item style={{ cursor: 'pointer', paddingInline: 0 }} onClick={() => go(() => navigate('/app/messages?status=nouveau'))}>
              <List.Item.Meta avatar={<AvatarInitiales name={m.full_name} size={32} />} title={m.full_name} description={`${m.subject || m.message.slice(0, 40)} · ${fromNow(m.created_at)}`} />
            </List.Item>
          )}
        />
      )}
      {isManager && items.expenses.length > 0 && (
        <List
          size="small"
          style={{ marginTop: 8 }}
          header={<Text strong>{T("Dépenses à approuver (")}{items.expTotal})</Text>}
          dataSource={items.expenses}
          renderItem={(x) => (
            <List.Item style={{ cursor: 'pointer', paddingInline: 0 }} onClick={() => go(() => navigate('/app/depenses?status=en_attente'))}>
              <List.Item.Meta avatar={<AvatarInitiales name={x.created_by_name || '?'} size={32} />} title={x.title} description={`${money(x.amount)} · ${x.created_by_name}`} />
            </List.Item>
          )}
        />
      )}
      <Button block style={{ marginTop: 10 }} onClick={() => go(() => navigate('/app/reservations?status=en_attente'))}>{T("Voir toutes les réservations en attente")}</Button>
    </div>
  )
  return (
    <Popover content={content} trigger="click" placement="bottomRight" open={open} onOpenChange={setOpen} arrow={false}>
      <Badge count={items.onlineTotal + items.expTotal + items.msgTotal} size="small" offset={[-4, 4]}>
        <Button type="text" shape="circle" icon={<BellOutlined style={{ fontSize: 18 }} />} aria-label={T("Notifications")} />
      </Badge>
    </Popover>
  )
}

// Choix de la langue du back-office (partagée avec le site public)
function LangSwitch() {
  const { lang, setLang } = useLang()
  return (
    <div className="bo-lang" role="group" aria-label={T('Langue')}>
      {['fr', 'en'].map((l) => (
        <button key={l} type="button" className={lang === l ? 'is-active' : ''} aria-pressed={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  )
}

export default function AppLayout() {
  const auth = useAuth()
  const { modal } = App.useApp()
  const { user, logout } = auth
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const screens = Grid.useBreakpoint()
  const mobile = !screens.lg
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('bo-collapsed') === '1')
  const [drawer, setDrawer] = useState(false)
  const [drawerId, setDrawerId] = useState(null)
  const [newRes, setNewRes] = useState(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [search, setSearch] = useState('')

  useEffect(() => {
    setDrawer(false)
    window.scrollTo({ top: 0 })
  }, [pathname])
  useEffect(() => {
    try {
      localStorage.setItem('bo-collapsed', collapsed ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [collapsed])

  // Compteur des nouveaux messages du site (menu « Messages »)
  const [newMessages, setNewMessages] = useState(0)
  useEffect(() => {
    const load = () => api.get('/contact-messages/stats').then((s) => setNewMessages(s.nouveau || 0)).catch(() => {})
    load()
    const t = setInterval(load, 60_000)
    return () => clearInterval(t)
  }, [refreshKey])
  const menuItems = useMemo(() => buildMenu(auth, newMessages), [auth, newMessages, adminLang()]) // eslint-disable-line react-hooks/exhaustive-deps
  const selected = useMemo(() => {
    const keys = menuItems.flatMap((g) => g.children.map((c) => c.key))
    return [keys.filter((k) => pathname === k || (k !== '/app' && pathname.startsWith(k))).sort((a, b) => b.length - a.length)[0] || '/app']
  }, [menuItems, pathname])

  const ctx = useMemo(
    () => ({
      openReservation: (id) => setDrawerId(id),
      openNewReservation: (prefill = {}) => setNewRes(prefill),
      refresh: () => setRefreshKey((k) => k + 1),
      refreshKey,
    }),
    [refreshKey],
  )

  const userMenu = {
    items: [
      { key: 'head', type: 'group', label: user.email },
      { key: 'profile', icon: <UserOutlined />, label: T("Mon profil") },
      { key: 'site', icon: <GlobalOutlined />, label: T("Voir le site public") },
      { type: 'divider' },
      { key: 'logout', icon: <LogoutOutlined />, label: T("Se déconnecter"), danger: true },
    ],
    onClick: ({ key }) => {
      if (key === 'profile') navigate('/app/profil')
      if (key === 'site') window.open('/', '_blank')
      if (key === 'logout') logout().then(() => navigate('/login'))
    },
  }

  const menu = <Menu theme="dark" mode="inline" selectedKeys={selected} items={menuItems} onClick={({ key }) => navigate(key)} style={{ background: 'transparent', border: 0 }} />
  const siteLink = (
    <a className="bo-sider__site" href="/" target="_blank" rel="noreferrer">
      <AppstoreOutlined />
      {(!collapsed || mobile) && <span>{T("Ouvrir le site public")}</span>}
    </a>
  )

  return (
    <BOContext.Provider value={ctx}>
      <Layout style={{ minHeight: '100vh' }}>
        {!mobile && (
          <Sider width={256} collapsedWidth={80} collapsed={collapsed} trigger={null} className="bo-sider" style={{ position: 'fixed', insetBlock: 0, left: 0, zIndex: 30 }}>
            <Flex vertical style={{ height: '100%' }}>
              <Brand collapsed={collapsed} />
              <div className="bo-sider__menu">{menu}</div>
              <div className="bo-sider__foot">{siteLink}</div>
            </Flex>
          </Sider>
        )}
        <Drawer open={mobile && drawer} onClose={() => setDrawer(false)} placement="left" size={272} closable={false} className="bo-sider-drawer" styles={{ body: { padding: 0 } }}>
          <Flex vertical style={{ height: '100%' }} className="bo-sider">
            <Brand />
            <div className="bo-sider__menu">{menu}</div>
            <div className="bo-sider__foot">{siteLink}</div>
          </Flex>
        </Drawer>

        <Layout style={{ marginLeft: mobile ? 0 : collapsed ? 80 : 256, transition: 'margin .2s' }}>
          <Header className="bo-header">
            <Flex align="center" gap={12} style={{ height: '100%' }}>
              {mobile ? (
                <Button type="text" icon={<MenuOutlined />} onClick={() => setDrawer(true)} aria-label={T("Ouvrir le menu")} />
              ) : (
                <Tooltip title={collapsed ? T("Déplier le menu") : T("Replier le menu")}>
                  <Button type="text" icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />} onClick={() => setCollapsed((c) => !c)} aria-label={T("Replier le menu")} />
                </Tooltip>
              )}
              {screens.sm && (
                <Input
                  prefix={<SearchOutlined />}
                  placeholder={T("Rechercher une réservation, un client, un téléphone…")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onPressEnter={(e) => {
                    const q = e.target.value.trim()
                    if (q) navigate(`/app/reservations?search=${encodeURIComponent(q)}`)
                    setSearch('')
                  }}
                  allowClear
                  style={{ maxWidth: 440 }}
                  variant="filled"
                />
              )}
              <Flex align="center" gap={8} style={{ marginLeft: 'auto' }}>
                {auth.readOnly ? (
                  <Tooltip title={T("L’administrateur consulte tout et gère les utilisateurs. Les opérations sont faites par le gérant.")}>
                    <Tag icon={<EyeOutlined />} color="gold" style={{ marginInlineEnd: 0 }}>{screens.md ? T("Mode consultation") : T("Lecture")}</Tag>
                  </Tooltip>
                ) : (
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => setNewRes({})}>
                    {screens.md && T("Nouvelle réservation")}
                  </Button>
                )}
                <LangSwitch />
                <Notifications />
                <Dropdown menu={userMenu} trigger={['click']} placement="bottomRight">
                  <Flex align="center" gap={10} className="bo-user">
                    <AvatarInitiales name={user.full_name} src={user.avatar} size={36} />
                    {screens.md && (
                      <div style={{ lineHeight: 1.25 }}>
                        <Text strong style={{ display: 'block', fontSize: 13.5 }}>{user.full_name}</Text>
                        <Text type="secondary" style={{ fontSize: 11.5 }}>{ROLES[user.role]?.label}</Text>
                      </div>
                    )}
                  </Flex>
                </Dropdown>
              </Flex>
            </Flex>
          </Header>
          <Content style={{ padding: mobile ? '4px 16px 32px' : '8px 28px 40px' }}>
            <Suspense fallback={<Flex justify="center" align="center" style={{ minHeight: '50vh' }}><Spin size="large" /></Flex>}>
              <Outlet />
            </Suspense>
          </Content>
        </Layout>
      </Layout>

      <ReservationDrawer id={drawerId} onClose={() => setDrawerId(null)} onChanged={ctx.refresh} />
      <NewReservation
        prefill={newRes}
        onClose={() => setNewRes(null)}
        onCreated={(r) => {
          setNewRes(null)
          ctx.refresh()
          setDrawerId(r.id)
          if (r.new_payment_id) askPrintReceipt(modal, r, r.new_payment_id)
        }}
      />
      <ForcePasswordChange />
    </BOContext.Provider>
  )
}
