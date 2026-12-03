import { useNavigate } from 'react-router-dom'
import { Button } from 'antd'
import { IMG } from '../../data/images'
import { useLang } from '../../i18n/LanguageContext'

export default function CtaBanner() {
  const { t } = useLang()
  const navigate = useNavigate()

  return (
    <section className="cta-banner" style={{ backgroundImage: `url(${IMG.livingWarm})` }}>
      <div className="cta-banner__overlay" />
      <div className="container cta-banner__content reveal">
        <span className="eyebrow">{t('cta.eyebrow')}</span>
        <h2>{t('cta.title')}</h2>
        <p>{t('cta.text')}</p>
        <Button className="btn-gold" size="large" onClick={() => navigate('/book')}>
          {t('common.checkAvailability')}
        </Button>
      </div>
    </section>
  )
}
