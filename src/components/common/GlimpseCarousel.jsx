import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRightOutlined } from '@ant-design/icons'
import SectionTitle from './SectionTitle'
import { GLIMPSE } from '../../data/content'
import { useLang } from '../../i18n/LanguageContext'

export default function GlimpseCarousel() {
  const { t } = useLang()
  const [active, setActive] = useState(2)
  const n = GLIMPSE.length

  useEffect(() => {
    const id = setTimeout(() => setActive((a) => (a + 1) % n), 3500)
    return () => clearTimeout(id)
  }, [active, n])

  // décalage circulaire de chaque image par rapport à l'image active
  const offsetOf = (i) => {
    let o = (i - active + n) % n
    if (o > n / 2) o -= n
    return o
  }

  return (
    <section className="section section--cream glimpse">
      <div className="container glimpse__head">
        <SectionTitle eyebrow={t('glimpse.eyebrow')} title={t('glimpse.title')} />
        <Link to="/gallery" className="link-arrow">
          {t('glimpse.cta')} <ArrowRightOutlined />
        </Link>
      </div>

      <div className="glimpse__stage">
        {GLIMPSE.map((src, i) => {
          const o = offsetOf(i)
          const abs = Math.abs(o)
          return (
            <button
              type="button"
              key={src}
              className={`glimpse__item ${o === 0 ? 'is-active' : ''}`}
              onClick={() => setActive(i)}
              style={{
                transform: `translateX(calc(-50% + ${o} * var(--glimpse-step))) scale(${o === 0 ? 1 : 0.86})`,
                opacity: abs > 2 ? 0 : 1,
                zIndex: 10 - abs,
                pointerEvents: abs > 2 ? 'none' : 'auto',
              }}
              aria-label={`Photo ${i + 1}`}
            >
              <img src={src} alt="" loading="lazy" />
            </button>
          )
        })}
      </div>
    </section>
  )
}
