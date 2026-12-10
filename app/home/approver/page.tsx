"use client";

import { useMemo, useState } from "react";

import ApproverOverview from "./overview";
import ApproverStatus from "./status";
import ApproverTable from "./table";
import { useRouter } from "next/navigation";

import {
  mockApproverRecords,
  type ApproverRecord,
} from "../../mocks/approver.mock";

import type { VPEStatus } from "../../types/vpe";

// Approver homepage
export default function ApproverPage() {
  const [records] = useState<ApproverRecord[]>(
    mockApproverRecords
  );

  const router = useRouter();

  const [selectedStatus, setSelectedStatus] =
    useState<VPEStatus | null>(null);

  const [selectedRecord, setSelectedRecord] =
    useState<ApproverRecord | null>(null);

  const [message, setMessage] = useState("");

  // Calculate card counts
  const counts = useMemo(() => {
    return {
      "Pending Approval": records.filter(
        (record) =>
          record.status === "Pending Approval"
      ).length,

      "Return for Amendment": records.filter(
        (record) =>
          record.status === "Return for Amendment"
      ).length,
    };
  }, [records]);

  // CSV export
  const handleExport = () => {
    const exportRecords = records.filter(
      (record) =>
        !selectedStatus ||
        record.status === selectedStatus
    );

    const headers = [
      "PO / LA No.",
      "PO / LA Description",
      "Vendor Name",
      "VPE Status",
      "Pending Action",
      "Pending Action By",
      "Score",
      "Approval Stage",
    ];

    const escapeCSV = (
      value: string | number | null
    ) => {
      let text = String(value ?? "");

      if (/^\s*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = exportRecords.map((record) => [
      record.poLaNo,
      record.description,
      record.vendor,
      record.status,
      record.pendingAction,
      record.pendingActionBy,
      record.score,
      record.approvalStage,
    ]);

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) =>
        row.map(escapeCSV).join(",")
      ),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Approver_VPE_Records.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

    // Open full approval page
    const handleOpenApproval = (record: ApproverRecord) => {
    router.push(`/home/approver/${encodeURIComponent(record.id)}`);
    };

  return (
    <main className="approver-page">
      {/* Overview */}
      <ApproverOverview
        userName="Ir. Siti Liyana"
        onExport={handleExport}
      />

      {/* Two status cards */}
      <ApproverStatus
        counts={counts}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
      />

      {/* Evaluation table */}
      <ApproverTable
        data={records}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        onView={setSelectedRecord}
        onOpenApproval={handleOpenApproval}
      />

      {/* Temporary message */}
      {message && (
        <div
          className="home-table-message"
          role="status"
        >
          {message}

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            ×
          </button>
        </div>
      )}

      {/* Temporary summary preview */}
      {selectedRecord && (
        <div
          className="vmd-preview-overlay"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="vmd-preview"
            role="dialog"
            aria-modal="true"
            aria-label="VPE Summary"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <h2>VPE Summary</h2>

            <p>
              <strong>PO / LA:</strong>{" "}
              {selectedRecord.poLaNo}
            </p>

            <p>
              <strong>Description:</strong>{" "}
              {selectedRecord.description}
            </p>

            <p>
              <strong>Vendor:</strong>{" "}
              {selectedRecord.vendor}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {selectedRecord.status}
            </p>

            <p>
              <strong>Approval Stage:</strong>{" "}
              {selectedRecord.approvalStage}
            </p>

            <p>
              <strong>Score:</strong>{" "}
              {selectedRecord.score === null
                ? "Not available"
                : `${selectedRecord.score}%`}
            </p>

            <button
              type="button"
              onClick={() =>
                setSelectedRecord(null)
              }
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}