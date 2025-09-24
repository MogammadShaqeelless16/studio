
'use server';

/**
 * @fileOverview A flow for mapping facial expressions from an image to a robot animation state.
 *
 * - mapFacialExpression - A function that takes an image and returns a corresponding animation state.
 */

import {ai} from '@/ai/genkit';
import {
  FacialExpressionMappingInputSchema,
  FacialExpressionMappingOutputSchema,
  type FacialExpressionMappingInput,
  type FacialExpressionMappingOutput,
} from '@/ai/schemas/facial-expression-schema';

const expressionMappingPrompt = ai.definePrompt({
  name: 'expressionMappingPrompt',
  input: {schema: FacialExpressionMappingInputSchema},
  output: {schema: FacialExpressionMappingOutputSchema},
  prompt: `You are an expert at interpreting emotions and basic gestures from a still image of a person.
Your task is to analyze the provided image and determine the most prominent animation state for a robot companion to mirror.

Analyze the main emotion or gesture in this image:
{{media url=photoDataUri}}

Based on your analysis, choose ONE of the following animation states that best represents the most prominent expression in the image:
- "happy": The person is clearly smiling or laughing.
- "angry": The person looks angry, upset, or is making a frowning face.
- "smile": The person has a slight smile.
- "mouthOpen": The person's mouth is open, as if they are surprised or talking.
- "curious": The person has a quizzical look, perhaps with a raised eyebrow.
- "neutral": The person has a neutral expression, or no other category clearly fits.

Return only the single animation state as a JSON object.`,
});

const mapFacialExpressionFlow = ai.defineFlow(
  {
    name: 'mapFacialExpressionFlow',
    inputSchema: FacialExpressionMappingInputSchema,
    outputSchema: FacialExpressionMappingOutputSchema,
  },
  async input => {
    const {output} = await expressionMappingPrompt(input);
    return output!;
  }
);

export async function mapFacialExpression(
  input: FacialExpressionMappingInput
): Promise<FacialExpressionMappingOutput> {
  return mapFacialExpressionFlow(input);
}
    
