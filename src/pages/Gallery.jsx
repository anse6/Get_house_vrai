import { useMemo, useState } from 'react'
import { Image } from 'antd'
import Seo from '../components/common/Seo'
import { GALLERY, VIDEOS } from '../data/content'
import VideoCard from '../components/common/VideoCard'
import { useLang } from '../i18n/LanguageContext'

// N'affiche que les filtres qui ont des photos
const FILTERS = ['all', ...['accommodations', 'interiors', 'exteriors', 'facilities'].filter((f) => GALLERY.some((g) => g.type === f))]

export default function Gallery() {
  const { t, tr } = useLang()
  const [filter, setFilter] = useState('all')
  const items = useMemo(() => (filter === 'all' ? GALLERY : GALLERY.filter((g) => g.type === filter)), [filter])

  return (
    <>
      <Seo title={t('seo.gallery.title')} description={t('seo.gallery.description')} />
      <section className="gallery-hero">
        <div className="container gallery-hero__content fade-up">
          <h1 className="heading heading--italic heading--xl">{t('gallery.title')}</h1>
          <p>{t('gallery.subtitle')}</p>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="filter-bar">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={`filter-btn ${filter === f ? 'is-active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {t(`gallery.${f}`)}
              </button>
            ))}
          </div>

          <Image.PreviewGroup>
            <div className="masonry" key={filter}>
              {items.map((g) => (
                <div key={g.src} className={`masonry__item ${filter === 'all' && g.size ? `masonry__item--${g.size}` : ''}`}>
                  <Image src={g.src} alt={g.caption ? tr(g.caption) : ''} preview={{ mask: null }} />
                </div>
              ))}
            </div>
          </Image.PreviewGroup>
        </div>
      </section>

      <section className="section section--cream" id="videos">
        <div className="container">
          <h2 className="heading heading--italic heading--xl" style={{ marginBottom: 8 }}>{t('gallery.videos')}</h2>
          <p className="muted" style={{ marginBottom: 28 }}>{t('gallery.videosText')}</p>
          <div className="video-grid">
            {VIDEOS.map((v) => (
              <VideoCard key={v.src} video={v} title={tr(v.title)} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
