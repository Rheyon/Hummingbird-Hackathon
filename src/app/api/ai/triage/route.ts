import { NextRequest, NextResponse } from 'next/server';
import { AITriageInput, AITriageOutput, AIClassificationOutput, AIExtractionOutput, AISummaryOutput, UrgencyLevel } from '@/lib/data';
import { getFreeLLMConfig } from '@/lib/ai-config';

// FreeLLMAPI configuration - uses OpenAI-compatible chat completions endpoint
// Only used in local development; falls back to rule-based triage in production
function getLLMConfig() {
  return getFreeLLMConfig();
}

const URGENCY_LEVELS: UrgencyLevel[] = ['CRITICAL', 'HIGH', 'MODERATE', 'LOW'];

function buildTriagePrompt(input: AITriageInput): string {
  const infra = input.extraction.infrastructure || {};
  return `You are a disaster triage expert for Nepal. Based on the AI analysis below, determine the priority and recommended actions.

Classification:
- Hazard: ${input.classification.hazardCategory}
- Confidence: ${input.classification.confidence}
- Severity Estimate: ${input.classification.severityEstimate}/5
- Reasoning: ${input.classification.reasoning}

Extraction:
- Deaths: ${input.extraction.casualties.deaths ?? 'Unknown'}
- Injured: ${input.extraction.casualties.injured ?? 'Unknown'}
- Missing: ${input.extraction.casualties.missing ?? 'Unknown'}
- Families Affected: ${input.extraction.affected.families ?? 'Unknown'}
- Houses Destroyed: ${infra.housesDestroyed ?? 'Unknown'}
- Houses Damaged: ${infra.housesDamaged ?? 'Unknown'}
- Roads Affected: ${infra.roadsAffected?.join(', ') || 'None'}
- Schools Affected: ${infra.schoolsAffected ?? 'Unknown'}
- Health Facilities Affected: ${infra.healthFacilitiesAffected ?? 'Unknown'}
- Response Actions: ${input.extraction.responseActions.join('; ') || 'None'}
- Needs: ${input.extraction.needs.join('; ') || 'None'}

Summary:
- Key Points: ${input.summary.keyPoints.join('; ')}
- Urgency Indicators: ${input.summary.urgencyIndicators.join('; ')}

Return ONLY a valid JSON object with this exact structure:
{
  "priority": "CRITICAL|HIGH|MODERATE|LOW",
  "recommendedActions": [
    {"action": "Specific action description", "urgency": "IMMEDIATE|URGENT|SCHEDULED", "suggestedResources": ["RESOURCE1", "RESOURCE2"]}
  ],
  "riskFactors": ["risk1", "risk2"],
  "confidence": 0.9,
  "requiresHumanReview": true,
  "reviewReason": "Reason why human review is required"
}

Rules:
- Priority must be one of: CRITICAL, HIGH, MODERATE, LOW
- Urgency must be one of: IMMEDIATE, URGENT, SCHEDULED
- Suggested resources from: RESCUE_TEAM, AMBULANCE, EVACUATION_CENTER, MEDICAL_FACILITY, FOOD_SUPPLY, WATER_SUPPLY, SHELTER, COMMUNICATION, POWER_SUPPLY, FIRE_STATION, POLICE_STATION, HEAVY_EQUIPMENT
- Provide 3-5 recommended actions
- Provide 2-4 risk factors
- Confidence between 0 and 1
- requiresHumanReview should be true for CRITICAL and HIGH priority
- Return ONLY the JSON`;
}

function ruleBasedTriage(input: AITriageInput): AITriageOutput {
  const { classification, extraction, summary } = input;
  const infra = extraction.infrastructure || {};

  // Determine priority based on severity, casualties, and urgency indicators
  let priority: UrgencyLevel = 'MODERATE';

  const deaths = extraction.casualties.deaths ?? 0;
  const injured = extraction.casualties.injured ?? 0;
  const missing = extraction.casualties.missing ?? 0;
  const families = extraction.affected.families ?? 0;
  const housesDestroyed = infra.housesDestroyed ?? 0;
  const housesDamaged = infra.housesDamaged ?? 0;
  const severity = classification.severityEstimate;

  // Critical criteria
  if (deaths > 0 || missing > 5 || severity >= 4 || families > 200) {
    priority = 'CRITICAL';
  }
  // High criteria
  else if (injured > 5 || severity === 3 || families > 50 || housesDestroyed > 10) {
    priority = 'HIGH';
  }
  // Low criteria
  else if (severity <= 1 && deaths === 0 && injured === 0 && families < 10) {
    priority = 'LOW';
  }

  const requiresHumanReview = priority === 'CRITICAL' || priority === 'HIGH';

  const resourceMap: Record<string, string[]> = {
    CRITICAL: ['RESCUE_TEAM', 'AMBULANCE', 'EVACUATION_CENTER', 'MEDICAL_FACILITY', 'FOOD_SUPPLY', 'WATER_SUPPLY'],
    HIGH: ['RESCUE_TEAM', 'MEDICAL_FACILITY', 'FOOD_SUPPLY', 'WATER_SUPPLY', 'SHELTER', 'COMMUNICATION'],
    MODERATE: ['MEDICAL_FACILITY', 'FOOD_SUPPLY', 'SHELTER', 'COMMUNICATION', 'HEAVY_EQUIPMENT'],
    LOW: ['COMMUNICATION', 'MEDICAL_FACILITY'],
  };

  type ActionUrgency = 'IMMEDIATE' | 'URGENT' | 'SCHEDULED';

  const actions: { action: string; urgency: ActionUrgency; suggestedResources: string[] }[] = [
    {
      action: `Assess and secure the ${classification.hazardCategory.toLowerCase()} affected area`,
      urgency: (priority === 'CRITICAL' ? 'IMMEDIATE' : priority === 'HIGH' ? 'URGENT' : 'SCHEDULED') as ActionUrgency,
      suggestedResources: ['RESCUE_TEAM', 'COMMUNICATION'],
    },
    {
      action: 'Provide emergency medical care to injured persons',
      urgency: (priority === 'CRITICAL' ? 'IMMEDIATE' : 'URGENT') as ActionUrgency,
      suggestedResources: ['MEDICAL_FACILITY', 'AMBULANCE'],
    },
    {
      action: 'Establish temporary shelters for displaced families',
      urgency: (priority === 'CRITICAL' ? 'IMMEDIATE' : 'URGENT') as ActionUrgency,
      suggestedResources: ['EVACUATION_CENTER', 'SHELTER'],
    },
    {
      action: 'Distribute food, water, and essential supplies',
      urgency: 'URGENT' as ActionUrgency,
      suggestedResources: ['FOOD_SUPPLY', 'WATER_SUPPLY'],
    },
    {
      action: 'Monitor for secondary hazards and coordinate recovery',
      urgency: 'SCHEDULED' as ActionUrgency,
      suggestedResources: ['COMMUNICATION', 'RESCUE_TEAM'],
    },
  ].slice(0, priority === 'CRITICAL' ? 5 : priority === 'HIGH' ? 4 : 3);

  const riskFactors = [
    ...(summary.urgencyIndicators || []),
    ...(classification.hazardCategory === 'FLOOD' ? ['Rising water levels', 'Waterborne diseases'] : []),
    ...(classification.hazardCategory === 'LANDSLIDE' ? ['Secondary slides', 'Slope instability'] : []),
    ...(classification.hazardCategory === 'EARTHQUAKE' ? ['Aftershocks', 'Structural damage'] : []),
    ...(classification.hazardCategory === 'FIRE' ? ['Spread to adjacent buildings', 'Toxic smoke'] : []),
  ].slice(0, 4);

  return {
    priority,
    recommendedActions: actions,
    riskFactors: riskFactors.length > 0 ? riskFactors : ['Ongoing hazard monitoring required'],
    confidence: 0.85,
    requiresHumanReview,
    reviewReason: requiresHumanReview ? `${priority} priority requires human verification before resource dispatch` : 'Routine monitoring sufficient',
  };
}

async function callFreeLLM(prompt: string): Promise<string> {
  const config = getLLMConfig();

  if (!config) {
    throw new Error('FreeLLMAPI not available in this environment');
  }

  const response = await fetch(config.url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.key}`
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: 'system', content: 'You are a disaster triage expert for Nepal. Return only valid JSON.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.1,
      top_p: 0.9,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`LLM API error: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}

export async function POST(request: NextRequest) {
  try {
    const body: AITriageInput = await request.json();

    if (!body.classification || !body.extraction || !body.summary) {
      return NextResponse.json({ error: 'Classification, extraction, and summary are required' }, { status: 400 });
    }

    const prompt = buildTriagePrompt(body);

    let result: AITriageOutput;

    try {
      const response = await callFreeLLM(prompt);
      // Try multiple strategies to extract valid JSON from the response
      let parsed: AITriageOutput | null = null;

      // Strategy 1: Try to find a complete JSON object (most complete match)
      const jsonMatches = response.match(/\{[\s\S]*\}/g);
      if (jsonMatches) {
        // Try each match from longest to shortest (most complete first)
        for (const match of jsonMatches.sort((a, b) => b.length - a.length)) {
          try {
            parsed = JSON.parse(match);
            // Validate it has the expected structure
            if (parsed && typeof parsed === 'object' && 'priority' in parsed && 'recommendedActions' in parsed) {
              break;
            }
          } catch {
            // Continue to next match
          }
        }
      }

      // Strategy 2: If no valid parsed result, try to extract JSON from code blocks
      if (!parsed) {
        const codeBlockMatch = response.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
        if (codeBlockMatch) {
          try {
            parsed = JSON.parse(codeBlockMatch[1]);
          } catch {
            // Ignore
          }
        }
      }

      // Strategy 3: Try the first match as fallback
      if (!parsed && jsonMatches && jsonMatches.length > 0) {
        try {
          parsed = JSON.parse(jsonMatches[0]);
        } catch {
          // Ignore
        }
      }

      if (parsed) {
        result = parsed;
      } else {
        throw new Error('No valid JSON in response');
      }
    } catch (primaryError) {
      console.warn('Primary model failed, using rule-based triage:', primaryError);
      result = ruleBasedTriage(body);
    }

    // Validate and sanitize
    if (!URGENCY_LEVELS.includes(result.priority)) {
      result.priority = 'MODERATE';
    }
    result.confidence = Math.max(0, Math.min(1, result.confidence || 0.85));
    result.requiresHumanReview = result.priority === 'CRITICAL' || result.priority === 'HIGH';
    result.reviewReason = result.reviewReason || (result.requiresHumanReview ? `${result.priority} priority requires human verification` : 'Standard review');
    result.recommendedActions = result.recommendedActions?.map(a => ({
      action: a.action,
      urgency: ['IMMEDIATE', 'URGENT', 'SCHEDULED'].includes(a.urgency) ? a.urgency : 'URGENT',
      suggestedResources: a.suggestedResources || ['COMMUNICATION'],
    })) || [];
    result.riskFactors = result.riskFactors || ['Monitoring required'];

    const config = getLLMConfig();
    return NextResponse.json({ ...result, modelUsed: config?.model || 'rule-fallback' });
  } catch (error) {
    console.error('Triage error:', error);
    return NextResponse.json({ error: 'Triage failed' }, { status: 500 });
  }
}