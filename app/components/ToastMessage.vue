<script setup lang="ts">
defineProps<{
  message: string
}>()
</script>

<template>
  <div class="toast" role="status">
    {{ message }}
  </div>
</template>

<style scoped>
.toast {
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 50;
  transform: translate(-50%, -50%);
  width: min(420px, calc(100% - 2rem));
  padding: 0.95rem 1.15rem;
  border: 1px solid rgba(196, 165, 116, 0.35);
  background: rgba(28, 36, 32, 0.95);
  color: var(--ivory);
  text-align: center;
  font-size: 0.95rem;
  line-height: 1.4;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
  animation: toast-in 0.3s ease;
}

@keyframes toast-in {
  from {
    opacity: 0;
    transform: translate(-50%, calc(-50% + 10px));
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%);
  }
}
</style>
