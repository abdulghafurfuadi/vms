// VPE status types
export type VPEStatus =
  | "Not Started"
  | "In Progress"
  | "Pending Approval"
  | "Returned for Amendment"
  | "Completed";

// VPE record structure
export interface VPE {
  id: string;
  poLaNo: string;
  description: string;
  vendor: string;
  status: VPEStatus;
  pendingAction: string | null;
  pendingActionBy: string | null;
  score: number | null;
  viewed: boolean;
  notificationsEnabled: boolean;
}

// Status card values
export type VPECardStatus = Exclude<VPEStatus, "Completed">;

// Available statuses
export const vpeStatuses: VPEStatus[] = [
  "Not Started",
  "In Progress",
  "Pending Approval",
  "Returned for Amendment",
  "Completed",
];