// VPE workflow statuses
export type VPEStatus =
  | "Not Started"
  | "In Progress"
  | "Pending Evaluation"
  | "Pending Approval"
  | "Return for Amendment"
  | "Completed";

// Homepage status card types
export type VPECardStatus = Exclude<
  VPEStatus,
  "Pending Evaluation" | "Completed"
>;

// Contract status
export type ContractStatus =
  | "Open"
  | "Closed"
  | "Canceled";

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

// Available VPE statuses
export const vpeStatuses: VPEStatus[] = [
  "Not Started",
  "In Progress",
  "Pending Evaluation",
  "Pending Approval",
  "Return for Amendment",
  "Completed",
];