<template>
  <div class="customers-page">
    <!-- Header -->
    <header class="page-header">
      <div>
        <h1>Customers</h1>
        <p class="subtitle">Manage your customer directory</p>
      </div>
      <button class="btn btn-primary" @click="openCreate">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        New Customer
      </button>
    </header>

    <!-- Loading -->
    <div v-if="listLoading" class="state-box">
      <div class="spinner" />
      <p>Loading customers…</p>
    </div>

    <!-- Error -->
    <div v-else-if="listError" class="state-box state-box--error">
      <svg class="state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      <p>{{ listError }}</p>
      <button class="btn btn-secondary" @click="load">Retry</button>
    </div>

    <!-- Empty -->
    <div v-else-if="customers.length === 0" class="state-box state-box--empty">
      <svg class="state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
      <p>No customers yet.</p>
      <button class="btn btn-primary" @click="openCreate">Add your first customer</button>
    </div>

    <!-- Table -->
    <div v-else class="table-wrapper">
      <table class="customer-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Company</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="customer in customers" :key="customer.recordID">
            <td class="col-name">
              <span class="avatar">{{ initials(customer.name) }}</span>
              <span class="name-text">{{ customer.name || '—' }}</span>
            </td>
            <td class="col-email">
              <a v-if="customer.email" :href="`mailto:${customer.email}`" class="email-link">
                {{ customer.email }}
              </a>
              <span v-else>—</span>
            </td>
            <td class="col-meta">{{ customer.phone || '—' }}</td>
            <td class="col-meta">{{ customer.company || '—' }}</td>
            <td class="col-actions">
              <button class="action-btn action-btn--edit" @click="openEdit(customer)" title="Edit">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="action-btn action-btn--delete" @click="openDelete(customer)" title="Delete">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Create / Edit Modal -->
    <CustomerForm
      v-if="showForm"
      :customer="editingCustomer"
      :loading="formLoading"
      :api-error="formError"
      @close="closeForm"
      @submit="handleSubmit"
    />

    <!-- Delete Confirm -->
    <ConfirmDialog
      v-if="showDelete"
      title="Delete Customer"
      :message="`Delete &quot;${deletingCustomer?.name}&quot;? This cannot be undone.`"
      confirm-label="Delete"
      :loading="deleteLoading"
      :error="deleteError"
      @confirm="handleDelete"
      @cancel="closeDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import CustomerForm from '@/components/CustomerForm.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import {
  fetchCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '@/services/customerService'
import type { Customer, CustomerFormData } from '@/types'

// ── Data ──────────────────────────────────────────────────────────────────────
const customers = ref<Customer[]>([])

// ── List state ────────────────────────────────────────────────────────────────
const listLoading = ref(false)
const listError = ref('')

// ── Form modal state ──────────────────────────────────────────────────────────
const showForm = ref(false)
const editingCustomer = ref<Customer | null>(null)
const formLoading = ref(false)
const formError = ref('')

// ── Delete modal state ────────────────────────────────────────────────────────
const showDelete = ref(false)
const deletingCustomer = ref<Customer | null>(null)
const deleteLoading = ref(false)
const deleteError = ref('')

// ── Helpers ───────────────────────────────────────────────────────────────────
function initials(name: string) {
  if (!name) return '?'
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('')
}

// ── Load ──────────────────────────────────────────────────────────────────────
async function load() {
  listLoading.value = true
  listError.value = ''
  try {
    customers.value = await fetchCustomers()
  } catch (err: any) {
    listError.value = err?.response?.data?.error?.message ?? err?.message ?? 'Failed to load customers.'
  } finally {
    listLoading.value = false
  }
}

onMounted(load)

// ── Create / Edit ─────────────────────────────────────────────────────────────
function openCreate() {
  editingCustomer.value = null
  formError.value = ''
  showForm.value = true
}

function openEdit(customer: Customer) {
  editingCustomer.value = customer
  formError.value = ''
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  editingCustomer.value = null
  formError.value = ''
}

async function handleSubmit(data: CustomerFormData) {
  formLoading.value = true
  formError.value = ''
  try {
    if (editingCustomer.value) {
      const updated = await updateCustomer(editingCustomer.value.recordID, data)
      const idx = customers.value.findIndex((c) => c.recordID === updated.recordID)
      if (idx !== -1) customers.value[idx] = updated
    } else {
      const created = await createCustomer(data)
      customers.value.unshift(created)
    }
    closeForm()
  } catch (err: any) {
    formError.value =
      err?.response?.data?.error?.message ?? err?.message ?? 'Something went wrong.'
  } finally {
    formLoading.value = false
  }
}

// ── Delete ────────────────────────────────────────────────────────────────────
function openDelete(customer: Customer) {
  deletingCustomer.value = customer
  deleteError.value = ''
  showDelete.value = true
}

function closeDelete() {
  showDelete.value = false
  deletingCustomer.value = null
  deleteError.value = ''
}

async function handleDelete() {
  if (!deletingCustomer.value) return
  deleteLoading.value = true
  deleteError.value = ''
  try {
    await deleteCustomer(deletingCustomer.value.recordID)
    customers.value = customers.value.filter(
      (c) => c.recordID !== deletingCustomer.value!.recordID,
    )
    closeDelete()
  } catch (err: any) {
    deleteError.value = err?.response?.data?.error?.message ?? err?.message ?? 'Delete failed.'
  } finally {
    deleteLoading.value = false
  }
}
</script>

<style scoped>
.customers-page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 2rem 1.5rem;
}

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 1.75rem;
  gap: 1rem;
  flex-wrap: wrap;
}

.page-header h1 {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 700;
  color: #111827;
}

.subtitle {
  margin: 0.25rem 0 0;
  color: #6b7280;
  font-size: 0.9rem;
}

/* ── States ── */
.state-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 4rem 2rem;
  color: #6b7280;
  text-align: center;
}

.state-box--error { color: #b91c1c; }
.state-icon { width: 48px; height: 48px; opacity: 0.55; }

/* ── Table ── */
.table-wrapper {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,.06);
}

.customer-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.customer-table thead {
  background: #f9fafb;
}

.customer-table th {
  padding: 0.8rem 1rem;
  text-align: left;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
}

.customer-table td {
  padding: 0.9rem 1rem;
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
  vertical-align: middle;
}

.customer-table tbody tr:last-child td {
  border-bottom: none;
}

.customer-table tbody tr:hover {
  background: #fafafa;
}

.col-name {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 160px;
}

.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #e0e7ff;
  color: #4f46e5;
  font-size: 0.7rem;
  font-weight: 700;
  flex-shrink: 0;
}

.name-text {
  font-weight: 500;
  color: #111827;
}

.col-email { min-width: 180px; }

.email-link {
  color: #6366f1;
  text-decoration: none;
  font-size: 0.875rem;
}
.email-link:hover { text-decoration: underline; }

.col-meta {
  color: #6b7280;
  font-size: 0.875rem;
  white-space: nowrap;
}

.col-actions {
  text-align: right;
  white-space: nowrap;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.3rem 0.4rem;
  border-radius: 6px;
  transition: background 0.15s;
  line-height: 1;
  color: #6b7280;
}

.action-btn:hover { background: #f3f4f6; color: #111827; }
.action-btn--delete:hover { background: #fef2f2; color: #b91c1c; }
</style>
