'use server';
/**
 * @fileOverview A flow for suggesting a cause and correction for a given complaint.
 *
 * - suggestCauseCorrection - A function that takes a complaint and returns a suggested cause and correction.
 * - SuggestCauseCorrectionInput - The input type for the suggestCauseCorrection function.
 * - SuggestCauseCorrectionOutput - The return type for the suggestCauseCorrection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestCauseCorrectionInputSchema = z.object({
  complaint: z.string().describe('The complaint from the user.'),
});
export type SuggestCauseCorrectionInput = z.infer<
  typeof SuggestCauseCorrectionInputSchema
>;

const SuggestCauseCorrectionOutputSchema = z.object({
  cause: z.string().describe('The suggested cause of the complaint.'),
  correction: z
    .string()
    .describe('The suggested correction for the complaint.'),
});
export type SuggestCauseCorrectionOutput = z.infer<
  typeof SuggestCauseCorrectionOutputSchema
>;

export async function suggestCauseCorrection(
  input: SuggestCauseCorrectionInput
): Promise<SuggestCauseCorrectionOutput> {
  return suggestCauseCorrectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestCauseCorrectionPrompt',
  input: {schema: SuggestCauseCorrectionInputSchema},
  output: {schema: SuggestCauseCorrectionOutputSchema},
  prompt: `You are an expert car mechanic with 20 years of experience. A customer has submitted a complaint about their vehicle. 
Based on the complaint, suggest a likely cause and a professional correction.

The language should be clear, concise, and professional, suitable for a work order.

Complaint:
{{{complaint}}}

Provide a probable cause and the necessary correction.`,
});

const suggestCauseCorrectionFlow = ai.defineFlow(
  {
    name: 'suggestCauseCorrectionFlow',
    inputSchema: SuggestCauseCorrectionInputSchema,
    outputSchema: SuggestCauseCorrectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
