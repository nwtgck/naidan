import { longContextFixture, withLongContextRecords } from './text-prompts';

export const promptLookupWorkload = `\
Copy the following twelve English log lines exactly. Output only the lines, with no markdown fences, instructions or summary.

01: Search completed and found the expected result.
02: Search completed and found the expected result.
03: Search completed and found the expected result.
04: Search completed and found the expected result.
05: Search completed and found the expected result.
06: Search completed and found the expected result.
07: Search completed and found the expected result.
08: Search completed and found the expected result.
09: Search completed and found the expected result.
10: Search completed and found the expected result.
11: Search completed and found the expected result.
12: Search completed and found the expected result.`;

export const promptLookupOutputLimit = 128;

export function promptLookupTrial({ maxTokens, longContext }: { maxTokens: number, longContext: boolean }) {
  if (longContext) {
    return {
      scenario: 'long',
      prompt: withLongContextRecords({ prompt: promptLookupWorkload }),
      promptFixture: longContextFixture.id,
      maxTokens: Math.min(longContextFixture.maximumOutputTokens, maxTokens),
    } as const;
  }
  return { scenario: 'short', prompt: promptLookupWorkload, maxTokens: Math.min(promptLookupOutputLimit, maxTokens) } as const;
}

export const TEST_ONLY = {
};
