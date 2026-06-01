import OpenAI from 'openai';
import type { ChatCompletion, ChatCompletionCreateParamsNonStreaming } from 'openai/resources/chat/completions';
import { z } from 'zod';

const baseURL = (process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434/api')
  .replace(/\/api\/?$/, '/v1');

const model = process.env.OLLAMA_MODEL ?? 'deepseek-v4-flash:cloud';
const ollamaTimeoutMs = (() => {
  const raw = Number.parseInt(process.env.OLLAMA_TIMEOUT_MS ?? '', 10);
  return Number.isFinite(raw) && raw > 0 ? raw : 45_000;
})();
const responsePreviewLimit = 320;

const client = new OpenAI({ baseURL, apiKey: 'ollama' });
type ChatCompletionRequest = ChatCompletionCreateParamsNonStreaming;
type ChatCompletionResponse = ChatCompletion;

function summarizeModelResponse(text: string): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) {
    return '[empty response]';
  }

  if (normalized.length <= responsePreviewLimit) {
    return normalized;
  }

  return `${normalized.slice(0, responsePreviewLimit - 1)}…`;
}

async function createChatCompletion(operation: string, request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
  try {
    return await client.chat.completions.create(request, { timeout: ollamaTimeoutMs });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    if (/timed out|timeout|aborted/i.test(message)) {
      throw new Error(
        `Ollama request timed out after ${ollamaTimeoutMs}ms while ${operation}. Check model availability or increase OLLAMA_TIMEOUT_MS. Original error: ${message}`
      );
    }

    throw error;
  }
}

function extractFirstJsonObject(text: string): string {
  const start = text.indexOf('{');
  if (start === -1) {
    throw new SyntaxError('No JSON object found in model response');
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i++) {
    const char = text[i];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (char === '\\') {
      escaped = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      continue;
    }

    if (inString) {
      continue;
    }

    if (char === '{') {
      depth += 1;
      continue;
    }

    if (char === '}') {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }

  throw new SyntaxError('Incomplete JSON object in model response');
}

function parseModelJson(text: string): unknown {
  const trimmed = text.trim();
  const candidates = [trimmed];
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i)?.[1]?.trim();

  if (fenced) {
    candidates.push(fenced);
  }

  try {
    candidates.push(extractFirstJsonObject(trimmed));
  } catch {
    // Fall through to the parse attempts below.
  }

  let lastError: unknown;
  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error ? lastError : new SyntaxError('Failed to parse model response as JSON');
}

/** Recursively build a minimal JSON example that shows the full shape of a Zod schema. */
function zodToExample(schema: z.ZodType<unknown>): unknown {
  if (schema instanceof z.ZodString) return 'string';
  if (schema instanceof z.ZodNumber) return 0;
  if (schema instanceof z.ZodBoolean) return true;
  if (schema instanceof z.ZodLiteral) return schema.value;
  if (schema instanceof z.ZodEnum) return schema.options[0] ?? null;
  if (schema instanceof z.ZodDefault) {
    const defaultValue = schema._def.defaultValue();
    return typeof defaultValue === 'function' ? defaultValue() : defaultValue;
  }
  if (schema instanceof z.ZodUnion) {
    const firstOption = schema.options.find((option: z.ZodType<unknown>) => !(option instanceof z.ZodLiteral && option.value == null)) ?? schema.options[0];
    return firstOption ? zodToExample(firstOption) : null;
  }
  if (schema instanceof z.ZodArray) return [zodToExample((schema as z.ZodArray<z.ZodType<unknown>>).element)];
  if (schema instanceof z.ZodObject) {
    const shape = (schema as z.ZodObject<z.ZodRawShape>).shape as Record<string, z.ZodType<unknown>>;
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(shape)) {
      result[key] = zodToExample(value);
    }
    return result;
  }
  if (schema instanceof z.ZodOptional) return zodToExample((schema as z.ZodOptional<z.ZodType<unknown>>).unwrap());
  if (schema instanceof z.ZodNullable) return zodToExample((schema as z.ZodNullable<z.ZodType<unknown>>).unwrap());
  return null;
}

function buildStructuredOutputError(error: z.ZodError | SyntaxError, firstResponse: string, secondResponse: string): Error {
  return new Error(
    `Model returned invalid structured output after 2 attempts. ${error.name}: ${error.message}. Response preview #1: ${summarizeModelResponse(firstResponse)} | Response preview #2: ${summarizeModelResponse(secondResponse)}`
  );
}

export async function generateObject<T>(schema: z.ZodType<T>, prompt: string): Promise<T> {
  const example = zodToExample(schema);
  const systemContent = `Respond with valid JSON only. No markdown, no explanation. Your response MUST match this exact JSON structure (replace placeholder values with real content): ${JSON.stringify(example)}`;

  // First attempt
  const res1 = await createChatCompletion('creating structured JSON response (attempt 1)', {
    model,
    messages: [
      { role: 'system' as const, content: systemContent },
      { role: 'user' as const, content: prompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0,
  });
  const text1 = res1.choices[0]?.message?.content ?? '{}';
  try {
    return schema.parse(parseModelJson(text1));
  } catch (err) {
    if (!(err instanceof z.ZodError) && !(err instanceof SyntaxError)) throw err;
  }

  // Retry once with explicit structure correction
  const res2 = await createChatCompletion('creating structured JSON response (attempt 2)', {
    model,
    messages: [
      { role: 'system' as const, content: systemContent },
      { role: 'user' as const, content: prompt },
      { role: 'assistant' as const, content: text1 },
      {
        role: 'user' as const,
        content: `Your previous response was invalid JSON or did not match the required structure. Return ONLY valid JSON that exactly matches this structure: ${JSON.stringify(example)}`,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0,
  });
  const text2 = res2.choices[0]?.message?.content ?? '{}';
  try {
    return schema.parse(parseModelJson(text2));
  } catch (err) {
    if (err instanceof z.ZodError || err instanceof SyntaxError) {
      throw buildStructuredOutputError(err, text1, text2);
    }

    throw err;
  }
}

export async function generateText(prompt: string): Promise<string> {
  const res = await createChatCompletion('generating text response', {
    model,
    messages: [
      {
        role: 'system' as const,
        content: 'Return plain text only. Do not wrap the response in markdown fences, JSON, or quotes unless the user explicitly asks for them.',
      },
      { role: 'user', content: prompt },
    ],
  });
  return res.choices[0]?.message?.content ?? '';
}
