# Design intent

Keep `llama-cpp-browser-core` (lcore) thin: primarily llama.cpp compiled to Wasm, with the Emscripten JavaScript and bindings needed to use it. Its separate repository keeps infrequent Wasm builds and artifact publication out of Naidan's build. Naidan is its only intended consumer; breaking changes are acceptable to simplify lcore.

Keep lcore independent of Naidan. Do not introduce Naidan-specific names or assumptions into its repository unless explicitly requested.

Keep application behavior and control in Naidan, including model storage and lifetime, workers, generation loops, and tool execution. Expose upstream capabilities without introducing lcore-specific workflows that constrain how Naidan uses them.

Keep lcore's handwritten JavaScript helpers as a tested example runtime and include it in artifacts. Use it as a reference for Naidan's own TypeScript integration rather than importing it as Naidan's runtime.

Aim to make all upstream chat capabilities, including tools and multimodal inputs, accessible from Naidan without further lcore changes. When a capability is missing, consider extending the thin bindings to the existing upstream implementation before recreating it in Naidan.

## Runtime ABI compatibility

Use the `llama-cpp-browser-core` artifact pinned in `package-lock.json` as
Naidan's ABI baseline. Breaking ABI changes are acceptable when they simplify
implementation or verification. Update the dependency pin and the Naidan
integration together.

Keep support for older artifacts only when a migration needs it. Document
when to remove each temporary compatibility path. Preserve capability checks
for differences among supported runtime profiles in the pinned artifact.

## Do not turn feature requests into upstream patch approval

A request to expose a model feature or improve speed does not authorize new
llama.cpp or toolchain divergences in lcore. When the current upstream interfaces
are insufficient, explain the no-patch option (including omitting or deferring the
feature), the proposed changes, and their maintenance cost; ask the owner before
adding or expanding that scope. Read lcore's root `AGENTS.md` and
`upstream-patches-only-as-a-last-resort-with-explicit-user-approval/AGENTS.md`
before such work. Existing multimodal exceptions are not blanket approval.

Do not bypass this rule by copying upstream internals into Naidan or a new helper
file. Exposing an existing upstream capability is different from implementing a
new downstream one. The removed native automatic-language query and waveform-tail
optimization must not be reintroduced as incidental integration repairs.
