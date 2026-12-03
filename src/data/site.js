export const SITE = {
  name: "St. Michael's GUEST HOME",
  location: "Simbock, Yaoundé",
  phones: ["+237 682118969", "+237 620515318"],
  email: "reservations@stmichaelssquare.cm", // remplacé par l'e-mail saisi dans Paramètres (back-office)
  address: "Simbock, Yaoundé — Cameroon",
  mapsUrl: "https://maps.google.com/?q=Simbock+Yaounde",
  // Carte intégrée (page Contact) — aucune clé API nécessaire
  mapsEmbed:
    "https://maps.google.com/maps?q=Simbock%2C%20Yaound%C3%A9%2C%20Cameroun&z=14&output=embed",
  // Numéro WhatsApp au format international, sans + ni espaces
  whatsapp: "237682118996",
  socials: {
    whatsapp: "https://wa.me/237682118996",
    instagram: "https://instagram.com",
    x: "https://x.com",
    facebook: "https://facebook.com",
  },
  currency: "FCFA",
  // Règles affichées sur le site (Services, FAQ, CGV, récapitulatif de réservation) — à confirmer par l'hôtel
  policies: {
    checkIn: "14:00",
    checkOut: "12:00",
    freeCancellationHours: 48,
  },
};

export const whatsappLink = (text) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const formatPrice = (value) =>
  `${new Intl.NumberFormat("fr-FR").format(value).replace(/ | /g, " ")} ${SITE.currency}`;
