'use server';

/**
 * @fileOverview Analyzes a user complaint and suggests a correction using AI.
 *
 * - analyzeComplaintAndSuggestCorrection - A function that takes a user complaint, analyzes the underlying cause, and suggests a correction.
 * - AnalyzeComplaintAndSuggestCorrectionInput - The input type for the analyzeComplaintAndSuggestCorrection function.
 * - AnalyzeComplaintAndSuggestCorrectionOutput - The return type for the analyzeComplaintAndSuggestCorrection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeComplaintAndSuggestCorrectionInputSchema = z.object({
  complaint: z.string().describe('The user complaint to be analyzed.'),
});

export type AnalyzeComplaintAndSuggestCorrectionInput = z.infer<typeof AnalyzeComplaintAndSuggestCorrectionInputSchema>;

const AnalyzeComplaintAndSuggestCorrectionOutputSchema = z.object({
  cause: z.string().describe('The underlying cause of the complaint.'),
  correction: z.string().describe('A suggested correction for the complaint.'),
});

export type AnalyzeComplaintAndSuggestCorrectionOutput = z.infer<typeof AnalyzeComplaintAndSuggestCorrectionOutputSchema>;

export async function analyzeComplaintAndSuggestCorrection(input: AnalyzeComplaintAndSuggestCorrectionInput): Promise<AnalyzeComplaintAndSuggestCorrectionOutput> {
  return analyzeComplaintAndSuggestCorrectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeComplaintAndSuggestCorrectionPrompt',
  input: {schema: AnalyzeComplaintAndSuggestCorrectionInputSchema},
  output: {schema: AnalyzeComplaintAndSuggestCorrectionOutputSchema},
  prompt: `Analyze the following user complaint and suggest a correction.

Complaint: {{{complaint}}}

First, identify the underlying cause of the complaint. Then, suggest a correction based on your analysis.

Format your response as follows:

Cause: [Underlying cause of the complaint]
Correction: [Suggested correction for the complaint]`,
});

const analyzeComplaintAndSuggestCorrectionFlow = ai.defineFlow(
  {
    name: 'analyzeComplaintAndSuggestCorrectionFlow',
    inputSchema: AnalyzeComplaintAndSuggestCorrectionInputSchema,
    outputSchema: AnalyzeComplaintAndSuggestCorrectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
