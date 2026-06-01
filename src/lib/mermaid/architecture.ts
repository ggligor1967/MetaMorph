export interface ArchitectureDiagramContext {
  appDescription?: string;
  features: string[];
}

const MERMAID_FENCE_RE = /```(?:mermaid)?\s*([\s\S]*?)```/i;
const SAFE_HEADER_RE = /^(flowchart|graph)\s+(TD|TB|BT|LR|RL)$/i;
const SAFE_EDGE_RE = /^([A-Za-z_][A-Za-z0-9_]*)\["([^"\n]+)"\]\s*-->\s*([A-Za-z_][A-Za-z0-9_]*)\["([^"\n]+)"\]$/;

function sanitizeLabel(value: string): string {
  return value.replace(/[`"]/g, "'").replace(/\s+/g, ' ').trim().slice(0, 72);
}

function extractAppName(text?: string): string {
  const source = text?.trim();
  if (!source) return 'Application';

  const named = source.match(/\b(?:called|named)\s+([A-Z][A-Za-z0-9_-]*)/);
  if (named?.[1]) {
    return sanitizeLabel(named[1]) || 'Application';
  }

  const quoted = source.match(/["“”'`](.+?)["“”'`]/);
  if (quoted?.[1]) {
    return sanitizeLabel(quoted[1]) || 'Application';
  }

  return 'Application';
}

function featureToLabel(feature: string): string {
  let label = feature.split(':')[0]?.trim() ?? feature.trim();
  label = label.replace(/\([^)]*\)/g, '').trim();
  if (label.length > 48) {
    label = `${label.slice(0, 45).trimEnd()}…`;
  }
  return sanitizeLabel(label) || 'Core Feature';
}

export function extractMermaidCandidate(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(MERMAID_FENCE_RE)?.[1]?.trim();
  const candidate = fenced ?? trimmed;
  const lines = candidate.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const startIndex = lines.findIndex((line) => SAFE_HEADER_RE.test(line));

  if (startIndex >= 0) {
    return lines.slice(startIndex).join('\n');
  }

  return candidate;
}

function normalizeValidatedMermaid(candidate: string): string | null {
  const lines = candidate.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length < 2 || !SAFE_HEADER_RE.test(lines[0])) {
    return null;
  }

  const normalizedEdges: string[] = [];
  for (const line of lines.slice(1)) {
    const match = line.match(SAFE_EDGE_RE);
    if (!match) {
      return null;
    }

    const [, sourceId, sourceLabel, targetId, targetLabel] = match;
    normalizedEdges.push(
      `${sourceId}["${sanitizeLabel(sourceLabel)}"] --> ${targetId}["${sanitizeLabel(targetLabel)}"]`
    );
  }

  return ['flowchart TD', ...normalizedEdges].join('\n');
}

export function buildFallbackArchitectureDiagram(context: ArchitectureDiagramContext): string {
  const appName = extractAppName(context.appDescription);
  const uniqueFeatureLabels = context.features
    .map(featureToLabel)
    .filter(Boolean)
    .filter((label, index, all) => all.indexOf(label) === index)
    .slice(0, 3);

  const [featureOne = 'Planning Flow', featureTwo = 'Architecture View', featureThree = 'Summary Screen'] = uniqueFeatureLabels;
  const storageLabel = context.features.some((feature) => /offline|local|sqlite|indexeddb|storage/i.test(feature))
    ? 'Local Storage'
    : 'Project Data';

  return [
    'flowchart TD',
    `A["User"] --> B["${appName} App"]`,
    `B["${appName} App"] --> C["${featureOne}"]`,
    `B["${appName} App"] --> D["${featureTwo}"]`,
    `B["${appName} App"] --> E["${featureThree}"]`,
    `B["${appName} App"] --> F["${storageLabel}"]`,
  ].join('\n');
}

export function toRenderableArchitectureMermaid(raw: string, context: ArchitectureDiagramContext): string {
  const candidate = extractMermaidCandidate(raw);
  return normalizeValidatedMermaid(candidate) ?? buildFallbackArchitectureDiagram(context);
}
