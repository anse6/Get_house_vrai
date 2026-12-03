import { useEffect } from 'react'
import { SITE } from '../../data/site'

const setMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

// Titre et description de la page (onglet, Google, aperçus WhatsApp / Facebook)
export default function Seo({ title, description }) {
  useEffect(() => {
    const full = title ? `${title} | ${SITE.name}` : SITE.name
    document.title = full
    if (description) {
      setMeta('name', 'description', description)
      setMeta('property', 'og:description', description)
    }
    setMeta('property', 'og:title', full)
    setMeta('property', 'og:site_name', SITE.name)
    setMeta('property', 'og:type', 'website')
  }, [title, description])

  return null
}
