import { useNavigate } from 'react-router-dom'
import { Button, Result } from 'antd'
import Seo from '../components/common/Seo'
import { useLang } from '../i18n/LanguageContext'

export default function NotFound() {
  const { t } = useLang()
  const navigate = useNavigate()
  return (
    <section className="section">
      <Seo title={t('seo.notFound.title')} description={t('seo.notFound.description')} />
      <Result
        status="404"
        title={t('notFound.title')}
        subTitle={t('notFound.text')}
        extra={<Button type="primary" onClick={() => navigate('/')}>{t('notFound.home')}</Button>}
      />
    </section>
  )
}
