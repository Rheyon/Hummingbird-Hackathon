import { NextRequest, NextResponse } from 'next/server';
import { AIExtractionInput, AIExtractionOutput, HazardCategory, Language } from '@/lib/data';
import { getFreeLLMConfig } from '@/lib/ai-config';

// FreeLLMAPI configuration - uses OpenAI-compatible chat completions endpoint
// Only used in local development; falls back to keyword-based extraction in production
function getLLMConfig() {
  return getFreeLLMConfig();
}

function buildExtractionPrompt(input: AIExtractionInput): string {
  const language = input.language === 'ne' ? 'Nepali' : 'English';
  const hazardContext = `This is a ${input.hazardCategory} incident.`;

  return `You are a disaster information extraction expert for Nepal. Extract structured data from the following incident report.

Incident Type: ${input.hazardCategory}
Incident Text: ${input.text}
Language: ${language}
${hazardContext}

Extract and return ONLY a valid JSON object with this exact structure:
{
  "casualties": {
    "deaths": number or null,
    "injured": number or null,
    "missing": number or null
  },
  "affected": {
    "families": number or null,
    "individuals": number or null,
    "households": number or null
  },
  "infrastructure": {
    "housesDestroyed": number or null,
    "housesDamaged": number or null,
    "roadsAffected": ["road1", "road2"],
    "bridgesAffected": ["bridge1"],
    "schoolsAffected": number or null,
    "healthFacilitiesAffected": number or null
  },
  "locationDetails": {
    "specificLocation": "detailed location string or null",
    "coordinates": {"lat": number, "lng": number} or null
  },
  "responseActions": ["action1", "action2"],
  "needs": ["need1", "need2"],
  "language": "${input.language}"
}

Rules:
- Use null for unknown/missing numeric values
- Use empty arrays for unknown/missing lists
- Extract specific numbers mentioned in the text
- Include all response actions mentioned
- Include all needs mentioned
- Return ONLY the JSON, no additional text`;
}

function keywordBasedExtraction(text: string, hazardCategory: HazardCategory, language: Language): AIExtractionOutput {
  const lowerText = text.toLowerCase();

  // Simple regex-based number extraction
  const extractNumber = (pattern: RegExp): number | null => {
    const match = text.match(pattern);
    return match ? parseInt(match[1], 10) : null;
  };

  const casualties = {
    deaths: extractNumber(/(\d+)\s*(death|died|killed|मृत्यु|मरेको)/i) || null,
    injured: extractNumber(/(\d+)\s*(injured|hurt|wounded|घाइते|घाइतेको)/i) || null,
    missing: extractNumber(/(\d+)\s*(missing|lost|लापता)/i) || null,
  };

  const affected = {
    families: extractNumber(/(\d+)\s*(families|households|घरपरिवार)/i) || null,
    individuals: extractNumber(/(\d+)\s*(people|persons|individuals|मानिस|जन)/i) || null,
    households: extractNumber(/(\d+)\s*(households|houses|घर)/i) || null,
  };

  const infrastructure = {
    housesDestroyed: extractNumber(/(\d+)\s*(destroyed|collapsed|ढह्यो|भन्किएको)/i) || null,
    housesDamaged: extractNumber(/(\d+)\s*(damaged|affected|क्षतिग्रस्त)/i) || null,
    roadsAffected: [] as string[],
    bridgesAffected: [] as string[],
    schoolsAffected: extractNumber(/(\d+)\s*(school|विद्यालय)/i) || null,
    healthFacilitiesAffected: extractNumber(/(\d+)\s*(hospital|health|clinic|अस्पताल|स्वास्थ्य)/i) || null,
  };

  // Extract road/bridge mentions
  if (/road|highway|marg|बाटो|राजमार्ग/i.test(text)) {
    infrastructure.roadsAffected.push('Local roads mentioned');
  }
  if (/bridge|pul|पुल/i.test(text)) {
    infrastructure.bridgesAffected.push('Bridges mentioned');
  }

  const responseActions: string[] = [];
  if (/rescue|evacuat|बचाउ|निकाल/i.test(text)) responseActions.push('Rescue/evacuation operations');
  if (/shelter|relief camp|शरण|राहत शिविर/i.test(text)) responseActions.push('Emergency shelters established');
  if (/medical|hospital|treatment|उपचार|अस्पताल/i.test(text)) responseActions.push('Medical response');
  if (/distribu|relief|राहत वितरण/i.test(text)) responseActions.push('Relief distribution');
  if (/clear|cleanup|खोल्ने|सफा/i.test(text)) responseActions.push('Debris/road clearance');

  const needs: string[] = [];
  if (/food|खाना|भोजन/i.test(text)) needs.push('Food');
  if (/water|पानी|पानीको/i.test(text)) needs.push('Clean water');
  if (/medicine|medical|दवा|औषधि/i.test(text)) needs.push('Medical supplies');
  if (/shelter|tent|तिरपाल|आश्रय/i.test(text)) needs.push('Temporary shelter');
  if (/sanitation|toilet|शौचालय/i.test(text)) needs.push('Sanitation');

  return {
    casualties,
    affected,
    infrastructure,
    locationDetails: {
      specificLocation: null,
      coordinates: null,
    },
    responseActions: responseActions.length > 0 ? responseActions : ['Response actions not specified in report'],
    needs: needs.length > 0 ? needs : ['Needs assessment required'],
    language,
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
        { role: 'system', content: 'You are a disaster information extraction expert for Nepal. Return only valid JSON.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.1,
      top_p: 0.9,
      max_tokens: 1000,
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
    const body: AIExtractionInput = await request.json();

    if (!body.text || !body.hazardCategory) {
      return NextResponse.json({ error: 'Text and hazardCategory are required' }, { status: 400 });
    }

    const language = body.language || 'en';
    const prompt = buildExtractionPrompt({ ...body, language });

    let result: AIExtractionOutput;

    try {
      const response = await callFreeLLM(prompt);
      // Try multiple strategies to extract valid JSON from the response
      let parsed: AIExtractionOutput | null = null;

      // Strategy 1: Try to find a complete JSON object (most complete match)
      const jsonMatches = response.match(/\{[\s\S]*\}/g);
      if (jsonMatches) {
        // Try each match from longest to shortest (most complete first)
        for (const match of jsonMatches.sort((a, b) => b.length - a.length)) {
          try {
            parsed = JSON.parse(match);
            // Validate it has the expected structure
            if (parsed && typeof parsed === 'object' && 'casualties' in parsed && 'infrastructure' in parsed) {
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
      console.warn('LLM failed, using keyword-based extraction:', primaryError);
      result = keywordBasedExtraction(body.text, body.hazardCategory, language);
    }

    // Validate and sanitize
    result.casualties = {
      deaths: result.casualties?.deaths ?? null,
      injured: result.casualties?.injured ?? null,
      missing: result.casualties?.missing ?? null,
    };
    result.affected = {
      families: result.affected?.families ?? null,
      individuals: result.affected?.individuals ?? null,
      households: result.affected?.households ?? null,
    };
    result.infrastructure = {
      housesDestroyed: result.infrastructure?.housesDestroyed ?? null,
      housesDamaged: result.infrastructure?.housesDamaged ?? null,
      roadsAffected: result.infrastructure?.roadsAffected ?? [],
      bridgesAffected: result.infrastructure?.bridgesAffected ?? [],
      schoolsAffected: result.infrastructure?.schoolsAffected ?? null,
      healthFacilitiesAffected: result.infrastructure?.healthFacilitiesAffected ?? null,
    };
    result.locationDetails = {
      specificLocation: result.locationDetails?.specificLocation ?? null,
      coordinates: result.locationDetails?.coordinates ?? null,
    };
    result.responseActions = result.responseActions ?? ['Response actions not specified'];
    result.needs = result.needs ?? ['Needs assessment required'];
    result.language = language;

    const config = getLLMConfig();
    return NextResponse.json({ ...result, modelUsed: config?.model || 'keyword-fallback' });
  } catch (error) {
    console.error('Extraction error:', error);
    return NextResponse.json({ error: 'Extraction failed' }, { status: 500 });
  }
}