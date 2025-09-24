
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
import { converse } from '@/ai/flows/conversational-flow';
import type { ConversationalInput, ConversationalOutput } from '@/ai/schemas/conversational-schema';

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
  } catch(e: any) {
    console.error('Error in getAudio:', e);
    throw new Error(`Could not generate audio: ${e.message}`);
  }
}

export async function getConversationalResponse(input: ConversationalInput): Promise<ConversationalOutput> {
  try {
    console.log("Getting conversational response for:", input.query);
    const result = await converse(input);
    return result;
  } catch (e: any) {
    console.error('Error in getConversationalResponse:', e);
    // Re-throw the original error message for better debugging on the client
    throw new Error(`Could not get conversational response: ${e.message}`);
  }
}
