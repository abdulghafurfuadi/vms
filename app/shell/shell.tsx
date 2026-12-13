"use client";

import { useState, type ReactNode } from "react";

import Header from "../header/header";
import Sidebar from "../sidebar/sidebar";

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

  return (
    <div className="vms-shell">
      <Header
        isMenuOpen={isMenuOpen}
        onMenuClick={toggleMenu}
      />

      <div className="vms-shell-body">
        <Sidebar isOpen={isMenuOpen} />

        <div className="vms-shell-content">
          {children}
        </div>
      </div>
    </div>
  );
}