# Ariadne — Codex Operating Contract

## Mandatory read order

Before planning, editing, or running a task in this repository, read:

1. `docs/ARIADNE-SPEC.md`
2. The source documents named by its routing table, when they exist under
   `docs/ariadne/`.

`docs/ARIADNE-SPEC.md` is the compiled execution contract for this project.
The domain-owner source documents remain the final authority when a conflict is
found. Do not silently choose a side: report the conflict and update the
appropriate source document only after a decision is made.

## Decision status

- **APPROVED**: current requirement; implementation may follow it.
- **DRAFT**: design/content direction only; do not turn it into a permanent
  requirement without approval.
- **EXPERIMENTAL**: isolate behind simple, replaceable logic; do not make it a
  global product rule.
- **OPEN**: do not infer a decision. Ask or implement only the approved,
  independent portion.

## Non-negotiable product rules

- Ariadne is a mobile-first interpersonal discovery journey, not a styled form,
  psychological test, dating app, or single-score judgment system.
- Preserve the map, nodes, paths, thread, discovery, and branching metaphor.
- Never score vulnerability, diagnose people, expose private host answers, or
  frame differences as automatic problems.
- Similarity and compatibility are separate concepts.
- Do not implement backlog items, authentication, cross-device recovery, or
  generative AI merely because they are mentioned in project documents.

## Working protocol

For every non-trivial change:

1. State the affected spec IDs and source documents.
2. Identify any draft, experimental, or open decision involved.
3. Implement the smallest change that satisfies approved scope.
4. Run the relevant quality checks in `ARI-ENG`.
5. Report the spec trace, tests run, documentation changed, and unresolved
   decisions.

## Change control

When a conceptual decision changes, update the owning source document, its
version/date, affected dependent documents, and `15-Changelog.txt`. Then update
`docs/ARIADNE-SPEC.md` so its compilation remains accurate.

