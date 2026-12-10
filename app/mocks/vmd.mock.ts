import type { VMDRecord } from "../types/vmd";
import { mockVPERecords } from "./vpe.mock";

// Sample Requestors
const requestors = [
  "Aina Rahman",
  "Daniel Lim",
  "Nurul Izzah",
  "Ahmad Syukri",
];

// Sample Requestor Approvers
const requestorApprovers = [
  "Ir. Siti Liyana",
  "Hafizuddin Z.",
];

// Sample PD/CMD evaluators
const pdCmdUsers = [
  "Nurul Farhana",
  "Mohd Faizal",
];

// Sample PD/CMD Approvers
const pdCmdApprovers = [
  "Zulkifli Hashim",
  "Syarifah Nadia",
];

// Sample departments
const departments = [
  "Operations",
  "Engineering",
  "Maintenance",
  "Corporate Services",
];

// Generate VMD records
export const mockVMDRecords: VMDRecord[] =
  mockVPERecords.map((record, index) => ({
    ...record,

    requestor:
      requestors[index % requestors.length],

    requestorApprover:
      requestorApprovers[
        index % requestorApprovers.length
      ],

    pdCmd:
      pdCmdUsers[index % pdCmdUsers.length],

    pdCmdApprover:
      pdCmdApprovers[
        index % pdCmdApprovers.length
      ],

    department:
      departments[index % departments.length],

    contractStatus:
      index % 8 === 0
        ? "Canceled"
        : index % 3 === 0
          ? "Closed"
          : "Open",

    finalApproved:
      record.status === "Completed",
  }));