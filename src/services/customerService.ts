import api from "@/api/axios";
import type { Customer, CustomerFormData, CortezaRecord, CortezaValue } from "@/types";

const NAMESPACE_ID = import.meta.env.VITE_NAMESPACE_ID as string;
const MODULE_ID = import.meta.env.VITE_CUSTOMER_MODULE_ID as string;

const BASE = `/api/compose/namespace/${NAMESPACE_ID}/module/${MODULE_ID}/record/`;

function recordToCustomer(record: CortezaRecord): Customer {
  const get = (name: string) =>
    record.values?.find((v) => v.name === name)?.value ?? "";

  return {
    recordID: record.recordID,
    name: get("name"),
    email: get("email"),
    phone: get("phone"),
    company: get("company"),
  };
}

function formToValues(data: CustomerFormData): CortezaValue[] {
  return [
    { name: "name", value: data.name },
    { name: "email", value: data.email },
    { name: "phone", value: data.phone },
    { name: "company", value: data.company },
  ];
}

export async function fetchCustomers(): Promise<Customer[]> {
  const res = await api.get(BASE, {
    params: { limit: 100, sort: "createdAt DESC" },
  });
  const records: CortezaRecord[] = res.data?.response?.set ?? [];
  return records.map(recordToCustomer);
}

export async function createCustomer(
  data: CustomerFormData,
): Promise<Customer> {
  const res = await api.post(BASE, { values: formToValues(data) });
  return recordToCustomer(res.data?.response);
}

export async function updateCustomer(
  id: string,
  data: CustomerFormData,
): Promise<Customer> {
  const res = await api.post(`${BASE}${id}`, { values: formToValues(data) });
  return recordToCustomer(res.data?.response);
}

export async function deleteCustomer(id: string): Promise<void> {
  await api.delete(`${BASE}${id}`);
}
