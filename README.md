# St. Michael's GUEST HOME — Site web (frontend)

Site vitrine et de réservation de la maison d'hôtes **St. Michael's GUEST HOME** (Simbock, Yaoundé),
développé à partir des maquettes Figma (dossier `maquettes/`).

## Stack

- React 19 + Vite
- Ant Design 6 (+ @ant-design/icons)
- React Router DOM 7
- Day.js (dates, locale FR/EN)

## Démarrer

> Le `npm` du système est cassé sur cette machine : on utilise **pnpm**.
>
> ⚠️ Depuis le 24/11/2026, `/usr/bin/node` plante lui aussi (segfault, somme de contrôle du paquet `nodejs` invalide :
> fichiers système corrompus). En attendant de réinstaller Node, on peut lancer Vite avec le Node fourni par Playwright :
> `~/.cache/ms-playwright-go/1.57.0/node node_modules/vite/bin/vite.js` (suivi de `build`, `preview` ou rien pour le dev).

```bash
pnpm install     # installer les dépendances
pnpm dev         # serveur de dev -> http://localhost:5190
pnpm build       # build de production dans dist/
pnpm preview     # prévisualiser le build
```

## Pages

| Route                             | Page                                                                                                                                                                     |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                               | Accueil (hero avec images qui défilent toutes les 5 s, recherche, hébergements, avis, aperçu, CTA)                                                                       |
| `/about`                          | À propos                                                                                                                                                                 |
| `/accommodations`                 | Tous les hébergements, avec filtres (capacité, budget par nuit, tri)                                                                                                     |
| `/accommodations/:category`       | Liste par catégorie (apartments, standard-rooms, self-contained-rooms)                                                                                                   |
| `/accommodations/:category/:slug` | Détail d'un hébergement + vérification de disponibilité                                                                                                                  |
| `/services`                       | Services (inclus / en option avec prix) + « Bon à savoir »                                                                                                               |
| `/gallery`                        | Galerie filtrable avec visionneuse                                                                                                                                       |
| `/faq`                            | Questions fréquentes + encart WhatsApp / téléphone / contact                                                                                                             |
| `/legal/:doc`                     | Pages légales : `legal-notice`, `terms`, `cancellation`, `privacy`                                                                                                       |
| `/contact`                        | Formulaire de contact + carte Google Maps intégrée                                                                                                                       |
| `/book`                           | Réservation en 4 étapes : séjour (adultes/enfants, options) → coordonnées → vérification + CGV → confirmation                                                            |
| `/reservations`                   | Mes réservations : recherche (référence + email), **modification** jusqu'à 48 h avant l'arrivée (nouveau prix + différence, historique conservé), impression, annulation |
| `/reservations/:ref/print`        | Bon de réservation imprimable / enregistrable en PDF (hors gabarit du site)                                                                                              |

## Application de gestion (back-office)

Accessible depuis le site en tapant **`/login`** (puis `/app`). Elle utilise l'API Flask `gethouse` :
en développement, Vite redirige `/api` et `/uploads` vers `http://localhost:5000` (voir `vite.config.js`,
variable `VITE_API_TARGET`). En production, servez le site et l'API sur le même domaine, ou définissez `VITE_API_URL`.

| Rôle (API)     | Nom affiché    | Accès                                                                                            |
| -------------- | -------------- | ------------------------------------------------------------------------------------------------ |
| `superadmin`   | Administrateur | tout, y compris les comptes gérants                                                              |
| `admin`        | Gérant         | toute l'exploitation, finances, comptes réceptionnistes                                          |
| `receptionist` | Réceptionniste | tableau de bord réception, réservations, planning, clients, ses encaissements, sa caisse du jour |

Écrans : tableau de bord direction (bénéfice / perte, KPI, 12 mois, alertes, carte des hébergements, équipe, activité),
tableau de bord réception, réservations (création < 2 min, check-in avec fiche de police, check-out, encaissement,
services, facture PDF, WhatsApp), planning visuel, hébergements (photos, équipements, tarifs), clients, encaissements,
rapport journalier imprimable, dépenses (justificatifs, approbation, budgets), comptabilité (compte de résultat,
bilan annuel, livre de caisse, budget, trésorerie, PDF), rapports & exports Excel, utilisateurs, paramètres, journal d'audit, profil.
Déconnexion automatique après 30 min d'inactivité ; changement de mot de passe obligatoire à la 1re connexion.

Code : `src/admin/` (`AdminApp.jsx`, `api/`, `auth/`, `components/`, `pages/`, `admin.css`, `theme.js`).

Démo : dans `gethouse`, `flask seed-full` sur une base vide crée les comptes
`proprietaire@stmichaels.cm / Admin2026!`, `gerant@stmichaels.cm / Gerant2026!`, `reception@stmichaels.cm / Reception2026!`.

## Structure

```
src/
  components/layout/   TopBar, Header (sans « News »), Footer, MainLayout
  components/common/   HeroSlider, BookingBar, AccommodationCard, Reviews, GlimpseCarousel, CtaBanner…
  pages/               une page par route
  data/                images, hébergements, avis, galerie, coordonnées (site.js)
  i18n/                traductions FR / EN + contexte de langue
  utils/reservations.js  stockage local des réservations (à remplacer par l'API backend)
  styles/global.css    styles globaux + responsive
  theme.js             couleurs de la maquette + thème Ant Design
```

## À personnaliser

- **Coordonnées** (téléphones, email, adresse, réseaux sociaux, numéro WhatsApp, carte) et **règles**
  (heures d'arrivée/départ, délai d'annulation gratuite) : `src/data/site.js`
- **Options payantes** (petit-déjeuner, navette, lit supplémentaire, départ tardif) et leurs prix : `src/data/extras.js`
- **Services** : `src/data/services.js` · **FAQ** : `src/data/faq.js`
- **Pages légales** : `src/data/legal.js` — modèles à faire valider par le conseil juridique (mentions `[à compléter]`)
- **Titres / descriptions des pages (référencement)** : clés `seo.*` dans `src/i18n/translations.js`
- **Hébergements, prix, équipements** : `src/data/accommodations.js`
- **Photos** : `src/data/images.js` — ce sont des photos Unsplash en attendant les vraies photos.
  Pour les remplacer, placez vos fichiers dans `src/assets/` ou `public/` et changez les URL.
- **Images du hero** : tableau `HERO_SLIDES` dans `src/data/images.js` ; intervalle dans `HeroSlider.jsx` (`INTERVAL`).
- **Logo** : `src/assets/logo.png` (la version fournie est petite, 87×64 px — un logo HD/SVG sera plus net).
