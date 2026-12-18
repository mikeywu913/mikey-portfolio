import { photographyCatalog } from './photographyCatalog.js'

const pool = [
  'the-road-and-beyond', 'river-view', 'borobudur-temple', 'the-boat',
  'city-view-kl', 'among-the-mountains', 'the-afternoon', 'city-in-the-rain',
  'peak-view', 'new-year-lantern', 'in-the-mountain', 'guangxi-old-street',
].map(slug => photographyCatalog.find(photo => photo.id === 'photo-' + slug))

// Calendar days in the visitor's time zone, independent of daylight saving time.
export function dailyReel(date = new Date()) {
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const day = (today - Date.UTC(2026, 11, 18)) / 86400000
  return [0, 3, 7].map(offset => pool[((day + offset) % pool.length + pool.length) % pool.length])
}
