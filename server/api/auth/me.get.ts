export default defineEventHandler((event) => {
  const token = getCookie(event, 'calendrier_auth')
  return { ok: token === '1' }
})
