// Liste des pays (codes ISO 3166-1) ; les noms sont traduits par le navigateur (Intl.DisplayNames).
const CODES = (
  'CM NG GA CG CD TD CF GQ SN CI BF ML NE TG BJ GH GN LR SL GM GW CV MR MA DZ TN LY EG SD SS ET ER DJ SO KE UG TZ ' +
  'RW BI AO ZM ZW MW MZ MG MU SC KM NA BW ZA LS SZ ST FR BE CH LU DE IT ES PT GB IE NL AT DK SE NO FI IS PL CZ SK ' +
  'HU RO BG GR HR SI RS BA ME MK AL UA RU TR CY MT EE LV LT US CA MX BR AR CL CO PE VE EC BO PY UY CU HT DO JM TT ' +
  'CN JP KR IN PK BD LK VN TH MY SG ID PH AE SA QA KW BH OM JO LB IL IR IQ AU NZ'
).split(' ')

const PINNED = ['CM', 'FR', 'NG', 'GA', 'CG', 'TD', 'GB', 'US']

// Indicatifs téléphoniques internationaux (sans le « + »)
const DIAL = {
  CM: '237', NG: '234', GA: '241', CG: '242', CD: '243', TD: '235', CF: '236', GQ: '240', SN: '221', CI: '225',
  BF: '226', ML: '223', NE: '227', TG: '228', BJ: '229', GH: '233', GN: '224', LR: '231', SL: '232', GM: '220',
  GW: '245', CV: '238', MR: '222', MA: '212', DZ: '213', TN: '216', LY: '218', EG: '20', SD: '249', SS: '211',
  ET: '251', ER: '291', DJ: '253', SO: '252', KE: '254', UG: '256', TZ: '255', RW: '250', BI: '257', AO: '244',
  ZM: '260', ZW: '263', MW: '265', MZ: '258', MG: '261', MU: '230', SC: '248', KM: '269', NA: '264', BW: '267',
  ZA: '27', LS: '266', SZ: '268', ST: '239', FR: '33', BE: '32', CH: '41', LU: '352', DE: '49', IT: '39',
  ES: '34', PT: '351', GB: '44', IE: '353', NL: '31', AT: '43', DK: '45', SE: '46', NO: '47', FI: '358',
  IS: '354', PL: '48', CZ: '420', SK: '421', HU: '36', RO: '40', BG: '359', GR: '30', HR: '385', SI: '386',
  RS: '381', BA: '387', ME: '382', MK: '389', AL: '355', UA: '380', RU: '7', TR: '90', CY: '357', MT: '356',
  EE: '372', LV: '371', LT: '370', US: '1', CA: '1', MX: '52', BR: '55', AR: '54', CL: '56', CO: '57',
  PE: '51', VE: '58', EC: '593', BO: '591', PY: '595', UY: '598', CU: '53', HT: '509', DO: '1', JM: '1',
  TT: '1', CN: '86', JP: '81', KR: '82', IN: '91', PK: '92', BD: '880', LK: '94', VN: '84', TH: '66',
  MY: '60', SG: '65', ID: '62', PH: '63', AE: '971', SA: '966', QA: '974', KW: '965', BH: '973', OM: '968',
  JO: '962', LB: '961', IL: '972', IR: '98', IQ: '964', AU: '61', NZ: '64',
}

/** Indicatif d'un pays, ex. dialCode('CM') === '+237' (chaîne vide si inconnu). */
export const dialCode = (code) => (DIAL[code] ? `+${DIAL[code]}` : '')

/** Numéro complet : ajoute l'indicatif du pays sauf si le client l'a déjà saisi (+… ou 00…). */
export function fullPhone(phone, country) {
  const p = (phone || '').trim()
  if (!p || p.startsWith('+') || p.startsWith('00')) return p.replace(/^00/, '+')
  const dial = dialCode(country)
  return dial ? `${dial} ${p}` : p
}

export function countryOptions(lang) {
  let names
  try {
    names = new Intl.DisplayNames([lang], { type: 'region' })
  } catch {
    names = { of: (c) => c }
  }
  const toOption = (code) => ({ value: code, label: `${names.of(code) || code}${DIAL[code] ? ` (+${DIAL[code]})` : ''}` })
  const pinned = PINNED.map(toOption)
  const others = CODES.filter((c) => !PINNED.includes(c))
    .map(toOption)
    .sort((a, b) => a.label.localeCompare(b.label, lang))
  return [...pinned, ...others]
}

export function countryName(code, lang) {
  try {
    return new Intl.DisplayNames([lang], { type: 'region' }).of(code) || code
  } catch {
    return code
  }
}
