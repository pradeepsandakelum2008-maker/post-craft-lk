import { GoogleGenAI, Type } from '@google/genai';

const DEFAULT_MODEL = 'gemini-4-hydrogen';

export interface PostConceptRequest {
  topic: string;
  description?: string;
  businessName?: string;
  targetAudience?: string;
  platform: string;
  designStyle?: string;
  preferredColors?: string;
  language: 'en' | 'si';
  cta?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

export interface CaptionGeneratorRequest {
  topic: string;
  platform: string;
  language: 'en' | 'si';
  tone?: string;
  businessName?: string;
}

export function isAIConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error('Gemini API key is not configured on the server.');
    (err as Error & { code?: string }).code = 'AI_UNCONFIGURED';
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function getAIStatus() {
  return {
    configured: isAIConfigured(),
    provider: 'Google Gemini',
    model: DEFAULT_MODEL,
  };
}

export async function generatePostConcept(input: PostConceptRequest) {
  const ai = getGeminiClient();
  const langLabel = input.language === 'si' ? 'Sinhala (Unicode Sinhala script, natural idiomatic copy)' : 'English';

  const promptText = `You are a senior social media art director and copywriter for PostCraft Studio.
Create a complete, high-converting social media post concept in ${langLabel}.

Brief:
- Topic: ${input.topic}
- Post Description: ${input.description || 'Not specified'}
- Business Name: ${input.businessName || 'Not specified'}
- Target Audience: ${input.targetAudience || 'General audience'}
- Target Platform: ${input.platform}
- Design Style: ${input.designStyle || 'Modern Minimalist'}
- Preferred Colors: ${input.preferredColors || 'Purple/Violet accents with clean contrast'}
- Desired Call To Action: ${input.cta || 'Suggest an effective CTA'}

Rules:
- Keep the headline punchy (3 to 8 words) so it fits cleanly on a social media graphic canvas.
- Keep supportingText concise (1 to 2 sentences, max 130 characters).
- Write a complete ready-to-publish social media caption tailored for ${input.platform}.
- Return 6 to 10 relevant hashtags (each starting with #).
- suggestedColors must be an array of 3 valid 6-digit hex codes: [primaryAccent, secondaryAccent, canvasBackground].
- Respond strictly as JSON matching the schema.`;

  const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

  if (input.imageBase64 && input.imageMimeType && ['image/jpeg', 'image/png', 'image/webp'].includes(input.imageMimeType)) {
    parts.push({
      inlineData: {
        mimeType: input.imageMimeType,
        data: input.imageBase64,
      },
    });
  }
  parts.push({ text: promptText });

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: { parts },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          supportingText: { type: Type.STRING },
          caption: { type: Type.STRING },
          hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
          designConcept: { type: Type.STRING },
          suggestedLayout: { type: Type.STRING },
          suggestedColors: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedImagePlacement: { type: Type.STRING },
          ctaText: { type: Type.STRING },
        },
        required: [
          'headline',
          'supportingText',
          'caption',
          'hashtags',
          'designConcept',
          'suggestedLayout',
          'suggestedColors',
          'suggestedImagePlacement',
          'ctaText',
        ],
      },
    },
  });

  const rawText = (response.text ?? '{}').trim();
  const parsed = JSON.parse(rawText);
  return {
    source: 'gemini' as const,
    platform: input.platform,
    language: input.language,
    ...parsed,
  };
}

export async function generateCaptionsAndHashtags(input: CaptionGeneratorRequest) {
  const ai = getGeminiClient();
  const langLabel = input.language === 'si' ? 'Sinhala (Unicode Sinhala script)' : 'English';

  const promptText = `You are a social media copywriter. Generate 3 distinct, ready-to-post ${input.platform} captions (or descriptions for YouTube) in ${langLabel} plus 10 relevant hashtags.

Topic: ${input.topic}
Business / Brand: ${input.businessName || 'General'}
Tone: ${input.tone || 'Professional & engaging'}

Return strictly JSON matching the schema.`;

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: promptText,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          captions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Three distinct caption variations ready to copy.',
          },
          hashtags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Relevant hashtags starting with #.',
          },
        },
        required: ['captions', 'hashtags'],
      },
    },
  });

  const rawText = (response.text ?? '{}').trim();
  const parsed = JSON.parse(rawText);
  return {
    source: 'gemini' as const,
    platform: input.platform,
    language: input.language,
    captions: Array.isArray(parsed.captions) ? parsed.captions : [],
    hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
  };
}
