// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  modules: ['@tresjs/nuxt'],
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  vite: {
    optimizeDeps: {
      include: ['@tresjs/cientos', 'three']
    }
  },
  runtimeConfig: {
    authPassword: process.env.CALENDRIER_PASSWORD || 'noel2026',
    public: {
      demoMode: process.env.CALENDRIER_DEMO === 'true',
      siteName: 'Calendrier de l\'Avent'
    }
  },
  app: {
    head: {
      title: 'Calendrier de l\'Avent',
      htmlAttrs: { lang: 'fr' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'robots', content: 'noindex, nofollow' },
        {
          name: 'description',
          content: 'Notre calendrier de l\'Avent — 25 surprises à ouvrir ensemble.'
        }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Manrope:wght@400;500;600&display=swap'
        }
      ]
    }
  }
})
