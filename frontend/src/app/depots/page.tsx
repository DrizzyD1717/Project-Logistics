"use client";

import { useState } from "react";
import { Dialog } from "@/components/Dialog";
import { Field } from "@/components/Field";
import { LocationFields, type Location } from "@/components/LocationFields";
import { PageHeader } from "@/components/PageHeader";
import { apiSend } from "@/lib/api";
import type { Depot } from "@/lib/types";
import { useResource } from "@/lib/useResource";

export default function DepotsPage() {
  const depots = useResource<Depot[]>("/api/depots");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [location, setLocation] = useState<Location>({ address: "", lat: "", lng: "" });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  function openForm() {
    setName("");
    setLocation({ address: "", lat: "", lng: "" });
    setFormError(null);
    setOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await apiSend("POST", "/api/depots", {
        name,
        address: location.address,
        lat: Number(location.lat),
        lng: Number(location.lng),
      });
      setOpen(false);
      await depots.reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save the depot");
    } finally {
      setSaving(false);
    }
  }

  async function remove(d: Depot) {
    if (!window.confirm(`Delete ${d.name}?`)) return;
    setListError(null);
    try {
      await apiSend("DELETE", `/api/depots/${d.id}`);
      await depots.reload();
    } catch (err) {
      setListError(err instanceof Error ? err.message : "Could not delete the depot");
    }
  }

  return (
    <>
      <PageHeader
        title="Depots"
        description="Where vehicles start their day and orders are picked up."
        action={<button className="btn btn-primary" onClick={openForm}>Add depot</button>}
      />

      {depots.error && <p className="notice notice-error" role="alert">{depots.error}</p>}
      {listError && <p className="notice notice-error" role="alert">{listError}</p>}

      {depots.data && depots.data.length === 0 && (
        <div className="empty">
          <h2>No depots yet</h2>
          <p>Add your first depot. Vehicles and orders both need one.</p>
        </div>
      )}

      {depots.data && depots.data.length > 0 && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Depot</th>
                <th>Address</th>
                <th className="num">Latitude</th>
                <th className="num">Longitude</th>
                <th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {depots.data.map((d) => (
                <tr key={d.id}>
                  <td className="cell-title"><strong>{d.name}</strong></td>
                  <td data-label="Address" className="cell-wide">{d.address}</td>
                  <td className="num" data-label="Latitude">{d.lat.toFixed(4)}</td>
                  <td className="num" data-label="Longitude">{d.lng.toFixed(4)}</td>
                  <td className="actions"><button className="link-btn danger" onClick={() => remove(d)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} title="Add depot">
        <form onSubmit={submit} className="form">
          <Field label="Depot name" wide><input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ikeja Hub" /></Field>
          <LocationFields value={location} onChange={setLocation} />
          {formError && <p className="notice notice-error field-wide" role="alert">{formError}</p>}
          <div className="form-actions field-wide">
            <button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save depot"}</button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
