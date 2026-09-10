# Ariadne — Spec-Driven Execution Contract

| Field | Value |
| --- | --- |
| Status | ACTIVE — compiled execution specification |
| Version | 1.0.0 |
| Compiled | 2026-09-10 |
| Product | Ariadne |
| Audience | Codex and contributors working in this repository |
| Source set | `00` through `15` project documents, last source update 2026-08-11 |

## 1. Purpose and authority

This document turns the approved Ariadne product material into an operational
contract for implementation. It is deliberately specific about what Codex may
implement, what it must preserve, and what must stay undecided.

It is not a replacement for the domain documents. If this file disagrees with a
domain-owner document, the owner wins and this compiled specification is stale.
The change history explains past decisions; it does not override the owner of a
current domain.

### 1.1 Source-of-truth routing

| Task area | Read first | Owner |
| --- | --- | --- |
| Product identity, scope, positioning | `01`, `02` | Product / MVP |
| Map, progression, nodes, branches | `03`, `04`, `07` | Journey / Content / Journey Engine |
| Traits and participant profile | `04`, `05` | Questions / Profile Engine |
| Match, confidence, compatibility events | `05`, `06` | Profile / Compatibility Engine |
| Database, session, persistence, privacy, security | `08`, `09` | Architecture / Persistence |
| Visual UI, interaction design, screens, copy | `10`, `11`, `12` | UI / Screens / Copy |
| Code organization, validation, deployment | `08`, `09`, `13` | Architecture / Engineering |
| New rule, unresolved scope, tech debt | `01`, `02`, `14` | Product / MVP / Open Questions |

### 1.2 Status handling

| Status | Codex behavior |
| --- | --- |
| APPROVED | Treat as a binding requirement. |
| DRAFT | Use only as a direction for prototypes; do not present it as final. |
| EXPERIMENTAL | Keep it isolated, deterministic where possible, and easy to replace. |
| OPEN | Do not decide implicitly or expand scope around it. |

## 2. Product contract

### 2.1 Identity

**ARI-PROD-001** — Ariadne is a mobile-first, gamified experience of
interpersonal discovery. Each participant walks a distinct journey of nodes,
paths, forks, and questions. Their responses gradually build a profile that can
be compared with a host's pre-populated base profile.

**ARI-PROD-002** — The intended outcome is discovery and better conversation:
similarities, differences, complementarities, and new conversation paths. It is
not a psychological diagnosis or an authoritative judgment of a person.

### 2.2 Product metaphor

**ARI-PROD-003** — The Ariadne metaphor must inform the experience:

| Metaphor | Product expression |
| --- | --- |
| Thread | connections between discoveries and paths |
| Labyrinth | the map |
| Node | a discovery / phase |
| Fork | a choice or unlocked alternative |
| Traversed path | an individual journey |

### 2.3 Hard prohibitions

**ARI-PROD-004** — Do not turn the product into a traditional form or a
Typeform with a decorative skin.

**ARI-PROD-005** — Do not treat answers as correct/incorrect, score emotional
vulnerability, apply therapeutic/clinical language as the default, or reduce a
person to one absolute score.

**ARI-PROD-006** — Do not automatically reveal private host answers.

**ARI-PROD-007** — Gamification must reward exploration, curiosity, discovery,
and progress — never emotional exposure, ranking, or depth medals.

## 3. Approved MVP boundary

### 3.1 Objective

**ARI-MVP-001** — Prove the central loop:

`onboarding → map → phase → branch → persistence → profile → comparison`

### 3.2 Required MVP capabilities

**ARI-MVP-002** — The MVP must include all of the following:

1. Player setup with `name` and `nickname`.
2. A simple initial map with a small number of available nodes.
3. Phases containing approximately four to seven interactions.
4. Single-choice, multiple-choice, scale, short-text, long-text, and
   binary/scenario question support.
5. Phase completion and a branch/unlock flow.
6. Local persistence and individual sessions.
7. A mocked host base profile.
8. Initial traits, a simple Profile Engine, and a simple Compatibility Engine.
9. Partial dimension-based match, initial confidence, and a discovery/contrast
   log.
10. A simple completion view and final map/results.

### 3.3 Explicitly out of scope

**ARI-MVP-003** — Do not add the following without explicit promotion into the
current phase: real authentication, admin panel, visual content editor,
payments, advanced analytics, mandatory generative AI, unrestricted procedural
generation, cross-device recovery, public multi-user comparison, social sharing,
dozens of regions, or a complete achievement system.

**ARI-MVP-004** — Backlog ideas are not requirements. This includes secret
nodes, enhanced animation/sound, result sharing, host-specific journey editing,
AI-assisted questions, alternate comparison modes, and revisiting completed
maps.

## 4. Journey and interaction requirements

### 4.1 Core journey

**ARI-FLOW-001** — Implement the approved flow in this logical order:

`Player Setup → Map → Path choice → Node/Phase intro → Questions → Phase complete → Branch/unlocks → Map → … → Journey complete`

**ARI-FLOW-002** — Player setup is visually inspired by a login screen but is
not authentication. It only captures the participant's name and preferred
nickname.

**ARI-FLOW-003** — Each session is independent and may traverse a different
journey.

### 4.2 Map and progression

**ARI-FLOW-004** — The map is the primary visual metaphor. It represents
regions, nodes, paths, locks, progress, and discoveries.

**ARI-FLOW-005** — Progress must be legible through completed nodes, illuminated
connections, unlocked regions, map growth, discoveries, and — only where useful
— exploration percentage.

**ARI-FLOW-006** — A node is a short phase, normally four to seven
interactions. It can lead to one or more choices, unlock a path, or return the
participant to the map according to its configuration.

**ARI-FLOW-007** — A completed journey has a real end state. The conclusion must
present the map as a photograph of the participant at that moment, not a final
or permanent definition of them.

### 4.3 Content and safety

**ARI-CONTENT-001** — Questions must be meaningful without feeling like an
interrogation. Prefer concrete situations, varied formats, emotional pacing, and
open answers only when they add value.

**ARI-CONTENT-002** — Avoid generic/redundant questions, psychological
conclusions, and a required level of intimate disclosure. Sensitive questions
must be optional or skippable when relevant.

**ARI-CONTENT-003** — A question may contribute to several traits, and several
questions may contribute to the same trait.

**ARI-CONTENT-004** — Content may react to prior answers. In the MVP, use
explicit, controllable rules rather than unrestricted generation.

**ARI-CONTENT-005** — Sentence completion is a supported content type but not a
required MVP type. Ranking is future scope unless explicitly promoted.

### 4.4 Journey Engine

**ARI-JOURNEY-001** — The Journey Engine decides availability, order, priority,
locks, and unlocks among pre-authored nodes and questions. It does not require
real-time AI question generation.

**ARI-JOURNEY-002** — Adaptive ranking (`informationGain`, `userInterest`,
`narrativeContinuity`, `traitCoverage`, `novelty`, and `repetition`) is
experimental. The MVP may use simple deterministic routing.

**ARI-JOURNEY-003** — Secret nodes are an approved concept but remain outside
the MVP unless promoted.

## 5. Profile and compatibility requirements

### 5.1 Profile Engine

**ARI-PROFILE-001** — The Profile Engine converts participant answers into
explainable structured signals. Potential initial traits include planning,
social energy, communication, affection, conflict, emotional openness,
independence, curiosity, novelty, values, routine, and humor.

**ARI-PROFILE-002** — Trait contributions use adjustable, testable weights.
Never infer too much from a single answer. Prefer multiple independent signals
for the same dimension.

**ARI-PROFILE-003** — Every trait has a score and a distinct confidence value.
Low evidence produces low confidence; multiple consistent signals increase it.

**ARI-PROFILE-004** — Do not surface traits as diagnoses or psychological
labels.

### 5.2 Compatibility Engine

**ARI-MATCH-001** — Compare the participant profile with the host base profile.
Similarity and compatibility are distinct; implement and present them
separately.

**ARI-MATCH-002** — A dimension may use similarity, complementarity, neutrality,
or a custom curve. Examples: values often value similarity; social energy may
be complementary; planning depends on the degree of difference.

**ARI-MATCH-003** — Do not present a single absolute match number as the sole
result. Prefer a general match plus dimension-level interpretation,
similarity/complementarity, confidence, and short text.

**ARI-MATCH-004** — Initial compatibility event types are `similarity`,
`contrast`, `complementarity`, `curiosity`, and `discovery`. Differences must
not be framed automatically as failures or problems.

**ARI-MATCH-005** — A confidence score is distinct from the match score.

## 6. Persistence, remote data, and security

### 6.1 Local-first contract

**ARI-DATA-001** — Ariadne is local-first. Save progress immediately on the
device via a dedicated storage service; do not call `localStorage` directly
from multiple components.

**ARI-DATA-002** — Use the key format:

`journey:{journeyId}:session:{sessionId}`

**ARI-DATA-003** — Local progress includes at least `version`, `journeyId`,
`sessionId`, `player`, `currentNodeId`, `completedNodes`, `unlockedNodes`,
`answers`, `choices`, `startedAt`, `updatedAt`, and `completed`.

**ARI-DATA-004** — The storage boundary provides `saveProgress`, `loadProgress`,
`clearProgress`, and `hasSavedProgress`, and handles invalid JSON, incompatible
versions, unavailable storage, quota errors, and tests.

**ARI-DATA-005** — If saved progress exists, provide a resume flow with the
copy: “Encontramos um progresso salvo neste dispositivo.” The available actions
are “Continuar” and “Começar novamente”.

### 6.2 Server data and sync

**ARI-DATA-006** — PostgreSQL is the approved remote data store. Supabase is the
approved remote data/platform layer; do not introduce another database or a
database-only replacement for local-first behavior without a documented
architecture decision.

**ARI-DATA-007** — When remote synchronization is activated, the required order
is: save locally, attempt Supabase synchronization, retain local data on
failure, and avoid losing an answer.

**ARI-DATA-008** — Activating remote Supabase synchronization in the first
public release is still an open scheduling decision. Do not assume that remote
sync is active in the MVP unless that decision is explicitly made.

### 6.3 Privacy and security

**ARI-SEC-001** — Never expose the Supabase `service_role` key in the frontend.
Use RLS, appropriate session tokens, minimal personal data, and separate person
identity from session identity where feasible.

**ARI-SEC-002** — Host answer visibility is one of `private`,
`comparison-only`, `reveal-summary`, or `reveal-answer`. The default product
behavior must not reveal a private host answer.

## 7. Architecture and data model

### 7.1 Approved stack

**ARI-ARCH-001** — Use React, TypeScript, Vite, React Router, Tailwind CSS,
React Hook Form, and Zod on the frontend. Use PostgreSQL through Supabase for
remote data. Use Vitest and React Testing Library. Deploy through Vercel.

### 7.2 Core entities

**ARI-ARCH-002** — Preserve the following conceptual entities and fields:

| Entity | Fields |
| --- | --- |
| Host | `id`, `name` |
| HostAnswer | `host_id`, `question_id`, `value`, `visibility` |
| HostTrait | `host_id`, `trait_id`, `score` |
| Session | `id`, `journey_id`, `nickname`, `session_token`, `current_node_id`, `created_at`, `updated_at`, `completed_at` |
| SessionAnswer | `session_id`, `question_id`, `value`, `created_at`, `updated_at` |
| SessionTrait | `session_id`, `trait_id`, `score`, `confidence` |
| JourneyProgress | `session_id`, `node_id`, `status` |
| CompatibilityEvent | `session_id`, `trait_id`, `type`, `score`, `message_key`, `created_at` |

**ARI-ARCH-003** — Keep Journey Engine, Profile Engine, Compatibility Engine,
persistence services, repositories, and UI features conceptually separate.
Domain logic must not depend directly on UI.

## 8. UI, UX, screens, and copy

The UI/design-system, screens, and copy documents are **DRAFT**. The following
constraints are safe to implement, but visual tokens, Figma frames, and final
microcopy must not be invented as approved design decisions.

**ARI-UX-001** — Design mobile-first for approximately 360px to 430px. Use one
primary interaction per screen, comfortable touch targets, readable type, clear
hierarchy, simple navigation, visible focus, accessible feedback,
`min-height: 100dvh`, and protection against the virtual keyboard covering the
main action.

**ARI-UX-002** — On larger screens, center the experience without breaking the
mobile-first interaction model.

**ARI-UX-003** — Reflect thread, paths, nodes, connections, labyrinth, and
discovery subtly. Avoid literal Greek decor, form UI, and unrelated card-heavy
layouts.

**ARI-UX-004** — The planned screen inventory is: Player Setup, Resume Session,
Map, Node Intro, Question, Phase Complete, Branch Choice, Compatibility
Discovery, Journey Complete, and Final Map/Results.

**ARI-COPY-001** — Voice is curious, welcoming without being therapeutic,
intelligent, light, playful, non-judgmental, and not infantilizing. Favor
discovery language; avoid clinical certainty and dramatic framing of
vulnerability.

**ARI-COPY-002** — The product name is Ariadne. “Follow the thread.” remains a
tagline under exploration, not mandatory product copy.

**ARI-UX-005** — A screen-design decision must not change domain logic without
updating the owning product/flow document.

## 9. Engineering and quality gate

**ARI-ENG-001** — TypeScript must run in strict mode. Avoid `any`, use clear
names, small components, organized imports, error handling, pure functions where
possible, and comments only when they add non-obvious context.

**ARI-ENG-002** — Do not add Redux or Zustand initially without a demonstrated
need. Prefer hooks and local context.

**ARI-ENG-003** — Use ESLint, Prettier, type checking, build checks, Vitest, and
React Testing Library.

**ARI-ENG-004** — Test the behavior changed and protect at least the relevant
areas among: persistence, session recovery, navigation, validation, phase
completion, trait updates, compatibility calculations, and simple Journey Engine
ranking.

**ARI-ENG-005** — A change is not complete until type check, build, applicable
tests, mobile flow, and persistence behavior pass, and any changed rule is
documented.

**ARI-ENG-006** — Remote configuration uses `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY`; no secret server key belongs in the frontend.

## 10. Open decisions: do not assume

The following questions are intentionally unresolved. Codex must surface them
when a task depends on one rather than inventing an answer.

| Domain | Open decision |
| --- | --- |
| Product | When to display global match; participant profile visibility; host answer access; ideal journey length; post-completion resumption |
| Gameplay | Number of initial nodes; comfortable number of mobile forks; secret nodes in MVP; map zoom/pan versus regional navigation |
| Profile | First traits; scale; weight normalization; initial confidence formula |
| Compatibility | Separate similarity/compatibility presentation; per-trait complementarity rule; event timing |
| Technical | When remote Supabase sync activates; cross-device recovery in first public release; content/node versioning |
| Design | Final visual direction, palette, typography, motion, node form, and thread presentation |

## 11. Required spec-driven workflow

### 11.1 Before implementation

1. Restate the requested outcome in one sentence.
2. List the affected `ARI-*` IDs and source documents.
3. Identify whether a draft, experimental, or open item is involved.
4. Propose the smallest implementation plan that stays within the MVP.
5. Ask for a decision only if an open question materially changes the result.

### 11.2 During implementation

1. Keep domain rules outside UI components.
2. Preserve local-first persistence on every response/progress mutation.
3. Use deterministic rules for MVP branching and Journey Engine behavior.
4. Do not broaden scope to backlog features.
5. Add or update tests for changed domain rules and user flows.

### 11.3 Completion report format

Every implementation handoff must contain:

```md
## Spec trace
- Satisfied: ARI-…
- Source documents consulted: …

## Verification
- type-check: …
- build: …
- tests: …
- mobile/persistence check: …

## Documentation
- Updated: …
- No conceptual decision changed / Decision recorded in: …

## Open items
- None / …
```

## 12. Change-control protocol

A conceptual change is not complete merely because code works. When it changes
an approved decision:

1. Update the owning document from the source-of-truth routing table.
2. Update its `LAST UPDATED` value.
3. Increment its version when the change is conceptual.
4. Update directly affected documents.
5. Add a conceptual record to `15-Changelog.txt`.
6. Update this compiled spec and cite the changed `ARI-*` IDs.

For an implementation proposal, record this minimum information before editing
the source of truth:

```md
Decision:
Reason:
Affected ARI IDs:
Source document owner:
MVP impact:
Data/privacy impact:
Migration or test impact:
```

## 13. Source traceability

| Source document | Compiled into |
| --- | --- |
| `00-AI-CONTEXT` | Sections 1, 11, 12 |
| `01-Product-Vision-and-Decisions` | Section 2 |
| `02-MVP-and-Backlog` | Section 3 |
| `03-User-Journey-and-Game-Mechanics` | Section 4 |
| `04-Question-System-and-Content` | Sections 4 and 5 |
| `05-Profile-and-Traits` | Section 5 |
| `06-Compatibility-and-Match` | Section 5 |
| `07-Journey-Engine` | Section 4 |
| `08-Architecture-and-Data-Model` | Section 7 |
| `09-Persistence-Sync-and-Security` | Section 6 |
| `10-UI-UX-and-Design-System` | Section 8 |
| `11-Screens-and-Flows` | Section 8 |
| `12-Copy-Tone-and-Naming` | Section 8 |
| `13-Engineering-and-Quality` | Section 9 |
| `14-Open-Questions-and-Tech-Debt` | Section 10 |
| `15-Changelog` | Sections 1 and 12 |
