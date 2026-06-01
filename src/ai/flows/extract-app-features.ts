'use server';

import { generateObject } from '@/ai/ollama/client';
import { z } from 'zod';

const ExtractAppFeaturesInputSchema = z.object({
  prompt: z.string().min(1).max(6000).describe('The application prompt to analyze.'),
});
export type ExtractAppFeaturesInput = z.infer<typeof ExtractAppFeaturesInputSchema>;

const ExtractAppFeaturesOutputSchema = z.object({
  features: z.array(z.string().min(1).max(200)).min(1).max(25).describe('The key features extracted from the application prompt.'),
});
export type ExtractAppFeaturesOutput = z.infer<typeof ExtractAppFeaturesOutputSchema>;

export async function extractAppFeatures(input: ExtractAppFeaturesInput): Promise<ExtractAppFeaturesOutput> {
  return generateObject(ExtractAppFeaturesOutputSchema, `You are an AI assistant that extracts the key features from an application prompt. Based on the provided prompt, identify and list the core functionalities and components that the application should have. Categorize these features appropriately to provide a clear understanding of the application's capabilities.

Prompt: ${input.prompt}`);
}
