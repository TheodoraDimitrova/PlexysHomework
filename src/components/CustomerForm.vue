<template>
  <BaseModal
    :title="isEdit ? 'Edit Customer' : 'New Customer'"
    @close="$emit('close')"
  >
    <form class="customer-form" @submit.prevent="submit">
      <!-- Name -->
      <div class="field" :class="{ 'field--error': errors.name }">
        <label for="cf-name">Name <span class="required">*</span></label>
        <input
          id="cf-name"
          v-model="form.name"
          type="text"
          placeholder="Full name"
          autocomplete="off"
        />
        <span v-if="errors.name" class="field-error">Name is required.</span>
      </div>

      <!-- Email -->
      <div class="field" :class="{ 'field--error': errors.email }">
        <label for="cf-email">Email</label>
        <input
          id="cf-email"
          v-model="form.email"
          type="email"
          placeholder="email@example.com"
          autocomplete="off"
        />
        <span v-if="errors.email" class="field-error"
          >Enter a valid email address.</span
        >
      </div>

      <!-- Phone & Company row -->
      <div class="field-row">
        <div class="field">
          <label for="cf-phone">Phone</label>
          <input
            id="cf-phone"
            v-model="form.phone"
            type="tel"
            placeholder="+359 888 888 888"
          />
        </div>
        <div class="field">
          <label for="cf-company">Company</label>
          <input
            id="cf-company"
            v-model="form.company"
            type="text"
            placeholder="Company name"
          />
        </div>
      </div>

      <!-- API error -->
      <p v-if="apiError" class="api-error">{{ apiError }}</p>

      <!-- Actions -->
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" @click="$emit('close')">
          Cancel
        </button>
        <button type="submit" class="btn btn-primary" :disabled="loading">
          <span v-if="loading" class="spinner-sm" />
          {{ isEdit ? "Save Changes" : "Create Customer" }}
        </button>
      </div>
    </form>
  </BaseModal>
</template>

<script setup lang="ts">
import { reactive } from "vue";
import BaseModal from "./BaseModal.vue";
import type { Customer, CustomerFormData } from "@/types";

const props = defineProps<{
  customer?: Customer | null;
  loading: boolean;
  apiError: string;
}>();

const emit = defineEmits<{
  close: [];
  submit: [data: CustomerFormData];
}>();

const isEdit = !!props.customer;

const form = reactive<CustomerFormData>({
  name: props.customer?.name ?? "",
  email: props.customer?.email ?? "",
  phone: props.customer?.phone ?? "",
  company: props.customer?.company ?? "",
});

const errors = reactive({ name: false, email: false });

function submit() {
  errors.name = !form.name.trim();
  errors.email = !!form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  if (errors.name || errors.email) return;
  emit("submit", { ...form });
}
</script>

<style scoped>
.customer-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.field label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
}
.field input {
  border: 1px solid #d1d5db;
  border-radius: 6px;
  padding: 0.5rem 0.75rem;
  font-size: 0.9rem;
  color: #111827;
  background: #fff;
  transition: border-color 0.15s;
  font-family: inherit;
}
.field input:focus {
  outline: none;
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
}
.field--error input {
  border-color: #ef4444;
}
.field-error {
  font-size: 0.78rem;
  color: #ef4444;
}
.required {
  color: #ef4444;
}

.field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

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
