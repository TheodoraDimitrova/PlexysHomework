export interface Ticket {
  recordID: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  dueDate: string;
  customerId: string;
}

export interface Customer {
  recordID: string;
  name: string;
  email: string;
  phone: string;
  company: string;
}

export interface CortezaValue {
  name: string;
  value: string;
}

export interface CortezaRecord {
  recordID: string;
  values: CortezaValue[];
  moduleID?: string;
  namespaceID?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type TicketStatus = "new" | "in_progress" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high" | "urgent";

export interface TicketFormData {
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  dueDate: string;
  customerId: string;
}

export interface CustomerFormData {
  name: string;
  email: string;
  phone: string;
  company: string;
}
