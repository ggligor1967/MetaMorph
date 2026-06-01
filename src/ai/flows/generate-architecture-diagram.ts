'use server';

import { generateText } from '@/ai/ollama/client';
import { toRenderableArchitectureMermaid } from '@/lib/mermaid/architecture';
import { z } from 'zod';

const GenerateArchitectureDiagramInputSchema = z.object({
  features: z.array(z.string().min(1).max(200)).min(1).max(25).describe('A list of key features for the application.'),
  appDescription: z.string().min(1).max(4000).optional().describe('The original application description or name, used for safer fallback diagrams.'),
});
export type GenerateArchitectureDiagramInput = z.infer<typeof GenerateArchitectureDiagramInputSchema>;

const GenerateArchitectureDiagramOutputSchema = z.object({
  mermaidDefinition: z.string().min(1).max(4000).describe('A valid Mermaid diagram definition string.'),
});
export type GenerateArchitectureDiagramOutput = z.infer<typeof GenerateArchitectureDiagramOutputSchema>;

export async function generateArchitectureDiagram(input: GenerateArchitectureDiagramInput): Promise<GenerateArchitectureDiagramOutput> {
  const text = await generateText(`Generate a Mermaid flowchart diagram for an application with these features:
${input.features.map(f => `- ${f}`).join('\n')}

Application context:
${input.appDescription?.trim() || 'No app description provided.'}

Return ONLY Mermaid syntax using this exact safe structure:
flowchart TD
A["User"] --> B["App Name"]
B["App Name"] --> C["Feature One"]

Rules:
- Use flowchart TD only.
- Put exactly one edge per line.
- Use node ids like A, B, C, D (uppercase letters or digits only).
- Every node label must be wrapped like ["Label Text"].
- Show the user, the main app, and 3-4 important capabilities.
- Do not use markdown fences, explanations, subgraphs, styling, or C4 syntax.`);

  return {
    mermaidDefinition: toRenderableArchitectureMermaid(text, {
      appDescription: input.appDescription,
      features: input.features,
    }),
  };
}
