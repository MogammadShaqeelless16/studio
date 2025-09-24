import { z } from 'zod';

export const GenerateStoryInputSchema = z.object({
  topic: z.string().describe('The topic to be explained in a story.'),
});
export type GenerateStoryInput = z.infer<typeof GenerateStoryInputSchema>;

export const GenerateStoryOutputSchema = z.object({
  story: z.string().describe('The generated story explaining the topic.'),
});
export type GenerateStoryOutput = z.infer<typeof GenerateStoryOutputSchema>;
