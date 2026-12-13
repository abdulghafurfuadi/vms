"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import "./sidebar.css";

interface SidebarProps {
  isOpen: boolean;
}

const navigationItems = [
  {
    label: "Requestor Dashboard",
    href: "/home/requestor",
    icon: "home",
  },
  {
    label: "VMD Dashboard",
    href: "/home/vmd",
    icon: "dashboard",
  },
  {
    label: "Approver Dashboard",
    href: "/home/approver",
    icon: "approval",
  },
];

// Navigation icons
function NavigationIcon({ name }: { name: string }) {
  if (name === "home") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V10Z" />
        <path d="M9 21v-7h6v7" />
      </svg>
    );
  }

  if (name === "dashboard") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 12l2 2 4-4" />
      <rect x="4" y="3" width="16" height="18" rx="2" />
    </svg>
  );
}

// Shared sidebar
export default function Sidebar({ isOpen }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      id="vms-navigation"
      className={`vms-sidebar ${
        isOpen ? "vms-sidebar-expanded" : "vms-sidebar-collapsed"
      }`}
    >
      <nav aria-label="Main navigation">

        {navigationItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/home" &&
              pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`vms-sidebar-link ${
                isActive ? "vms-sidebar-link-active" : ""
              }`}
              title={!isOpen ? item.label : undefined}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
            >
              <NavigationIcon name={item.icon} />

              <span className="vms-sidebar-label">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}