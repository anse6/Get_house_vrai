// Options payantes proposées lors de la réservation.
// Aucune pour l'instant : ajoutez-les ici quand l'établissement les propose (ex. petit-déjeuner, navette).
// unit : 'personNight' (par personne et par nuit) | 'night' (par nuit) | 'stay' (forfait par séjour)
// Exemple : { key: 'breakfast', unit: 'personNight', price: 5000, title: { en: 'Breakfast', fr: 'Petit-déjeuner' }, text: { en: '…', fr: '…' } }
export const EXTRAS = []

export const getExtra = (key) => EXTRAS.find((e) => e.key === key)
