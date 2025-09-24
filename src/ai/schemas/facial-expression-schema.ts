
import {z} from 'zod';
import type { AnimationState } from '@/lib/types';

export const FacialExpressionMappingInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a person's face, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type FacialExpressionMappingInput = z.infer<
  typeof FacialExpressionMappingInputSchema
>;

const animationStates: [AnimationState, ...AnimationState[]] = [
    'neutral',
    'blink',
    'wink',
    'smile',
    'mouthOpen',
    'talking',
    'thinking',
    'angry',
    'happy',
    'offline',
    'curious',
    'sad',
    'shocked',
];

export const FacialExpressionMappingOutputSchema = z.object({
  animation: z.enum(animationStates).describe('The determined animation state for the robot.'),
});
export type FacialExpressionMappingOutput = z.infer<
  typeof FacialExpressionMappingOutputSchema
>;
