"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import "./header.css";

// Header properties
interface HeaderProps {
  userInitials?: string;
  notificationCount?: number;
  onSearch?: (keyword: string) => void;
  onNotificationClick?: () => void;
  onMenuClick?: () => void;
  isMenuOpen?: boolean;
}

// Search icon
function SearchIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

// Notification icon
function NotificationIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

// Hamburger menu icon
function MenuIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </svg>
  );
}

// Header component
export default function Header({
  userInitials = "AR",
  notificationCount = 0,
  onSearch,
  onNotificationClick,
  onMenuClick,
  isMenuOpen = false,
}: HeaderProps) {

  // Header visibility
  const [isVisible, setIsVisible] = useState(true);

  // Search keyword
  const [searchKeyword, setSearchKeyword] = useState("");

  // Profile dropdown
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Scroll tracking
  const lastScrollY = useRef(0);

  // Profile container reference
  const profileRef = useRef<HTMLDivElement>(null);

  // Detect scrolling direction
  useEffect(() => {
    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      const previousY = lastScrollY.current;
      const difference = currentY - previousY;

      if (currentY <= 10) {
        setIsVisible(true);
      } else if (difference > 5) {
        setIsVisible(false);
      } else if (difference < -5) {
        setIsVisible(true);
      }

      lastScrollY.current = currentY;
    };

    lastScrollY.current = window.scrollY;

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close profile dropdown on outside click or Escape
  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      const target = event.target;

      if (!(target instanceof Node)) return;

      if (
        profileRef.current &&
        !profileRef.current.contains(target)
      ) {
        setIsProfileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Handle global search input
  const handleSearchChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const keyword = event.target.value;

    setSearchKeyword(keyword);
    onSearch?.(keyword);
  };

  return (
      <header
        className={`vms-header ${
          isVisible ? "vms-header-visible" : "vms-header-hidden"
        }`}
      >
        <div className="vms-header-content">

          {/* Hamburger menu */}
          <button
            type="button"
            className="vms-menu-button"
            aria-label={
              isMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={isMenuOpen}
            aria-controls="vms-navigation"
            onClick={onMenuClick}
          >
            <MenuIcon />
          </button>

          {/* Logo and system title */}
          <div className="vms-header-brand">
            <Link
              href="/"
              className="vms-header-logo"
              aria-label="Go to VMS Main Page"
            >
              <Image
                src="/logo.png"
                alt="Prolintas VMS Logo"
                width={120}
                height={56}
                priority
              />
            </Link>

            <div className="vms-header-title">
              Vendor Performance Evaluation
            </div>
          </div>

          {/* Global search */}
          <div className="vms-header-search">
            <SearchIcon />

            <input
              type="search"
              placeholder="Search by keyword..."
              aria-label="Search across VMS"
              value={searchKeyword}
              onChange={handleSearchChange}
            />
          </div>

          {/* Notification and profile */}
          <div className="vms-header-actions">

            <button
              type="button"
              className="vms-notification-button"
              aria-label={`Notifications, ${notificationCount} unread`}
              onClick={onNotificationClick}
            >
              <NotificationIcon />

              {notificationCount > 0 && (
                <span className="vms-notification-count">
                  {notificationCount > 99
                    ? "99+"
                    : notificationCount}
                </span>
              )}
            </button>

            <div
              className="vms-profile-container"
              ref={profileRef}
            >
              <button
                type="button"
                className="vms-profile-button"
                aria-label="User profile"
                aria-expanded={isProfileOpen}
                onClick={() =>
                  setIsProfileOpen((previous) => !previous)
                }
              >
                {userInitials}
              </button>

              {isProfileOpen && (
                <div className="vms-profile-dropdown">
                  <strong>User Profile</strong>
                  <p>Account settings coming soon.</p>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>
    );
}