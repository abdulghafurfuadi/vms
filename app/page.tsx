"use client";

import { useMemo, useState } from "react";

import Welcome from "../components/home/welcome";
import Status from "../components/home/status";
import Table from "../components/home/table";

import { mockVPERecords } from "../mocks/vpe.mock";

import type {
  VPE,
  VPEStatus,
  VPECardStatus,
} from "../types/vpe";

export default function HomePage() {
  const [records, setRecords] =
    useState<VPE[]>(mockVPERecords);

  const [selectedStatus, setSelectedStatus] =
    useState<VPEStatus | null>(null);

  // Calculate status card counts
  const counts = useMemo(() => {
    const result: Record<VPECardStatus, number> = {
      "Not Started": 0,
      "In Progress": 0,
      "Pending Approval": 0,
      "Returned for Amendment": 0,
    };

    records.forEach((record) => {
      if (record.status !== "Completed") {
        result[record.status]++;
      }
    });

    return result;
  }, [records]);

  // Update a VPE record
  const updateVPE = (id: string, changes: Partial<VPE>) => {
    setRecords((previous) =>
      previous.map((record) =>
        record.id === id
          ? { ...record, ...changes }
          : record
      )
    );
  };

  return (
    <main className="home-page">
      <Welcome userName="Aina" />

      <Status
        counts={counts}
        selectedStatus={
          selectedStatus === "Completed" ? null : selectedStatus
        }
        onStatusChange={setSelectedStatus}
      />

      <Table
        key={selectedStatus ?? "all"}
        data={records}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        onUpdateVPE={updateVPE}
      />
    </main>
  );
}