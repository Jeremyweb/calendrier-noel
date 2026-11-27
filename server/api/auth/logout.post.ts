export default defineEventHandler((event) => {
  deleteCookie(event, 'calendrier_auth', { path: '/' })
  return { ok: true }
})
