import { afterAll, describe, expect, setDefaultTimeout, test } from "bun:test"
import { cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

// bd 1.4.0 fills `{{var}}` into step labels and metadata (gastownhall/beads#5754); 1.3.x left them literal.
// A free-text title is not a safe label (a comma breaks `bd list --label`, 255 characters fails the pour), so only
// the spec id of the speckit formulas is a label.
// Pours the shipped formulas into a scratch embedded store with a real bd. Skipped without bd 1.4.0 or later.
// Measured: one `bd init` plus two pours took about 6 s on an idle machine.
setDefaultTimeout(60_000)

const PLUGINS = path.resolve(import.meta.dir, "../plugins")

function bdVersion(): [number, number] | undefined {
  if (Bun.which("bd") === null) return undefined
  const match = /(\d+)\.(\d+)\.\d+/.exec(String(Bun.spawnSync(["bd", "--version"], { stdout: "pipe", stderr: "pipe" }).stdout))
  return match ? [Number(match[1]), Number(match[2])] : undefined
}

const version = bdVersion()
const supported = version !== undefined && (version[0] > 1 || (version[0] === 1 && version[1] >= 4))

type Issue = { id: string; labels?: string[]; metadata?: Record<string, unknown> }

describe.skipIf(!supported)("shipped formulas against a real bd 1.4.0 or later", () => {
  const root = mkdtempSync(path.join(tmpdir(), "formula-vars-"))
  afterAll(() => rmSync(root, { recursive: true, force: true }))
  const env = {
    PATH: process.env.PATH ?? "",
    HOME: root,
    BEADS_DOLT_SHARED_SERVER: "",
    GIT_AUTHOR_NAME: "t",
    GIT_AUTHOR_EMAIL: "t@example.com",
    GIT_COMMITTER_NAME: "t",
    GIT_COMMITTER_EMAIL: "t@example.com",
  }
  const bd = (args: string[]): string => {
    const result = Bun.spawnSync(["bd", ...args], { cwd: root, env, stdout: "pipe", stderr: "pipe" })
    expect(result.exitCode, `bd ${args.join(" ")}: ${String(result.stderr)}`).toBe(0)
    return String(result.stdout)
  }
  const listed = (label: string): Issue[] => JSON.parse(bd(["list", "--all", "--limit", "0", "--label", label, "--json"]))

  test("beads-feature pours a comma title and a 245-character title, and no label carries the title", () => {
    Bun.spawnSync(["git", "init", "-q"], { cwd: root, env })
    bd(["init", "--non-interactive", "--skip-hooks", "--skip-agents", "-p", "fm"])
    const formulas = path.join(root, ".beads", "formulas")
    mkdirSync(formulas, { recursive: true })
    cpSync(path.join(PLUGINS, "beads/common/formulas/beads-feature.formula.toml"), path.join(formulas, "beads-feature.formula.toml"))
    cpSync(path.join(PLUGINS, "speckit-beads/common/formulas/speckit-lean.formula.toml"), path.join(formulas, "speckit-lean.formula.toml"))
    bd(["mol", "pour", "beads-feature", "--var", "title=Login, page"])
    bd(["mol", "pour", "beads-feature", "--var", `title=${"x".repeat(245)}`])
    const steps = listed("feature:design")
    expect(steps.length).toBe(2)
    const labels = JSON.parse(bd(["list", "--all", "--limit", "0", "--json"])).flatMap((issue: Issue) => issue.labels ?? [])
    expect(labels.some((label: string) => label.includes("{{") || label.includes("Login") || label.includes("xxx"))).toBe(false)
    expect(listed("feature:review").length).toBe(2)
  })

  test("speckit-lean steps carry the spec id in a label, and a pour fills it in", () => {
    bd(["mol", "pour", "speckit-lean", "--var", "feature=001-demo", "--var", "autonomous=no", "--var", "title=001-demo (speckit-lean)"])
    const steps = listed("spec:001-demo")
    expect(steps.length).toBeGreaterThan(10)
    expect(steps.every((step) => (step.labels ?? []).some((label) => label.startsWith("speckit:")))).toBe(true)
  })
})
