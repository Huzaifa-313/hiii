'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting AI-powered filters based on the content of an uploaded video or image.
 *
 * - suggestAiFilters - A function that suggests AI filters for content.
 * - AiFilterSuggestionsInput - The input type for the suggestAiFilters function.
 * - AiFilterSuggestionsOutput - The return type for the suggestAiFilters function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiFilterSuggestionsInputSchema = z.object({
  contentDataUri: z
    .string()
    .describe(
      "A video or image content, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AiFilterSuggestionsInput = z.infer<typeof AiFilterSuggestionsInputSchema>;

const AiFilterSuggestionsOutputSchema = z.object({
  suggestedFilters: z
    .array(z.string())
    .describe('An array of suggested AI-powered filters for the content.'),
});
export type AiFilterSuggestionsOutput = z.infer<typeof AiFilterSuggestionsOutputSchema>;

export async function suggestAiFilters(
  input: AiFilterSuggestionsInput
): Promise<AiFilterSuggestionsOutput> {
  return suggestAiFiltersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiFilterSuggestionsPrompt',
  input: {schema: AiFilterSuggestionsInputSchema},
  output: {schema: AiFilterSuggestionsOutputSchema},
  prompt: `You are an AI-powered filter suggestion engine.
  Based on the content provided (image or video), suggest a list of AI-powered filters that would enhance the content.
  Return ONLY an array of filter names.  These are example filter names, return filters of similar styles:

  - "VintageFilm"
  - "CinematicGlow"
  - "NeonDreams"
  - "UrbanCool"
  - "PastelPop"

  Analyze the following content and determine the best filters:

  Content: {{media url=contentDataUri}}
  `,
});

const suggestAiFiltersFlow = ai.defineFlow(
  {
    name: 'suggestAiFiltersFlow',
    inputSchema: AiFilterSuggestionsInputSchema,
    outputSchema: AiFilterSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
