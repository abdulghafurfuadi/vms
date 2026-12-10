import type { VPE, ContractStatus } from "./vpe";

// VMD record structure
export interface VMDRecord extends VPE {
  requestor: string;
  requestorApprover: string;
  pdCmd: string;
  pdCmdApprover: string;
  department: string;
  contractStatus: ContractStatus;
  finalApproved: boolean;
}