export function useAuth() {
  const authenticated = useState('auth-ok', () => false)
  const checking = useState('auth-checking', () => true)
  const error = ref<string | null>(null)
  const loading = ref(false)

  async function refresh() {
    checking.value = true
    try {
      const res = await $fetch<{ ok: boolean }>('/api/auth/me')
      authenticated.value = res.ok
    } catch {
      authenticated.value = false
    } finally {
      checking.value = false
    }
  }

  async function login(password: string) {
    loading.value = true
    error.value = null
    try {
      await $fetch('/api/auth/login', {
        method: 'POST',
        body: { password }
      })
      authenticated.value = true
      return true
    } catch {
      error.value = 'Mot de passe incorrect'
      authenticated.value = false
      return false
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    authenticated.value = false
  }

  return {
    authenticated,
    checking,
    error,
    loading,
    refresh,
    login,
    logout
  }
}
