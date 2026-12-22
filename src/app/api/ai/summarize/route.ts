import { NextRequest, NextResponse } from 'next/server';
import { AISummaryInput, AISummaryOutput, AIExtractionOutput, Language } from '@/lib/data';
import { getFreeLLMConfig } from '@/lib/ai-config';

// FreeLLMAPI configuration - uses OpenAI-compatible chat completions endpoint
// Only used in local development; falls back to template-based summary in production
function getLLMConfig() {
  return getFreeLLMConfig();
}

function buildSummaryPrompt(input: AISummaryInput): string {
  const language = input.language === 'ne' ? 'Nepali' : 'English';
  const ext = input.extractedEntities;

  // Defensive defaults for potentially undefined arrays
  const roadsAffected = ext.infrastructure?.roadsAffected ?? [];
  const bridgesAffected = ext.infrastructure?.bridgesAffected ?? [];
  const responseActions = ext.responseActions ?? [];
  const needs = ext.needs ?? [];

  return `You are a disaster summary generator for Nepal. Create a concise bilingual summary from the extracted information.

Incident Title: ${input.title}
Incident Description: ${input.description}
Hazard Category: ${ext.casualties.deaths !== null || ext.casualties.injured !== null ? 'Has casualties' : 'No reported casualties'}
Language: ${language}

Extracted Data:
- Deaths: ${ext.casualties.deaths ?? 'Unknown'}
- Injured: ${ext.casualties.injured ?? 'Unknown'}
- Missing: ${ext.casualties.missing ?? 'Unknown'}
- Families Affected: ${ext.affected.families ?? 'Unknown'}
- Individuals Affected: ${ext.affected.individuals ?? 'Unknown'}
- Houses Destroyed: ${ext.infrastructure?.housesDestroyed ?? 'Unknown'}
- Houses Damaged: ${ext.infrastructure?.housesDamaged ?? 'Unknown'}
- Roads Affected: ${roadsAffected.join(', ') || 'None'}
- Bridges Affected: ${bridgesAffected.join(', ') || 'None'}
- Schools Affected: ${ext.infrastructure?.schoolsAffected ?? 'Unknown'}
- Health Facilities Affected: ${ext.infrastructure?.healthFacilitiesAffected ?? 'Unknown'}
- Response Actions: ${responseActions.join('; ') || 'None'}
- Needs: ${needs.join('; ') || 'None'}
- Location: ${ext.locationDetails?.specificLocation || 'Not specified'}

Return ONLY a valid JSON object with this exact structure:
{
  "summaryEn": "Concise English summary (2-3 sentences)",
  "summaryNe": "Concise Nepali summary in Devanagari (2-3 sentences)",
  "keyPoints": ["point1", "point2", "point3", "point4", "point5"],
  "urgencyIndicators": ["indicator1", "indicator2"]
}

Rules:
- summaryEn: 2-3 sentences, professional tone
- summaryNe: 2-3 sentences in Nepali (Devanagari script)
- keyPoints: 4-5 bullet points covering key facts
- urgencyIndicators: 2-3 indicators of urgency/risk
- Return ONLY the JSON`;
}

function templateBasedSummary(input: AISummaryInput): AISummaryOutput {
  const ext = input.extractedEntities;
  const hazard = input.title;
  const deaths = ext.casualties.deaths ?? 0;
  const injured = ext.casualties.injured ?? 0;
  const families = ext.affected.families ?? 0;
  const housesDestroyed = ext.infrastructure?.housesDestroyed ?? 0;
  const housesDamaged = ext.infrastructure?.housesDamaged ?? 0;

  // Defensive defaults for arrays
  const responseActions = ext.responseActions ?? [];
  const needs = ext.needs ?? [];
  const roadsAffected = ext.infrastructure?.roadsAffected ?? [];

  const summaryEn = `${hazard} incident reported with ${deaths > 0 ? `${deaths} death${deaths > 1 ? 's' : ''}` : 'no deaths'} and ${injured > 0 ? `${injured} injured` : 'no injuries reported'}. ${families > 0 ? `${families} families affected` : ''}. ${housesDestroyed > 0 || housesDamaged > 0 ? `${housesDestroyed} houses destroyed, ${housesDamaged} damaged` : ''}. ${responseActions.length > 0 ? 'Response operations underway.' : ''}`;

  // Simple Nepali template
  const summaryNe = `${hazard} घटनामा ${deaths > 0 ? `${deaths} जनाको मृत्यु` : 'कसैलाई मृत्यु नभएको'} र ${injured > 0 ? `${injured} जनाको घाइते` : 'घाइते नभएको'}. ${families > 0 ? `${families} घरपरिवार प्रभावित` : ''}. ${housesDestroyed > 0 || housesDamaged > 0 ? `${housesDestroyed} घर ढहेका, ${housesDamaged} क्षतिग्रस्त` : ''}. ${responseActions.length > 0 ? 'प्रतिक्रिया कार्य प्रगतिमा।' : ''}`;

  const keyPoints = [
    `${deaths > 0 ? `${deaths} confirmed death${deaths > 1 ? 's' : ''}` : 'No confirmed deaths'}`,
    `${injured > 0 ? `${injured} injured` : 'No injuries reported'}`,
    `${families > 0 ? `${families} families affected` : 'Impact assessment ongoing'}`,
    `${housesDestroyed > 0 || housesDamaged > 0 ? `${housesDestroyed} houses destroyed, ${housesDamaged} damaged` : 'Infrastructure damage being assessed'}`,
    `${responseActions.length > 0 ? 'Emergency response operations active' : 'Response coordination needed'}`,
  ].filter(p => !p.includes('No ') || p === 'No confirmed deaths' || p === 'No injuries reported');

  const urgencyIndicators = [
    ...(deaths > 0 ? ['Fatalities confirmed'] : []),
    ...(injured > 10 ? ['Multiple injuries requiring medical care'] : injured > 0 ? ['Injuries reported'] : []),
    ...(families > 100 ? ['Large-scale displacement'] : families > 0 ? ['Families displaced'] : []),
    ...(needs.includes('Food') || needs.includes('Clean water') ? ['Urgent humanitarian needs'] : []),
    ...(roadsAffected.length > 0 ? ['Access roads affected'] : []),
  ].slice(0, 3);

  return {
    summaryEn,
    summaryNe,
    keyPoints: keyPoints.length > 0 ? keyPoints : ['Incident reported, details being verified'],
    urgencyIndicators: urgencyIndicators.length > 0 ? urgencyIndicators : ['Situation monitoring required'],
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
        { role: 'system', content: 'You are a disaster summary generator for Nepal. Return only valid JSON.' },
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
    const body: AISummaryInput = await request.json();

    if (!body.title || !body.description || !body.extractedEntities) {
      return NextResponse.json({ error: 'Title, description, and extractedEntities are required' }, { status: 400 });
    }

    const language = body.language || 'en';
    const prompt = buildSummaryPrompt({ ...body, language });

    let result: AISummaryOutput;

    try {
      const response = await callFreeLLM(prompt);
      // Try multiple strategies to extract valid JSON from the response
      let parsed: AISummaryOutput | null = null;

      // Strategy 1: Try to find a complete JSON object (most complete match)
      const jsonMatches = response.match(/\{[\s\S]*\}/g);
      if (jsonMatches) {
        // Try each match from longest to shortest (most complete first)
        for (const match of jsonMatches.sort((a, b) => b.length - a.length)) {
          try {
            parsed = JSON.parse(match);
            // Validate it has the expected structure
            if (parsed && typeof parsed === 'object' && 'summaryEn' in parsed && 'summaryNe' in parsed) {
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
      console.warn('Primary model failed, using template-based summary:', primaryError);
      result = templateBasedSummary(body);
    }

    // Validate and sanitize
    result.summaryEn = result.summaryEn || 'Summary generation failed';
    result.summaryNe = result.summaryNe || 'सारांश उत्पन्न गर्न असफल';
    result.keyPoints = Array.isArray(result.keyPoints) ? result.keyPoints.slice(0, 5) : ['Summary points unavailable'];
    result.urgencyIndicators = Array.isArray(result.urgencyIndicators) ? result.urgencyIndicators.slice(0, 3) : ['Monitoring required'];

    const config = getLLMConfig();
    return NextResponse.json({ ...result, modelUsed: config?.model || 'template-fallback' });
  } catch (error) {
    console.error('Summary error:', error);
    return NextResponse.json({ error: 'Summary generation failed' }, { status: 500 });
  }
}