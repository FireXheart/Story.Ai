'use server';
/**
 * @fileOverview A flow for refining user-provided text for a work order.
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
  prompt: `You are an expert editor for vehicle repair work orders. Your task is to refine the provided text to make it clear, professional, and grammatically correct.

- Correct spelling and grammar mistakes.
- Expand abbreviations where appropriate for clarity.
- Ensure the language is professional and easy to understand.
- Do not change the original meaning of the text.
- If the input is nonsensical or completely unrecognizable, return the original text.

For example, if the input is "break broken", a good refined output would be "The brake is broken.". If the input is "replace frnt pads", a good output is "Replace front brake pads.".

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
