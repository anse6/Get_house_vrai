import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Form, Input, Result } from 'antd'
import { api } from '../api/client'
import AuthLayout, { useAuthText } from '../components/AuthLayout'

export default function ForgotPassword() {
  const t = useAuthText()
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)

  const submit = async ({ email }) => {
    setBusy(true)
    setError(null)
    try {
      await api.post('/auth/request', { type: 'password_reset', email: email.trim() })
      setDone(true)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout>
      {done ? (
        <Result
          status="success"
          title={<span className="bo-auth__title" style={{ fontSize: 30 }}>{t.forgotDoneTitle}</span>}
          subTitle={t.forgotDone}
          extra={
            <Link to="/login">
              <Button type="primary" className="bo-auth__submit">{t.backToLogin}</Button>
            </Link>
          }
        />
      ) : (
        <>
          <h1 className="bo-auth__title">{t.forgotTitle}</h1>
          <p className="bo-auth__sub">{t.forgotSub}</p>
          {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 18 }} />}
          <Form layout="vertical" onFinish={submit} requiredMark={false}>
            <Form.Item name="email" label={t.email} rules={[{ required: true, message: t.emailReq }, { type: 'email', message: t.emailBad }]}>
              <Input placeholder={t.emailPh} autoComplete="username" inputMode="email" autoFocus />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={busy} className="bo-auth__submit">
              {t.forgotSend}
            </Button>
          </Form>
          <p className="bo-auth__alt">
            {t.remembered} <Link to="/login">{t.signInLink}</Link>
          </p>
        </>
      )}
    </AuthLayout>
  )
}
