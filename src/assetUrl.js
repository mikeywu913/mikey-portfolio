// Public files need the same deployment prefix as Vite's generated assets.
// Leave external videos, music profiles, data URLs and fragment links intact.
export function assetUrl(path) {
  if (!path || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(path)) return path
  const base = location.protocol === 'file:' ? './public/' : import.meta.env.BASE_URL
  return `${base}${path.replace(/^\/+/, '')}`
}
