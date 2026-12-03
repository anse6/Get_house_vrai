import dayjs from 'dayjs'
import { T, tmap } from '../i18n'

const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })
const clean = (s) => s.replace(/[  ]/g, ' ')

export const money = (v, withUnit = true) =>
  v === null || v === undefined || Number.isNaN(Number(v)) ? '—' : `${clean(nf.format(Number(v)))}${withUnit ? T(" FCFA") : ''}`

// Montant compact pour les axes et tuiles : 12,5 M · 850 k
export const moneyShort = (v) => {
  const n = Number(v) || 0
  const a = Math.abs(n)
  if (a >= 1e9) return T("{0} Md", [(n / 1e9).toFixed(1).replace('.', ',')])
  if (a >= 1e6) return `${(n / 1e6).toFixed(a >= 1e7 ? 1 : 2).replace('.', ',').replace(/,0+$/, '')} M`
  if (a >= 1e3) return `${Math.round(n / 1e3)} k`
  return String(Math.round(n))
}

export const num = (v) => clean(nf.format(Number(v) || 0))
export const pct = (v, digits = 1) => (v === null || v === undefined ? '—' : `${Number(v).toFixed(digits).replace('.', ',')} %`)

export const date = (v) => (v ? dayjs(v).format('DD/MM/YYYY') : '—')
export const dateShort = (v) => (v ? dayjs(v).format('DD MMM') : '—')
export const dateLong = (v) => (v ? dayjs(v).format('dddd D MMMM YYYY') : '—')
export const datetime = (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—')
export const time = (v) => (v ? dayjs(v).format('HH:mm') : '—')
export const fromNow = (v) => {
  if (!v) return '—'
  const m = dayjs().diff(dayjs(v), 'minute')
  if (m < 1) return T("à l’instant")
  if (m < 60) return T("il y a {0} min", [m])
  const h = Math.floor(m / 60)
  if (h < 24) return T("il y a {0} h", [h])
  const d = Math.floor(h / 24)
  return d < 30 ? T("il y a {0} j", [d]) : date(v)
}

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('')

export const RES_STATUS = tmap({
  en_attente: { label: 'En attente', color: 'gold', dot: '#d89614' },
  confirmee: { label: 'Confirmée', color: 'blue', dot: '#2a78d6' },
  en_cours: { label: 'En séjour', color: 'green', dot: '#1a9a5b' },
  terminee: { label: 'Terminée', color: 'default', dot: '#8c8a99' },
  annulee: { label: 'Annulée', color: 'red', dot: '#d9363e' },
  no_show: { label: 'No-show', color: 'volcano', dot: '#e8590c' },
})

export const ACC_STATUS = tmap({
  disponible: { label: 'Disponible', color: 'green', bg: '#e8f7ef', fg: '#137a46' },
  occupe: { label: 'Occupé', color: 'purple', bg: '#efeafd', fg: '#4a2bb8' },
  reserve: { label: 'Réservé', color: 'blue', bg: '#e8f1fc', fg: '#1d5fb0' },
  nettoyage: { label: 'À nettoyer', color: 'gold', bg: '#fdf5e1', fg: '#9a6a00' },
  maintenance: { label: 'Maintenance', color: 'orange', bg: '#fdeee6', fg: '#b4470f' },
  hors_service: { label: 'Hors service', color: 'red', bg: '#fdeaea', fg: '#b42323' },
})

export const PAY_STATUS = tmap({
  impaye: { label: 'Impayé', color: 'red' },
  partiel: { label: 'Partiel', color: 'orange' },
  paye: { label: 'Payé', color: 'green' },
  rembourse: { label: 'Remboursé', color: 'default' },
})

export const METHODS = tmap({
  especes: 'Espèces',
  orange_money: 'Orange Money',
  mtn_momo: 'MTN MoMo',
  carte: 'Carte bancaire',
  virement: 'Virement',
  cheque: 'Chèque',
  non_precise: 'Non précisé',
})

export const SOURCES = tmap({
  en_ligne: 'Site web',
  comptoir: 'Comptoir',
  telephone: 'Téléphone',
  whatsapp: 'WhatsApp',
  agence: 'Agence / entreprise',
  plateforme: 'Plateforme (Booking…)',
})

export const ACC_TYPES = tmap({ chambre: 'Chambre', studio: 'Studio', appartement: 'Appartement' })

export const EXP_STATUS = tmap({
  en_attente: { label: 'À approuver', color: 'gold' },
  approuvee: { label: 'Approuvée', color: 'green' },
  rejetee: { label: 'Rejetée', color: 'red' },
})

export const EXP_GROUPS = tmap({
  exploitation: 'Exploitation',
  personnel: 'Personnel',
  charges_fixes: 'Charges fixes',
  entretien: 'Entretien',
  marketing: 'Marketing',
  taxes: 'Impôts et taxes',
  investissement: 'Investissement',
  autre: 'Autre',
})

export const CHARGE_CATS = tmap({
  restaurant: 'Restaurant',
  bar: 'Bar',
  minibar: 'Minibar',
  blanchisserie: 'Blanchisserie',
  transport: 'Transport / navette',
  petit_dejeuner: 'Petit-déjeuner',
  lit_supplementaire: 'Lit supplémentaire',
  degats: 'Dégâts',
  autre: 'Autre',
})

export const AMENITIES = tmap({
  has_drinking_water: 'Eau potable',
  has_wifi: 'Wi-Fi',
  has_air_conditioning: 'Climatisation',
  has_fan: 'Ventilateur',
  has_tv: 'Télévision',
  has_canal_plus: 'Canal+',
  has_minibar: 'Minibar',
  has_fridge: 'Réfrigérateur',
  has_safe: 'Coffre-fort',
  has_balcony: 'Balcon',
  has_terrace: 'Terrasse',
  has_hot_water: 'Eau chaude',
  has_bathtub: 'Baignoire',
  has_kitchen_equipped: 'Cuisine équipée',
  has_washing_machine: 'Lave-linge',
  has_parking: 'Parking',
  has_generator: 'Groupe électrogène',
  has_desk: 'Bureau',
  is_accessible: 'Accès PMR',
  smoking_allowed: 'Fumeur autorisé',
  pets_allowed: 'Animaux acceptés',
})

export const ACTIONS = tmap({
  login: 'Connexion',
  create: 'Création',
  update: 'Modification',
  delete: 'Suppression',
  confirm: 'Confirmation',
  check_in: 'Check-in',
  check_out: 'Check-out',
  cancel: 'Annulation',
  no_show: 'No-show',
  payment: 'Paiement',
  refund: 'Remboursement',
  status: 'Statut',
  approuvee: 'Approbation',
  rejetee: 'Rejet',
  lock: 'Verrouillage',
  password_reset: 'Mot de passe oublié',
  account_request: 'Demande de compte',
})

export const options = (obj) => Object.entries(obj).map(([value, v]) => ({ value, label: typeof v === 'string' ? v : v.label }))
