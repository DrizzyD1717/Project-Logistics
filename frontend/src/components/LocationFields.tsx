"use client";

import { Field } from "./Field";
import { LAGOS_AREAS } from "@/lib/lagosAreas";

export interface Location {
  address: string;
  lat: string;
  lng: string;
}

export function LocationFields({
  value,
  onChange,
}: {
  value: Location;
  onChange: (next: Location) => void;
}) {
  return (
    <>
      <Field label="Quick pick" hint="Fills in the area and coordinates. You can still adjust them." wide>
        <select
          defaultValue=""
          onChange={(e) => {
            const area = LAGOS_AREAS.find((a) => a.name === e.target.value);
            if (area) onChange({ address: area.name, lat: String(area.lat), lng: String(area.lng) });
          }}
        >
          <option value="">Choose a Lagos area...</option>
          {LAGOS_AREAS.map((a) => (
            <option key={a.name} value={a.name}>
              {a.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Address" wide>
        <input required value={value.address} onChange={(e) => onChange({ ...value, address: e.target.value })} />
      </Field>
      <Field label="Latitude">
        <input required type="number" step="any" value={value.lat} onChange={(e) => onChange({ ...value, lat: e.target.value })} />
      </Field>
      <Field label="Longitude">
        <input required type="number" step="any" value={value.lng} onChange={(e) => onChange({ ...value, lng: e.target.value })} />
      </Field>
    </>
  );
}
