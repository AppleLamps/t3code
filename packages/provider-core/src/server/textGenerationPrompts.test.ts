import { describe, expect, it } from "vite-plus/test";

import { buildPrContentPrompt } from "./textGenerationPrompts.ts";
import { normalizeCliError } from "./textGenerationUtils.ts";

describe("normalizeCliError", () => {
  it("does not expose CLI failure details in the public error message", () => {
    const result = normalizeCliError(
      "codex",
      "generateCommitMessage",
      new Error("request failed with access_token=secret-token"),
      "Failed to generate a commit message",
    );

    expect(result.detail).toBe("Failed to generate a commit message");
    expect(result.message).not.toContain("secret-token");
  });
});

describe("buildPrContentPrompt", () => {
  const change = {
    baseBranch: "main",
    headBranch: "feature/subtract",
    commitSummary: "Add subtract helper",
    diffSummary: "math.ts | 4 ++++",
    diffPatch: "+export function subtract(a: number, b: number) {",
  };
  const requiredHeadings =
    "body must be markdown and include headings '## Summary' and '## Testing'";

  it("lets custom instructions replace the default body format", () => {
    const { prompt } = buildPrContentPrompt({
      ...change,
      policy: {
        kind: "custom",
        inferRepositoryConventions: false,
        changeRequestInstructions:
          "Always leave the PR/MR description completely empty. Do not include headings, summaries, testing notes, or attribution.",
      },
    });
    expect(prompt).toContain("Always leave the PR/MR description completely empty.");
    expect(prompt).not.toContain(requiredHeadings);
  });

  it("pastes AGENTS.md only for a writer whose CLI does not load it", () => {
    const policy = {
      kind: "repo_conventions" as const,
      inferRepositoryConventions: true,
      changeRequestInstructions: "Follow the repository's style.",
      agentsMd: { text: "Use pnpm.", loadedBy: ["codex" as const] },
    };
    const paste = "Follow the repository's style.\n\nLocal AGENTS.md:\nUse pnpm.";
    expect(buildPrContentPrompt({ ...change, policy }).prompt).toContain(paste);
    expect(
      buildPrContentPrompt({ ...change, policy, projectInstructionsLoader: "claude" }).prompt,
    ).toContain(paste);
    expect(
      buildPrContentPrompt({ ...change, policy, projectInstructionsLoader: "codex" }).prompt,
    ).not.toContain("Use pnpm.");
  });
});
