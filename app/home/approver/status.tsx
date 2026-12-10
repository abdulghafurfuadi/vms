"use client";

import type { VPEStatus } from "../../types/vpe";
import "./status.css";

// Approver status properties
interface ApproverStatusProps {
  counts: {
    "Pending Approval": number;
    "Return for Amendment": number;
  };
  selectedStatus: VPEStatus | null;
  onStatusChange: (status: VPEStatus | null) => void;
}

// Status icons
function StatusIcon({
  type,
}: {
  type: "pending" | "returned";
}) {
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
      {type === "pending" ? (
        <>
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </>
      ) : (
        <>
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
        </>
      )}
    </svg>
  );
}

// Status configuration
const statusConfig = [
  {
    status: "Pending Approval" as const,
    label: "PENDING APPROVAL",
    icon: "pending" as const,
    color: "yellow",
  },
  {
    status: "Return for Amendment" as const,
    label: "RETURN FOR AMENDMENT",
    icon: "returned" as const,
    color: "red",
  },
];

// Approver status cards
export default function ApproverStatus({
  counts,
  selectedStatus,
  onStatusChange,
}: ApproverStatusProps) {
  return (
    <section
      className="approver-status-grid"
      aria-label="Approver status filters"
    >
      {statusConfig.map((item) => {
        const isSelected = selectedStatus === item.status;

        return (
          <button
            key={item.status}
            type="button"
            className={`approver-status-card approver-status-${item.color} ${
              isSelected ? "approver-status-selected" : ""
            }`}
            aria-pressed={isSelected}
            onClick={() =>
              onStatusChange(
                isSelected ? null : item.status
              )
            }
          >
            {/* Decorative waves */}
            <svg
              className="approver-status-decoration"
              viewBox="0 0 288 108"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className="approver-wave-one"
                d="M168 108 C222 104 256 76 288 32 L288 108 Z"
              />

              <path
                className="approver-wave-two"
                d="M206 108 C244 102 268 84 288 58 L288 108 Z"
              />
            </svg>

            <span className="approver-status-title">
              {item.label}
            </span>

            <span className="approver-status-content">
              <span className="approver-status-icon">
                <StatusIcon type={item.icon} />
              </span>

              <span className="approver-status-number">
                {counts[item.status]}
              </span>
            </span>
          </button>
        );
      })}
    </section>
  );
}