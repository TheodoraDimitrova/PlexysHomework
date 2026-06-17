<template>
  <div class="tickets-page">
    <!-- Header -->
    <header class="page-header">
      <div>
        <h1>Support Tickets</h1>
        <p class="subtitle">Manage your customer support requests</p>
      </div>
      <button class="btn btn-primary" @click="openCreate">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        New Ticket
      </button>
    </header>

    <!-- Loading -->
    <div v-if="listLoading" class="state-box">
      <div class="spinner" />
      <p>Loading tickets…</p>
    </div>

    <!-- Error -->
    <div v-else-if="listError" class="state-box state-box--error">
      <svg
        class="state-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path
          d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
        />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <p>{{ listError }}</p>
      <button class="btn btn-secondary" @click="loadAll">Retry</button>
    </div>

    <!-- Empty -->
    <div v-else-if="tickets.length === 0" class="state-box state-box--empty">
      <svg
        class="state-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
      <p>No tickets yet.</p>
      <button class="btn btn-primary" @click="openCreate">
        Create your first ticket
      </button>
    </div>

    <!-- Table -->
    <div v-else class="table-wrapper">
      <table class="ticket-table">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Due Date</th>
            <th v-if="customers.length">Customer</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="ticket in tickets" :key="ticket.recordID">
            <td class="col-subject">
              <span class="subject-text">{{ ticket.subject || "—" }}</span>
              <span v-if="ticket.description" class="desc-preview">
                {{ ticket.description }}
              </span>
            </td>
            <td>
              <StatusBadge :value="ticket.status || 'New'" type="status" />
            </td>
            <td>
              <StatusBadge
                :value="ticket.priority || 'Medium'"
                type="priority"
              />
            </td>
            <td class="col-date">{{ formatDate(ticket.dueDate) }}</td>
            <td v-if="customers.length" class="col-customer">
              {{ customerName(ticket.customerId) }}
            </td>
            <td class="col-actions">
              <button
                class="action-btn action-btn--edit"
                @click="openEdit(ticket)"
                title="Edit"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path
                    d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
                  />
                  <path
                    d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                  />
                </svg>
              </button>
              <button
                class="action-btn action-btn--delete"
                @click="openDelete(ticket)"
                title="Delete"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Create / Edit Modal -->
    <TicketForm
      v-if="showForm"
      :ticket="editingTicket"
      :customers="customers"
      :loading="formLoading"
      :api-error="formError"
      @close="closeForm"
      @submit="handleSubmit"
    />

    <!-- Delete Confirm -->
    <ConfirmDialog
      v-if="showDelete"
      title="Delete Ticket"
      :message="`Delete &quot;${deletingTicket?.subject}&quot;? This cannot be undone.`"
      confirm-label="Delete"
      :loading="deleteLoading"
      :error="deleteError"
      @confirm="handleDelete"
      @cancel="closeDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import StatusBadge from "@/components/StatusBadge.vue";
import TicketForm from "@/components/TicketForm.vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import {
  fetchTickets,
  createTicket,
  updateTicket,
  deleteTicket,
} from "@/services/ticketService";
import { fetchCustomers } from "@/services/customerService";
import type { Ticket, Customer, TicketFormData } from "@/types";

// ── Data ──────────────────────────────────────────────────────────────────────
const tickets = ref<Ticket[]>([]);
const customers = ref<Customer[]>([]);

// ── List state ────────────────────────────────────────────────────────────────
const listLoading = ref(false);
const listError = ref("");

// ── Form modal state ──────────────────────────────────────────────────────────
const showForm = ref(false);
const editingTicket = ref<Ticket | null>(null);
const formLoading = ref(false);
const formError = ref("");

// ── Delete modal state ────────────────────────────────────────────────────────
const showDelete = ref(false);
const deletingTicket = ref<Ticket | null>(null);
const deleteLoading = ref(false);
const deleteError = ref("");

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(raw: string) {
  if (!raw) return "—";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function customerName(id: string) {
  if (!id) return "—";
  return customers.value.find((c) => c.recordID === id)?.name ?? "—";
}

// ── Load ──────────────────────────────────────────────────────────────────────
async function loadAll() {
  listLoading.value = true;
  listError.value = "";
  try {
    const [t, c] = await Promise.all([fetchTickets(), fetchCustomers()]);
    tickets.value = t;
    customers.value = c;
  } catch (err: any) {
    listError.value =
      err?.response?.data?.error?.message ??
      err?.message ??
      "Failed to load tickets.";
  } finally {
    listLoading.value = false;
  }
}

onMounted(loadAll);

// ── Create / Edit ─────────────────────────────────────────────────────────────
function openCreate() {
  editingTicket.value = null;
  formError.value = "";
  showForm.value = true;
}

function openEdit(ticket: Ticket) {
  editingTicket.value = ticket;
  formError.value = "";
  showForm.value = true;
}

function closeForm() {
  showForm.value = false;
  editingTicket.value = null;
  formError.value = "";
}

async function handleSubmit(data: TicketFormData) {
  formLoading.value = true;
  formError.value = "";
  try {
    if (editingTicket.value) {
      const updated = await updateTicket(editingTicket.value.recordID, data);
      const idx = tickets.value.findIndex(
        (t) => t.recordID === updated.recordID,
      );
      if (idx !== -1) tickets.value[idx] = updated;
    } else {
      const created = await createTicket(data);
      tickets.value.unshift(created);
    }
    closeForm();
  } catch (err: any) {
    formError.value =
      err?.response?.data?.error?.message ??
      err?.message ??
      "Something went wrong.";
  } finally {
    formLoading.value = false;
  }
}

// ── Delete ────────────────────────────────────────────────────────────────────
function openDelete(ticket: Ticket) {
  deletingTicket.value = ticket;
  deleteError.value = "";
  showDelete.value = true;
}

function closeDelete() {
  showDelete.value = false;
  deletingTicket.value = null;
  deleteError.value = "";
}

async function handleDelete() {
  if (!deletingTicket.value) return;
  deleteLoading.value = true;
  deleteError.value = "";
  try {
    await deleteTicket(deletingTicket.value.recordID);
    tickets.value = tickets.value.filter(
      (t) => t.recordID !== deletingTicket.value!.recordID,
    );
    closeDelete();
  } catch (err: any) {
    deleteError.value =
      err?.response?.data?.error?.message ?? err?.message ?? "Delete failed.";
  } finally {
    deleteLoading.value = false;
  }
}
</script>

<style scoped>
.tickets-page {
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

.state-box--error {
  color: #b91c1c;
}
.state-icon {
  width: 48px;
  height: 48px;
  opacity: 0.55;
}

/* ── Table ── */
.table-wrapper {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.ticket-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.ticket-table thead {
  background: #f9fafb;
}

.ticket-table th {
  padding: 0.8rem 1rem;
  text-align: left;
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
}

.ticket-table td {
  padding: 0.9rem 1rem;
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
  vertical-align: top;
}

.ticket-table tbody tr:last-child td {
  border-bottom: none;
}

.ticket-table tbody tr:hover {
  background: #fafafa;
}

.col-subject {
  min-width: 200px;
}

.subject-text {
  display: block;
  font-weight: 500;
  color: #111827;
}

.desc-preview {
  display: block;
  font-size: 0.8rem;
  color: #9ca3af;
  margin-top: 0.2rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 280px;
}

.col-date,
.col-customer {
  white-space: nowrap;
  color: #6b7280;
  font-size: 0.85rem;
}

.col-actions {
  text-align: right;
  white-space: nowrap;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 0.3rem 0.4rem;
  border-radius: 6px;
  transition: background 0.15s;
  line-height: 1;
}

.action-btn:hover {
  background: #f3f4f6;
}
.action-btn--delete:hover {
  background: #fef2f2;
}
</style>
