'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting video edits based on a text prompt.
 *
 * - suggestVideoEdits - A function that suggests edits for a video.
 * - VideoEditInput - The input type for the suggestVideoEdits function.
 * - VideoEditOutput - The return type for the suggestVideoEdits function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const VideoEditInputSchema = z.object({
  contentDataUri: z
    .string()
    .describe(
      "A video content, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  prompt: z.string().describe('A text prompt describing the desired edits.'),
});
export type VideoEditInput = z.infer<typeof VideoEditInputSchema>;

const VideoEditsSchema = z.object({
  filter: z
    .string()
    .optional()
    .describe(
      'The name of a filter to apply. Choose one of: "VintageFilm", "CinematicGlow", "NeonDreams", "UrbanCool", "PastelPop".'
    ),
  brightness: z
    .number()
    .optional()
    .describe(
      'A brightness adjustment value between 0 and 200. Default is 100.'
    ),
  contrast: z
    .number()
    .optional()
    .describe(
      'A contrast adjustment value between 0 and 200. Default is 100.'
    ),
  saturate: z
    .number()
    .optional()
    .describe(
      'A saturation adjustment value between 0 and 200. Default is 100.'
    ),
  playbackRate: z
    .number()
    .optional()
    .describe('Playback rate for slow-mo or fast-forward. 0.5 for slow-mo, 1 for normal, 2 for fast-forward.'),
});
export type VideoEdits = z.infer<typeof VideoEditsSchema>;

const VideoEditOutputSchema = z.object({
  edits: VideoEditsSchema.describe('The suggested edits to apply to the video.'),
});
export type VideoEditOutput = z.infer<typeof VideoEditOutputSchema>;

export async function suggestVideoEdits(
  input: VideoEditInput
): Promise<VideoEditOutput> {
  return suggestVideoEditsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'videoEditSuggestionsPrompt',
  input: { schema: VideoEditInputSchema },
  output: { schema: VideoEditOutputSchema },
  prompt: `You are an AI video editing assistant. 
  Based on the user's prompt, suggest a set of edits for the provided video.
  You can suggest a filter, adjustments to brightness, contrast, and saturation, and change the playback rate.

  Analyze the user's prompt and the video content to determine the best edits.
  - If the prompt mentions a "vibe" like "sunset", "vintage", or "cinematic", choose an appropriate filter.
  - If the prompt mentions "slow-mo" or "slow motion", set playbackRate to 0.5.
  - If the prompt mentions "fast forward", set playbackRate to 2.
  - Adjust brightness, contrast, and saturation to match the desired mood. For example, a "sunset vibe" might have increased saturation and warmth (lower contrast, slightly higher brightness).

  User Prompt: {{{prompt}}}
  Video Content: {{media url=contentDataUri}}
  `,
});

const suggestVideoEditsFlow = ai.defineFlow(
  {
    name: 'suggestVideoEditsFlow',
    inputSchema: VideoEditInputSchema,
    outputSchema: VideoEditOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    return output!;
  }
);
