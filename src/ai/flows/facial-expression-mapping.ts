'use server';

/**
 * @fileOverview Maps user facial expressions to robot face animations.
 *
 * - mapFacialExpressions - A function that takes facial expression data and returns corresponding robot face animations.
 * - FacialExpressionMappingInput - The input type for the mapFacialExpressions function.
 * - FacialExpressionMappingOutput - The return type for the mapFacialExpressions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FacialExpressionMappingInputSchema = z.object({
  blink: z.boolean().describe('Whether the user is blinking.'),
  smile: z.number().describe('The intensity of the user\'s smile (0-1).'),
  mouthOpen: z.number().describe('The degree to which the user\'s mouth is open (0-1).'),
  eyeGazeX: z.number().describe('The horizontal gaze direction of the user\'s eyes (-1 to 1).'),
  eyeGazeY: z.number().describe('The vertical gaze direction of the user\'s eyes (-1 to 1).'),
});
export type FacialExpressionMappingInput = z.infer<
  typeof FacialExpressionMappingInputSchema
>;

const FacialExpressionMappingOutputSchema = z.object({
  robotFaceAnimation: z.string().describe('The name of the robot face animation to play.'),
});
export type FacialExpressionMappingOutput = z.infer<
  typeof FacialExpressionMappingOutputSchema
>;

export async function mapFacialExpressions(
  input: FacialExpressionMappingInput
): Promise<FacialExpressionMappingOutput> {
  return mapFacialExpressionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'facialExpressionMappingPrompt',
  input: {schema: FacialExpressionMappingInputSchema},
  output: {schema: FacialExpressionMappingOutputSchema},
  prompt: `You are an expert in mapping human facial expressions to robot face animations.

  Based on the following user facial expressions, determine the most appropriate robot face animation to play.

  Blink: {{blink}}
  Smile intensity (0-1): {{smile}}
  Mouth open (0-1): {{mouthOpen}}
  Eye gaze X (-1 to 1): {{eyeGazeX}}
  Eye gaze Y (-1 to 1): {{eyeGazeY}}

  Consider a range of animations, including blinking, smiling, surprise, looking left/right/up/down, and neutral.

  Return the name of the animation to play in the 'robotFaceAnimation' field.
  Possible animations include: blink, smile, mouthOpen, lookLeft, lookRight, lookUp, lookDown, neutral.
  Choose only from these possible animations.
  For example, if the user is blinking, return 'blink'.  If the user is smiling slightly, return 'smile'.  If the user is looking to the left, return 'lookLeft'.
  If the user\'s mouth is open return 'mouthOpen'.
`,
});

const mapFacialExpressionsFlow = ai.defineFlow(
  {
    name: 'mapFacialExpressionsFlow',
    inputSchema: FacialExpressionMappingInputSchema,
    outputSchema: FacialExpressionMappingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
