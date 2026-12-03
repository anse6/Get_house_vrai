import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, DatePicker, Select } from 'antd'
import dayjs from 'dayjs'
import GuestsPicker from './GuestsPicker'
import { CATEGORIES } from '../../data/accommodations'
import { useLang } from '../../i18n/LanguageContext'

const { RangePicker } = DatePicker

export default function BookingBar() {
  const { t, tr } = useLang()
  const navigate = useNavigate()
  const [dates, setDates] = useState(null)
  const [guests, setGuests] = useState({ adults: 2, children: 0 })
  const [category, setCategory] = useState('all')

  const submit = () => {
    const params = new URLSearchParams()
    if (dates?.[0]) params.set('checkIn', dates[0].format('YYYY-MM-DD'))
    if (dates?.[1]) params.set('checkOut', dates[1].format('YYYY-MM-DD'))
    params.set('adults', guests.adults)
    params.set('children', guests.children)
    if (category !== 'all') params.set('category', category)
    navigate(`/book?${params.toString()}`)
  }

  return (
    <div className="container">
      <div className="booking-bar">
        <div className="booking-bar__field booking-bar__field--dates">
          <span className="booking-bar__label">
            {t('common.checkIn')} — {t('common.checkOut')}
          </span>
          <RangePicker
            value={dates}
            onChange={setDates}
            format="DD/MM/YYYY"
            placeholder={[t('common.checkIn'), t('common.checkOut')]}
            disabledDate={(d) => d.isBefore(dayjs(), 'day')}
            classNames={{ popup: { root: 'booking-range-popup' } }}
            allowClear
          />
        </div>
        <div className="booking-bar__field">
          <span className="booking-bar__label">{t('common.guests')}</span>
          <GuestsPicker value={guests} onChange={setGuests} />
        </div>
        <div className="booking-bar__field">
          <span className="booking-bar__label">{t('common.accommodation')}</span>
          <Select
            value={category}
            onChange={setCategory}
            options={[
              { value: 'all', label: t('common.allCategories') },
              ...CATEGORIES.map((c) => ({ value: c.key, label: tr(c.title) })),
            ]}
          />
        </div>
        <Button className="btn-gold booking-bar__submit" onClick={submit}>
          {t('common.checkAvailability')}
        </Button>
      </div>
    </div>
  )
}
