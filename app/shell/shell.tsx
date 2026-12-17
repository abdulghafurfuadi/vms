"use client";

import { Suspense, useState, type ReactNode } from "react";

import Header from "../header/header";
import Sidebar from "../sidebar/sidebar";
import Footer from "../footer/footer";

import "./shell.css";

interface ShellProps {
  children: ReactNode;
}

// Shared VMS layout
export default function Shell({ children }: ShellProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Toggle sidebar
  const toggleMenu = () => {
    setIsMenuOpen((previous) => !previous);
  };

  // Close mobile sidebar
  const closeMobileMenu = () => {
    if (window.matchMedia("(max-width: 768px)").matches) {
      setIsMenuOpen(false);
    }
  };

  return (
    <div className="vms-shell">
      <Header
        isMenuOpen={isMenuOpen}
        onMenuClick={toggleMenu}
      />

      <div className="vms-shell-body">

        {/* Mobile sidebar backdrop */}
        {isMenuOpen && (
          <button
            type="button"
            className="vms-sidebar-backdrop"
            aria-label="Close navigation menu"
            onClick={() => setIsMenuOpen(false)}
          />
        )}

        <Suspense fallback={null}>
          <Sidebar
            isOpen={isMenuOpen}
            onExpand={() => setIsMenuOpen(true)}
            onNavigate={closeMobileMenu}
          />
        </Suspense>

        <div className="vms-shell-content">
          <div className="vms-shell-page">
            {children}
          </div>

          <Footer />
        </div>
      </div>
    </div>
  );
}