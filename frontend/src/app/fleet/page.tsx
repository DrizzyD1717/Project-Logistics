"use client";

import { useState } from "react";
import { Chip, VEHICLE_TONE } from "@/components/Chip";
import { Dialog } from "@/components/Dialog";
import { Field } from "@/components/Field";
import { PageHeader } from "@/components/PageHeader";
import { apiSend } from "@/lib/api";
import { VEHICLE_STATUS_LABEL, VEHICLE_TYPE_LABEL } from "@/lib/format";
import type { Depot, Vehicle, VehicleType } from "@/lib/types";
import { useResource } from "@/lib/useResource";

// Typical starting values. Edit them to match your own vehicles.
const PRESETS: Record<VehicleType, { capacity_kg: string; fuel_l_per_100km: string; avg_speed_kmh: string }> = {
  bike: { capacity_kg: "25", fuel_l_per_100km: "2.5", avg_speed_kmh: "28" },
  car: { capacity_kg: "150", fuel_l_per_100km: "9", avg_speed_kmh: "22" },
  van: { capacity_kg: "800", fuel_l_per_100km: "13", avg_speed_kmh: "20" },
};

const TYPES: VehicleType[] = ["bike", "car", "van"];

function emptyForm(depotId: number | undefined, type: VehicleType = "bike") {
  return {
    name: "",
    plate: "",
    type,
    ...PRESETS[type],
    max_shift_hours: "8",
    driver_name: "",
    depot_id: depotId ? String(depotId) : "",
  };
}

export default function FleetPage() {
  const vehicles = useResource<Vehicle[]>("/api/vehicles");
  const depots = useResource<Depot[]>("/api/depots");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm(undefined));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const noDepots = depots.data !== null && depots.data.length === 0;
  const depotName = (id: number) => depots.data?.find((d) => d.id === id)?.name ?? "";

  function openForm() {
    setForm(emptyForm(depots.data?.[0]?.id));
    setFormError(null);
    setOpen(true);
  }

  function changeType(type: VehicleType) {
    setForm({ ...form, type, ...PRESETS[type] });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await apiSend("POST", "/api/vehicles", {
        name: form.name,
        plate: form.plate || null,
        type: form.type,
        capacity_kg: Number(form.capacity_kg),
        fuel_l_per_100km: Number(form.fuel_l_per_100km),
        avg_speed_kmh: Number(form.avg_speed_kmh),
        max_shift_hours: Number(form.max_shift_hours),
        driver_name: form.driver_name || null,
        depot_id: Number(form.depot_id),
      });
      setOpen(false);
      await vehicles.reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save the vehicle");
    } finally {
      setSaving(false);
    }
  }

  async function remove(v: Vehicle) {
    if (!window.confirm(`Delete ${v.name}?`)) return;
    await apiSend("DELETE", `/api/vehicles/${v.id}`);
    await vehicles.reload();
  }

  return (
    <>
      <PageHeader
        title="Fleet"
        description="Bikes, cars and vans. Capacity and fuel use decide which vehicle suits each order."
        action={
          <button className="btn btn-primary" onClick={openForm} disabled={noDepots || depots.data === null}>
            Add vehicle
          </button>
        }
      />

      {noDepots && <p className="notice">Add a depot first. Every vehicle is based at a depot.</p>}
      {vehicles.error && <p className="notice notice-error" role="alert">{vehicles.error}</p>}

      {vehicles.data && vehicles.data.length === 0 && (
        <div className="empty">
          <h2>No vehicles yet</h2>
          <p>Add one with the button above, or load sample data with <code>python -m app.seed</code>.</p>
        </div>
      )}

      {TYPES.map((type) => {
        const group = (vehicles.data ?? []).filter((v) => v.type === type);
        if (group.length === 0) return null;
        return (
          <section key={type} className="group" data-type={type}>
            <h2>{VEHICLE_TYPE_LABEL[type].many} <span>{group.length}</span></h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Driver</th>
                    <th className="num">Capacity</th>
                    <th className="num">Fuel</th>
                    <th className="num">Avg speed</th>
                    <th>Depot</th>
                    <th>Status</th>
                    <th><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {group.map((v) => (
                    <tr key={v.id}>
                      <td className="cell-title">
                        <strong>{v.name}</strong>
                        {v.plate && <span className="sub">{v.plate}</span>}
                      </td>
                      <td data-label="Driver">{v.driver_name ?? <span className="muted">Unassigned</span>}</td>
                      <td className="num" data-label="Capacity">{v.capacity_kg} kg</td>
                      <td className="num" data-label="Fuel">{v.fuel_l_per_100km} L/100 km</td>
                      <td className="num" data-label="Avg speed">{v.avg_speed_kmh} km/h</td>
                      <td data-label="Depot">{depotName(v.depot_id)}</td>
                      <td data-label="Status"><Chip tone={VEHICLE_TONE[v.status]}>{VEHICLE_STATUS_LABEL[v.status]}</Chip></td>
                      <td className="actions"><button className="link-btn danger" onClick={() => remove(v)}>Delete</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <Dialog open={open} onClose={() => setOpen(false)} title="Add vehicle">
        <form onSubmit={submit} className="form">
          <Field label="Type">
            <select value={form.type} onChange={(e) => changeType(e.target.value as VehicleType)}>
              {TYPES.map((t) => <option key={t} value={t}>{VEHICLE_TYPE_LABEL[t].one}</option>)}
            </select>
          </Field>
          <Field label="Name"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Bike 4" /></Field>
          <Field label="Plate number (optional)"><input value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value })} /></Field>
          <Field label="Driver (optional)"><input value={form.driver_name} onChange={(e) => setForm({ ...form, driver_name: e.target.value })} /></Field>
          <Field label="Capacity (kg)" hint="Filled in for this type. Edit if yours differs."><input required type="number" min="1" step="any" value={form.capacity_kg} onChange={(e) => setForm({ ...form, capacity_kg: e.target.value })} /></Field>
          <Field label="Fuel use (L per 100 km)"><input required type="number" min="0.1" step="any" value={form.fuel_l_per_100km} onChange={(e) => setForm({ ...form, fuel_l_per_100km: e.target.value })} /></Field>
          <Field label="Average speed (km/h)"><input required type="number" min="1" step="any" value={form.avg_speed_kmh} onChange={(e) => setForm({ ...form, avg_speed_kmh: e.target.value })} /></Field>
          <Field label="Max shift (hours)"><input required type="number" min="1" max="16" step="any" value={form.max_shift_hours} onChange={(e) => setForm({ ...form, max_shift_hours: e.target.value })} /></Field>
          <Field label="Depot" wide>
            <select required value={form.depot_id} onChange={(e) => setForm({ ...form, depot_id: e.target.value })}>
              {(depots.data ?? []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>

          {formError && <p className="notice notice-error field-wide" role="alert">{formError}</p>}
          <div className="form-actions field-wide">
            <button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save vehicle"}</button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
