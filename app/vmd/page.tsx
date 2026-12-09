"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import Overview from "../../components/vmd/overview";
import VMDStatus from "../../components/vmd/status";
import VMDTable from "../../components/vmd/table";

import { mockVMDRecords } from "../../mocks/vmd.mock";

import type { VPEStatus } from "../../types/vpe";
import type { VMDRecord } from "../../types/vmd";

// VMD dashboard
export default function VMDPage() {
  const [records] = useState<VMDRecord[]>(mockVMDRecords);

  const [selectedStatus, setSelectedStatus] =
    useState<VPEStatus | null>(null);

  const [selectedRecord, setSelectedRecord] =
    useState<VMDRecord | null>(null);
    // Export VMD records to Excel-compatible CSV
    const handleExport = () => {
    const filteredRecords = records.filter(
        (record) =>
        !selectedStatus || record.status === selectedStatus
    );

    const headers = [
        "PO / LA No.",
        "PO / LA Description",
        "Vendor Name",
        "VPE Status",
        "Pending Action",
        "Pending Action PIC",
        "Requestor",
        "Requestor Approver",
        "PD / CMD",
        "PD / CMD Approver",
        "Department",
        "Contract Status",
        "Score (%)",
    ];

    // Escape CSV values safely
    const escapeCSV = (value: string | number | null) => {
        let text = String(value ?? "");

        if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = filteredRecords.map((record) => [
        record.poLaNo,
        record.description,
        record.vendor,
        record.status,
        record.pendingAction,
        record.pendingActionBy,
        record.requestor,
        record.requestorApprover,
        record.pdCmd,
        record.pdCmdApprover,
        record.department,
        record.contractStatus,
        record.finalApproved ? record.score : null,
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
    link.download = "VMD_VPE_Records.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
    };


  // Calculate status counts
  const counts = useMemo(() => {
    const result: Record<VPEStatus, number> = {
      "Not Started": 0,
      "In Progress": 0,
      "Pending Evaluation": 0,
      "Pending Approval": 0,
      "Return for Amendment": 0,
      "Completed": 0,
    };

    records.forEach((record) => {
      result[record.status]++;
    });

    return result;
  }, [records]);

  return (
    <main className="vmd-page">

      {/* Temporary navigation */}
      <div className="temp-navigation">
        <Link href="/" className="temp-vmd-button">
          ← Back to Homepage
        </Link>
      </div>

      {/* VMD overview */}
      <Overview onExport={handleExport} />

      {/* Six status cards */}
      <VMDStatus
        counts={counts}
        selectedStatus={selectedStatus}
        onStatusChange={(status) => {
          setSelectedStatus(status);
        }}
      />

      {/* VMD table */}
      <VMDTable
        data={records}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        onView={setSelectedRecord}
        />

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
            onClick={(event) => event.stopPropagation()}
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
              <strong>Contract Status:</strong>{" "}
              {selectedRecord.contractStatus}
            </p>

            <p>
              <strong>Pending Action:</strong>{" "}
              {selectedRecord.pendingAction ?? "None"}
            </p>

            <p>
              <strong>Current PIC:</strong>{" "}
              {selectedRecord.pendingActionBy ?? "None"}
            </p>

            <p>
              <strong>Final Score:</strong>{" "}
              {selectedRecord.finalApproved &&
              selectedRecord.score !== null
                ? `${selectedRecord.score}%`
                : "Not finalized"}
            </p>

            <button
              type="button"
              onClick={() => setSelectedRecord(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </main>
  );
}