<template>
  <slot v-if="!caughtError" />
  <div v-else class="error-boundary">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
      <line x1="12" y1="9" x2="12" y2="13"/>
      <line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
    <h2>Something went wrong</h2>
    <p>{{ caughtError.message || 'An unexpected error occurred.' }}</p>
    <button class="btn btn-secondary" @click="reset">Try again</button>
  </div>
</template>

<script setup lang="ts">
import { ref, onErrorCaptured } from 'vue'

const caughtError = ref<Error | null>(null)

onErrorCaptured((err: Error) => {
  caughtError.value = err
  return false
})

function reset() {
  caughtError.value = null
}
</script>

<style scoped>
.error-boundary {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 5rem 2rem;
  text-align: center;
  color: #b91c1c;
}

.error-boundary svg {
  width: 52px;
  height: 52px;
  opacity: 0.6;
}

.error-boundary h2 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 600;
  color: #111827;
}

.error-boundary p {
  margin: 0;
  color: #6b7280;
  font-size: 0.9rem;
  max-width: 400px;
}
</style>
