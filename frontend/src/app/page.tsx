"use client";

import { DayBoard } from "@/components/DayBoard";
import { PageHeader } from "@/components/PageHeader";
import { ORDER_STATUS_LABEL, VEHICLE_TYPE_LABEL } from "@/lib/format";
import type { Order, OrderStatus, Summary, VehicleType } from "@/lib/types";
import { useResource } from "@/lib/useResource";

const STATUS_ORDER: OrderStatus[] = ["pending", "assigned", "in_transit", "delivered", "failed"];

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

export default function Overview() {
  const summary = useResource<Summary>("/api/summary");
  const orders = useResource<Order[]>("/api/orders");

  const error = summary.error || orders.error;
  const s = summary.data;
  const totalOrders = s ? Object.values(s.orders).reduce((a, b) => a + b, 0) : 0;
  const totalVehicles = s ? Object.values(s.vehicles_by_type).reduce((a, b) => a + b, 0) : 0;

  const fleetText = s
    ? (Object.keys(VEHICLE_TYPE_LABEL) as VehicleType[])
        .filter((t) => s.vehicles_by_type[t] > 0)
        .map((t) => plural(s.vehicles_by_type[t], VEHICLE_TYPE_LABEL[t].one.toLowerCase(), VEHICLE_TYPE_LABEL[t].many.toLowerCase()))
        .join(", ")
    : "";

  return (
    <>
      <PageHeader title="Overview" description="What needs delivering today, and what you have to deliver it." />

      {error && (
        <p className="notice notice-error" role="alert">
          Cannot reach the API. Make sure the backend is running on port 8000. ({error})
        </p>
      )}

      {s && totalOrders === 0 && totalVehicles === 0 && (
        <div className="empty">
          <h2>Nothing here yet</h2>
          <p>Load sample Lagos data to see the dashboard working. In the backend folder, with your virtual environment active, run:</p>
          <pre>python -m app.seed</pre>
          <p>Then refresh this page.</p>
        </div>
      )}

      {s && (totalOrders > 0 || totalVehicles > 0) && (
        <>
          <p className="headline">
            {plural(s.orders.pending, "order is", "orders are")} waiting for a vehicle.{" "}
            <span>
              {totalVehicles > 0 ? `Your fleet: ${fleetText}.` : "No vehicles added yet."}
            </span>
          </p>

          {totalOrders > 0 && (
            <div className="statusbar-wrap">
              <div className="statusbar" role="img" aria-label="Orders by status">
                {STATUS_ORDER.filter((k) => s.orders[k] > 0).map((k) => (
                  <span key={k} className={`seg seg-${k}`} style={{ flexGrow: s.orders[k] }} title={`${ORDER_STATUS_LABEL[k]}: ${s.orders[k]}`} />
                ))}
              </div>
              <ul className="legend">
                {STATUS_ORDER.filter((k) => s.orders[k] > 0).map((k) => (
                  <li key={k}>
                    <span className={`swatch seg-${k}`} aria-hidden="true" />
                    {ORDER_STATUS_LABEL[k]} <strong>{s.orders[k]}</strong>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {orders.data && <DayBoard orders={orders.data} />}
    </>
  );
}
