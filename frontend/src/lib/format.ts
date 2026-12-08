import type { OrderStatus, VehicleStatus, VehicleType } from "./types";

const pad = (n: number) => String(n).padStart(2, "0");

export function dayKey(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function timeOf(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function minutesOf(iso: string): number {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
}

export function dayLabel(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

/** Value for <input type="datetime-local"> on a given day at a given hour. */
export function inputValue(day: Date, hour: number): string {
  return `${dayKey(day)}T${pad(hour)}:00`;
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Waiting",
  assigned: "Assigned",
  in_transit: "On the way",
  delivered: "Delivered",
  failed: "Failed",
};

export const VEHICLE_STATUS_LABEL: Record<VehicleStatus, string> = {
  available: "Available",
  on_route: "On route",
  offline: "Offline",
};

export const VEHICLE_TYPE_LABEL: Record<VehicleType, { one: string; many: string }> = {
  bike: { one: "Bike", many: "Bikes" },
  car: { one: "Car", many: "Cars" },
  van: { one: "Van", many: "Vans" },
};

export const PRIORITY_LABEL: Record<number, string> = { 1: "Normal", 2: "High", 3: "Urgent" };
