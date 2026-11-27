<script setup lang="ts">
import type { AdventDay } from '~/data/days'

const props = defineProps<{
  day: AdventDay
}>()

const emit = defineEmits<{
  close: []
}>()

const accentMap: Record<AdventDay['accent'], string> = {
  forest: 'linear-gradient(145deg, #2f4a3c, #1a2e24)',
  burgundy: 'linear-gradient(145deg, #6b2e3a, #3a1820)',
  gold: 'linear-gradient(145deg, #8a7350, #4a3c28)',
  ivory: 'linear-gradient(145deg, #cbbba6, #7a6e5e)'
}

const hasMedia = computed(() => Boolean(props.day.video || props.day.image))
const voucherRevealed = ref(false)
const voucherBusy = ref(false)
const { canShareFiles, downloadVoucher, shareVoucher } = useVoucherCard()

watch(
  () => props.day.day,
  () => {
    voucherRevealed.value = false
  }
)

function revealVoucher() {
  voucherRevealed.value = true
}

async function onDownloadVoucher() {
  if (voucherBusy.value) return
  voucherBusy.value = true
  try {
    await downloadVoucher(props.day)
  } finally {
    voucherBusy.value = false
  }
}

async function onShareVoucher() {
  if (voucherBusy.value) return
  voucherBusy.value = true
  try {
    await shareVoucher(props.day)
  } finally {
    voucherBusy.value = false
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="modal" role="dialog" aria-modal="true" @click.self="emit('close')">
    <article class="modal__panel">
      <button class="modal__close" type="button" aria-label="Fermer" @click="emit('close')">
        ×
      </button>

      <div
        class="modal__visual"
        :class="{ 'modal__visual--media': hasMedia }"
        :style="hasMedia ? undefined : { background: accentMap[day.accent] }"
      >
        <video
          v-if="day.video"
          class="modal__media"
          :src="day.video"
          controls
          playsinline
          preload="metadata"
        />
        <img
          v-else-if="day.image"
          class="modal__media"
          :src="day.image"
          :alt="`Souvenir — case ${day.day}`"
          :style="{ objectPosition: day.imagePosition || 'center center' }"
        >
        <template v-else>
          <span class="modal__day">{{ day.day }}</span>
        </template>
        <span class="modal__badge">{{ day.day }}</span>
      </div>

      <div class="modal__body">
        <p class="modal__kicker">Case {{ day.day }}</p>
        <h2 class="modal__title">{{ day.title }}</h2>
        <p class="modal__text">{{ day.text }}</p>

        <div v-if="day.voucher" class="modal__voucher">
          <button
            v-if="!voucherRevealed"
            class="modal__discover"
            type="button"
            @click="revealVoucher"
          >
            Bon pour
          </button>
          <div v-else class="modal__voucher-done">
            <p class="modal__voucher-reveal" role="status">
              {{ day.voucher }}
            </p>
            <div class="modal__voucher-actions">
              <button
                class="modal__voucher-action"
                type="button"
                :disabled="voucherBusy"
                @click="onDownloadVoucher"
              >
                Télécharger
              </button>
              <button
                v-if="canShareFiles"
                class="modal__voucher-action modal__voucher-action--ghost"
                type="button"
                :disabled="voucherBusy"
                @click="onShareVoucher"
              >
                Partager
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  padding: 0.75rem;
  background: rgba(8, 10, 9, 0.72);
  backdrop-filter: blur(6px);
  animation: fade-in 0.25s ease;
}

.modal__panel {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(480px, calc(100vw - 1.5rem));
  max-height: min(96dvh, 980px);
  overflow: auto;
  border: 1px solid rgba(196, 165, 116, 0.3);
  background: #1c2420;
  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.45);
  animation: rise 0.35s ease;
}

.modal__close {
  position: absolute;
  top: 0.55rem;
  right: 0.7rem;
  z-index: 2;
  width: 2.2rem;
  height: 2.2rem;
  border: 0;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.45);
  color: var(--ivory);
  font-size: 1.4rem;
  line-height: 1;
  cursor: pointer;
}

.modal__visual {
  flex: 0 0 auto;
  height: 180px;
  display: grid;
  place-items: center;
  position: relative;
  overflow: hidden;
  background: #120e10;
}

.modal__visual--media {
  /* ~3:4, grande hauteur : cover adapté aux photos téléphone */
  width: 100%;
  height: min(72dvh, 640px);
  min-height: 400px;
}

.modal__media {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center center;
  background: #0c0a0b;
}

video.modal__media {
  object-fit: contain;
  background: #000;
}

.modal__day {
  font-family: var(--font-display);
  font-size: 4.5rem;
  color: rgba(243, 235, 224, 0.92);
  text-shadow: 0 8px 30px rgba(0, 0, 0, 0.35);
}

.modal__badge {
  position: absolute;
  left: 0.75rem;
  bottom: 0.65rem;
  z-index: 1;
  min-width: 1.8rem;
  padding: 0.2rem 0.45rem;
  border: 1px solid rgba(196, 165, 116, 0.45);
  background: rgba(8, 10, 9, 0.55);
  color: var(--gold-bright);
  font-family: var(--font-display);
  font-size: 0.95rem;
  line-height: 1;
  text-align: center;
  backdrop-filter: blur(4px);
}

.modal__body {
  flex: 0 0 auto;
  padding: 1.4rem 1.4rem 1.6rem;
}

.modal__kicker {
  margin: 0;
  font-size: 0.72rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--gold);
}

.modal__title {
  margin: 0.4rem 0 0;
  font-family: var(--font-display);
  font-weight: 400;
  font-size: 1.85rem;
  line-height: 1.15;
}

.modal__text {
  margin: 0.85rem 0 0;
  color: var(--ivory-dim);
  line-height: 1.55;
  font-size: 0.98rem;
  white-space: pre-line;
}

.modal__voucher {
  margin-top: 1.35rem;
  padding-top: 1.1rem;
  border-top: 1px solid rgba(243, 235, 224, 0.12);
}

.modal__discover {
  width: 100%;
  padding: 0.95rem 1rem;
  border: 1px solid rgba(196, 165, 116, 0.65);
  background:
    linear-gradient(135deg, rgba(196, 165, 116, 0.22), rgba(107, 46, 58, 0.28));
  color: var(--ivory);
  font-family: var(--font-display);
  font-size: 1.25rem;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.15s ease;
}

.modal__discover:hover {
  border-color: rgba(224, 196, 138, 0.9);
  background:
    linear-gradient(135deg, rgba(196, 165, 116, 0.32), rgba(107, 46, 58, 0.38));
}

.modal__discover:active {
  transform: scale(0.985);
}

.modal__voucher-done {
  display: grid;
  gap: 0.75rem;
  animation: unveil 0.45s ease;
}

.modal__voucher-reveal {
  margin: 0;
  padding: 0.95rem 1rem;
  border: 1px solid rgba(196, 165, 116, 0.55);
  background:
    linear-gradient(135deg, rgba(196, 165, 116, 0.18), rgba(107, 46, 58, 0.25));
  color: var(--ivory);
  font-family: var(--font-display);
  font-size: 1.25rem;
  letter-spacing: 0.02em;
  text-align: center;
}

.modal__voucher-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.modal__voucher-action {
  flex: 1 1 140px;
  padding: 0.7rem 0.9rem;
  border: 1px solid rgba(196, 165, 116, 0.55);
  background: rgba(196, 165, 116, 0.16);
  color: var(--ivory);
  font-size: 0.88rem;
  letter-spacing: 0.04em;
  cursor: pointer;
}

.modal__voucher-action--ghost {
  background: transparent;
}

.modal__voucher-action:disabled {
  opacity: 0.55;
  cursor: wait;
}

.modal__voucher-action:hover:not(:disabled) {
  border-color: rgba(224, 196, 138, 0.85);
}

@keyframes unveil {
  from {
    opacity: 0;
    filter: blur(6px);
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    filter: blur(0);
    transform: translateY(0);
  }
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}
</style>
