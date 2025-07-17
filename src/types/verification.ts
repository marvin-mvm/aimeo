
export interface VerificationState {
  generatingCodes: Set<string>;
  verifyingLinks: Set<string>;
  checkingStatus: Set<string>;
}

export interface VerificationActions {
  handleGenerateCode: (link: any) => Promise<void>;
  handleVerification: (link: any) => Promise<void>;
}
