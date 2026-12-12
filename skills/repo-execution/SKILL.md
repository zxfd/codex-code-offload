---
name: repo-execution
description: Apply scoped repository conventions for code navigation, authorized Git actions, and human-versus-machine file naming. Use for repository implementation, refactoring, debugging, file organization, or rename tasks.
---

# Repository Execution

Apply these stable repository conventions. Let more specific project rules and platform requirements take precedence.

## Code navigation

- Use an existing CodeGraph index when it is available and cross-file relationships make it useful.
- If CodeGraph or its index is unavailable, continue with narrow `rg` queries, symbols, Git, and focused file reads. Do not initialize an index or create a commit merely to locate code.
- Skip CodeGraph when the exact file and location are already known.

## Git actions

- Preserve unrelated user changes; do not overwrite, restore, delete, or stage them.
- Modify only files needed for the current task.
- Commit, push, publish, and other remote actions only when the current user request or an applicable project rule authorizes them. Local implementation and validation do not imply that authorization.
- Before an authorized commit, inspect the task-relevant diff, use the applicable verification evidence described below, stage only task files or hunks, and confirm that the commit is non-empty and free of unrelated changes. Do not repeat valid verification solely for the commit.
- Make a separate commit only for a key, independently verifiable unit. Use Conventional Commit / Angular-style subjects by default: `type(scope): 中文概要`.
- Before an authorized push, resolve the intended branch and upstream. A missing upstream does not block local delivery; report it only when a requested push cannot proceed.
- After an authorized push, verify the intended remote ref matches local `HEAD`. Do not force-push or modify unrelated branches.

## Delivery verification

- For runnable behavior changes, start the modified version through its real entry point and follow a representative input through the affected user flow to the intended result. Check the resulting page, artifact, or persisted state. Use real integrations within the user's authorization; confirm that the running process and workspace dependencies resolve to the current changes.
- Tests, builds, mocks, isolated renders, and local browser fixtures provide supporting evidence; they do not establish that the connected user flow works. Verify the affected flow, without expanding into unrelated journeys.
- If the flow fails, continue diagnosis and repair. If a concrete obstacle requires user intervention, report the last verified step, the obstacle, and the remaining acceptance work. Listing an unrun end-to-end check is not a substitute for performing it, and partial verification must not be presented as task completion. Honor authorization boundaries and report the exact endpoint verified.
- Documentation, comments, and instruction changes need verification proportionate to their effects. Reuse still-valid evidence for unaffected behavior.

## File and directory names

- Use clear Chinese names by default for human-maintained documents, records, status files, phase directories, content-production materials, and other reader-facing artifacts.
- Keep machine interfaces in English: source/tooling directories, package and module names, API and database fields, configuration keys, commands, environment variables, stable IDs, and externally prescribed paths or identifiers.
- Separate a human-facing name from a stable machine ID when both are needed.
- Before renaming an existing path, check code and configuration references, imports, shell scripts, CI, documentation links, and build or deployment configuration. Update affected references and run appropriate verification after the rename.
- In version-controlled repositories, use a Git-recognized move when practical.

## Skill installation integrity

- Run installation integrity verification only when the source directory and discovered installation directory are different locations and you are about to claim that the installed copy is usable. A discovered symlink that resolves to the source does not require a content comparison.
- Pass both locations explicitly:

```sh
node /Users/gin/.agents/skills/repo-execution/scripts/verify-installed-skill.mjs \
  --source /abs/path/to/checked-out/skill \
  --installed /abs/path/to/discovered/skill
```

- The checker recursively verifies that every source file exists in the installed copy and has matching content. A passing result supports only the installation-consistency claim; validate the Skill itself separately in proportion to the change.
