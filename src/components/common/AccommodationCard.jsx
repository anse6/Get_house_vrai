import { Link, useNavigate } from 'react-router-dom'
import { Button } from 'antd'
import { formatPrice } from '../../data/site'
import { useLang } from '../../i18n/LanguageContext'

export default function AccommodationCard({ item, tone = 'cream' }) {
  const { t, tr } = useLang()
  const navigate = useNavigate()
  const url = `/accommodations/${item.category}/${item.slug}`

  return (
    <article className={`acc-card acc-card--${tone} reveal`}>
      <Link to={url} className="acc-card__media">
        <img src={item.images[0]} alt={tr(item.name)} loading="lazy" />
      </Link>
      <div className="acc-card__body">
        <span className="eyebrow">{item.patron}</span>
        <h3 className="heading">{tr(item.name)}</h3>
        <p className="acc-card__price">
          {t('common.fromPrice', { price: formatPrice(item.price) })} <small>{t('common.perNight')}</small>
        </p>
        <p>{tr(item.description)}</p>
        <ul className="acc-card__specs">
          {item.amenities.surface !== '—' && <li>{t('common.surface')}: {item.amenities.surface}</li>}
          <li>{t('common.bed')}: {tr(item.amenities.bed)}</li>
        </ul>
        <div className="btn-row">
          <Button className="btn-gold" onClick={() => navigate(`/book?accommodation=${item.slug}`)}>
            {t('common.bookNow')}
          </Button>
          <Button className="btn-outline" onClick={() => navigate(url)}>
            {t('common.viewAccommodation')}
          </Button>
        </div>
      </div>
    </article>
  )
}
