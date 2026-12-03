import { useCallback, useEffect, useRef, useState } from 'react'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { HERO_SLIDES } from '../../data/images'
import { useLang } from '../../i18n/LanguageContext'

const INTERVAL = 5000

export default function HeroSlider() {
  const { t } = useLang()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const timer = useRef(null)
  const total = HERO_SLIDES.length

  const go = useCallback((i) => setIndex((i + total) % total), [total])

  // Changement automatique d'image toutes les 5 secondes
  useEffect(() => {
    if (paused) return undefined
    timer.current = setTimeout(() => go(index + 1), INTERVAL)
    return () => clearTimeout(timer.current)
  }, [index, paused, go])

  // Pré-chargement des images pour des transitions fluides
  useEffect(() => {
    HERO_SLIDES.forEach((src) => {
      const img = new Image()
      img.src = src
    })
  }, [])

  return (
    <section
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {HERO_SLIDES.map((src, i) => (
        <div
          key={src}
          className={`hero__slide ${i === index ? 'is-active' : ''}`}
          style={{ backgroundImage: `url(${src})` }}
          aria-hidden={i !== index}
        />
      ))}
      <div className="hero__overlay" />

      <div className="container hero__content" key={t('hero.line1')}>
        <h1 className="hero__title">
          <span>{t('hero.line1')}</span>
          <em>{t('hero.line2')}</em>
        </h1>
        <p className="hero__text">{t('hero.text')}</p>
      </div>

      <button type="button" className="hero__arrow hero__arrow--prev" onClick={() => go(index - 1)} aria-label="Previous">
        <LeftOutlined />
      </button>
      <button type="button" className="hero__arrow hero__arrow--next" onClick={() => go(index + 1)} aria-label="Next">
        <RightOutlined />
      </button>

      <div className="hero__dots">
        {HERO_SLIDES.map((src, i) => (
          <button
            key={src}
            type="button"
            className={i === index ? 'is-active' : ''}
            onClick={() => go(i)}
            aria-label={`Slide ${i + 1}`}
          >
            {i === index && !paused && <span style={{ animationDuration: `${INTERVAL}ms` }} />}
          </button>
        ))}
      </div>
    </section>
  )
}
