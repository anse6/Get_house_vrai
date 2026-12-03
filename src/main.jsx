import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App as AntApp, ConfigProvider } from 'antd'
import enUS from 'antd/locale/en_US'
import frFR from 'antd/locale/fr_FR'
import dayjs from 'dayjs'
import 'dayjs/locale/fr'
import App from './App'
import { antdTheme } from './theme'
import { LanguageProvider, useLang } from './i18n/LanguageContext'
import { CatalogProvider } from './data/catalog'
import './styles/global.css'

function Providers({ children }) {
  const { lang } = useLang()
  dayjs.locale(lang === 'fr' ? 'fr' : 'en')
  return (
    <ConfigProvider theme={antdTheme} locale={lang === 'fr' ? frFR : enUS}>
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <CatalogProvider>
          <Providers>
            <App />
          </Providers>
        </CatalogProvider>
      </LanguageProvider>
    </BrowserRouter>
  </StrictMode>,
)
