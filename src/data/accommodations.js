import { PHOTOS } from "./images";
import { VIDEOS } from "./content";

// St. Michael's Square : 2 appartements (St Ann, St Raphael), 2 studios (St Rita, St Gabriel) et 1 chambre (St Joseph)
export const CATEGORIES = [
  {
    key: "apartments",
    number: "01",
    image: PHOTOS.annSalon, // accueil
    hero: PHOTOS.raphSalon2, // en-tête de la page Appartements
    units: 2,
    title: { en: "Apartments", fr: "Appartements" },
    // Résumé combiné des descriptions (page d’accueil : sans prix ni détails)
    summary: {
      en: "St. Ann and St. Raphael: furnished, air-conditioned apartments. St. Ann, our most spacious, offers two sitting areas with leather sofas and a dining room for six; St. Raphael, bright and welcoming, has a lounge with Canal+, a fitted kitchen and a bedroom with a double bed. TV, potable water and secure parking.",
      fr: "St. Ann et St. Raphael : appartements meublés et climatisés. St. Ann, notre plus spacieux, offre deux espaces salon avec canapés en cuir et une salle à manger pour six ; St. Raphael, lumineux et chaleureux, dispose d’un salon avec Canal+, d’une cuisine équipée et d’une chambre avec lit double. Télévision, eau potable et parking sécurisé.",
    },
    short: {
      en: "Three furnished apartments with lounge, dining area and kitchen — ideal for families and longer stays.",
      fr: "Trois appartements meublés avec salon, salle à manger et cuisine — idéals pour les familles et les longs séjours.",
    },
  },
  {
    key: "studios",
    number: "02",
    image: PHOTOS.ritaChambre, // accueil
    hero: PHOTOS.ritaClim, // en-tête de la page Studios
    units: 2,
    title: { en: "Studios", fr: "Studios" },
    // Résumé combiné des descriptions (page d’accueil : sans prix ni détails)
    summary: {
      en: "St. Rita and St. Gabriel: comfortable studios with a large double bed. St. Rita is quiet and air-conditioned, with a padded headboard; St. Gabriel is bright, with its blue and gold headboard. TV, potable water and secure parking.",
      fr: "St. Rita et St. Gabriel : studios confortables avec grand lit double. St. Rita est calme et climatisé, avec une tête de lit capitonnée ; St. Gabriel est lumineux, avec sa tête de lit bleu et or. Télévision, eau potable et parking sécurisé.",
    },
    short: {
      en: "Two comfortable studios with a large double bed, TV and potable water — perfect for a short or medium stay.",
      fr: "Deux studios confortables avec grand lit double, télévision et eau potable — parfaits pour un court ou moyen séjour.",
    },
  },
  {
    key: "rooms",
    number: "03",
    image: PHOTOS.josephChambre, // accueil
    hero: PHOTOS.josephChambre, // en-tête de la page Chambres
    units: 1,
    title: { en: "Room", fr: "Chambre" },
    // Résumé combiné des descriptions (page d’accueil : sans prix ni détails)
    summary: {
      en: "St. Joseph: simple, well-kept room with a double bed, ideal for a short stay. TV, potable water and secure parking.",
      fr: "St. Joseph : chambre simple et soignée avec lit double, idéale pour un court séjour. Télévision, eau potable et parking sécurisé.",
    },
    short: {
      en: "A simple, well-kept room with a double bed, TV and potable water — our best price for a short stay.",
      fr: "Une chambre simple et soignée avec lit double, télévision et eau potable — notre meilleur prix pour un court séjour.",
    },
  },
];

const amenities = (extra = {}) => ({
  surface: "—",
  occupancy: 2,
  bed: { en: "Double bed", fr: "Lit double" },
  drinkingWater: true,
  parking: true,
  balcony: false,
  aircon: false,
  tv: true,
  kitchen: false,
  ...extra,
});

// Même contenu que le backend (commande `flask seed-real`) : sert pour la traduction anglaise
// et de secours si l'API est injoignable. Le slug = code backend en minuscules.
export const ACCOMMODATIONS = [
  {
    slug: "st-ann",
    category: "apartments",
    patron: "St. Michael’s GUEST HOME",
    name: { en: "St. Ann Apartment", fr: "Appartement St. Ann" },
    price: 100000,
    images: [PHOTOS.annSalon2, PHOTOS.annSalle2, PHOTOS.annCuir, PHOTOS.annSalon, PHOTOS.annSalle],
    description: {
      en: "Our most spacious apartment. A large lounge with leather sofas, a second sitting area, a dining room for six, decorated ceilings and chandeliers. Air conditioning, TV, potable water and secure parking.",
      fr: "Notre appartement le plus spacieux. Grand salon avec canapés en cuir, second espace salon, salle à manger pour six personnes, plafonds décorés et lustres. Climatisation, télévision, eau potable et parking sécurisé.",
    },
    amenities: amenities({ occupancy: 4, aircon: true, kitchen: true }),
  },
  {
    slug: "st-raphael",
    category: "apartments",
    patron: "St. Michael’s GUEST HOME",
    name: { en: "St. Raphael Apartment", fr: "Appartement St. Raphael" },
    price: 50000,
    images: [PHOTOS.raphSalon2, PHOTOS.raphChambre, PHOTOS.raphCuisine, PHOTOS.raphTv, PHOTOS.raphSalonPortrait, PHOTOS.raphSalon, PHOTOS.raphFauteuil],
    videos: VIDEOS.filter((v) => v.title.fr.startsWith("Appartement St Raphael")),
    description: {
      en: "A bright, welcoming air-conditioned apartment: lounge with TV (Canal+), dining area, fitted kitchen (gas cooker, microwave, fridge, kettle, tableware) and a bedroom with a double bed. Potable water and secure parking.",
      fr: "Appartement lumineux, chaleureux et climatisé : salon avec télévision (Canal+), coin salle à manger, cuisine équipée (gazinière, micro-ondes, réfrigérateur, bouilloire, vaisselle) et chambre avec lit double. Eau potable et parking sécurisé.",
    },
    amenities: amenities({ occupancy: 4, kitchen: true, aircon: true }),
  },
  {
    slug: "st-rita",
    category: "studios",
    patron: "St. Michael’s GUEST HOME",
    name: { en: "St. Rita Studio", fr: "Studio St. Rita" },
    price: 35000,
    images: [PHOTOS.ritaChambre, PHOTOS.ritaClim, PHOTOS.ritaTete, PHOTOS.ritaLit, PHOTOS.balcon, PHOTOS.jardinHaut],
    description: {
      en: "A comfortable, quiet air-conditioned studio with a large double bed and padded headboard. TV, Potable water and secure parking.",
      fr: "Studio confortable et calme, climatisé, avec grand lit double et tête de lit capitonnée. Télévision, Eau potable et parking sécurisé.",
    },
    amenities: amenities({ aircon: true }),
  },
  {
    slug: "st-gabriel",
    category: "studios",
    patron: "St. Michael’s GUEST HOME",
    name: { en: "St. Gabriel Studio", fr: "Studio St. Gabriel" },
    price: 35000,
    images: [PHOTOS.gabrielChambre, PHOTOS.gabrielTete, PHOTOS.gabrielLit, PHOTOS.terrasseJardin, PHOTOS.jardinTerrasse],
    description: {
      en: "A bright, comfortable studio with a large double bed and a blue and gold headboard. TV, Potable water and secure parking.",
      fr: "Studio lumineux et confortable avec grand lit double à tête de lit bleu et or. Télévision, Eau potable et parking sécurisé.",
    },
    amenities: amenities(),
  },
  {
    slug: "st-joseph",
    category: "rooms",
    patron: "St. Michael’s GUEST HOME",
    name: { en: "St. Joseph Room", fr: "Chambre St. Joseph" },
    price: 20000,
    images: [PHOTOS.josephChambre],
    description: {
      en: "A simple, well-kept room with a double bed, ideal for a short stay at a small price. TV, Potable water and secure parking.",
      fr: "Chambre simple et soignée avec lit double, idéale pour un court séjour à petit prix. Télévision, Eau potable et parking sécurisé.",
    },
    amenities: amenities(),
  },
];

export const getCategory = (key) => CATEGORIES.find((c) => c.key === key);
export const getAccommodation = (slug) =>
  ACCOMMODATIONS.find((a) => a.slug === slug);
export const byCategory = (key) =>
  ACCOMMODATIONS.filter((a) => a.category === key);
export const minPrice = (key) =>
  Math.min(...byCategory(key).map((a) => a.price));
