"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import Welcome from "./welcome";
import Status from "../requestor/status";
import Table from "./table";

import { mockVPERecords } from "../../mocks/vpe.mock";

import type {
  VPE,
  VPEStatus,
  VPECardStatus,
} from "../../types/vpe";

// Homepage status card values
const homeStatuses: VPECardStatus[] = [
  "Not Started",
  "In Progress",
  "Pending Approval",
  "Return for Amendment",
];

// Check whether a status belongs to the homepage cards
function isHomeStatus(
  status: VPEStatus
): status is VPECardStatus {
  return homeStatuses.some((item) => item === status);
}

// Homepage component
export default function HomePage() {
  const [records, setRecords] = useState<VPE[]>(
    mockVPERecords
  );

  const [selectedStatus, setSelectedStatus] =
    useState<VPEStatus | null>(null);

  // Calculate homepage status counts
  const counts = useMemo(() => {
    const result: Record<VPECardStatus, number> = {
      "Not Started": 0,
      "In Progress": 0,
      "Pending Approval": 0,
      "Return for Amendment": 0,
    };
    

    records.forEach((record) => {
      if (isHomeStatus(record.status)) {
        result[record.status]++;
      }
    });

    return result;
  }, [records]);
// Homepage records

const homeRecords = useMemo(() => {
  return records.filter((record) =>
    isHomeStatus(record.status)
  );
}, [records]);
  // Update a VPE record
  const updateVPE = (
    id: string,
    changes: Partial<VPE>
  ) => {
    setRecords((previous) =>
      previous.map((record) =>
        record.id === id
          ? { ...record, ...changes }
          : record
      )
    );
  };

  // Update selected status
  const handleStatusChange = (
    status: VPEStatus | null
  ) => {
    setSelectedStatus(status);
  };

  return (
    <main className="home-page">

      {/* Temporary VMD navigation */}
      <div className="temp-navigation">
        <Link
          href="/vmd"
          className="temp-vmd-button"
        >
          View VMD Dashboard →
        </Link>
      </div>

      {/* Welcome section */}
      <Welcome userName="User" />

      {/* Homepage status cards */}
      <Status
        counts={counts}
        selectedStatus={
          selectedStatus !== null &&
          isHomeStatus(selectedStatus)
            ? selectedStatus
            : null
        }
        onStatusChange={handleStatusChange}
      />

      {/* VPE table */}
      <Table
        data={homeRecords}
        selectedStatus={selectedStatus}
        onStatusChange={handleStatusChange}
        onUpdateVPE={updateVPE}
      />

    </main>
  );
}