import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { ConfigProvider, FloatButton, Spin } from 'antd'
import { WhatsAppOutlined } from '@ant-design/icons'
import { whatsappLink } from '../../data/site'
import { useLang } from '../../i18n/LanguageContext'
import TopBar from './TopBar'
import Header from './Header'
import Footer from './Footer'
import useReveal from '../common/useReveal'

export default function MainLayout() {
  const { pathname } = useLocation()
  const { t } = useLang()
  useReveal()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <div className="app-shell">
      <TopBar />
      <Header />
      <main className="app-main">
        <Suspense
          fallback={
            <div style={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
              <Spin size="large" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <FloatButton.Group shape="circle" className="float-actions">
        <FloatButton.BackTop visibilityHeight={600} />
        <ConfigProvider theme={{ token: { colorPrimary: '#25d366' } }}>
          <FloatButton
            type="primary"
            icon={<WhatsAppOutlined />}
            href={whatsappLink(t('whatsapp.message'))}
            target="_blank"
            tooltip={{ title: t('whatsapp.label'), placement: 'left' }}
            aria-label={t('whatsapp.label')}
            className="float-whatsapp"
          />
        </ConfigProvider>
      </FloatButton.Group>
    </div>
  )
}
