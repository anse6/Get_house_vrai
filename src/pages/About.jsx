import PageHero from '../components/common/PageHero'
import CtaBanner from '../components/common/CtaBanner'
import Seo from '../components/common/Seo'
import { IMG } from '../data/images'
import { useLang } from '../i18n/LanguageContext'

export default function About() {
  const { t } = useLang()
  const values = t('about.values')
  const arches = [IMG.archRoom, IMG.archGarden, IMG.archWelcome]

  return (
    <>
      <Seo title={t('seo.about.title')} description={t('seo.about.description')} />
      <PageHero image={IMG.self3} eyebrow={t('about.eyebrow')} title={t('about.title')} subtitle={t('about.subtitle')} />

      <section className="section welcome">
        <div className="container container--narrow reveal">
          <h2 className="heading heading--italic heading--xl">{t('about.welcome')}</h2>
          <p className="lead">{t('about.welcomeText')}</p>
        </div>
      </section>

      <section className="story">
        <div className="story__images reveal">
          <img src={IMG.apartment5} alt="" className="story__img story__img--main" loading="lazy" />
          <img src={IMG.standard1} alt="" className="story__img story__img--inset" loading="lazy" />
        </div>
        <div className="story__text reveal">
          <span className="eyebrow">{t('about.storyEyebrow')}</span>
          <h2 className="heading">{t('about.storyTitle')}</h2>
          <p>{t('about.story1')}</p>
          <p>{t('about.story2')}</p>
        </div>
      </section>

      <section className="section hospitality">
        <div className="container">
          <div className="hospitality__head reveal">
            <h2 className="heading">{t('about.hospitality')}</h2>
            <p>{t('about.hospitalityText')}</p>
          </div>
          <div className="hospitality__grid">
            {arches.map((src, i) => (
              <figure key={src} className={`arch arch--${i + 1} reveal`}>
                <img src={src} alt={values[i].title} loading="lazy" />
                <figcaption>
                  <strong>{values[i].title}</strong>
                  <span>{values[i].text}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  )
}
