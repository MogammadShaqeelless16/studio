
'use server';

import {
  mapFacialExpressions,
} from '@/ai/flows/facial-expression-mapping';
import type { FacialExpressionMappingInput, FacialExpressionMappingOutput } from '@/ai/schemas/facial-expression-schema';
import {
  generateStory,
} from '@/ai/flows/story-flow';
import type { GenerateStoryInput, GenerateStoryOutput } from '@/ai/schemas/story-schema';
import { textToSpeech } from '@/ai/flows/tts-flow';
import type { TextToSpeechInput, TextToSpeechOutput } from '@/ai/schemas/tts-schema';

export async function getRobotAnimation(
  input: FacialExpressionMappingInput
): Promise<FacialExpressionMappingOutput> {
  try {
    const result = await mapFacialExpressions(input);
    return result;
  } catch (error) {
    console.error('Error in getRobotAnimation:', error);
    // Return a default/fallback animation in case of an error
    return { robotFaceAnimation: 'neutral' };
  }
}

export async function getStory(
  input: GenerateStoryInput
): Promise<GenerateStoryOutput> {
  const result = await generateStory(input);
  return result;
}

export async function getAudio(input: TextToSpeechInput): Promise<TextToSpeechOutput> {
  try {
    const result = await textToSpeech(input);
    return result;
  } catch(e) {
    console.error('Error in getAudio:', e);
    throw new Error("Could not generate audio.");
  }
}
