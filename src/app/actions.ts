'use server';

import { refineCorrection as refineCorrectionFlow, type RefineCorrectionInput } from "@/ai/flows/refine-correction-flow";

export async function refineCorrection(input: RefineCorrectionInput) {
    return await refineCorrectionFlow(input);
}
