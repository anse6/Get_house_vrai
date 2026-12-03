import { useNavigate } from 'react-router-dom'
import { Button, Collapse } from 'antd'
import { MailOutlined, PhoneOutlined, WhatsAppOutlined } from '@ant-design/icons'
import PageHero from '../components/common/PageHero'
import Seo from '../components/common/Seo'
import { FAQ, FAQ_GROUPS } from '../data/faq'
import { IMG } from '../data/images'
import { SITE, whatsappLink } from '../data/site'
import { useLang } from '../i18n/LanguageContext'

export default function Faq() {
  const { t, tr } = useLang()
  const navigate = useNavigate()

  return (
    <>
      <Seo title={t('seo.faq.title')} description={t('seo.faq.description')} />
      <PageHero image={IMG.dining} eyebrow={t('faq.eyebrow')} title={t('faq.title')} subtitle={t('faq.subtitle')} />

      <section className="section section--tight">
        <div className="container faq-layout">
          <div>
            {FAQ_GROUPS.map((g) => (
              <div key={g} className="faq-group reveal">
                <h2 className="heading">{t(`faq.groups.${g}`)}</h2>
                <Collapse
                  accordion
                  bordered={false}
                  expandIconPlacement="end"
                  className="faq-collapse"
                  items={FAQ.filter((f) => f.group === g).map((f, i) => ({
                    key: `${g}-${i}`,
                    label: tr(f.q),
                    children: <p>{tr(f.a)}</p>,
                  }))}
                />
              </div>
            ))}
          </div>

          <aside className="faq-help">
            <h3 className="heading">{t('faq.moreTitle')}</h3>
            <p className="muted">{t('faq.moreText')}</p>
            <Button
              block
              size="large"
              className="btn-whatsapp"
              icon={<WhatsAppOutlined />}
              href={whatsappLink(t('whatsapp.message'))}
              target="_blank"
              rel="noreferrer"
            >
              {t('faq.whatsapp')}
            </Button>
            <Button block size="large" className="btn-outline" icon={<PhoneOutlined />} href={`tel:${SITE.phones[0].replace(/\s/g, '')}`}>
              {SITE.phones[0]}
            </Button>
            <Button block size="large" type="primary" icon={<MailOutlined />} onClick={() => navigate('/contact')}>
              {t('faq.contact')}
            </Button>
          </aside>
        </div>
      </section>
    </>
  )
}
