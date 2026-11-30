# Layout

- Keep the OPFS tree in `layout.ts` cheap to import. Model workers use the same
  `opfsFormat.models` declaration as the rest of the app. Static dependencies
  should be limited to helpers for paths, names, and lazy loading. Hosted
  Worker output uses ES modules so dynamic imports stay separate from the
  Worker entry.
- Declare persisted locations and their lazy loaders inline in the layout
  tree. List the exposed loader methods explicitly. Load OPFS schemas,
  mappers, and record operations through
  `opfsFormat.storage.load()` or `opfsFormat.storage.experimental.load()`.
  Bind operations to the declared paths inside the format.
- Show which format an operation uses at the call site. Prefer
  `(await opfsFormat.storage.experimental.load()).imageGeneration.sessions.root(...)`
  when the operation can await loading. Refer to a declared path directly when
  only its location is needed.
- Acquire operations during store creation when a method needs them before its
  first asynchronous step. Keep the resolved operations in the store so callers
  receive a usable store after initialization. In particular, preserve
  synchronous capture of write inputs. Reuse the resolved operations in listing
  loops and when starting concurrent I/O together. Expose asynchronous loaders
  at the layout boundary.
