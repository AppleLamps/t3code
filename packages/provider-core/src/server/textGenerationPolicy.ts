import * as Schema from "effect/Schema";

export const TextGenerationPolicyKind = Schema.Literals([
  "default",
  "conventional_commits",
  "repo_conventions",
  "custom",
]);
export type TextGenerationPolicyKind = typeof TextGenerationPolicyKind.Type;

/** A CLI that runs in the repository and puts its instruction files in context itself. */
export const ProjectInstructionsLoader = Schema.Literals(["claude", "codex"]);
export type ProjectInstructionsLoader = typeof ProjectInstructionsLoader.Type;

export const TextGenerationPolicy = Schema.Struct({
  kind: TextGenerationPolicyKind,
  commitInstructions: Schema.optional(Schema.String),
  changeRequestInstructions: Schema.optional(Schema.String),
  branchInstructions: Schema.optional(Schema.String),
  inferRepositoryConventions: Schema.Boolean,
  /** Pasted into commit and change request prompts unless the writer's CLI already loads it. */
  agentsMd: Schema.optional(
    Schema.Struct({
      text: Schema.String,
      loadedBy: Schema.Array(ProjectInstructionsLoader),
    }),
  ),
});
export type TextGenerationPolicy = typeof TextGenerationPolicy.Type;
