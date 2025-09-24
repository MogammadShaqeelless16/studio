'use server';

/**
 * @fileOverview A flow for handling conversational interactions with history.
 *
 * - converse - A function that takes a user query and conversation history, returning a response.
 */

import { ai } from '@/ai/genkit';
import {
  ConversationalInputSchema,
  ConversationalOutputSchema,
  type ConversationalInput,
  type ConversationalOutput,
} from '@/ai/schemas/conversational-schema';

const conversationalPrompt = ai.definePrompt({
  name: 'conversationalPrompt',
  input: { schema: ConversationalInputSchema },
  output: { schema: ConversationalOutputSchema },
  prompt: `You are a friendly and helpful AI learning companion.

You are having a conversation with a user. Here is the history of the conversation so far:
{{#each history}}
- {{role}}: {{text}}
{{/each}}

The user has just said: "{{query}}"

Analyze the user's latest query in the context of the history and determine the intent, then generate an appropriate response.

1.  **Introduction Intent**: If the user is asking you to introduce yourself (e.g., "who are you?", "what can you do?"), set 'intent' to "introduction". Your response should be a brief, friendly introduction explaining that you can teach concepts in a story-driven way. Set the 'topic' field to null.

2.  **Teaching Intent**: If the user is asking you to teach them about a specific topic (e.g., "teach me about black holes", "what is photosynthesis?"), set 'intent' to "teach". You MUST extract the specific topic the user wants to learn about into the 'topic' field. Your 'response' should be a short, simple story explaining this topic for a 10-year-old, with a clear beginning, middle, and end.

3.  **Chat Intent**: If the user is having a casual conversation, greeting you, or saying something that isn't a direct request for a lesson or introduction, set 'intent' to "chat". Your 'response' should be a brief, friendly, and conversational reply. Set the 'topic' field to null.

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
    console.log('AI Flow Input:', input);
    const { output } = await conversationalPrompt(input);

    if (output) {
      console.log('AI Flow Output:', output);
      // The single prompt now handles everything.
      return {
        intent: output.intent,
        response: output.response,
        topic: output.topic,
      };
    }

    console.error('AI Flow Error: No output from model.');
    // Fallback in case the model's response is unexpected or empty.
    return {
      intent: 'chat',
      response:
        "I'm not sure how to respond to that, but I'm here to chat or teach you about a topic!",
      topic: null,
    };
  }
);

export async function converse(
  input: ConversationalInput
): Promise<ConversationalOutput> {
  return converseFlow(input);
}
