"use client";

import { useMemo, useState } from "react";
import { dayKey, dayLabel, minutesOf, timeOf, ORDER_STATUS_LABEL } from "@/lib/format";
import type { Order } from "@/lib/types";

/**
 * Every order's delivery window as a bar on the day's timeline.
 * This is the problem the optimizer solves: fit routes inside these windows.
 */
export function DayBoard({ orders }: { orders: Order[] }) {
  const [selected, setSelected] = useState<string | null>(null);

  const days = useMemo(() => Array.from(new Set(orders.map((o) => dayKey(o.window_start)))).sort(), [orders]);

  const today = dayKey(new Date());
  const day = selected ?? days.find((d) => d >= today) ?? days[days.length - 1];

  const rows = useMemo(
    () =>
      orders
        .filter((o) => dayKey(o.window_start) === day)
        .sort((a, b) => minutesOf(a.window_start) - minutesOf(b.window_start) || a.id - b.id),
    [orders, day]
  );

  if (!day || rows.length === 0) return null;

  const firstMin = Math.min(...rows.map((o) => minutesOf(o.window_start)));
  const lastMin = Math.max(...rows.map((o) => minutesOf(o.window_end)));
  let startHour = Math.floor(firstMin / 60);
  let endHour = Math.ceil(lastMin / 60);
  if (endHour - startHour < 4) endHour = Math.min(24, startHour + 4);
  startHour = Math.max(0, Math.min(startHour, endHour - 4));
  const hours = endHour - startHour;
  const total = hours * 60;
  const hourLabels = Array.from({ length: hours }, (_, i) => startHour + i);

  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const showNow = day === today && nowMin >= startHour * 60 && nowMin <= endHour * 60;
  const nowLeft = ((nowMin - startHour * 60) / total) * 100;

  return (
    <section className="board" aria-label="Delivery windows">
      <div className="board-head">
        <div>
          <h2>Delivery windows</h2>
          <p>{dayLabel(day)}. Each bar is the time a customer can receive their order.</p>
        </div>
        {days.length > 1 && (
          <select aria-label="Day" value={day} onChange={(e) => setSelected(e.target.value)}>
            {days.map((d) => (
              <option key={d} value={d}>
                {dayLabel(d)}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="board-scroll">
        <div className="board-grid" style={{ "--hours": hours } as React.CSSProperties}>
          <div className="board-row board-axis">
            <div />
            <div className="axis-labels">
              {hourLabels.map((h) => (
                <span key={h}>{String(h).padStart(2, "0")}:00</span>
              ))}
            </div>
          </div>

          <ul className="board-list">
            {rows.map((o) => {
              const s = minutesOf(o.window_start);
              const e = minutesOf(o.window_end);
              const left = ((s - startHour * 60) / total) * 100;
              const width = Math.max(((e - s) / total) * 100, 1.5);
              return (
                <li key={o.id} className="board-row">
                  <div className="board-label">
                    <strong>{o.reference}</strong>
                    <span>{o.address}</span>
                  </div>
                  <div className="board-track">
                    {showNow && <i className="now" style={{ left: `${nowLeft}%` }} aria-hidden="true" />}
                    <span
                      className={`bar bar-${o.status}`}
                      style={{ left: `${left}%`, width: `${width}%` }}
                      title={`${o.reference}: ${timeOf(o.window_start)} to ${timeOf(o.window_end)}, ${o.weight_kg} kg, ${ORDER_STATUS_LABEL[o.status]}`}
                      aria-label={`${timeOf(o.window_start)} to ${timeOf(o.window_end)}, ${ORDER_STATUS_LABEL[o.status]}`}
                    >
                      <span className="bar-text">{o.weight_kg} kg</span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
