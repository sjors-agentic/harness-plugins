---
name: lang-rust-ci
description: Rust-specific CI workflow configuration, cache and testing policy.
---
# Rust CI

Use the project toolchain and committed lockfile in CI. Run formatting, clippy, tests, and
configured dependency checks in separate named steps. Use `--locked` for Cargo commands. Build dev and test with `debug = "line-tables-only"` (`[profile.dev]`, or `CARGO_PROFILE_DEV_DEBUG` and `CARGO_PROFILE_TEST_DEBUG` when the manifest is fixed): full debug info filled runner disks. Follow
the project's policy for compiler caches; keep build output repository-scoped or worktree-local.
