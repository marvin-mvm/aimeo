
export interface AnalysisRequest {
  profileId: string;
  links: Array<{
    id: string;
    url: string;
    title?: string;
    description?: string;
  }>;
}

export interface ContentAnalysis {
  skills?: string[];
  expertise_areas?: string[];
  experience?: string;
  achievements?: string[];
  summary?: string;
  raw_analysis?: string;
  analysis_method?: string;
  original_error?: string;
}

export interface LinkProcessingResult {
  success: boolean;
  error?: string;
}

export interface EcommerceData {
  products: string[];
  services: string[];
  brands: string[];
}
