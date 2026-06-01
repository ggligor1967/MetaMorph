'use server';

import { generateObject } from '@/ai/ollama/client';
import { z } from 'zod';

const SectionSchema = z.object({
  title: z.string().min(1).max(160).describe("The title of the documentation section."),
  content: z.string().min(1).max(2000).describe("A summary of what this section should contain."),
});

const GenerateDocumentationPlanInputSchema = z.object({
  features: z.array(z.string().min(1).max(200)).min(1).max(25).describe('A list of key features for the application.'),
  userStories: z.array(z.object({
    role: z.string().min(1).max(160),
    goal: z.string().min(1).max(300),
    reason: z.string().min(1).max(300),
  })).min(1).max(25).describe('A list of user stories for the application.'),
});
export type GenerateDocumentationPlanInput = z.infer<typeof GenerateDocumentationPlanInputSchema>;

const GenerateDocumentationPlanOutputSchema = z.object({
  overview: z.string().min(1).max(3000).describe("A high-level overview of the application's purpose for the documentation."),
  architectureDiagrams: z.array(z.string().min(1).max(200)).max(40).describe("A list of recommended architecture diagrams."),
  userFlowsToDocument: z.array(z.string().min(1).max(240)).max(40).describe("A list of key user flows that need to be documented."),
  apiEndpoints: z.array(z.string().min(1).max(240)).max(40).describe("A list of suggested API endpoints to document."),
  tutorialIdeas: z.array(z.string().min(1).max(240)).max(40).describe("A list of ideas for short video tutorials."),
  exportFormats: z.array(SectionSchema).max(20).describe("Recommendations for different export formats.")
});
export type GenerateDocumentationPlanOutput = z.infer<typeof GenerateDocumentationPlanOutputSchema>;

export async function generateDocumentationPlan(input: GenerateDocumentationPlanInput): Promise<GenerateDocumentationPlanOutput> {
  return generateObject(GenerateDocumentationPlanOutputSchema, `You are a technical writer creating a documentation plan. Cover: overview, architecture diagrams to create, key user flows, API endpoints, video tutorial ideas, and export format recommendations.

Application Features:
${input.features.map(f => `- ${f}`).join('\n')}

User Stories:
${input.userStories.map(s => `- As a ${s.role}, I want to ${s.goal}, so that ${s.reason}.`).join('\n')}`);
}
