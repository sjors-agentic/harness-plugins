---
name: lang-rust-packaging
description: Rust crate and workspace layout guidance.
---
# Rust Packaging

Set `[profile.dev] debug = "line-tables-only"` in the workspace `Cargo.toml`; developers override it locally with `CARGO_PROFILE_DEV_DEBUG=true`. It needs Cargo 1.71 or newer; on older Cargo use `debug = 1`. Keep crates cohesive and dependency direction explicit. Use a workspace when crates share a
release, toolchain, or lockfile. Put executable entrypoints in binary crates; expose stable,
minimal APIs from libraries. Keep generated artifacts out of version control unless they are part
of the published contract.
