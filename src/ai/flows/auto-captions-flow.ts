'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating automatic captions for a video.
 *
 * - generateCaptions - A function that generates captions for a video.
 * - GenerateCaptionsInput - The input type for the generateCaptions function.
 * - GenerateCaptionsOutput - The return type for the generateCaptions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const GenerateCaptionsInputSchema = z.object({
  contentDataUri: z
    .string()
    .describe(
      "A video content, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type GenerateCaptionsInput = z.infer<typeof GenerateCaptionsInputSchema>;

export const GenerateCaptionsOutputSchema = z.object({
  captions: z.string().describe('The generated captions as a block of text.'),
});
export type GenerateCaptionsOutput = z.infer<typeof GenerateCaptionsOutputSchema>;

export async function generateCaptions(
  input: GenerateCaptionsInput
): Promise<GenerateCaptionsOutput> {
  return generateCaptionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCaptionsPrompt',
  input: { schema: GenerateCaptionsInputSchema },
  output: { schema: GenerateCaptionsOutputSchema },
  prompt: `You are an AI video captioning service.
  Analyze the audio from the provided video and generate accurate captions.
  Return the captions as a single block of text.

  Analyze the following video content:

  Video: {{media url=contentDataUri}}
  `,
});

const generateCaptionsFlow = ai.defineFlow(
  {
    name: 'generateCaptionsFlow',
    inputSchema: GenerateCaptionsInputSchema,
    outputSchema: GenerateCaptionsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
