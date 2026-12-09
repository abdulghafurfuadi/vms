"use client";

import "./status.css";
import type { VPECardStatus } from "../../types/vpe";
// Status card properties
interface StatusProps {
  counts: Record<VPECardStatus, number>;
  selectedStatus: VPECardStatus | null;
  onStatusChange: (status: VPECardStatus | null) => void;
}

// Status icon
function StatusIcon({ name }: { name: string }) {
  const icons: Record<string, React.ReactNode> = {
    play: (
      <>
        <circle cx="12" cy="12" r="10" />
        <polygon points="10 8 16 12 10 16 10 8" />
      </>
    ),

    hourglass: (
      <>
        <path d="M5 22h14" />
        <path d="M5 2h14" />
        <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
        <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
      </>
    ),

    clock: (
      <>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </>
    ),

    undo: (
      <>
        <path d="M9 14 4 9l5-5" />
        <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" />
      </>
    ),
  };

  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

// Status card configuration
const statusConfig: {
  title: VPECardStatus;
  label: string;
  icon: string;
  color: string;
}[] = [
  {
    title: "Not Started",
    label: "NOT STARTED",
    icon: "play",
    color: "gray",
  },
  {
    title: "In Progress",
    label: "IN PROGRESS",
    icon: "hourglass",
    color: "blue",
  },
  {
    title: "Pending Approval",
    label: "PENDING APPROVAL",
    icon: "clock",
    color: "yellow",
  },
  {
    title: "Returned for Amendment",
    label: "RETURNED FOR AMENDMENT",
    icon: "undo",
    color: "red",
  },
];

// Status cards component
export default function Status({
  counts,
  selectedStatus,
  onStatusChange,
}: StatusProps) {
  return (
    <section
      className="home-status-grid"
      aria-label="VPE status filters"
    >
      {statusConfig.map((status) => {
        const isSelected = selectedStatus === status.title;

        return (
          <button
            key={status.title}
            type="button"
            className={`home-status-card home-status-${status.color} ${
              isSelected ? "home-status-selected" : ""
            }`}
            aria-pressed={isSelected}
            aria-label={`Filter ${status.label}: ${
              counts[status.title] ?? 0
            } evaluations`}
            onClick={() =>
              onStatusChange(
                isSelected ? null : status.title
              )
            }
          >
            {/* Decorative waves */}
            <svg
              className="home-status-decoration"
              viewBox="0 0 288 108"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className="home-status-wave-one"
                d="M168 108 C222 104 256 76 288 32 L288 108 Z"
              />
              <path
                className="home-status-wave-two"
                d="M206 108 C244 102 268 84 288 58 L288 108 Z"
              />
            </svg>

            {/* Status title */}
            <span className="home-status-title">
              {status.label}
            </span>

            {/* Icon and count */}
            <span className="home-status-content">
              <span className="home-status-icon">
                <StatusIcon name={status.icon} />
              </span>

              <span className="home-status-number">
                {counts[status.title] ?? 0}
              </span>
            </span>
          </button>
        );
      })}
    </section>
  );
}