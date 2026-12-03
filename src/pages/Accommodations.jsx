import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button, Empty, Select, Slider, Tabs } from 'antd'
import PageHero from '../components/common/PageHero'
import AccommodationCard from '../components/common/AccommodationCard'
import Seo from '../components/common/Seo'
import { CATEGORIES, getCategory } from '../data/accommodations'
import { useCatalog } from '../data/catalog'
import { IMG } from '../data/images'
import { formatPrice } from '../data/site'
import { useLang } from '../i18n/LanguageContext'

const STEP = 5000

export default function Accommodations() {
  const { list: ACCOMMODATIONS } = useCatalog()
  const PRICES = ACCOMMODATIONS.map((a) => a.price)
  const PRICE_MIN = Math.floor(Math.min(...PRICES) / STEP) * STEP
  const PRICE_MAX = Math.ceil(Math.max(...PRICES) / STEP) * STEP
  const { category } = useParams()
  const navigate = useNavigate()
  const { t, tr } = useLang()
  const cat = category ? getCategory(category) : null

  const [budgetState, setBudget] = useState(null)
  const budget = budgetState || [PRICE_MIN, PRICE_MAX]
  const [sort, setSort] = useState('default')

  const items = useMemo(() => {
    const list = ACCOMMODATIONS.filter(
      (a) =>
        (!cat || a.category === cat.key) &&
        a.price >= budget[0] &&
        a.price <= budget[1],
    )
    if (sort === 'asc') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'desc') return [...list].sort((a, b) => b.price - a.price)
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ACCOMMODATIONS, cat, budgetState, sort])

  if (category && !cat) return <Navigate to="/accommodations" replace />

  const resetFilters = () => {
    setBudget(null)
    setSort('default')
  }

  return (
    <>
      <Seo
        title={cat ? tr(cat.title) : t('seo.accommodations.title')}
        description={cat ? tr(cat.short) : t('seo.accommodations.description')}
      />
      <PageHero
        image={cat ? cat.hero : IMG.heroPoolNight}
        title={cat ? tr(cat.title) : t('filters.allTitle')}
        subtitle={cat ? tr(cat.short) : t('filters.allSubtitle')}
      />

      <div className="acc-tabs">
        <div className="container">
          <Tabs
            activeKey={cat ? cat.key : 'all'}
            onChange={(k) => navigate(k === 'all' ? '/accommodations' : `/accommodations/${k}`)}
            items={[
              { key: 'all', label: t('filters.all') },
              ...CATEGORIES.map((c) => ({ key: c.key, label: tr(c.title) })),
            ]}
          />
        </div>
      </div>

      <section className="section section--tight">
        <div className="container">
          <div className="acc-filters">
            <div className="acc-filters__field acc-filters__field--budget">
              <span className="acc-filters__label">
                {t('filters.budget')} : <strong>{formatPrice(budget[0])} – {formatPrice(budget[1])}</strong>
              </span>
              <Slider
                range
                min={PRICE_MIN}
                max={PRICE_MAX}
                step={STEP}
                value={budget}
                onChange={setBudget}
                tooltip={{ formatter: (v) => formatPrice(v) }}
              />
            </div>
            <label className="acc-filters__field">
              <span className="acc-filters__label">{t('filters.sort')}</span>
              <Select
                value={sort}
                onChange={setSort}
                options={[
                  { value: 'default', label: t('filters.sortDefault') },
                  { value: 'asc', label: t('filters.sortAsc') },
                  { value: 'desc', label: t('filters.sortDesc') },
                ]}
              />
            </label>
          </div>

          <p className="acc-filters__count muted">{t('filters.results', { n: items.length })}</p>

          {items.length ? (
            <div className="acc-list" key={`${cat?.key ?? 'all'}-${sort}`}>
              {items.map((item, i) => (
                <AccommodationCard key={item.slug} item={item} tone={i % 2 ? 'grey' : 'cream'} />
              ))}
            </div>
          ) : (
            <Empty description={t('filters.none')}>
              <Button onClick={resetFilters}>{t('filters.reset')}</Button>
            </Empty>
          )}
        </div>
      </section>
    </>
  )
}
