import { EnvironmentFilled, PhoneFilled, WhatsAppOutlined, InstagramOutlined, FacebookFilled, XOutlined } from '@ant-design/icons'
import { SITE } from '../../data/site'
import { useLang } from '../../i18n/LanguageContext'

export const FlagFR = () => (
  <svg viewBox="0 0 3 2" width="16" height="11" aria-hidden="true">
    <rect width="1" height="2" fill="#0055a4" />
    <rect x="1" width="1" height="2" fill="#fff" />
    <rect x="2" width="1" height="2" fill="#ef4135" />
  </svg>
)

export const FlagEN = () => (
  <svg viewBox="0 0 60 30" width="16" height="11" aria-hidden="true">
    <clipPath id="uk-clip"><rect width="60" height="30" /></clipPath>
    <g clipPath="url(#uk-clip)">
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="3" />
      <path d="M30,0 V30 M0,15 H60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6" />
    </g>
  </svg>
)

export default function TopBar() {
  const { lang, setLang } = useLang()

  return (
    <div className="topbar">
      <div className="container topbar__inner">
        <div className="topbar__info">
          <span><EnvironmentFilled /> {SITE.location}</span>
          <a href={`tel:${SITE.phones[0].replace(/\s/g, '')}`} className="hide-sm">
            <PhoneFilled /> {SITE.phones.join(' / ')}
          </a>
        </div>
        <div className="topbar__actions">
          <a href={SITE.socials.whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp"><WhatsAppOutlined /></a>
          <a href={SITE.socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><InstagramOutlined /></a>
          <a href={SITE.socials.x} target="_blank" rel="noreferrer" aria-label="X"><XOutlined /></a>
          <a href={SITE.socials.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><FacebookFilled /></a>
          <span className="topbar__sep" />
          <button type="button" className={`lang-btn ${lang === 'fr' ? 'is-active' : ''}`} onClick={() => setLang('fr')}>
            <FlagFR /> FR
          </button>
          <button type="button" className={`lang-btn ${lang === 'en' ? 'is-active' : ''}`} onClick={() => setLang('en')}>
            <FlagEN /> EN
          </button>
        </div>
      </div>
    </div>
  )
}
