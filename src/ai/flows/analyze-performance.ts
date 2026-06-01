
'use server';

/**
 * @fileOverview Generates a performance analysis and optimization report.
 *
 * - analyzePerformance - A function that handles the performance analysis.
 * - AnalyzePerformanceInput - The input type for the function.
 * - AnalyzePerformanceOutput - The return type for the function.
 */
import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'zod';

const ai = genkit({
  plugins: [googleAI()],
  enableTracing: true,
});

const RecommendationSchema = z.object({
  recommendation: z.string().describe("A specific, actionable recommendation."),
  justification: z.string().describe("The reasoning behind the recommendation, tied to the app's features."),
});

const AnalyzePerformanceInputSchema = z.object({
  features: z.array(z.string()).describe('A list of key features for the application.'),
  componentCode: z.string().describe('An example code snippet from the application.'),
});
export type AnalyzePerformanceInput = z.infer<typeof AnalyzePerformanceInputSchema>;

const AnalyzePerformanceOutputSchema = z.object({
  loadingSpeed: z.object({
    analysis: z.string().describe("Analysis of potential loading speed bottlenecks."),
    recommendations: z.array(RecommendationSchema).describe("Recommendations for improving loading speed."),
  }),
  resourceConsumption: z.object({
    analysis: z.string().describe("Analysis of potential high resource consumption areas."),
    recommendations: z.array(RecommendationSchema).describe("Recommendations for optimizing resource usage."),
  }),
  uiLatency: z.object({
    analysis: z.string().describe("Analysis of potential sources of UI latency or slow interactions."),
    recommendations: z.array(RecommendationSchema).describe("Recommendations for improving UI responsiveness."),
  }),
  finalReportSummary: z.string().describe("A high-level summary of the performance audit."),
});
export type AnalyzePerformanceOutput = z.infer<typeof AnalyzePerformanceOutputSchema>;

export async function analyzePerformance(input: AnalyzePerformanceInput): Promise<AnalyzePerformanceOutput> {
  return analyzePerformanceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzePerformancePrompt',
  model: googleAI.model('gemini-1.5-flash'),
  input: {schema: AnalyzePerformanceInputSchema},
  output: {schema: AnalyzePerformanceOutputSchema},
  prompt: `You are a Senior Performance Engineer, tasked with analyzing a conceptual application based on its features and a sample code component.

Your goal is to provide a comprehensive performance audit and optimization report. The report should be broken down into three main sections:
1.  **Loading Speed**: Analyze potential bottlenecks related to initial page load, asset loading, and bundle size.
2.  **Resource Consumption**: Analyze how the app might consume resources like memory and CPU, especially concerning the provided features.
3.  **UI Latency**: Analyze potential issues with user interaction responsiveness, animations, and data fetching that could lead to a laggy UI.

For each section, provide a brief analysis and a list of specific, actionable recommendations with justifications. Finally, provide a high-level summary of your findings.

**Application Context:**

**Key Features:**
{{#each features}}
- {{{this}}}
{{/each}}

**Example Component Code:**
\`\`\`tsx
{{{componentCode}}}
\`\`\`
`,
});

const analyzePerformanceFlow = ai.defineFlow(
  {
    name: 'analyzePerformanceFlow',
    inputSchema: AnalyzePerformanceInputSchema,
    outputSchema: AnalyzePerformanceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
