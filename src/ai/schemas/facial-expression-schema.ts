import {z} from 'genkit';

export const FacialExpressionMappingInputSchema = z.object({
  blink: z.boolean().describe('Whether the user is blinking.'),
  smile: z.number().describe('The intensity of the user\'s smile (0-1).'),
  mouthOpen: z.number().describe('The degree to which the user\'s mouth is open (0-1).'),
  eyeGazeX: z.number().describe('The horizontal gaze direction of the user\'s eyes (-1 to 1).'),
  eyeGazeY: z.number().describe('The vertical gaze direction of the user\'s eyes (-1 to 1).'),
});
export type FacialExpressionMappingInput = z.infer<
  typeof FacialExpressionMappingInputSchema
>;

export const FacialExpressionMappingOutputSchema = z.object({
  robotFaceAnimation: z.string().describe('The name of the robot face animation to play.'),
});
export type FacialExpressionMappingOutput = z.infer<
  typeof FacialExpressionMappingOutputSchema
>;
