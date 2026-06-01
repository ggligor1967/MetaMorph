'use server';

/**
 * @fileOverview Extracts key features from an application prompt.
 *
 * - extractAppFeatures - A function that handles the extraction of key features from an application prompt.
 * - ExtractAppFeaturesInput - The input type for the extractAppFeatures function.
 * - ExtractAppFeaturesOutput - The return type for the extractAppFeatures function.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'zod';

const ai = genkit({
  plugins: [googleAI()],
  enableTracing: true,
});

const ExtractAppFeaturesInputSchema = z.object({
  prompt: z.string().describe('The application prompt to analyze.'),
});
export type ExtractAppFeaturesInput = z.infer<typeof ExtractAppFeaturesInputSchema>;

const ExtractAppFeaturesOutputSchema = z.object({
  features: z
    .array(z.string())
    .describe('The key features extracted from the application prompt.'),
});
export type ExtractAppFeaturesOutput = z.infer<typeof ExtractAppFeaturesOutputSchema>;

export async function extractAppFeatures(input: ExtractAppFeaturesInput): Promise<ExtractAppFeaturesOutput> {
  return extractAppFeaturesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'extractAppFeaturesPrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: {schema: ExtractAppFeaturesInputSchema},
  output: {schema: ExtractAppFeaturesOutputSchema},
  prompt: `You are an AI assistant that extracts the key features from an application prompt. Based on the provided prompt, identify and list the core functionalities and components that the application should have. Categorize these features appropriately to provide a clear understanding of the application's capabilities.\n\nPrompt: {{{prompt}}}`,
});

const extractAppFeaturesFlow = ai.defineFlow(
  {
    name: 'extractAppFeaturesFlow',
    inputSchema: ExtractAppFeaturesInputSchema,
    outputSchema: ExtractAppFeaturesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
