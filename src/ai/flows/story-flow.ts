
'use server';

/**
 * @fileOverview A flow for generating a simple, story-driven explanation of a topic.
 *
 * - generateStory - A function that takes a topic and returns a story.
 */

import { ai } from '@/ai/genkit';
import { GenerateStoryInputSchema, GenerateStoryOutputSchema, type GenerateStoryInput, type GenerateStoryOutput } from '@/ai/schemas/story-schema';


export async function generateStory(
  input: GenerateStoryInput
): Promise<GenerateStoryOutput> {
  return generateStoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStoryPrompt',
  input: { schema: GenerateStoryInputSchema },
  output: { schema: GenerateStoryOutputSchema },
  prompt: `You are an expert storyteller who can explain complex topics in simple, engaging narratives for a 10-year-old.
  The user wants to learn about: {{{topic}}}.

  Create a short, simple story to explain this topic.
  The story should have a clear beginning, middle, and end.
  Use simple language and analogies a child can understand.
  The output should be just the story.
  `,
});

const generateStoryFlow = ai.defineFlow(
  {
    name: 'generateStoryFlow',
    inputSchema: GenerateStoryInputSchema,
    outputSchema: GenerateStoryOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
