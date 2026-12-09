import type { VPE, VPEStatus } from "../types/vpe";

// Sample statuses
const statuses: VPEStatus[] = [
  "Not Started",
  "In Progress",
  "Pending Approval",
  "Returned for Amendment",
  "Completed",
];

// Sample vendors
const vendors = [
  "Amal Image Resources Sdn Bhd",
  "Vendor G Services",
  "Vendor E Sdn. Bhd.",
  "Vendor C Engineering Sdn. Bhd.",
  "Vendor D Trading",
  "Vendor A Sdn. Bhd.",
  "Vendor H Supplies",
  "Vendor B Enterprise",
];

// Sample descriptions
const descriptions = [
  "Purchase of Pump",
  "CCTV maintenance",
  "Toll plaza canopy repair",
  "Office cleaning services",
  "Lamp post supply",
  "Road resurfacing works",
  "Slope protection works",
  "Highway LED lighting upgrade",
];

// Sample pending actions
const pendingActions: Record<VPEStatus, string | null> = {
  "Not Started": "Requestor Evaluation",
  "In Progress": "PD / CMD Evaluation",
  "Pending Approval": "Requestor Approval",
  "Returned for Amendment": "Requestor Amendment",
  "Completed": null,
};

// Sample responsible users
const responsibleUsers = [
  "Aina Rahman",
  "Daniel Lim",
  "Nurul Izzah",
  "Ir. Siti Liyana",
  "Nurul Farhana",
  "Zulkifli Hashim",
];

// Sample records
export const mockVPERecords: VPE[] = Array.from(
  { length: 48 },
  (_, index) => {
    const status = statuses[index % statuses.length];

    return {
      id: String(index + 1),

      poLaNo: `PO-2026-${String(400 - index).padStart(4, "0")}`,

      description: descriptions[index % descriptions.length],

      vendor: vendors[index % vendors.length],

      status,

      pendingAction: pendingActions[status],

      pendingActionBy:
        status === "Completed"
          ? null
          : responsibleUsers[index % responsibleUsers.length],

      score:
        status === "Completed"
          ? [94, 82, 62, 46, 35][index % 5]
          : null,

      viewed: false,
      notificationsEnabled: false,
    };
  }
);