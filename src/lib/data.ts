// JEEVAN Data Layer - JSON file-based persistence for MVP

import { Incident, HazardCategory, IncidentStatus, UrgencyLevel, VerificationStatus, DashboardStats, Language } from '@/types';
import fs from 'fs';
import path from 'path';

export type { HazardCategory, Language, UrgencyLevel, Incident };

// Nepal administrative data
export const NEPAL_PROVINCES = [
  { code: '1', nameEn: 'Koshi', nameNe: 'कोशी' },
  { code: '2', nameEn: 'Madhesh', nameNe: 'मधेश' },
  { code: '3', nameEn: 'Bagmati', nameNe: 'बागमती' },
  { code: '4', nameEn: 'Gandaki', nameNe: 'गण्डकी' },
  { code: '5', nameEn: 'Lumbini', nameNe: 'लुम्बिनी' },
  { code: '6', nameEn: 'Karnali', nameNe: 'कर्णाली' },
  { code: '7', nameEn: 'Sudurpashchim', nameNe: 'सुदूरपश्चिम' },
];

// Demo incident data
const DEMO_INCIDENTS: Incident[] = [
  {
    id: 'demo-1',
    title: 'Major Flood in Sunsari District',
    description: 'Heavy monsoon rainfall caused the Koshi River to breach its banks, flooding multiple villages in Sunsari district. Approximately 500 households affected. Emergency shelters established at local schools.',
    hazardCategory: 'FLOOD',
    severity: 4,
    status: 'VERIFIED',
    urgency: 'CRITICAL',
    latitude: 26.66,
    longitude: 87.16,
    locationName: 'Barahachhetra, Sunsari',
    province: 'Koshi',
    district: 'Sunsari',
    localLevel: 'Barahachhetra',
    wardNumber: 5,
    reporterName: 'Ram Sharma',
    reporterPhone: '+977-98XXXXXXXX',
    reporterEmail: 'ram.sharma@example.com',
    occurredAt: '2026-07-15T06:30:00Z',
    reportedAt: '2026-07-15T07:15:00Z',
    verifiedAt: '2026-07-15T10:30:00Z',
    verificationStatus: 'APPROVED',
    verificationNotes: 'Confirmed by district disaster management committee. Water levels receding.',
    aiAnalysis: {
      classification: {
        hazardCategory: 'FLOOD',
        confidence: 0.95,
        reasoning: 'Description mentions river breach, monsoon rainfall, flooding villages - classic flood indicators',
        alternativeCategories: [{ category: 'LANDSLIDE', confidence: 0.03 }, { category: 'STORM', confidence: 0.02 }],
        severityEstimate: 4,
        keywords: ['monsoon', 'river breach', 'flooding', 'households affected', 'emergency shelters'],
      },
      extraction: {
        casualties: { deaths: 2, injured: 12, missing: 5 },
        affected: { families: 500, individuals: 2500, households: 500 },
        infrastructure: {
          housesDestroyed: 45,
          housesDamaged: 280,
          roadsAffected: ['Mahendra Highway section', 'Local village roads'],
          bridgesAffected: ['Koshi bridge approach'],
          schoolsAffected: 3,
          healthFacilitiesAffected: 1,
        },
        locationDetails: {
          specificLocation: 'Barahachhetra municipality, wards 4-6',
          coordinates: { lat: 26.66, lng: 87.16 },
        },
        responseActions: ['Emergency shelters at schools', 'Rescue boats deployed', 'Relief distribution started'],
        needs: ['Food', 'Clean water', 'Medical supplies', 'Temporary shelter', 'Sanitation'],
        language: 'en',
      },
      summary: {
        summaryEn: 'Koshi River breach in Sunsari district has flooded multiple villages affecting 500 households. Two confirmed deaths, 12 injured, 5 missing. Emergency response underway with shelters established.',
        summaryNe: 'सुनसरी जिल्लामा कोशी नदीको किनार फाटेर ठाउँठाउँ बाढ पारेको छ। ५०० घरपरिवार प्रभावित। २ जनाको मृत्यु, १२ घाइते, ५ लापता। आपतकालीन प्रतिक्रिया सुरु।',
        keyPoints: [
          '500 households affected across multiple villages',
          '2 deaths, 12 injured, 5 missing',
          'Emergency shelters operational at local schools',
          'Rescue boats deployed for evacuation',
          'Relief distribution initiated',
        ],
        urgencyIndicators: ['Rising water levels', 'Continued rainfall forecast', 'Isolated communities'],
      },
      triage: {
        priority: 'CRITICAL',
        recommendedActions: [
          { action: 'Immediate evacuation of remaining at-risk communities', urgency: 'IMMEDIATE', suggestedResources: ['RESCUE_TEAM', 'AMBULANCE', 'EVACUATION_CENTER'] },
          { action: 'Deploy medical teams to emergency shelters', urgency: 'IMMEDIATE', suggestedResources: ['MEDICAL_FACILITY', 'RESCUE_TEAM'] },
          { action: 'Establish clean water and sanitation facilities', urgency: 'URGENT', suggestedResources: ['WATER_SUPPLY', 'COMMUNICATION'] },
          { action: 'Coordinate with district disaster management committee for relief distribution', urgency: 'URGENT', suggestedResources: ['FOOD_SUPPLY', 'COMMUNICATION'] },
        ],
        riskFactors: ['Continued heavy rainfall forecast', 'Potential for further river breach', 'Waterborne disease risk', 'Isolated communities without communication'],
        confidence: 0.92,
        requiresHumanReview: true,
        reviewReason: 'Critical priority always requires human verification before resource dispatch',
      },
    },
    aiProcessedAt: '2026-07-15T07:20:00Z',
  },
  {
    id: 'demo-2',
    title: 'Landslide Blocks Highway in Dhading',
    description: 'A major landslide occurred on the Prithvi Highway in Dhading district, completely blocking both lanes. Approximately 200 vehicles stranded. No casualties reported but road clearance expected to take 2-3 days.',
    hazardCategory: 'LANDSLIDE',
    severity: 3,
    status: 'VERIFIED',
    urgency: 'HIGH',
    latitude: 27.88,
    longitude: 84.90,
    locationName: 'Muralibhanjyang, Dhading',
    province: 'Bagmati',
    district: 'Dhading',
    localLevel: 'Muralibhanjyang',
    wardNumber: 3,
    reporterName: 'Traffic Police Dhading',
    reporterPhone: '+977-98XXXXXXXX',
    occurredAt: '2026-07-14T14:20:00Z',
    reportedAt: '2026-07-14T14:45:00Z',
    verifiedAt: '2026-07-14T16:00:00Z',
    verificationStatus: 'APPROVED',
    verificationNotes: 'Verified by traffic police. Alternative route via Mugling-Narayanghat advised.',
    aiAnalysis: {
      classification: {
        hazardCategory: 'LANDSLIDE',
        confidence: 0.98,
        reasoning: 'Explicit mention of landslide blocking highway, road clearance timeline - clear landslide event',
        alternativeCategories: [{ category: 'ROAD_ACCIDENT', confidence: 0.01 }, { category: 'STRUCTURAL_COLLAPSE', confidence: 0.01 }],
        severityEstimate: 3,
        keywords: ['landslide', 'highway blocked', 'vehicles stranded', 'road clearance', 'alternative route'],
      },
      extraction: {
        casualties: { deaths: 0, injured: 0, missing: 0 },
        affected: { families: 0, individuals: 500, households: 0 },
        infrastructure: {
          housesDestroyed: 0,
          housesDamaged: 0,
          roadsAffected: ['Prithvi Highway (both lanes)'],
          bridgesAffected: [],
          schoolsAffected: 0,
          healthFacilitiesAffected: 0,
        },
        locationDetails: {
          specificLocation: 'Prithvi Highway, Muralibhanjyang area',
          coordinates: { lat: 27.88, lng: 84.90 },
        },
        responseActions: ['Heavy machinery deployed for clearance', 'Traffic diverted via alternative route', 'Stranded passengers provided water/food'],
        needs: ['Heavy equipment', 'Fuel', 'Food/water for stranded travelers'],
        language: 'en',
      },
      summary: {
        summaryEn: 'Major landslide blocks Prithvi Highway in Dhading, stranding 200+ vehicles. No casualties. Clearance expected in 2-3 days. Traffic diverted via Mugling-Narayanghat route.',
        summaryNe: 'धादिङमा पृथ्वी राजमार्ग पहिरोले अवरुद्ध गरेको छ। २०० भन्दा बढी सवारी साधन अटकेका छन्। मानिस क्षति भएको छैन। २-३ दिनमा खोल्ने अनुमान।',
        keyPoints: [
          'Prithvi Highway completely blocked at Muralibhanjyang',
          '200+ vehicles stranded',
          'Zero casualties reported',
          'Alternative route via Mugling-Narayanghat active',
          'Heavy machinery deployed for clearance',
        ],
        urgencyIndicators: ['Major transport corridor disrupted', 'Monsoon continues, further slides possible', 'Stranded travelers need support'],
      },
      triage: {
        priority: 'HIGH',
        recommendedActions: [
          { action: 'Expedite road clearance with additional heavy machinery', urgency: 'IMMEDIATE', suggestedResources: ['RESCUE_TEAM', 'COMMUNICATION'] },
          { action: 'Provide food, water, medical aid to stranded travelers', urgency: 'URGENT', suggestedResources: ['FOOD_SUPPLY', 'WATER_SUPPLY', 'MEDICAL_FACILITY'] },
          { action: 'Monitor slope stability for secondary slides', urgency: 'URGENT', suggestedResources: ['RESCUE_TEAM'] },
          { action: 'Coordinate traffic management on alternative routes', urgency: 'SCHEDULED', suggestedResources: ['COMMUNICATION', 'POLICE_STATION'] },
        ],
        riskFactors: ['Continued rainfall may trigger secondary slides', 'Slope instability', 'Economic impact of highway closure'],
        confidence: 0.95,
        requiresHumanReview: true,
        reviewReason: 'High priority requires human verification before major resource allocation',
      },
    },
    aiProcessedAt: '2026-07-14T14:50:00Z',
  },
  {
    id: 'demo-3',
    title: 'Building Fire in Kathmandu Market',
    description: 'Fire broke out in a commercial building at Asan market area in Kathmandu. 15 shops damaged. Fire brigade controlled the fire after 3 hours. No casualties but significant property loss.',
    hazardCategory: 'FIRE',
    severity: 3,
    status: 'UNDER_VERIFICATION',
    urgency: 'HIGH',
    latitude: 27.70,
    longitude: 85.31,
    locationName: 'Asan, Kathmandu',
    province: 'Bagmati',
    district: 'Kathmandu',
    localLevel: 'Kathmandu',
    wardNumber: 30,
    reporterName: 'Mohan Lal Shrestha',
    reporterPhone: '+977-98XXXXXXXX',
    occurredAt: '2026-07-13T22:15:00Z',
    reportedAt: '2026-07-13T22:30:00Z',
    verificationStatus: 'PENDING',
    aiAnalysis: {
      classification: {
        hazardCategory: 'FIRE',
        confidence: 0.97,
        reasoning: 'Explicit mention of fire, commercial building, fire brigade response - clear fire incident',
        alternativeCategories: [{ category: 'CHEMICAL_SPILL', confidence: 0.02 }, { category: 'STRUCTURAL_COLLAPSE', confidence: 0.01 }],
        severityEstimate: 3,
        keywords: ['fire', 'commercial building', 'shops damaged', 'fire brigade', 'property loss'],
      },
      extraction: {
        casualties: { deaths: 0, injured: 0, missing: 0 },
        affected: { families: 15, individuals: 60, households: 15 },
        infrastructure: {
          housesDestroyed: 0,
          housesDamaged: 15,
          roadsAffected: [],
          bridgesAffected: [],
          schoolsAffected: 0,
          healthFacilitiesAffected: 0,
        },
        locationDetails: {
          specificLocation: 'Asan market area, Kathmandu Metropolitan City ward 30',
          coordinates: { lat: 27.70, lng: 85.31 },
        },
        responseActions: ['Fire brigade responded', 'Fire controlled after 3 hours', 'Area cordoned off'],
        needs: ['Damage assessment', 'Business recovery support', 'Fire safety inspection'],
        language: 'en',
      },
      summary: {
        summaryEn: 'Commercial building fire at Asan market, Kathmandu damaged 15 shops. No casualties. Fire controlled after 3 hours. Significant property damage estimated.',
        summaryNe: 'काठमाडौं असान बजारमा व्यावसायिक भवनमा आगोलाग्दा १५ पसल क्षतिग्रस्त। मानिस क्षति नभएको। ३ घण्टापछि आगो नियन्त्रणमा।',
        keyPoints: [
          '15 commercial shops damaged in Asan market',
          'Zero casualties',
          'Fire controlled after 3-hour operation',
          'Significant property loss',
          'Cause under investigation',
        ],
        urgencyIndicators: ['Dense urban area risk', 'Potential for spread to adjacent buildings', 'Economic impact on small businesses'],
      },
      triage: {
        priority: 'HIGH',
        recommendedActions: [
          { action: 'Conduct structural safety assessment of affected buildings', urgency: 'IMMEDIATE', suggestedResources: ['RESCUE_TEAM', 'FIRE_STATION'] },
          { action: 'Provide temporary relocation support for affected businesses', urgency: 'URGENT', suggestedResources: ['SHELTER', 'COMMUNICATION'] },
          { action: 'Investigate fire cause and enforce fire safety compliance', urgency: 'SCHEDULED', suggestedResources: ['POLICE_STATION', 'FIRE_STATION'] },
          { action: 'Coordinate compensation/insurance claims process', urgency: 'SCHEDULED', suggestedResources: ['COMMUNICATION'] },
        ],
        riskFactors: ['Old building stock in dense market area', 'Electrical wiring hazards', 'Limited fire access in narrow streets'],
        confidence: 0.93,
        requiresHumanReview: true,
        reviewReason: 'High priority requires human verification before resource dispatch',
      },
    },
    aiProcessedAt: '2026-07-13T22:35:00Z',
  },
  {
    id: 'demo-4',
    title: 'Earthquake Tremor Felt in Western Nepal',
    description: 'A magnitude 4.2 earthquake with epicenter near Surkhet was felt across Karnali and Lumbini provinces. No damage reported. Citizens reported shaking for 10-15 seconds.',
    hazardCategory: 'EARTHQUAKE',
    severity: 2,
    status: 'VERIFIED',
    urgency: 'LOW',
    latitude: 28.60,
    longitude: 81.62,
    locationName: 'Surkhet, Karnali',
    province: 'Karnali',
    district: 'Surkhet',
    localLevel: 'Birendranagar',
    wardNumber: 8,
    reporterName: 'National Seismological Center',
    reporterPhone: '+977-98XXXXXXXX',
    occurredAt: '2026-07-12T08:45:00Z',
    reportedAt: '2026-07-12T09:00:00Z',
    verifiedAt: '2026-07-12T09:30:00Z',
    verificationStatus: 'APPROVED',
    verificationNotes: 'Confirmed by National Seismological Center. Magnitude 4.2, depth 15km. No damage reports received.',
    aiAnalysis: {
      classification: {
        hazardCategory: 'EARTHQUAKE',
        confidence: 0.99,
        reasoning: 'Official seismological report with magnitude, epicenter, depth - definitive earthquake classification',
        alternativeCategories: [],
        severityEstimate: 2,
        keywords: ['earthquake', 'magnitude 4.2', 'epicenter', 'surkhet', 'tremor', 'shaking'],
      },
      extraction: {
        casualties: { deaths: 0, injured: 0, missing: 0 },
        affected: { families: 0, individuals: 0, households: 0 },
        infrastructure: {
          housesDestroyed: 0,
          housesDamaged: 0,
          roadsAffected: [],
          bridgesAffected: [],
          schoolsAffected: 0,
          healthFacilitiesAffected: 0,
        },
        locationDetails: {
          specificLocation: 'Epicenter near Birendranagar, Surkhet district',
          coordinates: { lat: 28.60, lng: 81.62 },
        },
        responseActions: ['Seismological monitoring continued', 'Public advisory issued', 'Building inspections in epicenter area'],
        needs: ['Continued monitoring', 'Public awareness on earthquake preparedness'],
        language: 'en',
      },
      summary: {
        summaryEn: 'Magnitude 4.2 earthquake near Surkhet felt across western Nepal. No damage or casualties reported. Depth 15km. Monitoring continues.',
        summaryNe: 'सुर्खेट नजिक रिक्टर ४.२ तीव्रताको भूकम्प पश्चिम नेपालमा महसूस गरिएको। क्षति वा मानिस नोक्सानी नभएको। गहराई १५ किमी।',
        keyPoints: [
          'Magnitude 4.2, depth 15km',
          'Epicenter near Surkhet',
          'Felt across Karnali and Lumbini provinces',
          'Zero damage or casualties',
          'Monitoring continues',
        ],
        urgencyIndicators: ['Aftershocks possible', 'Building vulnerability in region'],
      },
      triage: {
        priority: 'LOW',
        recommendedActions: [
          { action: 'Continue seismological monitoring for aftershocks', urgency: 'SCHEDULED', suggestedResources: ['COMMUNICATION'] },
          { action: 'Issue public advisory on earthquake preparedness', urgency: 'SCHEDULED', suggestedResources: ['COMMUNICATION'] },
          { action: 'Conduct rapid visual inspection of critical infrastructure in epicenter area', urgency: 'SCHEDULED', suggestedResources: ['RESCUE_TEAM'] },
        ],
        riskFactors: ['Aftershock probability', 'Existing building vulnerability'],
        confidence: 0.99,
        requiresHumanReview: true,
        reviewReason: 'All AI analyses require human review per protocol',
      },
    },
    aiProcessedAt: '2026-07-12T09:05:00Z',
  },
  {
    id: 'demo-5',
    title: 'Lightning Strike Kills Farmer in Rupandehi',
    description: 'A farmer was killed and two others injured by lightning while working in paddy fields in Rupandehi district. Incident occurred during afternoon thunderstorm.',
    hazardCategory: 'LIGHTNING',
    severity: 3,
    status: 'PENDING',
    urgency: 'MODERATE',
    latitude: 27.50,
    longitude: 83.45,
    locationName: 'Siddharthanagar, Rupandehi',
    province: 'Lumbini',
    district: 'Rupandehi',
    localLevel: 'Siddharthanagar',
    wardNumber: 12,
    reporterName: 'Local Police',
    reporterPhone: '+977-98XXXXXXXX',
    occurredAt: '2026-07-11T15:30:00Z',
    reportedAt: '2026-07-11T16:00:00Z',
    verificationStatus: 'PENDING',
    aiAnalysis: {
      classification: {
        hazardCategory: 'LIGHTNING',
        confidence: 0.96,
        reasoning: 'Explicit mention of lightning strike, casualties during thunderstorm - clear lightning incident',
        alternativeCategories: [{ category: 'STORM', confidence: 0.04 }],
        severityEstimate: 3,
        keywords: ['lightning', 'thunderstorm', 'farmer killed', 'paddy field', 'injured'],
      },
      extraction: {
        casualties: { deaths: 1, injured: 2, missing: 0 },
        affected: { families: 3, individuals: 3, households: 3 },
        infrastructure: {
          housesDestroyed: 0,
          housesDamaged: 0,
          roadsAffected: [],
          bridgesAffected: [],
          schoolsAffected: 0,
          healthFacilitiesAffected: 0,
        },
        locationDetails: {
          specificLocation: 'Paddy fields near Siddharthanagar',
          coordinates: { lat: 27.50, lng: 83.45 },
        },
        responseActions: ['Police investigation', 'Bodies sent for post-mortem', 'Injured taken to hospital'],
        needs: ['Family support', 'Medical care for injured', 'Lightning safety awareness'],
        language: 'en',
      },
      summary: {
        summaryEn: 'Lightning strike in Rupandehi paddy fields kills one farmer, injures two others during afternoon thunderstorm. Victims taken to hospital.',
        summaryNe: 'रुपन्देहीको धानमा बिजुली चम्काउँदा एक किसानको मृत्यु, दुई घाइते। दिउँसो आँधीपानीको समयमा घटना।',
        keyPoints: [
          '1 death, 2 injured from lightning strike',
          'Occurred in paddy fields during thunderstorm',
          'Victims transported to hospital',
          'Police investigation underway',
        ],
        urgencyIndicators: ['Monsoon thunderstorms continuing', 'Agricultural workers at high risk'],
      },
      triage: {
        priority: 'MODERATE',
        recommendedActions: [
          { action: 'Provide compensation support to affected families', urgency: 'URGENT', suggestedResources: ['COMMUNICATION', 'MEDICAL_FACILITY'] },
          { action: 'Conduct lightning safety awareness campaign for farmers', urgency: 'SCHEDULED', suggestedResources: ['COMMUNICATION'] },
          { action: 'Ensure medical treatment for injured', urgency: 'IMMEDIATE', suggestedResources: ['MEDICAL_FACILITY', 'AMBULANCE'] },
        ],
        riskFactors: ['Continued monsoon thunderstorms', 'Outdoor agricultural workers vulnerable', 'Limited early warning for localized strikes'],
        confidence: 0.91,
        requiresHumanReview: true,
        reviewReason: 'Moderate priority requires human verification',
      },
    },
    aiProcessedAt: '2026-07-11T16:05:00Z',
  },
  {
    id: 'demo-6',
    title: 'Storm Damages Homes in Kailali',
    description: 'Severe storm with high winds damaged roofs of 30+ houses in Kailali district. Fallen trees blocked local roads. No casualties reported. Power supply disrupted in affected areas.',
    hazardCategory: 'STORM',
    severity: 2,
    status: 'AI_COMPLETE',
    urgency: 'MODERATE',
    latitude: 28.75,
    longitude: 80.60,
    locationName: 'Dhangadhi, Kailali',
    province: 'Sudurpashchim',
    district: 'Kailali',
    localLevel: 'Dhangadhi',
    wardNumber: 7,
    reporterName: 'Ward Chairperson',
    reporterPhone: '+977-98XXXXXXXX',
    occurredAt: '2026-07-10T19:00:00Z',
    reportedAt: '2026-07-10T20:30:00Z',
    verificationStatus: 'PENDING',
    aiAnalysis: {
      classification: {
        hazardCategory: 'STORM',
        confidence: 0.94,
        reasoning: 'Severe storm with high winds, roof damage, fallen trees - classic storm/wind event',
        alternativeCategories: [{ category: 'FIRE', confidence: 0.03 }, { category: 'OTHER', confidence: 0.03 }],
        severityEstimate: 2,
        keywords: ['storm', 'high winds', 'roof damage', 'fallen trees', 'power disruption', 'roads blocked'],
      },
      extraction: {
        casualties: { deaths: 0, injured: 0, missing: 0 },
        affected: { families: 35, individuals: 175, households: 35 },
        infrastructure: {
          housesDestroyed: 0,
          housesDamaged: 35,
          roadsAffected: ['Local village roads (trees)'],
          bridgesAffected: [],
          schoolsAffected: 1,
          healthFacilitiesAffected: 0,
        },
        locationDetails: {
          specificLocation: 'Dhangadhi sub-metropolitan city, wards 6-8',
          coordinates: { lat: 28.75, lng: 80.60 },
        },
        responseActions: ['Tree clearance from roads started', 'Emergency roof tarpaulins distributed', 'Power restoration crews dispatched'],
        needs: ['Roofing materials', 'Tree clearance equipment', 'Power restoration', 'Temporary shelter'],
        language: 'en',
      },
      summary: {
        summaryEn: 'Severe storm in Kailali damages 35+ house roofs, blocks roads with fallen trees. No casualties. Power disrupted. Emergency tarpaulins distributed.',
        summaryNe: 'कैलालीमा प्रचण्ड आँधीले ३५ भन्दा बढी घरका छान्नो क्षतिग्रस्त गरेको। रुख पर्ने बाटो अवरुद्ध। मानिस क्षति नभएको। बिजुली बाधित।',
        keyPoints: [
          '35+ houses with roof damage',
          'Roads blocked by fallen trees',
          'Power supply disrupted',
          'Zero casualties',
          'Emergency tarpaulins distributed',
        ],
        urgencyIndicators: ['Exposed households to elements', 'Power outage affecting communications', 'Further storms forecast'],
      },
      triage: {
        priority: 'MODERATE',
        recommendedActions: [
          { action: 'Distribute emergency shelter materials (tarpaulins, ropes)', urgency: 'IMMEDIATE', suggestedResources: ['SHELTER', 'EVACUATION_CENTER'] },
          { action: 'Clear roads and restore power supply', urgency: 'URGENT', suggestedResources: ['COMMUNICATION', 'POWER_SUPPLY', 'RESCUE_TEAM'] },
          { action: 'Assess structural damage to homes', urgency: 'URGENT', suggestedResources: ['RESCUE_TEAM'] },
          { action: 'Monitor weather for further storm activity', urgency: 'SCHEDULED', suggestedResources: ['COMMUNICATION'] },
        ],
        riskFactors: ['Further storms forecast', 'Exposed households vulnerable to rain', 'Power outage hampers communication'],
        confidence: 0.89,
        requiresHumanReview: true,
        reviewReason: 'Moderate priority requires human verification',
      },
    },
    aiProcessedAt: '2026-07-10T20:35:00Z',
  },
];

// File-based persistence
const DATA_DIR = path.join(process.cwd(), 'data');
const INCIDENTS_FILE = path.join(DATA_DIR, 'incidents.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadIncidents(): Incident[] {
  try {
    ensureDataDir();
    if (fs.existsSync(INCIDENTS_FILE)) {
      const data = fs.readFileSync(INCIDENTS_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (error) {
    console.error('Failed to load incidents from file, using demo data:', error);
  }
  return [...DEMO_INCIDENTS];
}

function saveIncidents(incidents: Incident[]): void {
  try {
    ensureDataDir();
    fs.writeFileSync(INCIDENTS_FILE, JSON.stringify(incidents, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to save incidents to file:', error);
  }
}

// Initialize incidents from file or demo data
let incidents: Incident[] = loadIncidents();

// If file was empty or missing, save demo data
if (!fs.existsSync(INCIDENTS_FILE) || incidents.length === 0) {
  incidents = [...DEMO_INCIDENTS];
  saveIncidents(incidents);
}

export function getAllIncidents(): Incident[] {
  return [...incidents].sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
}

export function getIncidentById(id: string): Incident | undefined {
  return incidents.find((inc) => inc.id === id);
}

export function createIncident(incident: Omit<Incident, 'id' | 'reportedAt' | 'status'> & { status?: IncidentStatus }): Incident {
  const newIncident: Incident = {
    ...incident,
    id: `inc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    reportedAt: new Date().toISOString(),
    status: incident.status || 'PENDING',
  };
  incidents.unshift(newIncident);
  saveIncidents(incidents);
  return newIncident;
}

export function updateIncident(id: string, updates: Partial<Incident>): Incident | null {
  const index = incidents.findIndex((inc) => inc.id === id);
  if (index === -1) return null;
  incidents[index] = { ...incidents[index], ...updates, updatedAt: new Date().toISOString() };
  saveIncidents(incidents);
  return incidents[index];
}

export function deleteIncident(id: string): boolean {
  const index = incidents.findIndex((inc) => inc.id === id);
  if (index === -1) return false;
  incidents.splice(index, 1);
  saveIncidents(incidents);
  return true;
}

export function getDashboardStats(): DashboardStats {
  const all = getAllIncidents();
  const byHazard: Record<HazardCategory, number> = {} as Record<HazardCategory, number>;
  const byProvince: Record<string, number> = {};

  for (const inc of all) {
    byHazard[inc.hazardCategory] = (byHazard[inc.hazardCategory] || 0) + 1;
    byProvince[inc.province] = (byProvince[inc.province] || 0) + 1;
  }

  return {
    totalIncidents: all.length,
    pendingVerification: all.filter((i) => i.status === 'PENDING' || i.status === 'AI_PROCESSING' || i.status === 'AI_COMPLETE').length,
    verified: all.filter((i) => i.status === 'VERIFIED').length,
    critical: all.filter((i) => i.urgency === 'CRITICAL').length,
    high: all.filter((i) => i.urgency === 'HIGH').length,
    moderate: all.filter((i) => i.urgency === 'MODERATE').length,
    low: all.filter((i) => i.urgency === 'LOW').length,
    byHazard,
    byProvince,
  };
}

export function filterIncidents(filters: {
  hazardCategory?: HazardCategory;
  urgency?: UrgencyLevel;
  status?: IncidentStatus | IncidentStatus[];
  province?: string;
  district?: string;
}): Incident[] {
  let result = getAllIncidents();
  if (filters.hazardCategory) result = result.filter((i) => i.hazardCategory === filters.hazardCategory);
  if (filters.urgency) result = result.filter((i) => i.urgency === filters.urgency);
  if (filters.status) {
    const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
    result = result.filter((i) => statuses.includes(i.status as IncidentStatus));
  }
  if (filters.province) result = result.filter((i) => i.province === filters.province);
  if (filters.district) result = result.filter((i) => i.district === filters.district);
  return result;
}

// AI Analysis types
export interface AIClassificationInput {
  title: string;
  description: string;
  language: Language;
}

export interface AIClassificationOutput {
  hazardCategory: HazardCategory;
  confidence: number;
  reasoning: string;
  alternativeCategories: Array<{ category: HazardCategory; confidence: number }>;
  severityEstimate: number;
  keywords: string[];
}

export interface AIExtractionInput {
  text: string;
  language: Language;
  hazardCategory: HazardCategory;
}

export interface AIExtractionOutput {
  casualties: { deaths: number | null; injured: number | null; missing: number | null };
  affected: { families: number | null; individuals: number | null; households: number | null };
  infrastructure: { housesDestroyed: number | null; housesDamaged: number | null; roadsAffected: string[]; bridgesAffected: string[]; schoolsAffected: number | null; healthFacilitiesAffected: number | null };
  locationDetails: { specificLocation: string | null; coordinates: { lat: number; lng: number } | null };
  responseActions: string[];
  needs: string[];
  language: Language;
}

export interface AISummaryInput {
  title: string;
  description: string;
  extractedEntities: AIExtractionOutput;
  language: Language;
}

export interface AISummaryOutput {
  summaryEn: string;
  summaryNe: string;
  keyPoints: string[];
  urgencyIndicators: string[];
}

export interface AITriageInput {
  classification: AIClassificationOutput;
  extraction: AIExtractionOutput;
  summary: AISummaryOutput;
}

export interface AITriageOutput {
  priority: UrgencyLevel;
  recommendedActions: Array<{ action: string; urgency: 'IMMEDIATE' | 'URGENT' | 'SCHEDULED'; suggestedResources: string[] }>;
  riskFactors: string[];
  confidence: number;
  requiresHumanReview: boolean;
  reviewReason: string;
}