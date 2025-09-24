import { z } from 'zod';

export const ConversationalInputSchema = z.object({
  query: z.string().describe('The user\'s input or question.'),
});
export type ConversationalInput = z.infer<typeof ConversationalInputSchema>;

export const ConversationalOutputSchema = z.object({
  intent: z
    .enum(['teach', 'introduction', 'chat'])
    .describe('The determined intent of the user query.'),
  topic: z.string().nullable().describe('The topic to teach, if applicable.'),
  response: z
    .string()
    .describe('The generated response or story.'),
});
export type ConversationalOutput = z.infer<typeof ConversationalOutputSchema>;
