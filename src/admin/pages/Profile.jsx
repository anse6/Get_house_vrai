import { useEffect } from 'react'
import { Button, Card, Col, Flex, Form, Input, Row, Select, Tag, Upload } from 'antd'
import { CameraOutlined } from '@ant-design/icons'
import { api } from '../api/client'
import { ROLES, useAuth } from '../auth/AuthContext'
import { useAction } from '../utils/hooks'
import { date, datetime } from '../utils/format'
import { Cols, PageHeader, UserAvatar } from '../components/ui'
import { PasswordForm } from '../components/ForcePasswordChange'
import { T } from '../i18n'

export default function Profile() {
  const { user, refreshUser } = useAuth()
  const [form] = Form.useForm()
  const [run, busy] = useAction()
  useEffect(() => form.setFieldsValue(user), [user, form])

  return (
    <>
      <PageHeader title={T("Mon profil")} subtitle={T("Vos informations personnelles et votre mot de passe.")} />
      <Cols kind="main" style={{ marginTop: 0 }}>
        <Card>
          <Flex gap={18} align="center" wrap style={{ marginBottom: 24 }}>
            <UserAvatar name={user.full_name} src={user.avatar} size={76} />
            <div style={{ flex: '1 1 220px', minWidth: 0 }}>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{user.full_name}</div>
              <Tag color={ROLES[user.role]?.color}>{ROLES[user.role]?.label}</Tag>
              <div className="bo-muted" style={{ fontSize: 12.5, marginTop: 4, overflowWrap: 'anywhere' }}>
                {user.email}{" "}{T("· dernière connexion")}{" "}{datetime(user.last_login_at)} {user.hire_date && T("· embauché(e) le {0}", [date(user.hire_date)])}
              </div>
              <Upload
                accept="image/*"
                showUploadList={false}
                beforeUpload={(f) => {
                  run(() => api.upload('/auth/me/avatar', f)).then(refreshUser)
                  return false
                }}
              >
                <Button size="small" icon={<CameraOutlined />} style={{ marginTop: 8 }}>{T("Changer la photo")}</Button>
              </Upload>
            </div>
          </Flex>
          <Form form={form} layout="vertical" onFinish={(v) => run(() => api.put('/auth/me', v)).then(refreshUser)} requiredMark={false}>
            <Row gutter={12}>
              <Col xs={24} md={12}><Form.Item name="first_name" label={T("Prénom")} rules={[{ required: true }]}><Input /></Form.Item></Col>
              <Col xs={24} md={12}><Form.Item name="last_name" label={T("Nom")} rules={[{ required: true }]}><Input /></Form.Item></Col>
              <Col xs={24} md={12}><Form.Item name="phone" label={T("Téléphone")}><Input /></Form.Item></Col>
              <Col xs={24} md={12}><Form.Item name="gender" label={T("Sexe")}><Select allowClear options={[{ value: 'M', label: T("Homme") }, { value: 'F', label: T("Femme") }]} /></Form.Item></Col>
              <Col span={24}><Form.Item name="address" label={T("Adresse")}><Input /></Form.Item></Col>
            </Row>
            <Button type="primary" htmlType="submit" loading={busy}>{T("Enregistrer")}</Button>
          </Form>
        </Card>
        <Card title={T("Changer mon mot de passe")}>
          <PasswordForm />
        </Card>
      </Cols>
    </>
  )
}
