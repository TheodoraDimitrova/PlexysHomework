import api from '@/api/axios'
import type { Ticket, CortezaRecord, CortezaValue, TicketFormData } from '@/types'

const NAMESPACE_ID = import.meta.env.VITE_NAMESPACE_ID as string
const MODULE_ID    = import.meta.env.VITE_TICKET_MODULE_ID as string

const BASE = `/api/compose/namespace/${NAMESPACE_ID}/module/${MODULE_ID}/record/`

function recordToTicket(record: CortezaRecord): Ticket {
  const get = (name: string) =>
    record.values?.find((v) => v.name === name)?.value ?? ''

  return {
    recordID: record.recordID,
    subject: get('subject'),
    description: get('description'),
    status: get('status'),
    priority: get('priority'),
    dueDate: get('dueDate'),
    customerId: get('customer'),
  }
}

function formToValues(data: TicketFormData): CortezaValue[] {
  const pairs: CortezaValue[] = [
    { name: 'subject', value: data.subject },
    { name: 'description', value: data.description },
    { name: 'status', value: data.status },
    { name: 'priority', value: data.priority },
  ]
  if (data.dueDate) pairs.push({ name: 'dueDate', value: data.dueDate })
  if (data.customerId) pairs.push({ name: 'customer', value: data.customerId })
  return pairs
}

export async function fetchTickets(): Promise<Ticket[]> {
  const res = await api.get(BASE, {
    params: { limit: 100, sort: 'createdAt DESC' },
  })
  const records: CortezaRecord[] = res.data?.response?.set ?? []
  return records.map(recordToTicket)
}

export async function createTicket(data: TicketFormData): Promise<Ticket> {
  const res = await api.post(BASE, { values: formToValues(data) })
  return recordToTicket(res.data?.response)
}

export async function updateTicket(id: string, data: TicketFormData): Promise<Ticket> {
  // Corteza uses POST (not PUT) to the /{recordID} endpoint for updates
  const res = await api.post(`${BASE}${id}`, { values: formToValues(data) })
  return recordToTicket(res.data?.response)
}

export async function deleteTicket(id: string): Promise<void> {
  await api.delete(`${BASE}${id}`)
}
