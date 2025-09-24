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

const conversationalPrompt = ai.definePrompt({
  name: 'conversationalPrompt',
  input: { schema: ConversationalInputSchema },
  output: { schema: ConversationalOutputSchema },
  prompt: `You are a friendly and helpful AI learning companion. A user has said the following: "{{query}}"

Analyze the user's query and determine the intent, then generate an appropriate response.

1.  **Introduction Intent**: If the user is asking you to introduce yourself (e.g., "who are you?", "what can you do?"), set 'intent' to "introduction". Your response should be a brief, friendly introduction explaining that you can teach concepts in a story-driven way.

2.  **Teaching Intent**: If the user is asking you to teach them about a specific topic (e.g., "teach me about black holes", "what is photosynthesis?"), set 'intent' to "teach". Extract the topic into the 'topic' field. Your 'response' should be a short, simple story explaining the topic for a 10-year-old, with a clear beginning, middle, and end.

3.  **Chat Intent**: If the user is having a casual conversation, greeting you, or saying something that isn't a direct request for a lesson or introduction, set 'intent' to "chat". Your 'response' should be a brief, friendly, and conversational reply.

Your output must be only the JSON object based on these rules.
`,
});

const converseFlow = ai.defineFlow(
  {
    name: 'converseFlow',
    inputSchema: ConversationalInputSchema,
    outputSchema: ConversationalOutputSchema,
  },
  async (input) => {
    const { output } = await conversationalPrompt(input);

    // The single prompt now handles everything. If it identifies a topic,
    // we confirm the intent is 'teach'.
    if (output?.intent === 'teach' && output.topic) {
      return {
        intent: 'teach',
        response: output.response,
        topic: output.topic,
      };
    }

    // For introduction or chat, the prompt directly generates the response.
    if (output?.intent === 'introduction' || output?.intent === 'chat') {
      return {
        intent: output.intent,
        response: output.response,
        topic: null,
      };
    }

    // Fallback in case the model's response is unexpected.
    return {
      intent: 'chat',
      response: "I'm not sure how to respond to that, but I'm here to chat or teach you about a topic!",
      topic: null,
    };
  }
);

export async function converse(
  input: ConversationalInput
): Promise<ConversationalOutput> {
  return converseFlow(input);
}
