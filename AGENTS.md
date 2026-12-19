# Development Principles

Do not update `./docs/` to reflect Naidan's latest features, UI, or behavior unless the user explicitly requests that update. Other edits to `./docs/`, including improvements to tests and build tooling, are allowed within the scope of the task.

When implementing a change that belongs in the release notes, follow `changelog-unreleased/AGENTS.md` and create a new Markdown change entry.
Do not edit the `[Unreleased]` section of `CHANGELOG.md` directly during ordinary development.

*   **Zod**: Must be used for all data persistence and API communication to ensure safe serialization. All API responses MUST be validated to protect the application from unreliable external data structures. Persisted data must maintain backward compatibility.
*   **Persisted DTOs**: Use `@/utils/dtozod`, the type-restricted aliases of native Zod. DTOs describe TypeScript structures, not domain validation. Do not restore `strict`/`strictObject` (downgrade loads may discard unknown fields), add `unwrap`/`fromZod`, or recreate every removed check elsewhere. `default`, `exactOptional`, and the existing experimental/missing-as-undefined compatibility helpers are intentional. See the policy beside the types in `src/utils/dtozod/index.ts`. Its Zod-compatible signatures use local named-argument lint suppressions, not a change to the lint rule. Do not alias or re-export native domain schemas as DTOs; the DTO boundary also checks exported value types.
*   **Secrets**: Use `Secret<T>` (`src/utils/secret.ts`) for domain credentials. Ordinary JSON serialization and string coercion mask values; reveal only at explicit request, form, or persistence boundaries. Compare with `Secret.equals(left, right)`, not JSON fingerprints. Do not JSON-clone or structured-clone domain secrets. Preserve original values in existing storage, ZIP, and chat URL sharing flows; never expose them through logs or Wesh sysfs.
*   **Strong Typing**: Prefer strict static typing to catch errors at build-time. Avoid `any`.
*   **Keyed Promise Aggregation**: Use `promiseAllKeyed` from `@/utils/promise` instead of `Promise.all` for a fixed set of concurrent operations that produce values. Use `Promise.all` only for fixed operations that produce no values or for dynamic collections.
*   **LM Terminology**: Use `LM` rather than `LLM` for generative language-model domain terminology, regardless of model size. In identifiers, use `Lm` or `lm` (for example, `LmProvider` and `lmParameters`). User-facing prose may intentionally use `LLM` when it is clearer to a general audience; explain ambiguous cases to the user before changing them.
*   **Chat Group Identifiers**: Naidan has chat groups, not an independent group concept. Use `chatGroup`, `chatGroupId`, `createChatGroup`, and similar names for standalone ChatGroup-related identifiers; do not abbreviate them to `group`. An owner-scoped property such as `chat.groupId` already has sufficient context and should not be renamed to `chat.chatGroupId`.
*   **Japanese UI Terminology**: For Japanese user-facing copy, follow `src/strings/terminology.tsv` and `src/strings/messages/AGENTS.md`. The TSV is a compact record of established concept, usage-context, and wording decisions, not a mechanical English-to-Japanese replacement table. Natural and accurate Japanese for the actual meaning and context takes priority. For concepts not yet represented in Naidan, use human-reviewed Google product UI and general-user help as the primary external reference because this project considers their wording the closest practical reference for forms familiar to Japanese users.
*   **Exhaustive Type Checking**: Use `switch` statements with a `default` block assigning to `never` (e.g., `const _ex: never = val;`) when handling union types to ensure all cases are handled.

# Exhaustive Object Handling

Prevent newly added fields from being silently ignored. Use this pattern when a function handles the complete shape of an object, such as mapping, normalizing, comparing, cloning, or migrating data. When in doubt, prefer code that makes missed fields detectable by static analysis.

```ts
type Fruit = {
  name: string,
  nutrition: {
    calories: number,
    sugarGrams: number,
  },
};

type FruitSummary = {
  name: string,
  calories: number,
};

function summarizeFruit({ fruit }: { fruit: Fruit }): FruitSummary {
  const { name, nutrition, ...unhandledFruit } = fruit;
  unhandledFruit satisfies Record<PropertyKey, never>;

  const { calories, sugarGrams: _sugarGrams, ...unhandledNutrition } = nutrition;
  unhandledNutrition satisfies Record<PropertyKey, never>;

  return exactObject<FruitSummary>()({
    name,
    calories,
  });
}
```

For intentionally unused fields, destructure them with an underscore-prefixed name, such as `_sugarGrams`, so future fields still fail the rest-property check.

Use inline `Record<PropertyKey, never>` for rest-property checks. Do not create an alias for it. Use `exactObject` for destination-side exactness; see `src/utils/exact-object.ts`.

# UI is not a data mirror

Do not mechanically mirror DTO or domain state into UI. Prefer the user workflow. For example, inherited controls may stay visible so the user can see the effective value and editing that control can intentionally materialize a local override. Add comments/tests for these UX contracts so they are not simplified away as a data-model cleanup.

## UI for unavailable features

### Principle

When a feature is unavailable, prefer keeping its UI visible and disabling unavailable actions rather than removing or hiding the UI.

### Why

- People using Naidan can understand the features and options Naidan provides.
- UI position and structure stay more consistent across environments and configurations.
- Fewer structural UI branches reduce opportunities for behavior to diverge or regress.

For example, when a choice cannot be changed in the current environment, keep the choice UI and its effective value visible while disabling the change action.

### Exceptions

Hiding or structurally separating UI is appropriate when keeping it visible would mislead people using Naidan, when safety requires stronger isolation, or when a branch meaningfully contains a problem or dependency.

The goal is not to eliminate branching itself. Prefer reducing unnecessary structural branches and representing unavailable states through disabled existing UI when that remains accurate and safe.

*   **Verification**: Run `npm run typecheck`, `npm run lint:fix -- <affected paths...>` and `npm run test:only-failed -- <affected test paths...>` before committing to ensure quality and prevent regressions. Limit lint fixes and tests to the affected scope. Prefer directory targets; reasonably broad directories are fine. Explicit file targets (for example, `.vue` or `.ts` files for lint fixes and relevant test files for tests) are also allowed. Running the affected tests with `npm run test:only-failed` is mandatory before every commit.
*   **Targeted Testing**: Test specific files or directories (multiple paths supported) by passing them as arguments: `npm run test:only-failed -- <paths...>`.
*   **Test Resource Management**: In `*.test.ts`, prefer `using` / `await using` to reduce nesting while preserving cleanup timing, order, and correct error handling. Prefer inline `[Symbol.dispose]` / `async [Symbol.asyncDispose]` methods for local cleanup instead of thin callback adapters. Flatten into the enclosing test scope when cleanup belongs at its end; do not merely replace `try` with a redundant block. Keep an explicit earlier scope or `try/finally` when later code must run after cleanup. These declarations are forbidden in all other files, including test support and `.vue`. Do not mechanically replace `try/finally` or change cross-hook lifetimes.
*   **Test-Only Support**: Use the exact `*.test-support.ts` suffix for test-only helpers, fixtures, mocks, and disposable adapters; support may import other support. `Symbol.dispose` / `Symbol.asyncDispose` are allowed only in `*.test.ts` and `*.test-support.ts`, never in production code or `.vue`. Never import test-only modules from production, and do not add resource-management polyfills, even in tests.
* **Boundary Strings in Tests**: When string loading is not part of the behavior under test, preload strings locally in the relevant test file or suite:

```ts
beforeEach(async () => {
  await ensureAllStringsForTest({ locale: 'en' });
});
```

Do not use this in global test setup or in tests for `lazyStrings`, `ensureStrings`, boundary loading, unresolved strings, or locale switching. In those tests, exercise and await the actual loading behavior.

# Static Tailwind Classes

Tailwind source scanning is disabled. Use `tw-class` / `:tw-class` in Vue templates and `tw()` / `twClassString()` from `virtual:naidan-tailwind` in TypeScript or JavaScript. Keep ordinary `class` for non-Tailwind classes.

All Tailwind candidates must be statically enumerable. Do not construct class names at runtime, hide them in unrelated strings or comments, add manual feature CSS imports / `@source` entries, or bypass the compiler with type assertions. Use registered `tw-*` class props for Transition, Sortable, and similar integrations.

When a valid case is unsupported, extend the compiler, diagnostics, and targeted tests instead of weakening static guarantees. Changes to the compiler, CSS ownership, virtual modules, runtime registry, or lazy styling must verify both dev and production behavior; `npm run build:standalone` is the minimum production check.

See `build/static-tailwind/README.md` for supported syntax, architecture, invariants, debugging, and verification guidance.

# Function Signatures & Named Arguments

For **new** or **refactored** functions, use a single mandatory argument object (Swift-style) for clarity and extensibility. **This applies even if the function has only one argument.**

Exception: keep single positional arguments for TypeScript type predicate functions when the predicate form is needed for narrowing (for example `isElementNode(node): node is Element`). Converting these to object arguments breaks the narrowing benefit and forces extra casts at call sites.

Zero-argument Naidan-owned callables may use an empty parameter list. Use `()` when there is no meaningful argument object. An empty object argument may still be appropriate for intentional contracts, protocol shapes, compatibility boundaries, or APIs where an empty object is part of the public shape.

- **Why single-argument objects?**: Function requirements frequently evolve. Starting with an object ensures that adding a second or third parameter is a non-breaking, consistent change. This prevents "parameter creep" where developers might otherwise add positional arguments to avoid refactoring, leading to inconsistent and hard-to-read signatures.
- **Explicit > Implicit**: Avoid property defaults. They hide intent and create "implicit knowledge". Require explicit values (including `undefined`) so the state is fully visible at the call site.
- **Inline Types**: Require inline outer object types for explicitly annotated Naidan-owned destructured parameters; `({ id }: Args)` is not allowed. Shared property types such as `{ id: Args['id'] }` are allowed. Wrap a cohesive value as `({ value }: { value: Value })`; keep genuine external callback contracts. Contextually typed implementations may infer parameters from a canonical inline signature. See `.codex/skills/naidan-named-args-lint/SKILL.md`.
- **Signature Layout**: Do not add line breaks just because inlining an argument type makes a line longer. Preserve existing layout and avoid unrelated formatting.
- **No Nulls**: Use `undefined` for missing values.

### Examples

#### ❌ BAD (Positional Arguments)
```typescript
// Difficult to read at call site, prone to order mismatch
async function processRecord(id: string, retryCount: number | undefined, isSilent: boolean) { ... }

// Caller: What do 3 and true mean here? Is the second arg retryCount or something else?
await processRecord("rec_123", 3, true);

// Even single arguments should not be positional.
// If you need to add 'force: boolean' later, you'll either have to refactor
// all call sites or end up with a confusing positional signature.
async function deleteUser(id: string) { ... }
await deleteUser("user_123");
```

#### ❌ BAD (Implicit Defaults)
```typescript
// Definitions are hidden from the caller, creating "implicit knowledge"
async function processRecord({ id, retryCount = 3, isSilent = false }: {
  id: string,
  retryCount?: number,
  isSilent?: boolean,
}) { ... }

// Caller: What are the defaults for retryCount and isSilent? It's not clear here.
await processRecord({ id: "rec_123" });
```

#### ✅ GOOD (Explicit Named Arguments)
```typescript
// Self-documenting, order-independent, and fully explicit
async function processRecord({ id, retryCount, isSilent }: {
  id: string,
  retryCount: number | undefined,
  isSilent: boolean,
}) {
  // logic...
}

// Caller: Clear and safe. Every state is visible.
// Similar to Swift's named arguments style.
await processRecord({
  id: "rec_123",
  retryCount: 3,
  isSilent: true,
});

// Even single arguments use the object-based named argument style.
// This is future-proof: adding 'force: boolean' later won't require
// changing the parameter structure at existing call sites.
async function deleteUser({ id }: { id: string }) { ... }
await deleteUser({ id: "user_123" });
```

# Type Design: Avoid Booleans for Future-Proofing

Even if a property seems binary today, prefer a **Literal String Union** over a `boolean` if there is any possibility it could evolve. Replacing a boolean with a union later requires refactoring all call sites, which we want to avoid.

-   **Extensibility**: Adding a third or fourth state to a union is a non-breaking change for existing logic (if handled by a switch).
-   **No "In-Between" States**: Prevents the "Boolean Growth" problem where you end up with `isA: boolean`, `isB: boolean`, etc., leading to impossible combinations.
-   **Semantic Clarity**: `status: 'hidden'` is more descriptive than `isVisible: false`.

### Examples

#### ❌ BAD (Boolean-first, hard to extend)
```typescript
interface Widget {
  isVisible: boolean,
}

// Later, you need a "collapsed" state...
// You either add 'isCollapsed: boolean' (bad, now you have 4 combinations)
// or you refactor 'isVisible' to something else (breaking change).
```

#### ✅ GOOD (Union-first, easy to extend)
```typescript
type Visibility = 'visible' | 'hidden' | 'collapsed';

interface Widget {
  visibility: Visibility,
}

// Adding 'archived' or 'minimized' later is a non-breaking extension.
const widget: Widget = {
  visibility: 'hidden',
};
```

---

# Multiline String Literals

When writing multiline string literals, especially in tests, use a template literal that begins with `` `\ `` and then real newlines. Do not encode the body as a single-quoted or double-quoted string with embedded `\n` escapes unless there is a specific reason to keep it single-line.

### Examples

#### ❌ BAD
```typescript
const script = 'cat <<EOF\nhello\nworld\nEOF';
```

#### ✅ GOOD
```typescript
const script = `\
cat <<EOF
hello
world
EOF`;
```

*   **Non-interactive Tests**: Always use `npm run test:only-failed` when executing tests as an agent or in CI to ensure the process exits after completion, does not hang in watch mode, and minimizes output noise.
*   **Testing**: Actively use `data-testid` attributes for selecting elements in tests. This decouples tests from implementation details (CSS classes, tag names) and makes them more resilient to styling changes.
*   **Preserve Tests**: Never delete tests during refactoring. Adapt them to the new UI structure (e.g., test events/props instead of direct DOM interaction) to maintain functional coverage.
* **Language**: Identifiers, comments, tests, and commit messages use English. User-facing locale message implementations may use their target natural language and must follow `src/strings/messages/AGENTS.md`.
* **Conventional Commits**: Use Conventional Commits for all commit messages (for example, `feat:`, `fix:`, `refactor:`, `chore:`).
* **Wrapping Blocks**: If wrapping an existing block (tags, if-statements, etc.), then insert the start and end markers in separate steps to preserve the existing indentation of the children.
* **Commit Attribution**: When an AI agent performs a git commit, always append its own identity in the format `Co-authored-by: ${name} <${email}>` to the end of the commit message.
