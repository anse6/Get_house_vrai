import { Link, useNavigate } from 'react-router-dom'
import { Button } from 'antd'
import { ArrowRightOutlined } from '@ant-design/icons'
import HeroSlider from '../components/common/HeroSlider'
import BookingBar from '../components/common/BookingBar'
import SectionTitle from '../components/common/SectionTitle'
import VideoTour from '../components/common/VideoTour'
import GlimpseCarousel from '../components/common/GlimpseCarousel'
import CtaBanner from '../components/common/CtaBanner'
import Seo from '../components/common/Seo'
import { useCatalog } from '../data/catalog'
import { IMG } from '../data/images'
import { useLang } from '../i18n/LanguageContext'

export default function Home() {
  const { categories } = useCatalog()
  const { t, tr } = useLang()
  const navigate = useNavigate()

  return (
    <>
      <Seo title={t('seo.home.title')} description={t('seo.home.description')} />
      <div className="hero-wrap">
        <HeroSlider />
        <BookingBar />
      </div>

      {/* Hospitality */}
      <section className="section intro">
        <div className="container intro__grid">
          <div className="intro__text reveal">
            <SectionTitle eyebrow={t('intro.eyebrow')} title={t('intro.title')} />
            <p className="lead">{t('intro.text')}</p>
            <Link to="/about" className="link-arrow link-arrow--underline">
              {t('intro.cta')} <ArrowRightOutlined />
            </Link>
          </div>
          <div className="intro__images reveal">
            <img src={IMG.classicRoom} alt="" className="intro__img intro__img--a" loading="lazy" />
            <img src={IMG.intro2} alt="" className="intro__img intro__img--b" loading="lazy" />
          </div>
        </div>
      </section>

      {/* Accommodation categories */}
      <section className="section section--cream">
        <div className="container">
          <SectionTitle eyebrow={t('accSection.eyebrow')} title={t('accSection.title')} />
          <div className="cat-list">
            {categories.map((c, i) => (
              <div key={c.key} className={`cat-row reveal ${i % 2 ? 'cat-row--reverse' : ''}`}>
                <Link to={`/accommodations/${c.key}`} className="cat-row__media">
                  <img src={c.image} alt={tr(c.title)} loading="lazy" />
                </Link>
                <div className="cat-row__body">
                  <span className="eyebrow">{c.number}</span>
                  <h3 className="heading heading--xl">{tr(c.title)}</h3>
                  <p>{tr(c.summary || c.short)}</p>
                  <div className="btn-row">
                    <Button type="primary" onClick={() => navigate(`/accommodations/${c.key}`)}>
                      {t('common.viewDetails')} <ArrowRightOutlined />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <VideoTour />
      <GlimpseCarousel />
      <CtaBanner />
    </>
  )
}
