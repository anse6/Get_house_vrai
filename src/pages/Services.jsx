import {
  CarOutlined,
  ClockCircleOutlined,
  CloudOutlined,
  DesktopOutlined,
  FireOutlined,
  HomeOutlined,
  LogoutOutlined,
  WalletOutlined,
} from '@ant-design/icons'
import { Tag } from 'antd'
import PageHero from '../components/common/PageHero'
import SectionTitle from '../components/common/SectionTitle'
import CtaBanner from '../components/common/CtaBanner'
import WaterIcon from '../components/common/WaterIcon'
import Seo from '../components/common/Seo'
import { SERVICES } from '../data/services'
import { getExtra } from '../data/extras'
import { IMG } from '../data/images'
import { SITE, formatPrice } from '../data/site'
import { useLang } from '../i18n/LanguageContext'

const ICONS = {
  water: <WaterIcon />,
  parking: <CarOutlined />,
  tv: <DesktopOutlined />,
  aircon: <CloudOutlined />,
  living: <HomeOutlined />,
  kitchen: <FireOutlined />,
}

export default function Services() {
  const { t, tr } = useLang()
  const { checkOut, freeCancellationHours } = SITE.policies

  const practical = [
    { icon: <LogoutOutlined />, label: t('services.checkOut'), value: t('services.checkOutValue', { time: checkOut }) },
    { icon: <ClockCircleOutlined />, label: t('services.cancellation'), value: t('services.cancellationValue', { h: freeCancellationHours }) },
    { icon: <WalletOutlined />, label: t('services.payment'), value: t('services.paymentValue') },
  ]

  return (
    <>
      <Seo title={t('seo.services.title')} description={t('seo.services.description')} />
      <PageHero image={IMG.lounge} eyebrow={t('services.eyebrow')} title={t('services.title')} subtitle={t('services.subtitle')} />

      <section className="section">
        <div className="container">
          <div className="services-head reveal">
            <SectionTitle eyebrow={t('services.eyebrow')} title={t('services.introTitle')} />
            <p className="lead">{t('services.introText')}</p>
          </div>

          <div className="services-grid">
            {SERVICES.map((s) => {
              const extra = s.extra && getExtra(s.extra)
              return (
                <article key={s.icon} className="service-card reveal">
                  <span className="service-card__icon">{ICONS[s.icon]}</span>
                  <h3>{tr(s.title)}</h3>
                  <p>{tr(s.text)}</p>
                  {extra ? (
                    <Tag color="gold" className="service-card__tag">
                      {t('services.optional')} · {formatPrice(extra.price)} {t(`services.units.${extra.unit}`)}
                    </Tag>
                  ) : (
                    <Tag color="green" className="service-card__tag">{t('services.included')}</Tag>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <SectionTitle eyebrow={t('services.eyebrow')} title={t('services.practical')} />
          <div className="practical-grid">
            {practical.map((p) => (
              <div key={p.label} className="practical reveal">
                <span className="practical__icon">{p.icon}</span>
                <span className="practical__label">{p.label}</span>
                <strong>{p.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  )
}
