// Tiempos transcurridos desde el lanzamiento (HH:MM:SS).
export const missionTimes = {
  launch: '000:00:00',
  landing: '102:45:40',
  firstStep: '109:24:15',
  docking: '128:03:00',
  splashdown: '195:18:35',
} as const;

export const flightEvents = [
  { clock: '002:44:16', title: 'departure', body: 'departureText' },
  { clock: '026:44:59', title: 'correction', body: 'correctionText' },
  { clock: '075:49:50', title: 'orbit', body: 'orbitText' },
] as const;

// Segundos desde el comienzo del fragmento de vídeo del descenso.
export const landingCues = [
  { at: 0, label: 'forty', detail: 'downFast' },
  { at: 4.5, label: 'thirty', detail: 'downFast' },
  { at: 12.56, label: 'twenty', detail: 'downSlow' },
  { at: 19.85, label: 'contact', detail: 'contactLight' },
  { at: 40.2, label: 'houston', detail: 'confirmed' },
] as const;

export const photoIds = [5878, 5903, 5940, 5949, 5951, 5952] as const;

export const sampleGrams = 21550;

export function sampleWeight(grams: number, language: string) {
  return `${(grams / 1000).toLocaleString(language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} kg`;
}
