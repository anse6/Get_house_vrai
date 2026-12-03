import { fileUrl } from '../api/client'
import siteLogo from '../../assets/logo.png'
import { useFetch } from '../utils/hooks'
import { T } from '../i18n'

// En-tête visible uniquement à l'impression : logo | établissement | titre du document.
// Même mise en page que le reçu et les PDF générés par le serveur.
export default function PrintHeader({ title, subtitle, meta }) {
  const { data: c } = useFetch('/company')
  const co = c || {}
  const place = [co.address, co.city && !(co.address || '').includes(co.city) ? co.city : null].filter(Boolean).join(', ')
  const phones = [co.phone, co.phone2].filter(Boolean).join(' / ')
  return (
    <header className="bo-print-only bo-print-head">
      <div className="bo-receipt__brand">
        <img src={co.logo_url ? fileUrl(co.logo_url) : siteLogo} alt="" />
        <div>
          <strong>{co.name || T("St. Michael’s")}</strong>
          {co.slogan && <small>{co.slogan}</small>}
          {place && <span>{place}</span>}
          {(phones || co.email) && <span>{phones}{phones && co.email ? ' · ' : ''}{co.email}</span>}
        </div>
      </div>
      <div className="bo-receipt__title">
        <h1>{title}</h1>
        {subtitle && <span className="bo-receipt__no">{subtitle}</span>}
        {meta && <span>{meta}</span>}
      </div>
    </header>
  )
}
