<template>
  <BaseModal :title="isEdit ? 'Edit Ticket' : 'New Ticket'" @close="$emit('close')">
    <form class="ticket-form" @submit.prevent="submit">
      <!-- Subject -->
      <div class="field" :class="{ 'field--error': errors.subject }">
        <label for="tf-subject">Subject <span class="required">*</span></label>
        <input
          id="tf-subject"
          v-model="form.subject"
          type="text"
          placeholder="Brief summary of the issue"
          autocomplete="off"
        />
        <span v-if="errors.subject" class="field-error">Subject is required.</span>
      </div>

      <!-- Description -->
      <div class="field">
        <label for="tf-description">Description</label>
        <textarea
          id="tf-description"
          v-model="form.description"
          rows="3"
          placeholder="Detailed explanation..."
        />
      </div>

      <!-- Status & Priority row -->
      <div class="field-row">
        <div class="field">
          <label for="tf-status">Status</label>
          <select id="tf-status" v-model="form.status">
            <option v-for="s in STATUS_OPTIONS" :key="s.value" :value="s.value">{{ s.label }}</option>
          </select>
        </div>
        <div class="field">
          <label for="tf-priority">Priority</label>
          <select id="tf-priority" v-model="form.priority">
            <option v-for="p in PRIORITY_OPTIONS" :key="p.value" :value="p.value">{{ p.label }}</option>
          </select>
        </div>
      </div>

      <!-- Due Date -->
      <div class="field">
        <label for="tf-due">Due Date</label>
        <input id="tf-due" v-model="form.dueDate" type="date" />
      </div>

      <!-- Customer -->
      <div v-if="customers.length" class="field">
        <label for="tf-customer">Customer</label>
        <select id="tf-customer" v-model="form.customerId">
          <option value="">— None —</option>
          <option v-for="c in customers" :key="c.recordID" :value="c.recordID">
            {{ c.name || c.recordID }}
          </option>
        </select>
      </div>

      <!-- API error -->
      <p v-if="apiError" class="api-error">{{ apiError }}</p>

      <!-- Actions -->
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" @click="$emit('close')">Cancel</button>
        <button type="submit" class="btn btn-primary" :disabled="loading">
          <span v-if="loading" class="spinner-sm" />
          {{ isEdit ? 'Save Changes' : 'Create Ticket' }}
        </button>
      </div>
    </form>
  </BaseModal>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseModal from './BaseModal.vue'
import type { Ticket, Customer, TicketFormData, TicketStatus, TicketPriority } from '@/types'

const STATUS_OPTIONS: { value: TicketStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
]

const PRIORITY_OPTIONS: { value: TicketPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

const props = defineProps<{
  ticket?: Ticket | null
  customers: Customer[]
  loading: boolean
  apiError: string
}>()

const emit = defineEmits<{
  close: []
  submit: [data: TicketFormData]
}>()

const isEdit = !!props.ticket

const form = reactive<TicketFormData>({
  subject: props.ticket?.subject ?? '',
  description: props.ticket?.description ?? '',
  status: (props.ticket?.status as TicketStatus) || 'new',
  priority: (props.ticket?.priority as TicketPriority) || 'medium',
  dueDate: props.ticket?.dueDate
    ? props.ticket.dueDate.substring(0, 10)
    : '',
  customerId: props.ticket?.customerId ?? '',
})

const errors = reactive({ subject: false })

function submit() {
  errors.subject = !form.subject.trim()
  if (errors.subject) return
  emit('submit', { ...form })
}
</script>

<style scoped>
.ticket-form { display: flex; flex-direction: column; gap: 1rem; }

.field { display: flex; flex-direction: column; gap: 0.35rem; }
.field label { font-size: 0.875rem; font-weight: 500; color: #374151; }
.field input,
.field select,
.field textarea {
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
  font-size: 0.9rem;
  color: #111827;
  background: #fff;
  transition: border-color 0.15s;
  font-family: inherit;
}
.field input:focus,
.field select:focus,
.field textarea:focus {
  outline: none;
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
}
.field textarea { resize: vertical; }
.field--error input,
.field--error textarea,
.field--error select { border-color: #ef4444; }

.field-error { font-size: 0.78rem; color: #ef4444; }
.required { color: #ef4444; }

.field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }

.api-error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  padding: 0.65rem 1rem;
  color: #b91c1c;
  font-size: 0.875rem;
  margin: 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 0.5rem;
}
</style>
