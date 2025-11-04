'use server';
/**
 * @fileOverview A flow for refining user-provided correction text.
 *
 * - refineCorrection - A function that takes raw text and returns a cleaned, simplified version.
 * - RefineCorrectionInput - The input type for the refineCorrection function.
 * - RefineCorrectionOutput - The return type for the refineCorrection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefineCorrectionInputSchema = z.object({
  text: z.string().describe('The raw correction text to be refined.'),
});
export type RefineCorrectionInput = z.infer<
  typeof RefineCorrectionInputSchema
>;

const RefineCorrectionOutputSchema = z.object({
  refinedText: z
    .string()
    .describe('The refined, simplified, and cleaned-up text.'),
});
export type RefineCorrectionOutput = z.infer<
  typeof RefineCorrectionOutputSchema
>;

export async function refineCorrection(
  input: RefineCorrectionInput
): Promise<RefineCorrectionOutput> {
  return refineCorrectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'refineCorrectionPrompt',
  input: {schema: RefineCorrectionInputSchema},
  output: {schema: RefineCorrectionOutputSchema},
  prompt: `You are an expert at simplifying technical language. A user has provided a "correction" text for a work order. Your task is to process this text.

You must perform the following actions:
1.  Remove any noise, signs, slang, and unnecessary spaces or characters.
2.  Enhance the text to be very simple and easy to understand for someone with no technical knowledge.
3.  Ensure the resulting text is in correct, simple English using common words.

Do not change the core meaning of the correction.

Original Text:
{{{text}}}

Return only the refined text in the 'refinedText' field.`,
});

const refineCorrectionFlow = ai.defineFlow(
  {
    name: 'refineCorrectionFlow',
    inputSchema: RefineCorrectionInputSchema,
    outputSchema: RefineCorrectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
