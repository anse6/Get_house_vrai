import { Navigate, NavLink, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import Seo from '../components/common/Seo'
import { LEGAL_DOCS, LEGAL_UPDATED, getLegalDoc } from '../data/legal'
import { useLang } from '../i18n/LanguageContext'

export default function Legal() {
  const { doc: key } = useParams()
  const { t, tr } = useLang()
  const doc = getLegalDoc(key)

  if (!doc) return <Navigate to="/legal/terms" replace />

  return (
    <>
      <Seo title={tr(doc.title)} description={t('seo.legal.description')} />
      <section className="section section--tight legal">
        <div className="container legal__layout">
          <nav className="legal__nav" aria-label={t('legal.docs')}>
            <span className="eyebrow">{t('legal.eyebrow')}</span>
            {LEGAL_DOCS.map((d) => (
              <NavLink key={d.key} to={`/legal/${d.key}`}>
                {tr(d.title)}
              </NavLink>
            ))}
          </nav>

          <article className="legal__doc fade-up" key={doc.key}>
            <h1 className="heading heading--italic heading--xl">{tr(doc.title)}</h1>
            <p className="muted">{t('legal.updated', { date: dayjs(LEGAL_UPDATED).format('DD/MM/YYYY') })}</p>
            {doc.sections.map((s) => (
              <section key={tr(s.h)}>
                <h2>{tr(s.h)}</h2>
                <p>{tr(s.p)}</p>
              </section>
            ))}
          </article>
        </div>
      </section>
    </>
  )
}
