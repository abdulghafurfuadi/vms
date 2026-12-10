"use client";

import "./overview.css";

// Overview properties
interface ApproverOverviewProps {
  userName: string;
  onExport?: () => void;
}

// Excel icon
function ExcelIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M8 13h2" />
      <path d="M14 13h2" />
      <path d="M8 17h2" />
      <path d="M14 17h2" />
    </svg>
  );
}

// Approver overview
export default function ApproverOverview({
  userName,
  onExport,
}: ApproverOverviewProps) {
  return (
    <section className="approver-overview">
      <div className="approver-overview-text">
        <h1 className="approver-overview-title">
          Hi, {userName}!
        </h1>

        <p className="approver-overview-subtitle">
          Evaluations assigned to you for approval or
          previously actioned.
        </p>
      </div>

      <button
        type="button"
        className="approver-export-button"
        onClick={onExport}
        disabled={!onExport}
        title={
          onExport
            ? "Export evaluations"
            : "Export will be available when the table is connected"
        }
      >
        <ExcelIcon />
        <span>Export to Excel</span>
      </button>
    </section>
  );
}