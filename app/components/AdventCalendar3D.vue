<script setup lang="ts">
const props = defineProps<{
  opened: number[];
  unlocked: (day: number) => boolean;
}>();

const emit = defineEmits<{
  select: [day: number];
}>();
</script>

<template>
  <ClientOnly>
    <TresCanvas clear-color="#141c19" class="canvas">
      <AdventBoard
        :opened="props.opened"
        :unlocked="props.unlocked"
        @select="emit('select', $event)"
      />
    </TresCanvas>
    <template #fallback>
      <div class="fallback">Préparation du calendrier…</div>
    </template>
  </ClientOnly>
</template>

<style scoped>
.canvas {
  width: 100%;
  height: 100%;
  display: block;
  touch-action: none;
}

.fallback {
  height: 100%;
  display: grid;
  place-items: center;
  color: var(--ivory-dim);
  font-family: var(--font-display);
  font-size: 1.4rem;
}
</style>
