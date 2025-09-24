
'use server';

/**
 * @fileOverview A flow for converting text to speech with emotional context.
 *
 * - textToSpeech - A function that takes text and an optional emotion, and returns audio data.
 */

import { ai } from '@/ai/genkit';
import wav from 'wav';
import { TextToSpeechInputSchema, TextToSpeechOutputSchema, type TextToSpeechInput, type TextToSpeechOutput } from '../schemas/tts-schema';

export async function textToSpeech(
  input: TextToSpeechInput
): Promise<TextToSpeechOutput> {
  return textToSpeechFlow(input);
}

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const getPromptForEmotion = (text: string, emotion: TextToSpeechInput['emotion']) => {
    switch (emotion) {
        case 'happy':
        case 'smile':
            return `Speak the following text in an upbeat, cheerful, and friendly tone: "${text}"`;
        case 'angry':
            return `Speak the following text in a slightly annoyed or stern tone: "${text}"`;
        case 'thinking':
             return `Speak the following text in a thoughtful or contemplative tone: "${text}"`;
        default:
            return text;
    }
}


const textToSpeechFlow = ai.defineFlow(
  {
    name: 'textToSpeechFlow',
    inputSchema: TextToSpeechInputSchema,
    outputSchema: TextToSpeechOutputSchema,
  },
  async ({ text, emotion }) => {
    const prompt = getPromptForEmotion(text, emotion);

    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Luyolo' }, 
          },
        },
      },
      prompt,
    });

    if (!media || !media.url) {
      throw new Error('No audio media returned from the model.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    const wavBase64 = await toWav(audioBuffer);

    return {
      audioDataUri: `data:audio/wav;base64,${wavBase64}`,
    };
  }
);
