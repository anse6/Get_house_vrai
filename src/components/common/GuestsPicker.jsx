import { useState } from 'react'
import { Button, Input, InputNumber, Popover } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { useLang } from '../../i18n/LanguageContext'

// Sélecteur « adultes / enfants » dans une popover (value = { adults, children })
export default function GuestsPicker({ value, onChange, maxAdults, maxChildren }) {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const { adults = 1, children = 0 } = value || {}

  const content = (
    <div className="guests-picker">
      <div className="guests-picker__row">
        <div>
          <strong>{t('book.adults')}</strong>
          <small>{t('guestsPicker.adultsHint')}</small>
        </div>
        <InputNumber
          min={1}
          max={maxAdults}
          value={adults}
          onChange={(v) => onChange({ adults: v || 1, children })}
          mode="spinner"
          aria-label={t('book.adults')}
        />
      </div>
      <div className="guests-picker__row">
        <div>
          <strong>{t('book.children')}</strong>
          <small>{t('guestsPicker.childrenHint')}</small>
        </div>
        <InputNumber
          min={0}
          max={maxChildren}
          value={children}
          onChange={(v) => onChange({ adults, children: v || 0 })}
          mode="spinner"
          aria-label={t('book.children')}
        />
      </div>
      <Button type="primary" block onClick={() => setOpen(false)}>
        {t('guestsPicker.done')}
      </Button>
    </div>
  )

  return (
    <Popover content={content} trigger="click" open={open} onOpenChange={setOpen} placement="bottom">
      <Input
        readOnly
        value={t('guestsPicker.summary', { a: adults, c: children })}
        suffix={<UserOutlined />}
        className="guests-picker__input"
      />
    </Popover>
  )
}
