import { SITE } from './site'

const { checkIn, checkOut, freeCancellationHours: h } = SITE.policies

// Questions fréquentes (réponses à faire valider par l'hôtel)
export const FAQ = [
  {
    group: 'stay',
    q: { en: 'What are the check-in and check-out times?', fr: 'Quelles sont les heures d’arrivée et de départ ?' },
    a: {
      en: `Check-in is from ${checkIn} and check-out is before ${checkOut}. An early arrival or a late check-out can be arranged on request, subject to availability.`,
      fr: `L’arrivée se fait à partir de ${checkIn} et le départ avant ${checkOut}. Une arrivée anticipée ou un départ tardif peut être organisé sur demande, selon les disponibilités.`,
    },
  },
  {
    group: 'stay',
    q: { en: 'What documents do I need on arrival?', fr: 'Quels documents dois-je présenter à l’arrivée ?' },
    a: {
      en: 'A valid ID card or passport is required for every adult guest, as required by Cameroonian regulations.',
      fr: 'Une pièce d’identité ou un passeport valide est demandé pour chaque adulte, conformément à la réglementation camerounaise.',
    },
  },
  {
    group: 'payment',
    q: { en: 'Which payment methods do you accept?', fr: 'Quels moyens de paiement acceptez-vous ?' },
    a: {
      en: 'You pay on arrival in cash, MTN Mobile Money, Orange Money or by bank transfer. Online payment will be available soon.',
      fr: 'Vous réglez à l’arrivée en espèces, par MTN Mobile Money, Orange Money ou par virement. Le paiement en ligne sera bientôt disponible.',
    },
  },
  {
    group: 'payment',
    q: { en: 'Can I cancel or change my reservation?', fr: 'Puis-je annuler ou modifier ma réservation ?' },
    a: {
      en: `Yes. Cancellation is free up to ${h} hours before arrival. After that, the first night may be charged. To change your dates, contact us by phone or WhatsApp.`,
      fr: `Oui. L’annulation est gratuite jusqu’à ${h} heures avant l’arrivée. Au-delà, la première nuit peut être facturée. Pour changer vos dates, contactez-nous par téléphone ou WhatsApp.`,
    },
  },
  {
    group: 'payment',
    q: { en: 'When is my reservation confirmed?', fr: 'Quand ma réservation est-elle confirmée ?' },
    a: {
      en: 'Our team reviews every request and confirms it within 24 hours by email or WhatsApp.',
      fr: 'Notre équipe étudie chaque demande et la confirme sous 24 heures par email ou WhatsApp.',
    },
  },
  {
    group: 'services',
    q: { en: 'Is there parking and potable water?', fr: 'Y a-t-il un parking et de l’eau potable ?' },
    a: {
      en: 'Yes. Potable water and secure parking are included for all guests, and every apartment, studio and room has a TV.',
      fr: 'Oui. L’eau potable et le parking sécurisé sont inclus pour tous nos clients, et chaque appartement, studio et chambre dispose d’une télévision.',
    },
  },
  {
    group: 'stay',
    q: { en: 'Are children welcome?', fr: 'Les enfants sont-ils les bienvenus ?' },
    a: {
      en: 'Of course. Our two apartments, St Ann and St Raphael, with their lounge, dining area and kitchen, are ideal for families.',
      fr: 'Bien sûr. Nos deux appartements, St Ann et St Raphael, avec salon, salle à manger et cuisine, sont idéals pour les familles.',
    },
  },
  {
    group: 'stay',
    q: { en: 'What is the difference between an apartment, a studio and a room?', fr: 'Quelle différence entre un appartement, un studio et une chambre ?' },
    a: {
      en: 'Our apartments (St Ann at 100,000 F and St Raphael at 50,000 F per night) include a lounge, a dining area and a kitchen. Our studios (St Rita and St Gabriel at 35,000 F per night) offer a large double bed, TV and potable water. Our room (St Joseph at 20,000 F per night) is our best price for a short stay.',
      fr: 'Nos appartements (St Ann à 100 000 F et St Raphael à 50 000 F la nuit) comprennent un salon, une salle à manger et une cuisine. Nos studios (St Rita et St Gabriel à 35 000 F la nuit) offrent un grand lit double, la télévision et l’eau potable. Notre chambre (St Joseph à 20 000 F la nuit) est notre meilleur prix pour un court séjour.',
    },
  },
  {
    group: 'stay',
    q: { en: 'Is smoking allowed? Are pets accepted?', fr: 'Peut-on fumer ? Les animaux sont-ils acceptés ?' },
    a: {
      en: 'All our rooms, studios and apartments are non-smoking. Pets are not accepted.',
      fr: 'Tous nos hébergements (chambre, studios et appartements) sont non-fumeurs. Les animaux ne sont pas acceptés.',
    },
  },
]

export const FAQ_GROUPS = ['stay', 'payment', 'services']
