"use client";

import { useState } from "react";
import { Chip, ORDER_TONE } from "@/components/Chip";
import { Dialog } from "@/components/Dialog";
import { Field } from "@/components/Field";
import { LocationFields, type Location } from "@/components/LocationFields";
import { PageHeader } from "@/components/PageHeader";
import { apiSend } from "@/lib/api";
import { inputValue, ORDER_STATUS_LABEL, PRIORITY_LABEL, timeOf, dayKey } from "@/lib/format";
import type { Depot, Order, OrderStatus } from "@/lib/types";
import { useResource } from "@/lib/useResource";

const FILTERS: { value: "all" | OrderStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Waiting" },
  { value: "assigned", label: "Assigned" },
  { value: "in_transit", label: "On the way" },
  { value: "delivered", label: "Delivered" },
  { value: "failed", label: "Failed" },
];

function emptyForm(depotId: number | undefined) {
  const today = new Date();
  return {
    location: { address: "", lat: "", lng: "" } as Location,
    customer_name: "",
    customer_phone: "",
    weight_kg: "5",
    window_start: inputValue(today, 9),
    window_end: inputValue(today, 12),
    service_minutes: "5",
    priority: "1",
    depot_id: depotId ? String(depotId) : "",
  };
}

export default function OrdersPage() {
  const orders = useResource<Order[]>("/api/orders");
  const depots = useResource<Depot[]>("/api/depots");
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm(undefined));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const list = (orders.data ?? []).filter((o) => filter === "all" || o.status === filter);
  const noDepots = depots.data !== null && depots.data.length === 0;

  function openForm() {
    setForm(emptyForm(depots.data?.[0]?.id));
    setFormError(null);
    setOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await apiSend("POST", "/api/orders", {
        customer_name: form.customer_name,
        customer_phone: form.customer_phone || null,
        address: form.location.address,
        lat: Number(form.location.lat),
        lng: Number(form.location.lng),
        weight_kg: Number(form.weight_kg),
        window_start: form.window_start,
        window_end: form.window_end,
        service_minutes: Number(form.service_minutes),
        priority: Number(form.priority),
        depot_id: Number(form.depot_id),
      });
      setOpen(false);
      await orders.reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save the order");
    } finally {
      setSaving(false);
    }
  }

  async function remove(o: Order) {
    if (!window.confirm(`Delete ${o.reference} for ${o.customer_name}?`)) return;
    await apiSend("DELETE", `/api/orders/${o.id}`);
    await orders.reload();
  }

  return (
    <>
      <PageHeader
        title="Orders"
        description="Deliveries to be made, with the window each customer can receive them in."
        action={
          <button className="btn btn-primary" onClick={openForm} disabled={noDepots || depots.data === null}>
            Add order
          </button>
        }
      />

      {noDepots && (
        <p className="notice">Add a depot first. Every order starts from a depot.</p>
      )}
      {orders.error && <p className="notice notice-error" role="alert">{orders.error}</p>}

      <div className="tabs" role="tablist" aria-label="Filter by status">
        {FILTERS.map((f) => (
          <button key={f.value} role="tab" aria-selected={filter === f.value} className={filter === f.value ? "tab active" : "tab"} onClick={() => setFilter(f.value)}>
            {f.label}
          </button>
        ))}
      </div>

      {orders.data && list.length === 0 ? (
        <div className="empty">
          <h2>No orders {filter === "all" ? "yet" : "with this status"}</h2>
          {filter === "all" && <p>Add one with the button above, or load sample data with <code>python -m app.seed</code>.</p>}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Delivery window</th>
                <th className="num">Weight</th>
                <th>Priority</th>
                <th>Status</th>
                <th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id}>
                  <td className="cell-title"><strong>{o.reference}</strong></td>
                  <td data-label="Customer" className="cell-wide">
                    {o.customer_name}
                    <span className="sub">{o.address}</span>
                  </td>
                  <td className="nowrap" data-label="Window">
                    {timeOf(o.window_start)} to {timeOf(o.window_end)}
                    <span className="sub">{dayKey(o.window_start)}</span>
                  </td>
                  <td className="num" data-label="Weight">{o.weight_kg} kg</td>
                  <td data-label="Priority">{PRIORITY_LABEL[o.priority]}</td>
                  <td data-label="Status"><Chip tone={ORDER_TONE[o.status]}>{ORDER_STATUS_LABEL[o.status]}</Chip></td>
                  <td className="actions"><button className="link-btn danger" onClick={() => remove(o)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} title="Add order">
        <form onSubmit={submit} className="form">
          <Field label="Customer name"><input required value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} /></Field>
          <Field label="Phone (optional)"><input value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} /></Field>

          <LocationFields value={form.location} onChange={(location) => setForm({ ...form, location })} />

          <Field label="Weight (kg)"><input required type="number" min="0.1" step="any" value={form.weight_kg} onChange={(e) => setForm({ ...form, weight_kg: e.target.value })} /></Field>
          <Field label="Time at stop (minutes)"><input required type="number" min="0" value={form.service_minutes} onChange={(e) => setForm({ ...form, service_minutes: e.target.value })} /></Field>
          <Field label="Window opens"><input required type="datetime-local" value={form.window_start} onChange={(e) => setForm({ ...form, window_start: e.target.value })} /></Field>
          <Field label="Window closes"><input required type="datetime-local" value={form.window_end} onChange={(e) => setForm({ ...form, window_end: e.target.value })} /></Field>
          <Field label="Priority">
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              <option value="1">Normal</option>
              <option value="2">High</option>
              <option value="3">Urgent</option>
            </select>
          </Field>
          <Field label="Depot">
            <select required value={form.depot_id} onChange={(e) => setForm({ ...form, depot_id: e.target.value })}>
              {(depots.data ?? []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>

          {formError && <p className="notice notice-error field-wide" role="alert">{formError}</p>}
          <div className="form-actions field-wide">
            <button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save order"}</button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
