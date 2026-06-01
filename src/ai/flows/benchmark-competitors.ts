'use server';

import { generateObject } from '@/ai/ollama/client';
import { z } from 'zod';

const CompetitorFeatureSchema = z.object({
  feature: z.string().describe('The feature being compared.'),
  yourApp: z.boolean().describe('Whether your app has this feature.'),
  competitor: z.boolean().describe('Whether the competitor has this feature.'),
});

const CompetitorAnalysisSchema = z.object({
  competitorName: z.string().describe('The name of the competitor.'),
  analysis: z.string().describe('A brief analysis of the competitor, including their strengths and weaknesses.'),
  technicalPerformance: z.string().describe("An analysis of the competitor's likely technical performance."),
  uxScore: z.string().describe("An estimated UX score or analysis of the user experience."),
  security: z.string().describe("An analysis of the competitor's likely security posture."),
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
  return generateObject(BenchmarkCompetitorsOutputSchema, `You are a Market Analyst. Provide a competitive analysis report covering: feature matrix, technical performance, UX analysis, and security posture for each competitor.

Your Application Features:
${input.features.map(f => `- ${f}`).join('\n')}

Competitors to Analyze:
${input.competitors.map(c => `- ${c}`).join('\n')}`);
}
