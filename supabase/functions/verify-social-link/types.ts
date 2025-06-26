
export interface VerificationRequest {
  socialLinkId: string;
  platform: string;
  profileUrl: string;
  postUrl?: string;
}

export interface VerificationResponse {
  status: string;
  verification_code: string;
  message: string;
}

export interface ProfileData {
  name: string | null;
  location: string | null;
}

export interface ScrapedData {
  isVerified: boolean;
  scrapedContent: string;
  profileData: ProfileData;
}
