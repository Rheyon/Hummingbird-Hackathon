// JEEVAN Type Definitions

export type Language = 'en' | 'ne';

export type HazardCategory =
  | 'EARTHQUAKE'
  | 'FLOOD'
  | 'LANDSLIDE'
  | 'FIRE'
  | 'STORM'
  | 'LIGHTNING'
  | 'THUNDERBOLT'
  | 'HAILSTORM'
  | 'COLD_WAVE'
  | 'HEAT_WAVE'
  | 'DROUGHT'
  | 'EPIDEMIC'
  | 'ANIMAL_ATTACK'
  | 'BOAT_CAPSIZE'
  | 'ROAD_ACCIDENT'
  | 'STRUCTURAL_COLLAPSE'
  | 'CHEMICAL_SPILL'
  | 'RADIATION'
  | 'AVALANCHE'
  | 'GLACIAL_LAKE_OUTBURST'
  | 'OTHER';

export type IncidentStatus =
  | 'PENDING'
  | 'AI_PROCESSING'
  | 'AI_COMPLETE'
  | 'UNDER_VERIFICATION'
  | 'VERIFIED'
  | 'REJECTED'
  | 'ARCHIVED';

export type UrgencyLevel = 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';

export type VerificationStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'NEEDS_MORE_INFO';

export interface Incident {
  id: string;
  title: string;
  description: string;
  hazardCategory: HazardCategory;
  severity: number; // 1-5
  status: IncidentStatus;
  urgency: UrgencyLevel;
  latitude: number;
  longitude: number;
  locationName: string;
  province: string;
  district: string;
  localLevel: string;
  wardNumber?: number;
  reporterName: string;
  reporterPhone?: string;
  reporterEmail?: string;
  imageUrl?: string;
  occurredAt: string;
  reportedAt: string;
  updatedAt?: string;
  verifiedAt?: string;
  verificationStatus?: VerificationStatus;
  verificationNotes?: string;
  aiAnalysis?: AIAnalysis;
  aiProcessedAt?: string;
  advice?: string;
}

export interface AIAnalysis {
  classification: {
    hazardCategory: HazardCategory;
    confidence: number;
    reasoning: string;
    alternativeCategories: Array<{ category: HazardCategory; confidence: number }>;
    severityEstimate: number;
    keywords: string[];
  };
  extraction: {
    casualties: {
      deaths: number | null;
      injured: number | null;
      missing: number | null;
    };
    affected: {
      families: number | null;
      individuals: number | null;
      households: number | null;
    };
    infrastructure: {
      housesDestroyed: number | null;
      housesDamaged: number | null;
      roadsAffected: string[];
      bridgesAffected: string[];
      schoolsAffected: number | null;
      healthFacilitiesAffected: number | null;
    };
    locationDetails: {
      specificLocation: string | null;
      coordinates: { lat: number; lng: number } | null;
    };
    responseActions: string[];
    needs: string[];
    language: Language;
  };
  summary: {
    summaryEn: string;
    summaryNe: string;
    keyPoints: string[];
    urgencyIndicators: string[];
  };
  triage: {
    priority: UrgencyLevel;
    recommendedActions: Array<{
      action: string;
      urgency: 'IMMEDIATE' | 'URGENT' | 'SCHEDULED';
      suggestedResources: string[];
    }>;
    riskFactors: string[];
    confidence: number;
    requiresHumanReview: boolean;
    reviewReason: string;
  };
}

export interface IncidentFilters {
  hazardCategory?: HazardCategory;
  urgency?: UrgencyLevel;
  status?: IncidentStatus;
  dateRange?: { start: string; end: string };
  province?: string;
  district?: string;
}

export interface DashboardStats {
  totalIncidents: number;
  pendingVerification: number;
  verified: number;
  critical: number;
  high: number;
  moderate: number;
  low: number;
  byHazard: Record<HazardCategory, number>;
  byProvince: Record<string, number>;
}

export interface Translations {
  en: Record<string, string>;
  ne: Record<string, string>;
}

// Demo data disclaimer
export const DEMO_DATA_DISCLAIMER = {
  en: '⚠️ DEMO DATA: This incident is sample data for demonstration purposes only. It does not represent a real disaster event.',
  ne: '⚠️ डेमो डेटा: यो घटना केवल प्रदर्शन प्रयोजनका लागि नमूना डेटा हो। यो वास्तविक विपद घटनाको प्रतिनिधित्व गर्दैन।',
};

// Hazard category labels
export const HAZARD_LABELS: Record<HazardCategory, { en: string; ne: string }> = {
  EARTHQUAKE: { en: 'Earthquake', ne: 'भूकम्प' },
  FLOOD: { en: 'Flood', ne: 'बाढ' },
  LANDSLIDE: { en: 'Landslide', ne: 'पहिरो' },
  FIRE: { en: 'Fire', ne: 'आगो' },
  STORM: { en: 'Storm', ne: 'आँधी/तुफान' },
  LIGHTNING: { en: 'Lightning', ne: 'बिजुली चम्का' },
  THUNDERBOLT: { en: 'Thunderbolt', ne: 'बिजुली चम्का' },
  HAILSTORM: { en: 'Hailstorm', ne: 'असिना' },
  COLD_WAVE: { en: 'Cold Wave', ne: 'शीतलहर' },
  HEAT_WAVE: { en: 'Heat Wave', ne: 'घाम्पात' },
  DROUGHT: { en: 'Drought', ne: 'सूखा' },
  EPIDEMIC: { en: 'Epidemic', ne: 'महामारी' },
  ANIMAL_ATTACK: { en: 'Animal Attack', ne: 'जन्तु आक्रमण' },
  BOAT_CAPSIZE: { en: 'Boat Capsize', ne: 'डुन्गा डुब्नु' },
  ROAD_ACCIDENT: { en: 'Road Accident', ne: 'सडक दुर्घटना' },
  STRUCTURAL_COLLAPSE: { en: 'Structural Collapse', ne: 'संरचनात्मक ढह' },
  CHEMICAL_SPILL: { en: 'Chemical Spill', ne: 'रासायनिक रिसाव' },
  RADIATION: { en: 'Radiation', ne: 'विकिरण' },
  AVALANCHE: { en: 'Avalanche', ne: 'हिमस्खलन' },
  GLACIAL_LAKE_OUTBURST: { en: 'Glacial Lake Outburst', ne: 'हिमताल बाहिरनिस्काशन' },
  OTHER: { en: 'Other', ne: 'अन्य' },
};

// Hazard category colors
export const HAZARD_COLORS: Record<HazardCategory, string> = {
  EARTHQUAKE: '#8B5CF6',
  FLOOD: '#3B82F6',
  LANDSLIDE: '#A3E635',
  FIRE: '#EF4444',
  STORM: '#6366F1',
  LIGHTNING: '#F59E0B',
  THUNDERBOLT: '#F59E0B',
  HAILSTORM: '#EC4899',
  COLD_WAVE: '#06B6D4',
  HEAT_WAVE: '#F97316',
  DROUGHT: '#EAB308',
  EPIDEMIC: '#14B8A6',
  ANIMAL_ATTACK: '#F43F5E',
  BOAT_CAPSIZE: '#0EA5E9',
  ROAD_ACCIDENT: '#84CC16',
  STRUCTURAL_COLLAPSE: '#64748B',
  CHEMICAL_SPILL: '#A855F7',
  RADIATION: '#E11D48',
  AVALANCHE: '#22D3EE',
  GLACIAL_LAKE_OUTBURST: '#06B6D4',
  OTHER: '#94A3B8',
};

// Urgency colors
export const URGENCY_COLORS: Record<UrgencyLevel, string> = {
  CRITICAL: '#DC2626',
  HIGH: '#EA580C',
  MODERATE: '#D97706',
  LOW: '#16A34A',
};

// Urgency labels
export const URGENCY_LABELS: Record<UrgencyLevel, { en: string; ne: string }> = {
  CRITICAL: { en: 'Critical', ne: 'अत्यावश्यक' },
  HIGH: { en: 'High', ne: 'उच्च' },
  MODERATE: { en: 'Moderate', ne: 'मध्यम' },
  LOW: { en: 'Low', ne: 'कम' },
};

// Status labels
export const STATUS_LABELS: Record<IncidentStatus, { en: string; ne: string }> = {
  PENDING: { en: 'Pending', ne: 'प्रतीक्षारत' },
  AI_PROCESSING: { en: 'AI Processing', ne: 'AI प्रक्रियाधीन' },
  AI_COMPLETE: { en: 'AI Complete', ne: 'AI पूर्ण' },
  UNDER_VERIFICATION: { en: 'Under Verification', ne: 'सत्यापनाधीन' },
  VERIFIED: { en: 'Verified', ne: 'सत्यापित' },
  REJECTED: { en: 'Rejected', ne: 'अस्वीकारित' },
  ARCHIVED: { en: 'Archived', ne: 'संग्रहित' },
};

// Verification status labels
export const VERIFICATION_LABELS: Record<VerificationStatus, { en: string; ne: string }> = {
  PENDING: { en: 'Pending', ne: 'प्रतीक्षारत' },
  APPROVED: { en: 'Approved', ne: 'स्वीकृत' },
  REJECTED: { en: 'Rejected', ne: 'अस्वीकारित' },
  NEEDS_MORE_INFO: { en: 'Needs More Info', ne: 'थप जानकारी चाहिन्छ' },
};

export interface IncidentFormData {
  title: string;
  description: string;
  hazardCategory: HazardCategory;
  severity: number;
  urgency: UrgencyLevel;
  latitude: number;
  longitude: number;
  locationName: string;
  province: string;
  district: string;
  localLevel?: string;
  wardNumber?: number;
  reporterName?: string;
  reporterPhone?: string;
  reporterEmail?: string;
  occurredAt: string;
}