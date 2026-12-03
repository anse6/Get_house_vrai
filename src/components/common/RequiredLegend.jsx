import { useLang } from '../../i18n/LanguageContext'

// Légende des formulaires : l'étoile rouge signale un champ obligatoire.
export default function RequiredLegend() {
  const { t } = useLang()
  return (
    <p className="required-legend">
      <span className="required-legend__star" aria-hidden="true">*</span> {t('common.requiredLegend')}
    </p>
  )
}
