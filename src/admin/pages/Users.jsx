import { useState } from 'react'
import { Typography, Alert, Button, Card, Col, DatePicker, Drawer, Form, Input, InputNumber, Modal, Row, Segmented, Select, Space, Switch, Table, Tag, Tooltip } from 'antd'
import { EditOutlined, KeyOutlined, PlusOutlined, SearchOutlined, StopOutlined, CheckCircleOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { api } from '../api/client'
import { ROLES, useAuth } from '../auth/AuthContext'
import { useAction, useDebounced, usePaged } from '../utils/hooks'
import { date, fromNow, money } from '../utils/format'
import { FilterBar, PageHeader } from '../components/ui'
import { PersonCell } from '../components/AvatarWithPopover'
import StatusTag from '../components/StatusTag'
import { passwordRules } from '../components/ForcePasswordChange'
import { T } from '../i18n'

const genPassword = () => {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ'
  let s = ''
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return `${s}${Math.floor(10 + Math.random() * 89)}!`
}

export default function Users() {
  const { user: me, isOwner } = useAuth()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')
  const [editing, setEditing] = useState(null)
  const [form] = Form.useForm()
  const [run, busy] = useAction()
  const q = useDebounced(search)
  const { rows, loading, pagination, reload } = usePaged('/users', { search: q, role: role === 'all' ? undefined : role })
  const roleOptions = (isOwner ? ['admin', 'receptionist'] : ['receptionist']).map((r) => ({ value: r, label: ROLES[r].label }))

  const open = (u) => {
    form.resetFields()
    if (u?.id) form.setFieldsValue({ ...u, hire_date: u.hire_date ? dayjs(u.hire_date) : null })
    else form.setFieldsValue({ role: 'receptionist', password: genPassword(), must_change_password: true })
    setEditing(u || {})
  }
  const save = async (v) => {
    const body = { ...v, hire_date: v.hire_date?.format('YYYY-MM-DD') }
    if (editing.id) {
      delete body.password
      await run(() => api.put(`/users/${editing.id}`, body))
    } else {
      await run(() => api.post('/users', body))
      Modal.success({
        title: T("Compte créé"),
        content: (
          <div>{T("Transmettez ces identifiants à")}{" "}{v.first_name} :<br />
            <b>{v.email}</b> / <b>{v.password}</b>
            <br />{T("Le mot de passe devra être changé à la première connexion.")}</div>
        ),
      })
    }
    setEditing(null)
    reload()
  }
  const resetPassword = (u) => {
    const pwd = genPassword()
    Modal.confirm({
      title: T("Réinitialiser le mot de passe de {0} ?", [u.full_name]),
      content: <>{T("Nouveau mot de passe temporaire :")}{" "}<b>{pwd}</b><br />{T("Le compte sera aussi déverrouillé.")}</>,
      okText: T("Réinitialiser"),
      onOk: () => run(() => api.post(`/users/${u.id}/reset-password`, { new_password: pwd })),
    })
  }
  const toggle = (u) => run(() => api.patch(`/users/${u.id}/status`, { is_active: !u.is_active })).then(reload)

  return (
    <>
      <PageHeader
        title={T("Utilisateurs")}
        subtitle={isOwner ? T("Créez les comptes du gérant et des réceptionnistes. Un compte par personne.") : T("Gérez les comptes des réceptionnistes.")}
        actions={<Button type="primary" icon={<PlusOutlined />} onClick={() => open()}>{T("Nouvel utilisateur")}</Button>}
      />
      <Alert
        style={{ marginBottom: 16 }}
        type="info"
        showIcon
        title={
          <span>
            <b>{T("Administrateur")}</b>{" "}{T(": tout, y compris les comptes gérants ·")}{" "}<b>{T("Gérant")}</b>{" "}{T(": toute l’exploitation et les comptes réceptionnistes ·")}{" "}<b>{T("Réceptionniste")}</b>{" "}{T(": réservations, clients, encaissements. Un compte n’est jamais supprimé : il est désactivé pour garder l’historique.")}</span>
        }
      />
      <Card styles={{ body: { padding: 0 } }}>
        <FilterBar>
          <Input prefix={<SearchOutlined />} placeholder={T("Nom, e-mail, téléphone…")} value={search} onChange={(e) => setSearch(e.target.value)} allowClear style={{ width: 260 }} />
          {isOwner && <Segmented value={role} onChange={setRole} options={[{ value: 'all', label: T("Tous") }, ...roleOptions]} />}
        </FilterBar>
        <Table childrenColumnName="__rows"
          className="bo-clickable-rows"
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={pagination}
          scroll={{ x: 820 }}
          onRow={(u) => ({ onClick: () => open(u) })}
          columns={[
            {
              title: T("Utilisateur"),
              dataIndex: 'full_name',
              render: (v, u) => <PersonCell name={v} email={u.email} phone={u.phone} src={u.avatar} subtitle={u.email} />,
            },
            { title: T("Rôle"), dataIndex: 'role', render: (v) => <Tag color={ROLES[v]?.color}>{ROLES[v]?.label}</Tag> },
            { title: T("Téléphone"), dataIndex: 'phone', render: (v) => v || '—' },
            { title: T("Embauche"), dataIndex: 'hire_date', render: date },
            { title: T("Dernière connexion"), dataIndex: 'last_login_at', render: (v) => (v ? fromNow(v) : <Typography.Text type="secondary">{T("Jamais")}</Typography.Text>) },
            { title: T("Statut"), dataIndex: 'is_active', render: (v, u) => <Space size={4} wrap><StatusTag kind="user" value={v ? 'active' : 'inactive'} />{u.must_change_password && <StatusTag kind="user" value="temp_password" />}</Space> },
            {
              key: 'a',
              width: 120,
              render: (_, u) => (
                <Space size={0} onClick={(e) => e.stopPropagation()}>
                  <Tooltip title={T("Modifier")}><Button type="text" size="small" icon={<EditOutlined />} onClick={() => open(u)} /></Tooltip>
                  <Tooltip title={T("Réinitialiser le mot de passe")}><Button type="text" size="small" icon={<KeyOutlined />} onClick={() => resetPassword(u)} /></Tooltip>
                  {u.id !== me.id && (
                    <Tooltip title={u.is_active ? T("Désactiver") : T("Réactiver")}>
                      <Button type="text" size="small" danger={u.is_active} icon={u.is_active ? <StopOutlined /> : <CheckCircleOutlined />} onClick={() => toggle(u)} />
                    </Tooltip>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </Card>

      <Drawer forceRender open={!!editing} onClose={() => setEditing(null)} size={560} title={editing?.id ? editing.full_name : T("Nouvel utilisateur")} extra={<Button type="primary" loading={busy} onClick={() => form.submit()}>{T("Enregistrer")}</Button>}>
        <Form form={form} layout="vertical" onFinish={save} requiredMark={false}>
          <Row gutter={12}>
            <Col span={12}><Form.Item name="first_name" label={T("Prénom")} rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="last_name" label={T("Nom")} rules={[{ required: true }]}><Input /></Form.Item></Col>
            <Col span={24}><Form.Item name="email" label={T("E-mail (identifiant)")} rules={[{ required: true }, { type: 'email' }]}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="role" label={T("Rôle")} rules={[{ required: true }]}><Select options={roleOptions} disabled={editing?.id === me.id} /></Form.Item></Col>
            <Col span={12}><Form.Item name="phone" label={T("Téléphone")}><Input /></Form.Item></Col>
            {!editing?.id && (
              <>
                <Col span={24}>
                  <Form.Item name="password" label={T("Mot de passe temporaire")} rules={passwordRules} extra={T("Généré automatiquement ; communiquez-le à la personne.")}>
                    <Input suffix={<a onClick={() => form.setFieldValue('password', genPassword())}>{T("Générer")}</a>} />
                  </Form.Item>
                </Col>
                <Col span={24}><Form.Item name="must_change_password" label={T("Changer le mot de passe à la 1re connexion")} valuePropName="checked"><Switch /></Form.Item></Col>
              </>
            )}
            <Col span={12}><Form.Item name="hire_date" label={T("Date d’embauche")}><DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={12}><Form.Item name="salary" label={T("Salaire mensuel")}><InputNumber min={0} step={5000} style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={12}><Form.Item name="id_card_number" label={T("N° CNI")}><Input /></Form.Item></Col>
            <Col span={12}><Form.Item name="gender" label={T("Sexe")}><Select allowClear options={[{ value: 'M', label: T("Homme") }, { value: 'F', label: T("Femme") }]} /></Form.Item></Col>
            <Col span={24}><Form.Item name="address" label={T("Adresse")}><Input /></Form.Item></Col>
          </Row>
        </Form>
      </Drawer>
    </>
  )
}
