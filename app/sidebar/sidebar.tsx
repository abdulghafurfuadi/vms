"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import "./sidebar.css";

interface SidebarProps {
  isOpen: boolean;
  onExpand: () => void;
  onNavigate?: () => void;
}

type MenuKey = "requestor" | "vmd" | "approver";

const navigationGroups: {
  key: MenuKey;
  title: string;
  href: string;
}[] = [
  {
    key: "requestor",
    title: "Requestor",
    href: "/home/requestor",
  },
  {
    key: "vmd",
    title: "VMD",
    href: "/home/vmd",
    
  },
  {
    key: "approver",
    title: "Approver",
    href: "/home/approver",
  },
];

// Navigation icons
function NavigationIcon({ name }: { name: MenuKey }) {
  if (name === "requestor") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
        aria-hidden="true">
        <path d="M4 4h16v16H4z" />
        <path d="M8 9h8M8 13h8M8 17h5" />
      </svg>
    );
  }

  if (name === "vmd") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
        aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true">
      <path d="M9 12l2 2 4-4" />
      <rect x="4" y="3" width="16" height="18" rx="2" />
    </svg>
  );
}

// Dropdown arrow
function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      className={`vms-sidebar-chevron ${
        expanded ? "vms-sidebar-chevron-open" : ""
      }`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

// Shared sidebar
export default function Sidebar({
  isOpen,
  onExpand,
  onNavigate,
}: SidebarProps) {
  const pathname = usePathname();

  const [expandedGroup, setExpandedGroup] =
    useState<MenuKey | null>(null);

  // Toggle dropdown group
  const toggleGroup = (group: MenuKey) => {
    if (!isOpen) {
      onExpand();
      setExpandedGroup(group);
      return;
    }

    setExpandedGroup((previous) =>
      previous === group ? null : group
    );
  };

  return (
    <aside
      id="vms-navigation"
      className={`vms-sidebar ${
        isOpen
          ? "vms-sidebar-expanded"
          : "vms-sidebar-collapsed"
      }`}
    >
      <nav aria-label="Main navigation">
        {navigationGroups.map((group) => {
          const isExpanded = expandedGroup === group.key;

          const isActive =
            pathname === group.href ||
            pathname.startsWith(`${group.href}/`);

          return (
            <div
              key={group.key}
              className="vms-sidebar-group"
            >
              {/* Parent menu */}
              <button
                type="button"
                className={`vms-sidebar-parent ${
                  isActive ? "vms-sidebar-parent-active" : ""
                }`}
                onClick={() => toggleGroup(group.key)}
                aria-expanded={isOpen && isExpanded}
                aria-label={group.title}
                title={!isOpen ? group.title : undefined}
              >
                <NavigationIcon name={group.key} />

                <span className="vms-sidebar-parent-label">
                  {group.title}
                </span>

                <ChevronIcon expanded={isExpanded} />
              </button>

              {/* Dropdown submenu */}
              {isOpen && isExpanded && (
              <div className="vms-sidebar-submenu">
                <Link
                  href={group.href}
                  className={`vms-sidebar-sublink ${
                    pathname === group.href
                      ? "vms-sidebar-sublink-active"
                      : ""
                  }`}
                  aria-current={
                    pathname === group.href ? "page" : undefined
                  }
                  onClick={onNavigate}
                >
                  {group.title} Dashboard
                </Link>

                {group.key === "vmd" && (
                  <Link
                    href="/home/vmd/admin"
                    className={`vms-sidebar-sublink ${
                      pathname.startsWith("/home/vmd/admin")
                        ? "vms-sidebar-sublink-active"
                        : ""
                    }`}
                    aria-current={
                      pathname.startsWith("/home/vmd/admin")
                        ? "page"
                        : undefined
                    }
                    onClick={onNavigate}
                  >
                    Admin Panel
                  </Link>
                )}
              </div>
            )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}