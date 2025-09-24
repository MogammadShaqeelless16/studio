'use server';

import {
  mapFacialExpressions,
  type FacialExpressionMappingInput,
  type FacialExpressionMappingOutput,
} from '@/ai/flows/facial-expression-mapping';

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
