"use client";

import "./overview.css";

// Overview properties
interface OverviewProps {
  onExport?: () => void;
  isExporting?: boolean;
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

// VMD overview component
export default function Overview({
  onExport,
  isExporting = false,
}: OverviewProps) {
  return (
    <section className="vmd-overview">

      {/* Page heading */}
      <div className="vmd-overview-text">
        <h1 className="vmd-overview-title">
          Vendor Management Department (VMD)
        </h1>

        <p className="vmd-overview-subtitle">
          Monitor all PROLINTAS VPE evaluations and PIC
          accountability across every approval stage.
        </p>
      </div>

      {/* Export button */}
      <button
        type="button"
        className="vmd-export-button"
        onClick={onExport}
        disabled={isExporting || !onExport}
        title={
          onExport
            ? "Export VPE records to Excel"
            : "Export will be available when the VMD table is connected"
        }
      >
        <ExcelIcon />

        <span>
          {isExporting ? "Exporting..." : "Export to Excel"}
        </span>
      </button>

    </section>
  );
}