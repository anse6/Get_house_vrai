import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Breadcrumb, Button, DatePicker, Image, Result } from 'antd'
import {
  AppstoreOutlined,
  ExpandOutlined,
  CarOutlined,
  HomeOutlined,
  CloudOutlined,
  DesktopOutlined,
  BorderOutlined,
} from '@ant-design/icons'
import AccommodationCard from '../components/common/AccommodationCard'
import WaterIcon from '../components/common/WaterIcon'
import VideoCard from '../components/common/VideoCard'
import { AvailabilityHint, useAvailability } from '../data/availability'
import Seo from '../components/common/Seo'
import { getCategory } from '../data/accommodations'
import { useCatalog } from '../data/catalog'
import { formatPrice } from '../data/site'
import { nightsBetween } from '../utils/pricing'
import { useLang } from '../i18n/LanguageContext'

export default function AccommodationDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { t, tr } = useLang()
  const [previewOpen, setPreviewOpen] = useState(false)
  const [dates, setDates] = useState(null)

  const { list: ACCOMMODATIONS, get: getAccommodation, ready } = useCatalog()
  const item = getAccommodation(slug)
  const availability = useAvailability(item?.id)
  if (!item && !ready) return <div style={{ minHeight: '60vh' }} />
  if (!item) {
    return (
      <Result
        status="404"
        title="404"
        subTitle={t('detail.notFound')}
        extra={<Button type="primary" onClick={() => navigate('/accommodations')}>{t('nav.accommodation')}</Button>}
      />
    )
  }

  const cat = getCategory(item.category)
  const a = item.amenities
  const features = [
    a.surface !== '—' && { icon: <ExpandOutlined />, label: t('common.surface'), value: a.surface },
    { icon: <BorderOutlined />, label: t('common.bed'), value: typeof a.bed === 'object' ? tr(a.bed) : a.bed === '—' ? a.bed : `${a.bed} cm` },
    a.drinkingWater && { icon: <WaterIcon />, label: t('detail.water'), value: t('detail.available') },
    a.parking && { icon: <CarOutlined />, label: t('detail.parking'), value: t('detail.available') },
    a.balcony && { icon: <HomeOutlined />, label: t('detail.balcony'), value: t('detail.available') },
    a.aircon && { icon: <CloudOutlined />, label: t('detail.aircon'), value: t('detail.available') },
    a.tv && { icon: <DesktopOutlined />, label: t('detail.tv'), value: t('detail.available') },
  ].filter(Boolean)
  const similar = ACCOMMODATIONS.filter((x) => x.slug !== item.slug)
    .sort((x, y) => (y.category === item.category) - (x.category === item.category))
    .slice(0, 3)

  const book = () => {
    const p = new URLSearchParams({ accommodation: item.slug })
    if (dates?.[0]) p.set('checkIn', dates[0].format('YYYY-MM-DD'))
    if (dates?.[1]) p.set('checkOut', dates[1].format('YYYY-MM-DD'))
    navigate(`/book?${p}`)
  }
  const nights = nightsBetween(dates?.[0], dates?.[1])

  return (
    <>
      <Seo title={tr(item.name)} description={tr(item.description)} />
      <section className="section section--tight detail">
        <div className="container">
          <Breadcrumb
            items={[
              { title: <Link to="/accommodations">{t('nav.accommodation')}</Link> },
              { title: <Link to={`/accommodations/${cat.key}`}>{tr(cat.title)}</Link> },
              { title: tr(item.name) },
            ]}
          />
          <h1 className="heading heading--italic heading--xl detail__title">{tr(item.name)}</h1>

          {/* 1, 2 ou 3 vignettes selon le nombre de photos (pas de photo répétée) */}
          <div className={`detail__gallery detail__gallery--n${Math.min(item.images.length, 3)}`}>
            <button type="button" className="detail__main" onClick={() => setPreviewOpen(true)}>
              <img src={item.images[0]} alt={tr(item.name)} />
              <span className="detail__view-btn"><AppstoreOutlined /> {t('detail.viewGallery')}</span>
            </button>
            {item.images.slice(1, 3).map((src) => (
              <button key={src} type="button" className="detail__side" onClick={() => setPreviewOpen(true)}>
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>

          <Image.PreviewGroup
            items={item.images}
            preview={{ open: previewOpen, onOpenChange: setPreviewOpen }}
          />

          <div className="detail__content">
            <div>
              <p className="lead">{tr(item.description)}</p>
              <h3 className="heading heading--italic detail__subtitle">{t('detail.amenities')}</h3>
              <div className="amenities">
                {features.map((f) => (
                  <div key={f.label} className="amenity">
                    <span className="amenity__label">{f.icon} {f.label}</span>
                    <span className="amenity__value">{f.value}</span>
                  </div>
                ))}
              </div>
              {item.videos?.length > 0 && (
                <>
                  <h3 className="heading heading--italic detail__subtitle">{t('gallery.videos')}</h3>
                  <div className="video-grid video-grid--detail">
                    {item.videos.map((v) => (
                      <VideoCard key={v.src} video={v} title={tr(v.title)} />
                    ))}
                  </div>
                </>
              )}
            </div>

            <aside className="check-card">
              <h3 className="heading">{t('detail.checkTitle')}</h3>
              <p className="muted">{t('detail.checkText')} {tr(item.name)}.</p>
              <span className="check-card__label">{t('detail.amount')}</span>
              <div className="check-card__price">
                {formatPrice(item.price)} <small>{t('common.perNight')}</small>
              </div>
              <span className="check-card__label">{t('common.checkIn')} — {t('common.checkOut')}</span>
              <DatePicker.RangePicker
                value={dates}
                onChange={setDates}
                format="DD/MM/YYYY"
                placeholder={[t('common.checkIn'), t('common.checkOut')]}
                disabledDate={availability.disabledDate}
                cellRender={availability.cellRender}
                classNames={{ popup: { root: 'booking-range-popup' } }}
                style={{ width: '100%' }}
              />
              <AvailabilityHint availability={availability} onPick={setDates} max={3} />
              {nights > 0 && (
                <div className="check-card__estimate">
                  <span>{t('detail.estimate', { n: nights })}</span>
                  <strong>{formatPrice(item.price * nights)}</strong>
                </div>
              )}
              <Button block className="btn-gold" size="large" onClick={book} style={{ marginTop: 18 }}>
                {t('common.checkAvailability')}
              </Button>
            </aside>
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <h2 className="heading" style={{ marginBottom: 32 }}>{t('detail.similar')}</h2>
          <div className="acc-list">
            {similar.map((s) => (
              <AccommodationCard key={s.slug} item={s} tone="grey" />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
