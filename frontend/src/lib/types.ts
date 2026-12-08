export type VehicleType = "bike" | "car" | "van";
export type VehicleStatus = "available" | "on_route" | "offline";
export type OrderStatus = "pending" | "assigned" | "in_transit" | "delivered" | "failed";

export interface Depot {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  created_at: string;
}

export interface Vehicle {
  id: number;
  name: string;
  plate: string | null;
  type: VehicleType;
  capacity_kg: number;
  fuel_l_per_100km: number;
  avg_speed_kmh: number;
  max_shift_hours: number;
  driver_name: string | null;
  status: VehicleStatus;
  depot_id: number;
}

export interface Order {
  id: number;
  reference: string;
  customer_name: string;
  customer_phone: string | null;
  address: string;
  lat: number;
  lng: number;
  weight_kg: number;
  window_start: string;
  window_end: string;
  service_minutes: number;
  priority: number;
  status: OrderStatus;
  depot_id: number;
  created_at: string;
}

export interface Summary {
  orders: Record<OrderStatus, number>;
  vehicles_by_type: Record<VehicleType, number>;
  vehicles_by_status: Record<VehicleStatus, number>;
  depots: number;
}
