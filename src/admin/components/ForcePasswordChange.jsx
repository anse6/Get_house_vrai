import { Alert, Button, Form, Input, Modal } from 'antd'
import { LockOutlined } from '@ant-design/icons'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import { useAction } from '../utils/hooks'
import { T, tmap } from '../i18n'

export const passwordRules = tmap([
  { required: true, message: 'Mot de passe obligatoire' },
  { min: 8, message: '8 caractères minimum' },
  { pattern: /(?=.*\d)(?=.*[A-Za-z])/, message: 'Lettres et chiffres obligatoires' },
])

export function PasswordForm({ onDone, submitLabel = T("Changer le mot de passe") }) {
  const [form] = Form.useForm()
  const [run, busy] = useAction()
  const submit = async (v) => {
    await run(() => api.post('/auth/change-password', { current_password: v.current, new_password: v.next }))
    form.resetFields()
    onDone?.()
  }
  return (
    <Form form={form} layout="vertical" onFinish={submit} requiredMark={false}>
      <Form.Item name="current" label={T("Mot de passe actuel")} rules={[{ required: true, message: T("Obligatoire") }]}>
        <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
      </Form.Item>
      <Form.Item name="next" label={T("Nouveau mot de passe")} rules={passwordRules} hasFeedback>
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        name="confirm"
        label={T("Confirmer le nouveau mot de passe")}
        dependencies={['next']}
        hasFeedback
        rules={[
          { required: true, message: T("Obligatoire") },
          ({ getFieldValue }) => ({
            validator: (_, v) => (!v || v === getFieldValue('next') ? Promise.resolve() : Promise.reject(new Error('Les mots de passe ne correspondent pas'))),
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>
      <Button type="primary" htmlType="submit" loading={busy} block>
        {submitLabel}
      </Button>
    </Form>
  )
}

// Premier login : la personne doit choisir son propre mot de passe.
export default function ForcePasswordChange() {
  const { user, refreshUser } = useAuth()
  if (!user?.must_change_password) return null
  return (
    <Modal open closable={false} maskClosable={false} keyboard={false} footer={null} title={T("Choisissez votre mot de passe")} width={440}>
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        title={T("Pour sécuriser votre compte, remplacez le mot de passe temporaire reçu par un mot de passe personnel.")}
      />
      <PasswordForm onDone={refreshUser} submitLabel={T("Enregistrer et continuer")} />
    </Modal>
  )
}
