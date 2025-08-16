'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting music for a video.
 *
 * - suggestMusic - A function that suggests music for a video.
 * - MusicSuggestionInput - The input type for the suggestMusic function.
 * - MusicSuggestionOutput - The return type for the suggestMusic function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const MusicSuggestionInputSchema = z.object({
  contentDataUri: z
    .string()
    .describe(
      "A video content, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type MusicSuggestionInput = z.infer<typeof MusicSuggestionInputSchema>;

export const MusicSuggestionOutputSchema = z.object({
  mood: z.string().describe('The overall mood of the video (e.g., Happy, Dramatic, Calm).'),
  genre: z.string().describe('A suitable music genre for the video (e.g., Cinematic, Ambient, Upbeat Pop).'),
  suggestion: z.string().describe('A short sentence explaining why this music fits the video.')
});
export type MusicSuggestionOutput = z.infer<typeof MusicSuggestionOutputSchema>;


export async function suggestMusic(
  input: MusicSuggestionInput
): Promise<MusicSuggestionOutput> {
  return suggestMusicFlow(input);
}

const prompt = ai.definePrompt({
  name: 'musicSuggestionPrompt',
  input: { schema: MusicSuggestionInputSchema },
  output: { schema: MusicSuggestionOutputSchema },
  prompt: `You are an AI music supervisor for video content. 
  Analyze the provided video and suggest the appropriate mood and genre for a background soundtrack.
  Provide a short, one-sentence suggestion explaining your choice.
  
  Example Output:
  - Mood: "Uplifting"
  - Genre: "Inspirational Corporate"
  - Suggestion: "The video's optimistic tone would be enhanced by an uplifting and inspirational corporate track."

  Analyze the following video content:

  Video: {{media url=contentDataUri}}
  `,
});


const suggestMusicFlow = ai.defineFlow(
  {
    name: 'suggestMusicFlow',
    inputSchema: MusicSuggestionInputSchema,
    outputSchema: MusicSuggestionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
