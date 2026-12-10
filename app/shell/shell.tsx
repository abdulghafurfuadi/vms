"use client";

import { useCallback, useEffect, useState } from "react";

import Header from "../header/header";
import Sidebar from "../sidebar/sidebar";
import Footer from "../footer/footer";

// Shared VMS shell
export default function Shell({
  children,
}: {
  children: React.ReactNode;
}) {
  // Sidebar state
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Close sidebar
  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  // Toggle sidebar
  const toggleMenu = () => {
    setIsMenuOpen((previous) => !previous);
  };

  // Prevent background scrolling
  useEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  return (
    <>
      <Header
        isMenuOpen={isMenuOpen}
        onMenuClick={toggleMenu}
      />

      <Sidebar
        isOpen={isMenuOpen}
        onClose={closeMenu}
      />

      <div className="vms-page-content">
        {children}
      </div>

      <Footer />
    </>
  );
}