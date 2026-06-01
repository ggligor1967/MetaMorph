'use server';

import { generateObject } from '@/ai/ollama/client';
import { z } from 'zod';

const RecommendationSchema = z.object({
  recommendation: z.string().min(1).max(800).describe("A specific, actionable recommendation."),
  justification: z.string().min(1).max(2000).describe("The reasoning behind the recommendation."),
});

const AnalyzePerformanceInputSchema = z.object({
  features: z.array(z.string().min(1).max(160)).min(1).max(25).describe('A list of key features for the application.'),
  componentCode: z.string().min(1).max(20000).describe('An example code snippet from the application.'),
});
export type AnalyzePerformanceInput = z.infer<typeof AnalyzePerformanceInputSchema>;

const AnalyzePerformanceOutputSchema = z.object({
  loadingSpeed: z.object({
    analysis: z.string().min(1).max(2500).describe("Analysis of potential loading speed bottlenecks."),
    recommendations: z.array(RecommendationSchema).min(1).max(8),
  }),
  resourceConsumption: z.object({
    analysis: z.string().min(1).max(2500).describe("Analysis of potential high resource consumption areas."),
    recommendations: z.array(RecommendationSchema).min(1).max(8),
  }),
  uiLatency: z.object({
    analysis: z.string().min(1).max(2500).describe("Analysis of potential sources of UI latency."),
    recommendations: z.array(RecommendationSchema).min(1).max(8),
  }),
  finalReportSummary: z.string().min(1).max(2500).describe("A high-level summary of the performance audit."),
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
