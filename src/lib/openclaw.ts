// JEEVAN OpenClaw/Discord Integration - Critical Incident Notifications
// This module handles sending verified critical incidents to Discord via OpenClaw webhook

import { Incident, UrgencyLevel } from '@/types';

interface DiscordEmbed {
  title: string;
  description: string;
  color: number;
  fields: Array<{
    name: string;
    value: string;
    inline: boolean;
  }>;
  footer: {
    text: string;
  };
  timestamp: string;
}

interface DiscordPayload {
  content?: string;
  embeds: DiscordEmbed[];
  username?: string;
  avatar_url?: string;
}

interface OpenClawConfig {
  webhookUrl: string;
  testMode: boolean;
  enabled: boolean;
}

// Get configuration from environment
function getConfig(): OpenClawConfig {
  const webhookUrl = process.env.OPENCLAW_WEBHOOK_URL || process.env.DISCORD_WEBHOOK_URL || '';
  const testMode = process.env.OPENCLAW_TEST_MODE === 'true';
  const enabled = process.env.OPENCLAW_ENABLED === 'true' && !!webhookUrl;

  return { webhookUrl, testMode, enabled };
}

// Urgency to color mapping
const URGENCY_COLORS: Record<UrgencyLevel, number> = {
  CRITICAL: 0xFF0000,  // Red
  HIGH: 0xFF8C00,      // Orange
  MODERATE: 0xFFD700,  // Gold
  LOW: 0x00FF00,       // Green
};

// Hazard category to emoji mapping
const HAZARD_EMOJIS: Record<string, string> = {
  EARTHQUAKE: '🌍',
  FLOOD: '🌊',
  LANDSLIDE: '🏔️',
  FIRE: '🔥',
  STORM: '⛈️',
  LIGHTNING: '⚡',
  AVALANCHE: '🏔️❄️',
  DROUGHT: '🏜️',
  HEATWAVE: '🌡️',
  COLDWAVE: '🥶',
  EPIDEMIC: '🦠',
  ANIMAL_INCIDENT: '🐾',
  STRUCTURAL_COLLAPSE: '🏚️',
  ROAD_ACCIDENT: '🚗💥',
  AIR_ACCIDENT: '✈️💥',
  WATER_ACCIDENT: '🛥️💥',
  CHEMICAL_SPILL: '☣️',
  RADIATION: '☢️',
  EXPLOSION: '💥',
  OTHER: '⚠️',
};

/**
 * Build a Discord embed for a critical incident
 */
function buildIncidentEmbed(incident: Incident): DiscordEmbed {
  const hazardEmoji = HAZARD_EMOJIS[incident.hazardCategory] || '⚠️';
  const urgencyColor = URGENCY_COLORS[incident.urgency] || 0xFF0000;

  // Build description with bilingual support
  const descriptionLines = [
    `**${incident.title}**`,
    '',
    incident.aiAnalysis?.summary?.summaryEn || incident.description,
  ];

  if (incident.aiAnalysis?.summary?.summaryNe) {
    descriptionLines.push('');
    descriptionLines.push(`*${incident.aiAnalysis.summary.summaryNe}*`);
  }

  return {
    title: `${hazardEmoji} ${incident.hazardCategory} - ${incident.urgency}`,
    description: descriptionLines.join('\n'),
    color: urgencyColor,
    fields: [
      {
        name: '🆔 Incident ID',
        value: incident.id,
        inline: true,
      },
      {
        name: '📍 Location',
        value: `${incident.locationName}\n${incident.district}, ${incident.province}`,
        inline: true,
      },
      {
        name: '🎯 Hazard / Severity',
        value: `${incident.hazardCategory} / Level ${incident.severity}`,
        inline: true,
      },
      {
        name: '📊 Urgency',
        value: incident.urgency,
        inline: true,
      },
      {
        name: '✅ Status',
        value: incident.status,
        inline: true,
      },
      {
        name: '🕐 Occurred',
        value: new Date(incident.occurredAt).toLocaleString(),
        inline: true,
      },
    ],
    footer: {
      text: 'JEEVAN Nepal Disaster Intelligence Platform | OpenClaw Integration',
    },
    timestamp: new Date().toISOString(),
  };
}

/**
 * Send a critical incident notification to Discord via OpenClaw webhook
 *
 * @param incident - The verified incident to notify about
 * @param options - Optional configuration
 * @returns Promise resolving to success status and message
 */
export async function notifyCriticalIncident(
  incident: Incident,
  options: { forceTestMode?: boolean } = {}
): Promise<{ success: boolean; message: string }> {
  const config = getConfig();

  // Check if enabled
  if (!config.enabled) {
    return { success: false, message: 'OpenClaw/Discord notifications not configured or disabled' };
  }

  // Only notify for CRITICAL and HIGH urgency incidents
  if (incident.urgency !== 'CRITICAL' && incident.urgency !== 'HIGH') {
    return { success: false, message: `Incident urgency (${incident.urgency}) does not meet notification threshold` };
  }

  // Only notify for VERIFIED incidents
  if (incident.status !== 'VERIFIED' || incident.verificationStatus !== 'APPROVED') {
    return { success: false, message: 'Incident not verified/approved' };
  }

  const isTestMode = config.testMode || options.forceTestMode;

  const embed = buildIncidentEmbed(incident);

  // Add test mode indicator to title
  if (isTestMode) {
    embed.title = `[TEST MODE] ${embed.title}`;
    embed.description = `⚠️ **TEST MODE** - This is a safe test notification, not a real emergency alert.\n\n${embed.description}`;
  }

  const payload: DiscordPayload = {
    embeds: [embed],
    username: 'JEEVAN Alert',
    avatar_url: 'https://raw.githubusercontent.com/Rheyon/Hummingbird-Hackathon/main/public/jeevan-icon.png',
  };

  if (!isTestMode) {
    payload.content = '🚨 **CRITICAL INCIDENT ALERT** - Verified emergency incident requiring attention';
  }

  try {
    const response = await fetch(config.webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return {
        success: false,
        message: `Discord webhook failed: ${response.status} ${response.statusText} - ${errorText}`,
      };
    }

    return {
      success: true,
      message: isTestMode
        ? 'Test notification sent successfully (TEST MODE)'
        : 'Critical incident notification sent successfully',
    };
  } catch (error) {
    return {
      success: false,
      message: `Failed to send notification: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

/**
 * Send a test notification to verify the webhook is working
 */
export async function sendTestNotification(): Promise<{ success: boolean; message: string }> {
  const config = getConfig();

  if (!config.enabled) {
    return { success: false, message: 'OpenClaw/Discord notifications not configured or disabled' };
  }

  // Create a mock critical incident for testing
  const testIncident: Incident = {
    id: 'test-critical-001',
    title: 'TEST: Major Flood in Kathmandu Valley',
    description: 'This is a test notification from JEEVAN OpenClaw integration. No real emergency.',
    hazardCategory: 'FLOOD',
    severity: 5,
    status: 'VERIFIED',
    urgency: 'CRITICAL',
    latitude: 27.7172,
    longitude: 85.3240,
    locationName: 'Kathmandu Metropolitan City',
    province: 'Bagmati',
    district: 'Kathmandu',
    localLevel: 'Kathmandu',
    wardNumber: 1,
    reporterName: 'Test System',
    reporterPhone: '+977-9800000000',
    occurredAt: new Date().toISOString(),
    reportedAt: new Date().toISOString(),
    verifiedAt: new Date().toISOString(),
    verificationStatus: 'APPROVED',
    verificationNotes: 'Test verification',
    aiAnalysis: {
      classification: {
        hazardCategory: 'FLOOD',
        confidence: 1.0,
        reasoning: 'Test incident',
        alternativeCategories: [],
        severityEstimate: 5,
        keywords: ['test', 'flood'],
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
          specificLocation: 'Test location',
          coordinates: { lat: 27.7172, lng: 85.3240 },
        },
        responseActions: [],
        needs: [],
        language: 'en',
      },
      summary: {
        summaryEn: 'This is a test notification from JEEVAN OpenClaw integration. No real emergency.',
        summaryNe: 'यो JEEVAN OpenClaw integration बाट परीक्षण सूचना हो। वास्तविक आपतकालीन छैन।',
        keyPoints: ['Test notification', 'No real emergency', 'OpenClaw integration test'],
        urgencyIndicators: [],
      },
      triage: {
        priority: 'CRITICAL',
        recommendedActions: [],
        riskFactors: [],
        confidence: 1.0,
        requiresHumanReview: false,
        reviewReason: 'Test',
      },
    },
    aiProcessedAt: new Date().toISOString(),
  };

  return notifyCriticalIncident(testIncident, { forceTestMode: true });
}

/**
 * Check if OpenClaw/Discord notifications are properly configured
 */
export function isOpenClawConfigured(): boolean {
  const config = getConfig();
  return config.enabled;
}

/**
 * Get the current OpenClaw configuration status (safe for logging)
 */
export function getOpenClawStatus(): { enabled: boolean; testMode: boolean; webhookConfigured: boolean } {
  const config = getConfig();
  return {
    enabled: config.enabled,
    testMode: config.testMode,
    webhookConfigured: !!config.webhookUrl,
  };
}