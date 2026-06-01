'use server';

/**
 * @fileOverview Analyzes competitors based on provided features.
 *
 * - benchmarkCompetitors - A function that handles the competitor analysis.
 * - BenchmarkCompetitorsInput - The input type for the benchmarkCompetitors function.
 * - BenchmarkCompetitorsOutput - The return type for the benchmarkCompetitors function.
 */
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {z} from 'zod';

const ai = genkit({
  plugins: [googleAI()],
  enableTracing: true,
});

const CompetitorFeatureSchema = z.object({
  feature: z.string().describe('The feature being compared.'),
  yourApp: z.boolean().describe('Whether your app has this feature.'),
  competitor: z.boolean().describe('Whether the competitor has this feature.'),
});

const CompetitorAnalysisSchema = z.object({
  competitorName: z.string().describe('The name of the competitor.'),
  analysis: z.string().describe('A brief analysis of the competitor, including their strengths and weaknesses.'),
  technicalPerformance: z.string().describe('An analysis of the competitor\'s likely technical performance (e.g., speed, reliability).'),
  uxScore: z.string().describe('An estimated UX score or analysis of the user experience.'),
  security: z.string().describe('An analysis of the competitor\'s likely security posture.'),
  featureComparison: z.array(CompetitorFeatureSchema).describe('A feature-by-feature comparison.'),
});

const BenchmarkCompetitorsInputSchema = z.object({
  competitors: z.array(z.string()).describe('A list of competitor names.'),
  features: z.array(z.string()).describe('A list of key features for your application.'),
});
export type BenchmarkCompetitorsInput = z.infer<typeof BenchmarkCompetitorsInputSchema>;

const BenchmarkCompetitorsOutputSchema = z.object({
  report: z.array(CompetitorAnalysisSchema).describe('A report of the competitive analysis.'),
});
export type BenchmarkCompetitorsOutput = z.infer<typeof BenchmarkCompetitorsOutputSchema>;
export type CompetitorAnalysis = z.infer<typeof CompetitorAnalysisSchema>;


export async function benchmarkCompetitors(input: BenchmarkCompetitorsInput): Promise<BenchmarkCompetitorsOutput> {
  return benchmarkCompetitorsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'benchmarkCompetitorsPrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: {schema: BenchmarkCompetitorsInputSchema},
  output: {schema: BenchmarkCompetitorsOutputSchema},
  prompt: `You are a Market Analyst expert who provides a comprehensive competitive analysis.
Based on the provided list of application features and competitor names, generate a competitive analysis report.

For each competitor, provide a detailed differential report covering the following points:
1.  **Feature Matrix:** A feature-by-feature comparison. Determine if the competitor likely has each feature listed.
2.  **Technical Performance:** A high-level analysis of their likely technical performance, considering factors like app speed, reliability, and technology stack if known.
3.  **UX Score/Analysis:** An evaluation of their user experience (UX). Comment on the ease of use, design, and overall user satisfaction.
4.  **Security Analysis:** A brief overview of their likely security posture based on their features and industry standards.

**Your Application Features:**
{{#each features}}
- {{{this}}}
{{/each}}

**Competitors to Analyze:**
{{#each competitors}}
- {{{this}}}
{{/each}}
`,
});

const benchmarkCompetitorsFlow = ai.defineFlow(
  {
    name: 'benchmarkCompetitorsFlow',
    inputSchema: BenchmarkCompetitorsInputSchema,
    outputSchema: BenchmarkCompetitorsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
