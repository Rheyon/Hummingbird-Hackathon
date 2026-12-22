import { NextRequest, NextResponse } from 'next/server';
import { AIClassificationInput, AIClassificationOutput, HazardCategory } from '@/lib/data';
import { getFreeLLMConfig } from '@/lib/ai-config';

// FreeLLMAPI configuration - uses OpenAI-compatible chat completions endpoint
// Only used in local development; falls back to keyword-based classification in production
function getLLMConfig() {
  return getFreeLLMConfig();
}

const HAZARD_CATEGORIES: HazardCategory[] = [
  'EARTHQUAKE', 'FLOOD', 'LANDSLIDE', 'FIRE', 'STORM', 'LIGHTNING', 'THUNDERBOLT',
  'HAILSTORM', 'COLD_WAVE', 'HEAT_WAVE', 'DROUGHT', 'EPIDEMIC', 'ANIMAL_ATTACK',
  'BOAT_CAPSIZE', 'ROAD_ACCIDENT', 'STRUCTURAL_COLLAPSE', 'CHEMICAL_SPILL',
  'RADIATION', 'AVALANCHE', 'GLACIAL_LAKE_OUTBURST', 'OTHER'
];

const HAZARD_KEYWORDS: Record<HazardCategory, string[]> = {
  EARTHQUAKE: ['earthquake', 'tremor', 'seismic', 'magnitude', 'epicenter', 'shaking', 'quake', 'भूकम्प', 'कम्पन'],
  FLOOD: ['flood', 'flooding', 'inundation', 'river breach', 'water level', 'monsoon', 'बाढ', 'पानी', 'नदी'],
  LANDSLIDE: ['landslide', 'landslip', 'mudslide', 'slope failure', 'debris flow', 'पहिरो', 'माटो'],
  FIRE: ['fire', 'blaze', 'burning', 'flames', 'arson', 'wildfire', 'आगो', 'आगलागी'],
  STORM: ['storm', 'cyclone', 'hurricane', 'typhoon', 'high winds', 'gale', 'tempest', 'आँधी', 'तुफान'],
  LIGHTNING: ['lightning', 'thunderstorm', 'thunder', 'bolt', 'struck', 'बिजुली', 'गर्जन'],
  THUNDERBOLT: ['thunderbolt', 'lightning strike', 'bolt', 'struck by lightning', 'बिजुली', 'गर्जन'],
  HAILSTORM: ['hailstorm', 'hail', 'hailstones', 'असिना', 'बर्फ'],
  COLD_WAVE: ['cold wave', 'coldwave', 'freezing', 'extreme cold', 'hypothermia', 'चिसो', 'हिउँ', 'शीतलहर'],
  HEAT_WAVE: ['heat wave', 'heatwave', 'extreme heat', 'high temperature', 'heat stroke', 'घाम', 'तापमान', 'घाम्पात'],
  DROUGHT: ['drought', 'dry spell', 'water scarcity', 'no rain', 'सुका', 'पानी नभएको'],
  EPIDEMIC: ['epidemic', 'outbreak', 'disease', 'infection', 'virus', 'pandemic', 'महामारी', 'रोग'],
  ANIMAL_ATTACK: ['animal attack', 'wildlife', 'elephant', 'tiger', 'snake bite', 'जंगली जनावर', 'सर्पदंश', 'जन्तु आक्रमण'],
  BOAT_CAPSIZE: ['boat capsized', 'drowning', 'water accident', 'ferry accident', 'नाव डुब्ने', 'डुब्नु', 'डुन्गा'],
  ROAD_ACCIDENT: ['road accident', 'traffic accident', 'vehicle crash', 'collision', 'सडक दुर्घटना'],
  STRUCTURAL_COLLAPSE: ['building collapse', 'structure collapse', 'house collapse', 'भवन ढह्यो', 'ढल्यो'],
  CHEMICAL_SPILL: ['chemical spill', 'toxic spill', 'hazardous material', 'रासायनिक', 'विषैला'],
  RADIATION: ['radiation', 'radioactive', 'nuclear', 'विकिरण', 'परमाणु'],
  AVALANCHE: ['avalanche', 'snowslide', 'snow avalanche', 'हिमपात', 'हिमस्खलन'],
  GLACIAL_LAKE_OUTBURST: ['glacial lake', 'glof', 'glacial lake outburst', 'हिमताल'],
  OTHER: ['other', 'miscellaneous', 'unknown', 'अन्य', 'अज्ञात'],
};

function buildClassificationPrompt(input: AIClassificationInput): string {
  const categoriesList = HAZARD_CATEGORIES.join(', ');
  const language = input.language === 'ne' ? 'Nepali' : 'English';

  return `You are a disaster classification expert for Nepal. Classify the following incident into ONE of these 20 hazard categories: ${categoriesList}.

Incident Title: ${input.title}
Incident Description: ${input.description}
Language: ${language}

Analyze the text and return ONLY a valid JSON object with this exact structure:
{
  "hazardCategory": "CATEGORY_NAME",
  "confidence": 0.95,
  "reasoning": "Brief explanation of why this category was chosen",
  "alternativeCategories": [
    {"category": "ALT_CATEGORY", "confidence": 0.03},
    {"category": "ALT_CATEGORY2", "confidence": 0.02}
  ],
  "severityEstimate": 3,
  "keywords": ["keyword1", "keyword2", "keyword3"]
}

Rules:
- hazardCategory MUST be one of the 20 categories listed above
- confidence between 0 and 1
- severityEstimate between 1 (lowest) and 5 (highest)
- Provide 2-3 alternative categories with lower confidence
- Extract 3-5 relevant keywords from the text
- Return ONLY the JSON, no additional text`;
}

function keywordBasedClassification(text: string): Partial<AIClassificationOutput> {
  const lowerText = text.toLowerCase();
  const scores: Record<HazardCategory, number> = {} as Record<HazardCategory, number>;

  for (const [category, keywords] of Object.entries(HAZARD_KEYWORDS)) {
    let score = 0;
    for (const keyword of keywords) {
      if (lowerText.includes(keyword.toLowerCase())) {
        score += 1;
      }
    }
    scores[category as HazardCategory] = score;
  }

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const topCategory = sorted[0][0] as HazardCategory;
  const topScore = sorted[0][1];

  const alternatives = sorted.slice(1, 4).map(([cat, score]) => ({
    category: cat as HazardCategory,
    confidence: score > 0 ? Math.min(score / 10, 0.3) : 0.01
  })).filter(a => a.confidence > 0);

  return {
    hazardCategory: topCategory || 'OTHER',
    confidence: topScore > 0 ? Math.min(topScore / 10, 0.95) : 0.5,
    reasoning: topScore > 0 ? `Keyword match for ${topCategory}` : 'No strong keyword matches, defaulting to OTHER',
    alternativeCategories: alternatives.length > 0 ? alternatives : [{ category: 'OTHER', confidence: 0.1 }],
    severityEstimate: 3,
    keywords: [],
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
        { role: 'system', content: 'You are a disaster classification expert for Nepal. Return only valid JSON.' },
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
    const body: AIClassificationInput = await request.json();

    if (!body.title || !body.description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 });
    }

    const language = body.language || 'en';
    const prompt = buildClassificationPrompt({ ...body, language });

    let result: AIClassificationOutput;

    try {
      const response = await callFreeLLM(prompt);
      // Try multiple strategies to extract valid JSON from the response
      let parsed: AIClassificationOutput | null = null;

      // Strategy 1: Try to find a complete JSON object (most complete match)
      const jsonMatches = response.match(/\{[\s\S]*\}/g);
      if (jsonMatches) {
        // Try each match from longest to shortest (most complete first)
        for (const match of jsonMatches.sort((a, b) => b.length - a.length)) {
          try {
            parsed = JSON.parse(match);
            // Validate it has the expected structure
            if (parsed && typeof parsed === 'object' && 'hazardCategory' in parsed && 'confidence' in parsed) {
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
      console.warn('Primary model failed, using keyword-based classification:', primaryError);

      const keywordResult = keywordBasedClassification(`${body.title} ${body.description}`);
      result = {
        hazardCategory: keywordResult.hazardCategory || 'OTHER',
        confidence: keywordResult.confidence || 0.5,
        reasoning: keywordResult.reasoning || 'Keyword-based fallback classification',
        alternativeCategories: keywordResult.alternativeCategories || [{ category: 'OTHER', confidence: 0.1 }],
        severityEstimate: keywordResult.severityEstimate || 3,
        keywords: keywordResult.keywords || [],
      };
    }

    // Validate and sanitize result
    if (!HAZARD_CATEGORIES.includes(result.hazardCategory)) {
      result.hazardCategory = 'OTHER';
    }
    result.confidence = Math.max(0, Math.min(1, result.confidence));
    result.severityEstimate = Math.max(1, Math.min(5, result.severityEstimate || 3));
    result.alternativeCategories = result.alternativeCategories?.filter(
      (alt) => HAZARD_CATEGORIES.includes(alt.category)
    ).slice(0, 3) || [{ category: 'OTHER', confidence: 0.1 }];

    const config = getLLMConfig();
    return NextResponse.json({
      ...result,
      modelUsed: config?.model || 'keyword-fallback',
    });
  } catch (error) {
    console.error('Classification error:', error);
    return NextResponse.json({ error: 'Classification failed' }, { status: 500 });
  }
}