import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Col, Drawer, Form, Input, Row, Segmented, Select, Space, Switch, Table, Tag } from 'antd'
import { DownloadOutlined, PlusOutlined, SearchOutlined, CrownFilled, StopOutlined } from '@ant-design/icons'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useAction, useDebounced, usePaged } from '../utils/hooks'
import { date } from '../utils/format'
import { FilterBar, PageHeader } from '../components/ui'
import { PersonCell } from '../components/AvatarWithPopover'
import { T } from '../i18n'

export function ClientForm() {
  return (
    <Row gutter={12}>
      <Col xs={24} md={12}><Form.Item name="first_name" label={T("Prénom")} rules={[{ required: true, message: T("Obligatoire") }]}><Input /></Form.Item></Col>
      <Col xs={24} md={12}><Form.Item name="last_name" label={T("Nom")} rules={[{ required: true, message: T("Obligatoire") }]}><Input /></Form.Item></Col>
      <Col xs={24} md={12}><Form.Item name="phone" label={T("Téléphone")} rules={[{ required: true, message: T("Obligatoire") }]}><Input /></Form.Item></Col>
      <Col xs={24} md={12}><Form.Item name="email" label="E-mail" rules={[{ type: 'email', message: T("Invalide") }]}><Input /></Form.Item></Col>
      <Col xs={12} md={8}><Form.Item name="gender" label={T("Sexe")}><Select allowClear options={[{ value: 'M', label: T("Homme") }, { value: 'F', label: T("Femme") }]} /></Form.Item></Col>
      <Col xs={12} md={8}><Form.Item name="nationality" label={T("Nationalité")}><Input /></Form.Item></Col>
      <Col xs={24} md={8}><Form.Item name="profession" label={T("Profession")}><Input /></Form.Item></Col>
      <Col xs={12} md={8}><Form.Item name="id_type" label={T("Pièce")}><Select allowClear options={[T("CNI"), T("Passeport"), T("Permis"), T("Carte de séjour")].map((v) => ({ value: v, label: v }))} /></Form.Item></Col>
      <Col xs={12} md={8}><Form.Item name="id_number" label={T("N° de pièce")}><Input /></Form.Item></Col>
      <Col xs={24} md={8}><Form.Item name="company_name" label={T("Entreprise")}><Input /></Form.Item></Col>
      <Col xs={12} md={8}><Form.Item name="city" label={T("Ville")}><Input /></Form.Item></Col>
      <Col xs={12} md={8}><Form.Item name="country" label={T("Pays")}><Input /></Form.Item></Col>
      <Col xs={24} md={8}><Form.Item name="is_vip" label={T("Client VIP")} valuePropName="checked"><Switch /></Form.Item></Col>
      <Col span={24}><Form.Item name="notes" label={T("Notes et préférences")}><Input.TextArea rows={3} /></Form.Item></Col>
    </Row>
  )
}

export default function Clients() {
  const navigate = useNavigate()
  const { isManager, canEdit } = useAuth()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [open, setOpen] = useState(false)
  const [form] = Form.useForm()
  const [run, busy] = useAction()
  const q = useDebounced(search)
  const { rows, loading, pagination, reload } = usePaged('/clients', {
    search: q,
    is_vip: filter === 'vip' ? 'true' : undefined,
    is_blacklisted: filter === 'black' ? 'true' : undefined,
  })

  const create = async (v) => {
    const res = await run(() => api.post('/clients', v))
    setOpen(false)
    form.resetFields()
    reload()
    navigate(`/app/clients/${res.data.id}`)
  }

  return (
    <>
      <PageHeader
        title={T("Clients")}
        subtitle={T("Fichier clients unique : coordonnées, pièces d’identité, historique des séjours.")}
        actions={
          <>
            {isManager && <Button icon={<DownloadOutlined />} onClick={() => api.file('/reports/export/clients')}>{T("Export Excel")}</Button>}
            {canEdit && <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>{T("Nouveau client")}</Button>}
          </>
        }
      />
      <Card styles={{ body: { padding: 0 } }}>
        <FilterBar>
          <Input prefix={<SearchOutlined />} placeholder={T("Nom, téléphone, e-mail, n° de pièce…")} value={search} onChange={(e) => setSearch(e.target.value)} allowClear style={{ width: 320 }} />
          <Segmented value={filter} onChange={setFilter} options={[{ value: 'all', label: T("Tous") }, { value: 'vip', label: T("VIP") }, { value: 'black', label: T("Liste noire") }]} />
        </FilterBar>
        <Table childrenColumnName="__rows"
          className="bo-clickable-rows"
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={pagination}
          scroll={{ x: 760 }}
          onRow={(c) => ({ onClick: () => navigate(`/app/clients/${c.id}`) })}
          columns={[
            {
              title: T("Client"),
              dataIndex: 'full_name',
              render: (v, c) => (
                <PersonCell
                  name={v}
                  email={c.email}
                  phone={c.phone}
                  subtitle={c.company_name || c.profession || c.nationality || ''}
                  extra={<>{c.is_vip && <CrownFilled style={{ color: '#e2a507' }} />}{c.is_blacklisted && <Tag color="red" style={{ marginLeft: 6 }}><StopOutlined />{" "}{T("Liste noire")}</Tag>}</>}
                />
              ),
            },
            { title: T("Téléphone"), dataIndex: 'phone' },
            { title: 'E-mail', dataIndex: 'email', render: (v) => v || '—' },
            { title: T("Nationalité"), dataIndex: 'nationality', render: (v) => v || '—' },
            { title: T("Pièce"), render: (_, c) => (c.id_type ? `${c.id_type} ${c.id_number || ''}` : '—') },
            { title: T("Depuis le"), dataIndex: 'created_at', render: date },
          ]}
        />
      </Card>
      <Drawer forceRender open={open} onClose={() => setOpen(false)} size={620} title={T("Nouveau client")} extra={<Button type="primary" loading={busy} onClick={() => form.submit()}>{T("Enregistrer")}</Button>}>
        <Form form={form} layout="vertical" onFinish={create} requiredMark={false}>
          <ClientForm />
        </Form>
      </Drawer>
    </>
  )
}
