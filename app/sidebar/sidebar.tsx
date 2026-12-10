"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./sidebar.css";

// Sidebar properties
interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Navigation links
const navigation = [
  {
    label: "Requestor Dashboard",
    href: "/home/requestor",
  },
  {
    label: "Approver Dashboard",
    href: "/home/approver",
  },
  {
    label: "VMD Dashboard",
    href: "/home/vmd",
  },
];

// Sidebar component
export default function Sidebar({
  isOpen,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Close sidebar with Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  // Focus the close button
  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen]);

  return (
    <>
      {/* Sidebar overlay */}
      {isOpen && (
        <button
          type="button"
          className="vms-sidebar-overlay"
          aria-label="Close navigation"
          onClick={onClose}
        />
      )}

      {/* Sidebar navigation */}
      <aside
        id="vms-navigation"
        className={`vms-sidebar ${
          isOpen ? "vms-sidebar-open" : ""
        }`}
        aria-label="VMS navigation"
        aria-hidden={!isOpen}
        inert={!isOpen}
      >
        <div className="vms-sidebar-header">
          <div>
            <h2>VMS Navigation</h2>
            <p>Vendor Performance Evaluation</p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            className="vms-sidebar-close"
            aria-label="Close menu"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <nav className="vms-sidebar-links">
          {navigation.map((item) => {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`vms-sidebar-link ${
                  isActive ? "vms-sidebar-link-active" : ""
                }`}
                aria-current={isActive ? "page" : undefined}
                onClick={onClose}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="vms-sidebar-footer">
          <span>PROLINTAS VMS</span>
          <small>Phase 1: VPE Module</small>
        </div>
      </aside>
    </>
  );
}