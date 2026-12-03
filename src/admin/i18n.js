// Traduction du back-office (français / anglais).
// Le texte français sert de clé : T('Réservations') → « Reservations » en anglais.
// Variables : T('Arrivées ({0})', [n]). La langue est celle du site (sélecteur FR / EN).
import { EN } from './i18n-en'

let lang = 'fr'

/** Appelé par AdminApp à chaque rendu avec la langue courante. */
export function setAdminLang(l) {
  lang = l === 'en' ? 'en' : 'fr'
}
export const adminLang = () => lang

export function T(fr, args) {
  if (fr == null) return fr
  let s = lang === 'en' ? (EN[fr] ?? fr) : fr
  if (args) s = s.replace(/\{(\d+)\}/g, (_, i) => (args[i] ?? ''))
  return s
}

// Constantes de module (listes de statuts, modes de paiement…) : les libellés sont
// traduits au moment où on les lit, jamais les valeurs techniques (value, key, color…).
const TECH = new Set(['value', 'key', 'color', 'type', 'to', 'path', 'href', 'icon', 'method', 'cls', 'className',
  'status', 'tone', 'bg', 'fg', 'id', 'name', 'dataIndex', 'format', 'unit', 'group', 'role', 'variant', 'code'])
const cache = new WeakMap()
export function tmap(obj) {
  if (!obj || typeof obj !== 'object' || Object.isFrozen(obj) || obj.$$typeof) return obj
  if (cache.has(obj)) return cache.get(obj)
  const proxy = new Proxy(obj, {
    get(target, prop, receiver) {
      const v = Reflect.get(target, prop, receiver)
      if (typeof prop !== 'string' || TECH.has(prop)) return v
      if (typeof v === 'string') return T(v)
      if (v && typeof v === 'object') return tmap(v)
      return v
    },
  })
  cache.set(obj, proxy)
  return proxy
}
