import { z } from 'zod';
import { audioSeedSchema } from '@/01-models/audio-inference';
import { isScript, readScriptDocument, type ScriptError, type ScriptModelRequest } from './script-data';

const script = z.object({
  text: z.string(),
  instructions: z.string().optional(),
  voice_caption: z.string().optional(),
  seed: audioSeedSchema.optional(),
});
export type ScriptInput = z.infer<typeof script>;

type ScriptSource =
  | { kind: 'scripts', scripts: ScriptInput[], extraKeys: string[], request: ScriptModelRequest | undefined }
  | ScriptError;

export function readScripts({ source }: { source: string }): ScriptSource {
  const input = readScriptDocument({ source, collection: 'scripts' });
  switch (input.kind) {
  case 'invalid': return input;
  case 'rows': break;
  default: throw new Error(String(input satisfies never));
  }
  const { rows } = input;
  if (!rows.length) {
    return { kind: 'invalid', issue: { kind: 'no-scripts' } };
  }

  const scripts: ScriptInput[] = [];
  const extraKeys = new Set<string>();
  for (const { value, location } of rows) {
    const result = script.safeParse(value);
    if (!result.success) {
      const key = result.error.issues[0]?.path[0] ?? 'text';
      return { kind: 'invalid', location, issue: key === 'seed' ? { kind: 'seed' } : { kind: 'string', key: String(key) } };
    }
    if (isScript(value)) {
      for (const key of Object.keys(value)) {
        if (!Object.hasOwn(script.shape, key)) {
          extraKeys.add(key);
        }
      }
    }
    scripts.push(result.data);
  }
  return { kind: 'scripts', scripts, extraKeys: [...extraKeys], request: input.request };
}

export const TEST_ONLY = {
};
