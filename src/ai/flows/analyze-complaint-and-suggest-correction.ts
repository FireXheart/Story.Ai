'use server';

/**
 * @fileOverview Analyzes a user's car complaint and suggests a correction using AI, acting as an expert car mechanic.
 *
 * - analyzeComplaintAndSuggestCorrection - A function that takes a car complaint, analyzes the underlying cause, and suggests a correction.
 * - AnalyzeComplaintAndSuggestCorrectionInput - The input type for the analyzeComplaintAndSuggestCorrection function.
 * - AnalyzeComplaintAndSuggestCorrectionOutput - The return type for the analyzeComplaintAndSuggestCorrection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeComplaintAndSuggestCorrectionInputSchema = z.object({
  complaint: z.string().describe('The user\'s car complaint to be analyzed.'),
});

export type AnalyzeComplaintAndSuggestCorrectionInput = z.infer<typeof AnalyzeComplaintAndSuggestCorrectionInputSchema>;

const AnalyzeComplaintAndSuggestCorrectionOutputSchema = z.object({
  cause: z.string().describe('The underlying cause of the car complaint.'),
  correction: z.string().describe('A suggested correction for the car complaint.'),
});

export type AnalyzeComplaintAndSuggestCorrectionOutput = z.infer<typeof AnalyzeComplaintAndSuggestCorrectionOutputSchema>;

export async function analyzeComplaintAndSuggestCorrection(input: AnalyzeComplaintAndSuggestCorrectionInput): Promise<AnalyzeComplaintAndSuggestCorrectionOutput> {
  return analyzeComplaintAndSuggestCorrectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCarComplaintPrompt',
  input: {schema: AnalyzeComplaintAndSuggestCorrectionInputSchema},
  output: {schema: AnalyzeComplaintAndSuggestCorrectionOutputSchema},
  prompt: `You are an expert car mechanic. Analyze the following user complaint about their vehicle and suggest a correction.

Complaint: {{{complaint}}}

First, identify the most likely underlying cause of the complaint. Then, suggest a clear, actionable correction.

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
