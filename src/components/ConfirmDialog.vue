<template>
  <BaseModal :title="title" width="400px" @close="$emit('cancel')">
    <p class="confirm-message">{{ message }}</p>
    <p v-if="error" class="confirm-error">{{ error }}</p>
    <div class="confirm-actions">
      <button class="btn btn-secondary" @click="$emit('cancel')">Cancel</button>
      <button class="btn btn-danger" :disabled="loading" @click="$emit('confirm')">
        <span v-if="loading" class="spinner-sm" />
        {{ confirmLabel }}
      </button>
    </div>
  </BaseModal>
</template>

<script setup lang="ts">
import BaseModal from './BaseModal.vue'

withDefaults(
  defineProps<{
    title?: string
    message?: string
    confirmLabel?: string
    loading?: boolean
    error?: string
  }>(),
  {
    title: 'Confirm',
    message: 'Are you sure?',
    confirmLabel: 'Delete',
    loading: false,
    error: '',
  },
)

defineEmits<{ confirm: []; cancel: [] }>()
</script>

<style scoped>
.confirm-message {
  color: #374151;
  margin: 0 0 1.5rem;
  line-height: 1.6;
}

.confirm-error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  padding: 0.6rem 0.9rem;
  color: #b91c1c;
  font-size: 0.875rem;
  margin: 0 0 1rem;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}
</style>
