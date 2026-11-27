<script setup lang="ts">
const { login, loading, error } = useAuth()
const password = ref('')

async function onSubmit() {
  if (!password.value) return
  await login(password.value)
}
</script>

<template>
  <section class="gate">
    <div class="gate__card">
      <p class="gate__eyebrow">Décembre</p>
      <h1 class="gate__title">Calendrier de l’Avent</h1>
      <p class="gate__sub">
        25 petites portes. Un secret partagé.
      </p>
      <form class="gate__form" @submit.prevent="onSubmit">
        <label class="gate__label" for="pwd">Mot de passe</label>
        <input
          id="pwd"
          v-model="password"
          class="gate__input"
          type="password"
          autocomplete="current-password"
          placeholder="••••••••"
          required
        >
        <p v-if="error" class="gate__error">{{ error }}</p>
        <button class="gate__btn" type="submit" :disabled="loading">
          {{ loading ? 'Ouverture…' : 'Entrer' }}
        </button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.gate {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 1.5rem;
}

.gate__card {
  width: min(420px, 100%);
  padding: 2.5rem 2rem;
  border: 1px solid rgba(196, 165, 116, 0.28);
  background:
    linear-gradient(160deg, rgba(36, 48, 43, 0.92), rgba(26, 22, 22, 0.94));
  box-shadow: 0 30px 80px var(--shadow);
  text-align: center;
}

.gate__eyebrow {
  margin: 0;
  font-size: 0.75rem;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: var(--gold);
}

.gate__title {
  margin: 0.75rem 0 0;
  font-family: var(--font-display);
  font-weight: 400;
  font-size: clamp(2.2rem, 6vw, 3rem);
  line-height: 1.1;
  color: var(--ivory);
}

.gate__sub {
  margin: 0.85rem 0 0;
  color: var(--ivory-dim);
  font-size: 0.95rem;
  line-height: 1.5;
}

.gate__form {
  margin-top: 2rem;
  display: grid;
  gap: 0.65rem;
  text-align: left;
}

.gate__label {
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--gold);
}

.gate__input {
  width: 100%;
  padding: 0.85rem 1rem;
  border: 1px solid rgba(243, 235, 224, 0.18);
  background: rgba(0, 0, 0, 0.25);
  color: var(--ivory);
  font-size: 1rem;
  outline: none;
}

.gate__input:focus {
  border-color: var(--gold);
}

.gate__error {
  margin: 0;
  color: #e8a0a8;
  font-size: 0.85rem;
}

.gate__btn {
  margin-top: 0.4rem;
  padding: 0.9rem 1rem;
  border: 0;
  background: linear-gradient(135deg, var(--burgundy-soft), var(--burgundy));
  color: var(--ivory);
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: transform 0.2s ease, filter 0.2s ease;
}

.gate__btn:hover:not(:disabled) {
  filter: brightness(1.08);
  transform: translateY(-1px);
}

.gate__btn:disabled {
  opacity: 0.7;
  cursor: wait;
}
</style>
