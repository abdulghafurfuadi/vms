"use client";

import type { ReactNode } from "react";
import type { VPEStatus } from "../../types/vpe";
import "./status.css";

// Status card properties
interface VMDStatusProps {
  counts: Record<VPEStatus, number>;
  selectedStatus: VPEStatus | null;
  onStatusChange: (status: VPEStatus | null) => void;
}

// Status icon
function StatusIcon({ name }: { name: string }) {
  const icons: Record<string, ReactNode> = {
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

    clipboard: (
      <>
        <rect width="8" height="4" x="8" y="2" rx="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="m9 14 2 2 4-4" />
      </>
    ),

    clock: (
      <>
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </>
    ),

    completed: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),

    return: (
      <>
        <path d="M9 14 4 9l5-5" />
        <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
      </>
    ),
  };

  return (
    <svg
      width="30"
      height="30"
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

// VMD status configuration
const statusConfig: {
  status: VPEStatus;
  label: string;
  icon: string;
  color: string;
}[] = [
  {
    status: "Not Started",
    label: "NOT STARTED",
    icon: "play",
    color: "gray",
  },
  {
    status: "In Progress",
    label: "IN PROGRESS",
    icon: "hourglass",
    color: "blue",
  },
  {
    status: "Pending Evaluation",
    label: "PENDING EVALUATION",
    icon: "clipboard",
    color: "yellow",
  },
  {
    status: "Pending Approval",
    label: "PENDING APPROVAL",
    icon: "clock",
    color: "yellow",
  },
  {
    status: "Completed",
    label: "COMPLETED",
    icon: "completed",
    color: "green",
  },
  {
    status: "Return for Amendment",
    label: "RETURN FOR AMEND.",
    icon: "return",
    color: "red",
  },
];

// VMD status cards
export default function VMDStatus({
  counts,
  selectedStatus,
  onStatusChange,
}: VMDStatusProps) {
  return (
    <section
      className="vmd-status-grid"
      aria-label="VMD status filters"
    >
      {statusConfig.map((item) => {
        const isSelected = selectedStatus === item.status;

        return (
          <button
            key={item.status}
            type="button"
            className={`vmd-status-card vmd-status-${item.color} ${
              isSelected ? "vmd-status-selected" : ""
            }`}
            aria-pressed={isSelected}
            aria-label={`${item.status}: ${
              counts[item.status]
            } evaluations`}
            onClick={() =>
              onStatusChange(
                isSelected ? null : item.status
              )
            }
          >
            {/* Decorative waves */}
            <svg
              className="vmd-status-decoration"
              viewBox="0 0 288 108"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className="vmd-wave-one"
                d="M168 108 C222 104 256 76 288 32 L288 108 Z"
              />

              <path
                className="vmd-wave-two"
                d="M206 108 C244 102 268 84 288 58 L288 108 Z"
              />
            </svg>

            {/* Status title */}
            <span className="vmd-status-title">
              {item.label}
            </span>

            {/* Status icon and number */}
            <span className="vmd-status-content">
              <span className="vmd-status-icon">
                <StatusIcon name={item.icon} />
              </span>

              <span className="vmd-status-number">
                {counts[item.status]}
              </span>
            </span>
          </button>
        );
      })}
    </section>
  );
}