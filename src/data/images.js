// Vraies photos de St. Michael's GUEST HOME : appartements (St Ann, St Raphael), studios (St Rita,
// St Gabriel), chambre (St Joseph), extérieurs (façade, terrasse, jardin, portail) et espaces communs (bar, buffet).
// Chaque emplacement du site a sa propre photo pour éviter les répétitions d'une page à l'autre.
// Les anciennes clés (heroLodge, apartment1...) sont conservées pour ne rien casser dans les pages.

// --- Appartement St Ann ---
import annSalon from '../assets/photos/st-ann-salon.jpg'
import annSalon2 from '../assets/photos/st-ann-salon-2.jpg'
import annCuir from '../assets/photos/st-ann-salon-cuir.jpg'
import annSalle from '../assets/photos/st-ann-salle-a-manger.jpg'
import annSalle2 from '../assets/photos/st-ann-salle-a-manger-2.jpg'
// --- Appartement St Raphael ---
import raphSalon from '../assets/photos/st-raphael-salon.jpg'
import raphSalon2 from '../assets/photos/st-raphael-salon-2.jpg'
import raphSalonPortrait from '../assets/photos/st-raphael-salon-portrait.jpg'
import raphTv from '../assets/photos/st-raphael-tv.jpg'
import raphChambre from '../assets/photos/st-raphael-chambre.jpg'
import raphFauteuil from '../assets/photos/st-raphael-fauteuil.jpg'
import raphCuisine from '../assets/photos/st-raphael-cuisine.jpg'
// --- Studios (St Rita, St Gabriel) et chambre (St Joseph) ---
import ritaChambre from '../assets/photos/st-rita-chambre.jpg'
import ritaClim from '../assets/photos/st-rita-climatisation.jpg'
import ritaLit from '../assets/photos/st-rita-lit.jpg'
import ritaTete from '../assets/photos/st-rita-tete-de-lit.jpg'
import gabrielChambre from '../assets/photos/st-gabriel-chambre.jpg'
import gabrielLit from '../assets/photos/st-gabriel-lit.jpg'
import gabrielTete from '../assets/photos/st-gabriel-tete-de-lit.jpg'
import josephChambre from '../assets/photos/st-joseph-chambre.jpg'
// --- Extérieurs ---
import entree from '../assets/photos/entree-enseigne.jpg'
import facade from '../assets/photos/facade-balcon.jpg'
import portail from '../assets/photos/portail.jpg'
import terrasseJardin from '../assets/photos/terrasse-jardin.jpg'
import terrasseColonnes from '../assets/photos/terrasse-colonnes.jpg'
import terrasseBuffet from '../assets/photos/terrasse-buffet.jpg'
import terrasseHaut from '../assets/photos/terrasse-vue-haut.jpg'
import jardinTables from '../assets/photos/jardin-tables.jpg'
import jardinTerrasse from '../assets/photos/jardin-terrasse.jpg'
import jardinHaut from '../assets/photos/jardin-vue-haut.jpg'
import balcon from '../assets/photos/balcon.jpg'
// --- Espaces communs ---
import buffet from '../assets/photos/buffet.jpg'
import accueilFruits from '../assets/photos/accueil-fruits.jpg'
import barEntree from '../assets/photos/bar-entree.jpg'
import barCave from '../assets/photos/bar-cave.jpg'

export const PHOTOS = {
  annSalon, annSalon2, annCuir, annSalle, annSalle2,
  raphSalon, raphSalon2, raphSalonPortrait, raphTv, raphChambre, raphFauteuil, raphCuisine,
  ritaChambre, ritaClim, ritaLit, ritaTete, gabrielChambre, gabrielLit, gabrielTete, josephChambre,
  entree, facade, portail, terrasseJardin, terrasseColonnes, terrasseBuffet, terrasseHaut,
  jardinTables, jardinTerrasse, jardinHaut, balcon,
  buffet, accueilFruits, barEntree, barCave,
}

// Emplacements du site. Règle : jamais deux fois la même photo sur une même page.
export const IMG = {
  // Accueil — bloc de présentation (le diaporama, les catégories et l'aperçu ont leurs propres photos)
  classicRoom: entree,
  intro2: raphTv,
  // Bandeau « Votre séjour commence ici » (Accueil, À propos, Services…)
  livingWarm: jardinTables,

  // Fonds de page
  self3: accueilFruits, // À propos
  lounge: terrasseBuffet, // Services
  dining: annSalle2, // FAQ
  lobby: portail, // Contact
  bookHero: terrasseHaut, // Réserver
  heroLobby: terrasseColonnes, // Mes réservations
  heroPoolNight: annCuir, // Hébergements (toutes catégories)
  heroSuite: raphSalonPortrait, // Connexion (format portrait)

  // À propos — histoire et 3 arches (confort / tranquillité / accueil)
  apartment5: facade,
  standard1: annSalle,
  archRoom: raphChambre,
  archGarden: jardinHaut,
  archWelcome: buffet,

  // Clés historiques (compatibilité)
  apartment1: annSalon,
  apartment2: annSalle,
  apartment3: raphTv,
  apartment4: raphSalon2,
  kitchen: raphCuisine,
  standard2: gabrielChambre,
  standard3: josephChambre,
  standard4: raphChambre,
  self1: raphChambre,
  self2: ritaClim,
  self4: josephChambre,
  bathroom1: ritaChambre,
  bathroom2: ritaClim,
  houseDusk: facade,
  lodgePool: jardinTerrasse,
  gardenPool: jardinHaut,
  restaurant: buffet,
  terrace: terrasseHaut,
  cocktails: barCave,
  cocktail: barEntree,
  heroLodge: terrasseJardin,
  heroHouseDusk: jardinTerrasse,
  heroResort: terrasseColonnes,
  heroLounge: annSalon2,
}

// Diaporama d'accueil : extérieurs et pièces les plus belles, toutes en paysage
export const HERO_SLIDES = [terrasseJardin, annSalon2, jardinTerrasse, raphSalon2, terrasseColonnes, annSalle2, facade]
