# Storage Operations

This file applies to `src/storage/**`.

Use the record primitives and migration definitions in `src/00-format` for persisted data.
This directory owns provider implementations, browser I/O, locks, transactions,
and migration execution. Expose persistence operations through `service/`.

Providers implement the selected storage type. Expose provider-independent
operations, such as access to OPFS model files, from their own service modules.

Storage may depend on the format, models, constants, and utilities. It must not
depend on features, components, composables, application logic, or strings.
