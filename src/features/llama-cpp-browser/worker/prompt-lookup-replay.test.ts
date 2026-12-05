// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { replayPromptLookup } from './prompt-lookup-replay';

const history = [8, 9, 10, 20, 30, 40, 7, 8, 9];

function replay({ prompt, output, maximumTokens }: {
  prompt: number[], output: number[], maximumTokens: number,
}) {
  return replayPromptLookup({ tokens: [...prompt, ...output], promptTokens: prompt.length, decodedTokens: output.length, maximumTokens });
}

describe('prompt lookup replay', () => {
  it('counts a prefix accepted before rejection and keeps single-token corrections in the denominator', () => {
    const trace = replay({ prompt: history, output: [10, 20, 31, 98], maximumTokens: 6 });
    expect(trace?.policies).toContainEqual({
      mode: 'verify',
      policy: 'recent',
      pendingCandidates: 0,
      rounds: [
        { proposed: 3, accepted: 1, count: 1 },
        { proposed: 0, accepted: 0, count: 2 },
      ],
    });
    expect(trace?.policies).toContainEqual({
      mode: 'verify',
      policy: 'corroborated',
      pendingCandidates: 0,
      rounds: [
        { proposed: 0, accepted: 0, count: 4 },
      ],
    });
  });

  it('starts a new batch after a rejection when earlier continuations agree', () => {
    const prompt = [10, 20, 31, 80, 81, 99, 10, 20, 31, 80, 82, 98, ...history];
    const trace = replay({ prompt, output: [10, 20, 31, 80], maximumTokens: 8 });
    expect(trace?.policies).toContainEqual({
      mode: 'verify',
      policy: 'recent',
      pendingCandidates: 0,
      rounds: [
        { proposed: 3, accepted: 1, count: 1 },
        { proposed: 1, accepted: 1, count: 1 },
      ],
    });
  });

  it('preserves the matching context at the search boundary and marks an unobserved continuation', () => {
    const prompt = [...Array<number>(32).fill(99), 8, 9, 10, 20, 30, 40, ...Array<number>(4090).fill(7), 8, 9];
    const trace = replay({ prompt, output: [10, 20], maximumTokens: 8 });
    expect(trace?.policies).toContainEqual({
      mode: 'verify',
      policy: 'recent',
      pendingCandidates: 2,
      rounds: [
        { proposed: 3, accepted: 1, count: 1 },
      ],
    });
  });

  it('uses the configured generation limit when the final token will not be decoded', () => {
    const trace = replay({ prompt: history, output: [10, 20], maximumTokens: 3 });
    expect(trace?.policies).toContainEqual({
      mode: 'verify-wide',
      policy: 'recent',
      pendingCandidates: 0,
      rounds: [
        { proposed: 1, accepted: 1, count: 1 },
      ],
    });
  });

  it('bounds the replay and skips an inconsistent prefix', () => {
    const output = Array.from({ length: 600 }, (_, i) => i + 100);
    const trace = replay({ prompt: history, output, maximumTokens: 601 });
    expect(trace).toMatchObject({ decodedTokens: 600, replayedTokens: 512 });
    expect(trace?.policies.map(policy => policy.rounds)).toEqual(Array.from({ length: 4 }, () => [
      { proposed: 0, accepted: 0, count: 512 },
    ]));
    expect(replayPromptLookup({ tokens: history, promptTokens: 8, decodedTokens: 2, maximumTokens: 3 })).toBeUndefined();
  });
});
