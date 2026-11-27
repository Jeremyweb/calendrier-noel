export type ParisParts = {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

/** Lit date/heure courante en Europe/Paris. */
export function getParisParts(now: Date = new Date()): ParisParts {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(now)

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find(p => p.type === type)?.value)

  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute')
  }
}

/**
 * Année du calendrier de l’Avent :
 * - nov → déc de l’année en cours
 * - jan → oct → calendrier de l’année précédente (relecture)
 */
export function getAdventYear(now: Date = new Date()): number {
  const { year, month } = getParisParts(now)
  return month >= 11 ? year : year - 1
}

/**
 * Numéro de la case « du jour » (1–25) en décembre, sinon null.
 * Sert au léger halo pour la trouver facilement.
 */
export function getTodaysAdventDay(now: Date = new Date()): number | null {
  const paris = getParisParts(now)
  const adventYear = getAdventYear(now)

  if (paris.year !== adventYear || paris.month !== 12) return null
  if (paris.day < 1 || paris.day > 25) return null
  return paris.day
}

/**
 * Une case N s’ouvre le N décembre à 00:01 (Paris).
 * Après le 25, toutes restent ouvertes pour « revoir ».
 */
export function isDayTimeUnlocked(
  day: number,
  now: Date = new Date(),
  demo = false
): boolean {
  if (demo) return true
  if (day < 1 || day > 25) return false

  const paris = getParisParts(now)
  const adventYear = getAdventYear(now)

  // Avant le 1er déc de l’année d’avent
  if (paris.year < adventYear) return false
  if (paris.year === adventYear && paris.month < 12) return false

  // Après l’année d’avent → tout ouvert
  if (paris.year > adventYear) return true

  // Décembre de l’année d’avent
  if (paris.day > day) return true
  if (paris.day < day) return false

  // Jour J : ouverture à 00:01
  return paris.hour > 0 || paris.minute >= 1
}

export function useParisDate() {
  return {
    getParisParts,
    getAdventYear,
    getTodaysAdventDay,
    isDayTimeUnlocked
  }
}
