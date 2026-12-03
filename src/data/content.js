import { PHOTOS } from './images'
import videoVisite from '../assets/videos/visite-terrasse-jardin.mp4'
import posterVisite from '../assets/videos/visite-terrasse-jardin.jpg'
import videoJardin from '../assets/videos/jardin.mp4'
import posterJardin from '../assets/videos/jardin.jpg'
import videoRaphSalon from '../assets/videos/st-raphael-salon.mp4'
import posterRaphSalon from '../assets/videos/st-raphael-salon.jpg'
import videoRaphCuisine from '../assets/videos/st-raphael-cuisine.mp4'
import posterRaphCuisine from '../assets/videos/st-raphael-cuisine.jpg'

// Galerie : toutes les vraies photos, chacune une seule fois.
// type: accommodations | interiors | exteriors | facilities ; size: wide | tall | normal
export const GALLERY = [
  { src: PHOTOS.terrasseJardin, type: 'exteriors', size: 'wide', caption: { fr: 'Terrasse et jardin', en: 'Terrace and garden' } },
  { src: PHOTOS.annSalon2, type: 'interiors', caption: { fr: 'Salon — appartement St Ann', en: 'Lounge — St Ann apartment' } },
  { src: PHOTOS.entree, type: 'exteriors', size: 'tall', caption: { fr: 'Entrée', en: 'Entrance' } },
  { src: PHOTOS.raphChambre, type: 'accommodations', size: 'tall', caption: { fr: 'Chambre — appartement St Raphael', en: 'Bedroom — St Raphael apartment' } },
  { src: PHOTOS.jardinHaut, type: 'exteriors', caption: { fr: 'Le jardin vu de la terrasse', en: 'The garden from the terrace' } },
  { src: PHOTOS.annSalle2, type: 'interiors', size: 'wide', caption: { fr: 'Salle à manger — St Ann', en: 'Dining room — St Ann' } },
  { src: PHOTOS.ritaChambre, type: 'accommodations', caption: { fr: 'Studio St Rita', en: 'St Rita studio' } },
  { src: PHOTOS.facade, type: 'exteriors', caption: { fr: 'Façade et balcon', en: 'Facade and balcony' } },
  { src: PHOTOS.raphSalonPortrait, type: 'interiors', size: 'tall', caption: { fr: 'Salon — St Raphael', en: 'Lounge — St Raphael' } },
  { src: PHOTOS.buffet, type: 'facilities', caption: { fr: 'Buffet sur la terrasse', en: 'Buffet on the terrace' } },
  { src: PHOTOS.gabrielChambre, type: 'accommodations', size: 'tall', caption: { fr: 'Studio St Gabriel', en: 'St Gabriel studio' } },
  { src: PHOTOS.jardinTerrasse, type: 'exteriors', size: 'wide', caption: { fr: 'Le jardin', en: 'The garden' } },
  { src: PHOTOS.barCave, type: 'facilities', size: 'tall', caption: { fr: 'Le bar', en: 'The bar' } },
  { src: PHOTOS.annSalon, type: 'interiors', size: 'tall', caption: { fr: 'Salon TV — St Ann', en: 'TV lounge — St Ann' } },
  { src: PHOTOS.josephChambre, type: 'accommodations', caption: { fr: 'Chambre St Joseph', en: 'St Joseph room' } },
  { src: PHOTOS.terrasseColonnes, type: 'exteriors', caption: { fr: 'La terrasse', en: 'The terrace' } },
  { src: PHOTOS.raphSalon2, type: 'interiors', caption: { fr: 'Salon et salle à manger — St Raphael', en: 'Lounge and dining — St Raphael' } },
  { src: PHOTOS.accueilFruits, type: 'facilities', caption: { fr: 'Accueil gourmand', en: 'A sweet welcome' } },
  { src: PHOTOS.annCuir, type: 'interiors', size: 'wide', caption: { fr: 'Second salon — St Ann', en: 'Second lounge — St Ann' } },
  { src: PHOTOS.raphCuisine, type: 'interiors', size: 'tall', caption: { fr: 'Cuisine — St Raphael', en: 'Kitchen — St Raphael' } },
  { src: PHOTOS.terrasseHaut, type: 'exteriors', caption: { fr: 'La terrasse vue d’en haut', en: 'The terrace from above' } },
  { src: PHOTOS.ritaClim, type: 'accommodations', caption: { fr: 'Studio St Rita climatisé', en: 'Air-conditioned St Rita studio' } },
  { src: PHOTOS.barEntree, type: 'facilities', size: 'tall', caption: { fr: 'Entrée du bar', en: 'Bar entrance' } },
  { src: PHOTOS.jardinTables, type: 'exteriors', size: 'wide', caption: { fr: 'Réception dans le jardin', en: 'Garden reception' } },
  { src: PHOTOS.annSalle, type: 'interiors', caption: { fr: 'Coin repas — St Ann', en: 'Dining area — St Ann' } },
  { src: PHOTOS.raphTv, type: 'interiors', caption: { fr: 'Salon TV — St Raphael', en: 'TV lounge — St Raphael' } },
  { src: PHOTOS.terrasseBuffet, type: 'facilities', caption: { fr: 'Terrasse dressée', en: 'Terrace set for guests' } },
  { src: PHOTOS.raphSalon, type: 'interiors', caption: { fr: 'Salon — St Raphael', en: 'Lounge — St Raphael' } },
  { src: PHOTOS.portail, type: 'exteriors', caption: { fr: 'Le portail', en: 'The gate' } },
  { src: PHOTOS.balcon, type: 'exteriors', size: 'tall', caption: { fr: 'Galerie couverte', en: 'Covered gallery' } },
  { src: PHOTOS.raphFauteuil, type: 'interiors', size: 'tall', caption: { fr: 'Coin détente — St Raphael', en: 'Relaxing corner — St Raphael' } },
]

// Carrousel « Un aperçu » de l'accueil : photos absentes du diaporama et du bloc de présentation
export const GLIMPSE = [
  PHOTOS.jardinHaut,
  PHOTOS.raphChambre,
  PHOTOS.terrasseHaut,
  PHOTOS.gabrielChambre,
  PHOTOS.barCave,
  PHOTOS.josephChambre,
  PHOTOS.buffet,
  PHOTOS.annCuir,
]

// Vidéos (sans son, encodées pour le web). orientation : paysage | portrait
export const VIDEOS = [
  {
    src: videoVisite, poster: posterVisite, orientation: 'landscape',
    title: { fr: 'La terrasse et le jardin', en: 'The terrace and garden' },
  },
  {
    src: videoJardin, poster: posterJardin, orientation: 'landscape',
    title: { fr: 'Le jardin', en: 'The garden' },
  },
  {
    src: videoRaphSalon, poster: posterRaphSalon, orientation: 'portrait',
    title: { fr: 'Appartement St Raphael — salon', en: 'St Raphael apartment — lounge' },
  },
  {
    src: videoRaphCuisine, poster: posterRaphCuisine, orientation: 'landscape',
    title: { fr: 'Appartement St Raphael — cuisine', en: 'St Raphael apartment — kitchen' },
  },
]
