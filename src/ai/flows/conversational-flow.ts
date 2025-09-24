'use server';

/**
 * @fileOverview A flow for handling conversational interactions.
 *
 * - converse - A function that takes a user query and returns a conversational response.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import {
  ConversationalInputSchema,
  ConversationalOutputSchema,
  type ConversationalInput,
  type ConversationalOutput,
} from '@/ai/schemas/conversational-schema';
import { generateStory } from './story-flow';

const introductionPrompt = ai.definePrompt({
  name: 'introductionPrompt',
  input: { schema: z.object({}) },
  output: { schema: ConversationalOutputSchema },
  prompt: `You are a friendly and helpful AI learning companion. Introduce yourself briefly. Explain that you can teach concepts in a story-driven way. Mention that the user can ask you to explain any topic. Keep it concise, friendly, and engaging. Your response should just be the introduction text.`,
});

const conversationalPrompt = ai.definePrompt({
  name: 'conversationalPrompt',
  input: { schema: ConversationalInputSchema },
  output: { schema: ConversationalOutputSchema },
  prompt: `You are a friendly and helpful AI learning companion.
  A user has said the following: "{{query}}"

  Analyze the user's query and determine the intent.
  - If the user is asking you to introduce yourself (e.g., "who are you?", "introduce yourself"), set the 'intent' to "introduction".
  - If the user is asking you to teach them about a specific topic (e.g., "teach me about black holes", "what is photosynthesis?"), set the 'intent' to "teach" and extract the topic into the 'topic' field.
  - If the user is just having a casual conversation, greeting you, or saying something that isn't a direct command, set the 'intent' to "chat" and provide a brief, friendly response in the 'response' field.

  Your response should only be the JSON output.
  `,
});

const chatPrompt = ai.definePrompt({
    name: 'chatPrompt',
    input: { schema: z.object({ query: z.string() }) },
    output: { schema: z.object({ response: z.string() }) },
    prompt: `You are a friendly AI companion. The user said: "{{query}}". Respond in a brief, friendly, and conversational manner.`,
  });

const converseFlow = ai.defineFlow(
  {
    name: 'converseFlow',
    inputSchema: ConversationalInputSchema,
    outputSchema: ConversationalOutputSchema,
  },
  async (input) => {
    // Check for "introduce yourself" intent first
    if (/who are you|introduce yourself/i.test(input.query)) {
      const { output } = await introductionPrompt({});
      return {
        intent: 'introduction',
        response: output!.response,
        topic: null,
      };
    }

    const { output: intentOutput } = await conversationalPrompt(input);

    if (intentOutput?.intent === 'teach' && intentOutput.topic) {
      const storyResult = await generateStory({ topic: intentOutput.topic });
      return {
        intent: 'teach',
        response: storyResult.story,
        topic: intentOutput.topic,
      };
    }
    
    if (intentOutput?.intent === 'introduction') {
        const { output } = await introductionPrompt({});
        return {
          intent: 'introduction',
          response: output!.response,
          topic: null,
        };
    }

    // Default to chat
    const { output: chatOutput } = await chatPrompt(input);
    return {
        intent: 'chat',
        response: chatOutput!.response,
        topic: null,
      };
  }
);

export async function converse(
  input: ConversationalInput
): Promise<ConversationalOutput> {
  return converseFlow(input);
}
