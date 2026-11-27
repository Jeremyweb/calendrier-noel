import { ADVENT_DAYS, type AdventDay } from '~/data/days'

const STORAGE_KEY = 'calendrier-avant-opened'

export function useAdventCalendar() {
  const config = useRuntimeConfig()
  const route = useRoute()

  const opened = ref<number[]>([])
  const selectedDay = ref<AdventDay | null>(null)
  const toast = ref<string | null>(null)
  let toastTimer: ReturnType<typeof setTimeout> | null = null

  const demoMode = computed(() => {
    if (config.public.demoMode) return true
    return route.query.demo === '1' || route.query.demo === 'true'
  })

  const days = computed(() => ADVENT_DAYS)

  function loadOpened() {
    if (!import.meta.client) return
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      opened.value = raw ? (JSON.parse(raw) as number[]) : []
    } catch {
      opened.value = []
    }
  }

  function persistOpened() {
    if (!import.meta.client) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(opened.value))
  }

  function isOpened(day: number) {
    return opened.value.includes(day)
  }

  function isUnlocked(day: number) {
    return isDayTimeUnlocked(day, new Date(), demoMode.value)
  }

  function showToast(message: string) {
    toast.value = message
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      toast.value = null
    }, 3200)
  }

  const lockedMessages = [
    'Bien essayé… mais il faudra patienter un peu.',
    'Cette case n’est pas encore prête à s’ouvrir.',
    'Doucement — la magie a son propre rythme.',
    'Presque… reviens au bon jour.',
    'Patience, mon cœur. Le jour J arrive.'
  ]

  function tryOpen(day: number) {
    const entry = ADVENT_DAYS.find(d => d.day === day)
    if (!entry) return

    if (!isUnlocked(day)) {
      const msg = lockedMessages[day % lockedMessages.length]!
      showToast(msg)
      return
    }

    if (!isOpened(day)) {
      opened.value = [...opened.value, day].sort((a, b) => a - b)
      persistOpened()
    }

    selectedDay.value = entry
  }

  function reopen(day: number) {
    const entry = ADVENT_DAYS.find(d => d.day === day)
    if (!entry || !isOpened(day)) return
    selectedDay.value = entry
  }

  function closeModal() {
    selectedDay.value = null
  }

  /** Reset provisoire (dev / démo) : cases + localStorage */
  function resetAll() {
    opened.value = []
    selectedDay.value = null
    if (import.meta.client) localStorage.removeItem(STORAGE_KEY)
    showToast('Calendrier réinitialisé.')
  }

  onMounted(loadOpened)

  return {
    days,
    opened,
    selectedDay,
    toast,
    demoMode,
    isOpened,
    isUnlocked,
    tryOpen,
    reopen,
    closeModal,
    resetAll,
    showToast
  }
}
