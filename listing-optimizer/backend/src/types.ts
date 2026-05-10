export interface GenerateRequest {
  productName: string;
  features: string;
  platform: 'Amazon' | 'Shopify' | 'Etsy';
  language: string;
  tone: 'professional' | 'friendly' | 'urgent';
  keywordCount: number;
}

export interface GenerateResponse {
  title: string;
  bullet_points: string[];
  keywords: string[];
  remaining?: number;
}

export interface ErrorResponse {
  error: string;
}