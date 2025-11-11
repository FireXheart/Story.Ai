'use server';

import { refineCorrection as refineCorrectionFlow, type RefineCorrectionInput } from "@/ai/flows/refine-correction-flow";
import { suggestCauseCorrection as suggestCauseCorrectionFlow, type SuggestCauseCorrectionInput } from "@/ai/flows/suggest-cause-correction-flow";


export async function refineCorrection(input: RefineCorrectionInput) {
    return await refineCorrectionFlow(input);
}

export async function suggestCauseCorrection(input: SuggestCauseCorrectionInput) {
    return await suggestCauseCorrectionFlow(input);
}
