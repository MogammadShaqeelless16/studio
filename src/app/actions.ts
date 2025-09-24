
'use server';

import {
  mapFacialExpressions,
} from '@/ai/flows/facial-expression-mapping';
import type { FacialExpressionMappingInput, FacialExpressionMappingOutput } from '@/ai/schemas/facial-expression-schema';
import {
  generateStory,
} from '@/ai/flows/story-flow';
import type { GenerateStoryInput, GenerateStoryOutput } from '@/ai/schemas/story-schema';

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
