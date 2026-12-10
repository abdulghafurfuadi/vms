import type { VPE, VPEStatus } from "../types/vpe";

// VPE statuses
const statuses: VPEStatus[] = [
  "Not Started",
  "In Progress",
  "Pending Evaluation",
  "Pending Approval",
  "Return for Amendment",
  "Completed",
];

// Sample vendors
// Fictional vendor names
const vendors = [
  "Amal Image Resources Sdn Bhd",
  "Vendor G Services",
  "Vendor E Sdn. Bhd.",
  "Vendor C Engineering Sdn. Bhd.",
  "Vendor D Trading",
  "Vendor A Sdn. Bhd.",
  "Vendor H Supplies",
  "Vendor B Enterprise",
  "Vendor F Engineering",
  "Vendor J Logistics",
  "Metro Infrastructure Services",
  "Cahaya Technical Solutions",
  "Pioneer Engineering Works",
  "Maju Industrial Resources",
  "Nusa Facility Management",
  "Bina Highway Services",
  "Apex Electrical Solutions",
  "Rangkaian Civil Engineering",
  "Sentral Maintenance Services",
  "Meridian Equipment Supply",
];

// Sample descriptions
// Sample PO/LA descriptions
const descriptions = [
  "Purchase of Pump",
  "CCTV Maintenance",
  "Toll Plaza Canopy Repair",
  "Office Cleaning Services",
  "Lamp Post Supply",
  "Road Resurfacing Works",
  "Slope Protection Works",
  "Highway LED Lighting Upgrade",
  "Generator Load Test",
  "Traffic Barrier Supply",
  "Drainage Maintenance",
  "Road Signage Installation",
  "Toll Booth HVAC Maintenance",
  "Emergency Road Repair",
  "Safety Barrier Replacement",
  "Electrical Distribution Maintenance",
  "Traffic Monitoring Equipment",
  "Highway Landscaping Services",
  "Pavement Condition Assessment",
  "Bridge Inspection Services",
  "Fire Protection System Maintenance",
  "Road Marking Works",
  "Toll Plaza Equipment Supply",
  "Network Infrastructure Upgrade",
  "Emergency Lighting Installation",
  "Slope Stabilisation Works",
  "Security System Maintenance",
  "Highway Cleaning Services",
  "Water Pump Maintenance",
  "Structural Engineering Consultancy",
];

// Pending actions
const pendingActions: Record<VPEStatus, string | null> = {
  "Not Started": "Requestor Evaluation",
  "In Progress": "Requestor Evaluation",
  "Pending Evaluation": "PD/CMD Evaluation",
  "Pending Approval": "Requestor Approval",
  "Return for Amendment": "Requestor Amendment",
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

// Scores covering all grading boundaries
const testScores = [
  100,
  95,
  90,
  89,
  85,
  75,
  70,
  69,
  65,
  60,
  55,
  54,
  50,
  45,
  40,
  39,
  35,
  20,
  10,
  0,
];

// Generate sample records
export const mockVPERecords: VPE[] = Array.from(
  { length: 120   },
  (_, index) => {
    // Every second record is completed for grading tests
    const status: VPEStatus =
      index % 2 === 0
        ? "Completed"
        : statuses[
            Math.floor(index / 2) % (statuses.length - 1)
          ];

    // Give completed records different scores
    const completedIndex = Math.floor(index / 2);

    const score =
      status === "Completed"
        ? testScores[completedIndex % testScores.length]
        : null;

    return {
      id: String(index + 1),

      poLaNo: `PO-2026-${String(400 - index).padStart(4, "0")}`,

      description:
        descriptions[index % descriptions.length],

      vendor:
        vendors[index % vendors.length],

      status,

      pendingAction: pendingActions[status],

      pendingActionBy:
        status === "Completed"
          ? null
          : responsibleUsers[
              index % responsibleUsers.length
            ],

      score,

      viewed: false,

      notificationsEnabled: false,
    };
  }
);