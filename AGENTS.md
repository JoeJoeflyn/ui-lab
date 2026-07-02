# AGENTS.md

## Shared Repo Rules

- Use `pnpm` for all package and script commands.
- Do not use `bun`, `npm`, or `yarn` in this repo unless explicitly requested.
- Keep changes small, targeted, and reversible.
- Do not overwrite unrelated user work.
- Use `apply_patch` for manual edits.
- Follow `DESIGN.md` and existing component patterns when touching UI.
- Prefer `shadcn/ui` components when they fit the need. Extend or compose them before inventing new UI primitives.
- Prefer reuse over duplication. Extract a shared component if markup or logic repeats.
- Do not repeat code or copy the same JSX, styles, or logic into multiple places when a shared component or helper can own it.
- Keep TypeScript strict and avoid `any`, `@ts-ignore`, and non-null assertions.
- Add a new helper or component only when it removes real repetition or clarifies a repeated pattern.

## Codex

- Use `rtk` before shell commands in this workspace.
- Read local instructions and verify the current branch / worktree before history changes.
- Prefer `pnpm build` and `pnpm typecheck` for verification.

## Devin

- Respect the shared repo rules above.
- Use `pnpm` commands for installs, builds, and checks.
- Do not introduce redundant helpers or duplicate markup when a shared component is better.

## OpenCode

- Respect the shared repo rules above.
- Keep diffs atomic and easy to review.
- If a change touches UI, preserve the current design system instead of inventing a new one.

## Gemini

- Respect the shared repo rules above.
- Use `pnpm` for package management and verification.
- If you need to change structure, extract a reusable component instead of copying code.
