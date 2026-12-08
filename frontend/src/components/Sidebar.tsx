"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ApiStatus } from "./ApiStatus";
import { Mark } from "./Mark";

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const NAV = [
  {
    href: "/",
    label: "Overview",
    icon: (
      <Icon>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </Icon>
    ),
  },
  {
    href: "/orders",
    label: "Orders",
    icon: (
      <Icon>
        <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
        <path d="M3 7.5 12 12l9-4.5M12 12v9" />
      </Icon>
    ),
  },
  {
    href: "/fleet",
    label: "Fleet",
    icon: (
      <Icon>
        <path d="M2 6h11v9H2zM13 9h4l3 3v3h-7" />
        <circle cx="6.5" cy="17" r="1.8" />
        <circle cx="16.5" cy="17" r="1.8" />
      </Icon>
    ),
  },
  {
    href: "/depots",
    label: "Depots",
    icon: (
      <Icon>
        <path d="M3 10 12 4l9 6v10H3z" />
        <path d="M8 20v-6h8v6" />
      </Icon>
    ),
  },
];

const LATER = ["Live map", "Optimizer", "Analytics"];

export function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <aside className="sidebar">
        <div className="brand">
          <Mark />
          <span>Dispatch</span>
        </div>

        <nav aria-label="Main" className="nav">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={isActive(item.href) ? "nav-link active" : "nav-link"} aria-current={isActive(item.href) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="later">
          <p>Coming up</p>
          <ul>
            {LATER.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>

        <ApiStatus />
      </aside>

      {/* Phone navigation: a tab bar at the bottom, within thumb reach. */}
      <nav aria-label="Main" className="tabbar">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={isActive(item.href) ? "tab-item active" : "tab-item"} aria-current={isActive(item.href) ? "page" : undefined}>
            {item.icon}
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
