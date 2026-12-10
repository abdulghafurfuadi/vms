import type { VPE } from "../types/vpe";

import { mockVPERecords } from "./vpe.mock";

// Approver-specific record
export interface ApproverRecord extends VPE {
  approvalStage: "Requestor" | "PD/CMD";
  scoreScope: "A-G" | "A-H";
  canApprove: boolean;
}

// Statuses visible to the approver
const approverStatuses = [
  "Pending Approval",
  "Return for Amendment",
  "Completed",
];

// Generate approver records
export const mockApproverRecords: ApproverRecord[] =
  mockVPERecords
    .filter((record) =>
      approverStatuses.includes(record.status)
    )
    .map((record, index) => {
      const approvalStage =
        index % 2 === 0 ? "Requestor" : "PD/CMD";

      return {
        ...record,

        approvalStage,

        scoreScope:
          approvalStage === "Requestor" ? "A-G" : "A-H",

        canApprove:
          record.status === "Pending Approval",
      };
    });