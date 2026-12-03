import { SITE } from './site'

const { checkIn, checkOut, freeCancellationHours: h } = SITE.policies

// Documents légaux — MODÈLES à faire valider par le conseil juridique de l'hôtel.
// Les mentions entre crochets [ ] sont à compléter.
export const LEGAL_UPDATED = '2026-11-24'

export const LEGAL_DOCS = [
  {
    key: 'legal-notice',
    title: { en: 'Legal notice', fr: 'Mentions légales' },
    sections: [
      {
        h: { en: 'Publisher', fr: 'Éditeur du site' },
        p: {
          en: `${SITE.name} — ${SITE.address}. Phone: ${SITE.phones[0]}. Email: ${SITE.email}. Trade register (RCCM): [to be completed]. Taxpayer number (NIU): [to be completed]. Publication director: [name, position].`,
          fr: `${SITE.name} — ${SITE.address}. Téléphone : ${SITE.phones[0]}. Email : ${SITE.email}. RCCM : [à compléter]. NIU : [à compléter]. Directeur de la publication : [nom, fonction].`,
        },
      },
      {
        h: { en: 'Design and development', fr: 'Conception et réalisation' },
        p: {
          en: 'COMPULEC — Biyem-Assi, Yaoundé, Cameroon.',
          fr: 'COMPULEC — Biyem-Assi, Yaoundé, Cameroun.',
        },
      },
      {
        h: { en: 'Hosting', fr: 'Hébergement' },
        p: { en: '[Hosting provider name and address]', fr: '[Nom et adresse de l’hébergeur]' },
      },
      {
        h: { en: 'Intellectual property', fr: 'Propriété intellectuelle' },
        p: {
          en: `All content on this site (texts, photos, logo) belongs to ${SITE.name} or is used with permission. Any reproduction without prior written consent is prohibited.`,
          fr: `L’ensemble des contenus de ce site (textes, photos, logo) appartient à ${SITE.name} ou est utilisé avec autorisation. Toute reproduction sans accord écrit préalable est interdite.`,
        },
      },
    ],
  },
  {
    key: 'terms',
    title: { en: 'Terms & Conditions of sale', fr: 'Conditions générales de vente' },
    sections: [
      {
        h: { en: '1. Purpose', fr: '1. Objet' },
        p: {
          en: `These terms govern reservations made with ${SITE.name} through this website, by phone, WhatsApp or at the reception. Sending a reservation request implies full acceptance of these terms.`,
          fr: `Les présentes conditions régissent les réservations effectuées auprès de ${SITE.name} via ce site, par téléphone, WhatsApp ou à la réception. L’envoi d’une demande de réservation vaut acceptation pleine et entière de ces conditions.`,
        },
      },
      {
        h: { en: '2. Reservation', fr: '2. Réservation' },
        p: {
          en: 'A request sent from the website is confirmed by our team within 24 hours by email or WhatsApp. The reservation is only guaranteed once this confirmation has been received.',
          fr: 'Une demande envoyée depuis le site est confirmée par notre équipe sous 24 heures par email ou WhatsApp. La réservation n’est garantie qu’à réception de cette confirmation.',
        },
      },
      {
        h: { en: '3. Prices', fr: '3. Prix' },
        p: {
          en: `Prices are shown in CFA francs (${SITE.currency}) per night and per accommodation. Potable water, television and secure parking are included; any additional service agreed with the reception is charged separately. The price confirmed at the time of booking is guaranteed.`,
          fr: `Les prix sont indiqués en francs CFA (${SITE.currency}) par nuit et par hébergement. L’eau potable, la télévision et le parking sécurisé sont inclus ; tout service supplémentaire convenu avec la réception est facturé en sus. Le prix confirmé au moment de la réservation est garanti.`,
        },
      },
      {
        h: { en: '4. Payment', fr: '4. Paiement' },
        p: {
          en: 'The stay is paid on arrival in cash, MTN Mobile Money, Orange Money or by bank transfer. A deposit may be requested for long stays or peak periods.',
          fr: 'Le séjour est réglé à l’arrivée en espèces, par MTN Mobile Money, Orange Money ou par virement. Un acompte peut être demandé pour les longs séjours ou les périodes de forte affluence.',
        },
      },
      {
        h: { en: '5. Arrival and departure', fr: '5. Arrivée et départ' },
        p: {
          en: `Check-in from ${checkIn}, check-out before ${checkOut}. A valid ID is required for each adult guest. A late check-out may be charged.`,
          fr: `Arrivée à partir de ${checkIn}, départ avant ${checkOut}. Une pièce d’identité valide est demandée pour chaque adulte. Un départ tardif peut être facturé.`,
        },
      },
      {
        h: { en: '6. Cancellation', fr: '6. Annulation' },
        p: {
          en: 'Cancellations and no-shows are governed by our cancellation policy, available on this site.',
          fr: 'Les annulations et non-présentations sont régies par notre politique d’annulation, consultable sur ce site.',
        },
      },
      {
        h: { en: '7. House rules', fr: '7. Règlement intérieur' },
        p: {
          en: 'All accommodations are non-smoking; pets are not allowed. Any damage caused during the stay will be charged to the guest.',
          fr: 'Tous les hébergements sont non-fumeurs ; les animaux ne sont pas acceptés. Toute dégradation causée pendant le séjour sera facturée au client.',
        },
      },
      {
        h: { en: '8. Disputes', fr: '8. Litiges' },
        p: {
          en: 'These terms are governed by Cameroonian law. In the event of a dispute, an amicable solution will be sought first; failing that, the courts of Yaoundé shall have jurisdiction.',
          fr: 'Les présentes conditions sont soumises au droit camerounais. En cas de litige, une solution amiable sera recherchée en priorité ; à défaut, les tribunaux de Yaoundé seront compétents.',
        },
      },
    ],
  },
  {
    key: 'cancellation',
    title: { en: 'Cancellation policy', fr: 'Politique d’annulation' },
    sections: [
      {
        h: { en: 'Free cancellation', fr: 'Annulation gratuite' },
        p: {
          en: `You can cancel free of charge up to ${h} hours before your arrival date.`,
          fr: `Vous pouvez annuler sans frais jusqu’à ${h} heures avant la date d’arrivée.`,
        },
      },
      {
        h: { en: 'Late cancellation', fr: 'Annulation tardive' },
        p: {
          en: `Less than ${h} hours before arrival, the first night may be charged.`,
          fr: `À moins de ${h} heures de l’arrivée, la première nuit peut être facturée.`,
        },
      },
      {
        h: { en: 'No-show', fr: 'Non-présentation' },
        p: {
          en: 'If you do not arrive by 11 pm on the day of arrival without informing us, the reservation may be cancelled and the first night charged.',
          fr: 'Si vous ne vous présentez pas avant 23 h le jour de l’arrivée sans nous prévenir, la réservation peut être annulée et la première nuit facturée.',
        },
      },
      {
        h: { en: 'Changes', fr: 'Modifications' },
        p: {
          en: `Changes (dates, accommodation, number of guests) are possible up to ${h} hours before arrival, subject to availability. The new price then applies.`,
          fr: `Les modifications (dates, hébergement, nombre de personnes) sont possibles jusqu’à ${h} heures avant l’arrivée, sous réserve de disponibilité. Le nouveau prix s’applique alors.`,
        },
      },
    ],
  },
  {
    key: 'privacy',
    title: { en: 'Privacy policy', fr: 'Politique de confidentialité' },
    sections: [
      {
        h: { en: 'Data collected', fr: 'Données collectées' },
        p: {
          en: 'When you book or contact us, we collect your name, email, phone number, country and the details of your stay.',
          fr: 'Lorsque vous réservez ou nous contactez, nous collectons vos nom, email, téléphone, pays et les informations de votre séjour.',
        },
      },
      {
        h: { en: 'Purpose', fr: 'Finalité' },
        p: {
          en: 'This data is only used to manage your reservation, contact you about your stay and meet our legal obligations (traveller registration).',
          fr: 'Ces données servent uniquement à gérer votre réservation, vous contacter au sujet de votre séjour et respecter nos obligations légales (fiche de police).',
        },
      },
      {
        h: { en: 'Sharing', fr: 'Partage' },
        p: {
          en: 'Your data is never sold. It is only accessible to authorised staff and, where required, to the competent authorities.',
          fr: 'Vos données ne sont jamais vendues. Elles ne sont accessibles qu’au personnel habilité et, si la loi l’exige, aux autorités compétentes.',
        },
      },
      {
        h: { en: 'Retention', fr: 'Conservation' },
        p: {
          en: 'Data is kept for as long as necessary to manage your stay and for the period required by law.',
          fr: 'Les données sont conservées le temps nécessaire à la gestion de votre séjour et pendant la durée imposée par la loi.',
        },
      },
      {
        h: { en: 'Your rights', fr: 'Vos droits' },
        p: {
          en: `You can ask to access, correct or delete your data at any time by writing to ${SITE.email}.`,
          fr: `Vous pouvez demander l’accès, la rectification ou la suppression de vos données à tout moment en écrivant à ${SITE.email}.`,
        },
      },
    ],
  },
]

export const getLegalDoc = (key) => LEGAL_DOCS.find((d) => d.key === key)
