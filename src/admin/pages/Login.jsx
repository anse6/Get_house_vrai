import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Alert, Button, Checkbox, Flex, Form, Input } from 'antd'
import { useAuth } from '../auth/AuthContext'
import AuthLayout, { useAuthText } from '../components/AuthLayout'

export default function Login() {
  const { user, login, expiredReason } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const t = useAuthText()
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={location.state?.from || '/app'} replace />

  const submit = async ({ email, password, remember }) => {
    setBusy(true)
    setError(null)
    try {
      await login(email.trim(), password, remember)
      navigate(location.state?.from || '/app', { replace: true })
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout>
      <h1 className="bo-auth__title">{t.loginTitle}</h1>
      <p className="bo-auth__sub">{t.loginSub}</p>

      {expiredReason && !error && <Alert type="warning" showIcon title={expiredReason} style={{ marginBottom: 18 }} />}
      {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 18 }} />}

      <Form layout="vertical" onFinish={submit} requiredMark={false} initialValues={{ remember: true }}>
        <Form.Item name="email" label={t.email} rules={[{ required: true, message: t.emailReq }, { type: 'email', message: t.emailBad }]}>
          <Input placeholder={t.emailPh} autoComplete="username" inputMode="email" autoFocus />
        </Form.Item>
        <Form.Item name="password" label={t.password} rules={[{ required: true, message: t.passwordReq }]}>
          <Input.Password placeholder={t.passwordPh} autoComplete="current-password" />
        </Form.Item>
        <Flex justify="space-between" align="center" style={{ marginBottom: 22 }}>
          <Form.Item name="remember" valuePropName="checked" noStyle>
            <Checkbox>{t.remember}</Checkbox>
          </Form.Item>
          <Link to="/mot-de-passe-oublie" className="bo-auth__link">{t.forgot}</Link>
        </Flex>
        <Button type="primary" htmlType="submit" block loading={busy} className="bo-auth__submit">
          {t.signIn}
        </Button>
      </Form>
    </AuthLayout>
  )
}
