<script setup lang="ts">
const { authenticated, checking, refresh } = useAuth();
const {
  opened,
  selectedDay,
  toast,
  demoMode,
  isUnlocked,
  tryOpen,
  closeModal,
  resetAll,
} = useAdventCalendar();

await refresh();
</script>

<template>
  <div>
    <div v-if="checking" class="loading">Chargement…</div>

    <PasswordGate v-else-if="!authenticated" />

    <main v-else class="page">
      <header class="header">
        <div>
          <p class="header__eyebrow">Noël</p>
          <h1 class="header__title">Calendrier de l’Avent</h1>
          <p class="header__intro">
            Ce calendrier a pour but de te dire merci, de se remémorer nos
            années ensemble, et de patienter un peu avant Noël — une case à la
            fois.
          </p>
        </div>
        <div class="header__actions">
          <p v-if="demoMode" class="header__demo">
            Mode démo — toutes les cases ouvertes
          </p>
          <button class="header__reset" type="button" @click="resetAll">
            Reset cases
          </button>
        </div>
      </header>

      <section class="stage" aria-label="Calendrier 3D">
        <AdventCalendar3D
          :opened="opened"
          :unlocked="isUnlocked"
          @select="tryOpen"
        />
      </section>
    </main>

    <DayModal v-if="selectedDay" :day="selectedDay" @close="closeModal" />
    <ToastMessage v-if="toast" :message="toast" />
  </div>
</template>

<style scoped>
.loading {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  color: var(--ivory-dim);
  font-family: var(--font-display);
  font-size: 1.4rem;
}

.page {
  min-height: 100dvh;
  max-width: 100vw;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.65rem;
  padding: 1rem 1rem 1.25rem;
  box-sizing: border-box;
  overflow-x: hidden;
}

.header {
  display: flex;
  flex-wrap: wrap;
  align-items: end;
  justify-content: space-between;
  gap: 0.75rem;
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
}

.header__eyebrow {
  margin: 0;
  font-size: 0.72rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--gold);
}

.header__title {
  margin: 0.35rem 0 0;
  font-family: var(--font-display);
  font-weight: 400;
  font-size: clamp(1.8rem, 4vw, 2.6rem);
  line-height: 1.1;
}

.header__intro {
  margin: 0.5rem 0 0;
  max-width: 32rem;
  color: var(--gold);
  font-size: 0.72rem;
  line-height: 1.45;
  letter-spacing: 0.02em;
}

.header__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.header__demo {
  margin: 0;
  padding: 0.35rem 0.7rem;
  border: 1px solid rgba(196, 165, 116, 0.4);
  color: var(--gold-bright);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
}

.header__reset {
  margin: 0;
  padding: 0.35rem 0.7rem;
  border: 1px dashed rgba(196, 165, 116, 0.55);
  background: transparent;
  color: var(--ivory-dim);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
  cursor: pointer;
}

.header__reset:hover {
  color: var(--gold-bright);
  border-color: rgba(196, 165, 116, 0.85);
}

.stage {
  width: 100%;
  max-width: min(1100px, 100%);
  height: min(64dvh, 720px);
  min-height: 380px;
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid rgba(196, 165, 116, 0.22);
  background: rgba(0, 0, 0, 0.2);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
  box-sizing: border-box;
}

.hint {
  margin: 0 auto;
  max-width: 1100px;
  width: 100%;
  text-align: center;
  color: var(--ivory-dim);
  font-size: 0.85rem;
}

@media (max-width: 640px) {
  .page {
    padding: 0.65rem 0.5rem 0.85rem;
  }

  .stage {
    width: 100%;
    max-width: 100%;
    height: min(58dvh, 520px);
    min-height: 300px;
  }

  .hint {
    font-size: 0.78rem;
    padding-inline: 0.25rem;
  }
}
</style>
