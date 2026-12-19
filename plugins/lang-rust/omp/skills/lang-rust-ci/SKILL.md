---
name: lang-rust-ci
description: Rust-specific CI workflow configuration, cache and testing policy.
---
# Rust CI

Use the project toolchain and committed lockfile in CI. Run formatting, clippy, tests, and
configured dependency checks in separate named steps. Use `--locked` for Cargo commands. In CI, build dev and test with no debug info: set `CARGO_PROFILE_DEV_DEBUG=0` and `CARGO_PROFILE_TEST_DEBUG=0` in the workflow `env:` (the gh-runner-pool runners default both to `0`; set them anyway so hosted runners match; smaller binaries, faster links; panic messages keep file and line, only backtrace frames lose them). A job that needs a symbolised backtrace overrides both with `line-tables-only`. Before Cargo 1.71, which lacks that value, set `[profile.dev] debug = 1` and use `1` in the override. Local builds keep `[profile.dev] debug = "line-tables-only"`. Follow
the project's policy for compiler caches; keep build output repository-scoped or worktree-local.
