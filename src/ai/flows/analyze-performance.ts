'use server';

import { generateObject } from '@/ai/ollama/client';
import { z } from 'zod';

const RecommendationSchema = z.object({
  recommendation: z.string().describe("A specific, actionable recommendation."),
  justification: z.string().describe("The reasoning behind the recommendation."),
});

const AnalyzePerformanceInputSchema = z.object({
  features: z.array(z.string()).describe('A list of key features for the application.'),
  componentCode: z.string().describe('An example code snippet from the application.'),
});
export type AnalyzePerformanceInput = z.infer<typeof AnalyzePerformanceInputSchema>;

const AnalyzePerformanceOutputSchema = z.object({
  loadingSpeed: z.object({
    analysis: z.string().describe("Analysis of potential loading speed bottlenecks."),
    recommendations: z.array(RecommendationSchema),
  }),
  resourceConsumption: z.object({
    analysis: z.string().describe("Analysis of potential high resource consumption areas."),
    recommendations: z.array(RecommendationSchema),
  }),
  uiLatency: z.object({
    analysis: z.string().describe("Analysis of potential sources of UI latency."),
    recommendations: z.array(RecommendationSchema),
  }),
  finalReportSummary: z.string().describe("A high-level summary of the performance audit."),
});
export type AnalyzePerformanceOutput = z.infer<typeof AnalyzePerformanceOutputSchema>;

export async function analyzePerformance(input: AnalyzePerformanceInput): Promise<AnalyzePerformanceOutput> {
  return generateObject(AnalyzePerformanceOutputSchema, `You are a Senior Performance Engineer. Analyze the application for: loading speed, resource consumption, and UI latency. Provide analysis and actionable recommendations for each area, plus a final summary.

Key Features:
${input.features.map(f => `- ${f}`).join('\n')}

Example Component Code:
\`\`\`tsx
${input.componentCode}
\`\`\``);
}
