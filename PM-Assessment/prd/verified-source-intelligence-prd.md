# Product Requirements Document: Verified Source Intelligence

**Status:** Proposed PRD for assessment discussion  
**Product:** Code0 VS Code extension  
**Author perspective:** Product Management Intern assessment participant  
**Evidence basis:** TaskFlow Code0 experiments E1–E5 and `PM-Assessment/research/improvement-opportunities.md`

> **Evidence note:** This PRD is based on my five repository exploration exercises and source checks of TaskFlow. It does not represent interviews, customer validation, or confirmed details about Code0's current internal architecture. Proposed targets and personas are hypotheses.

## 1. Product overview

### Feature name

**Verified Source Intelligence**

### Executive summary

Verified Source Intelligence helps developers assess Code0 explanations by attaching current-workspace evidence to source-specific claims. It checks that cited files, symbols, and line ranges resolve against the workspace snapshot used for analysis; labels claims as source-checked, inferred, proposed, or unsupported; and makes supporting evidence easy to open and review.

The feature is intended to reduce manual source searching and avoid presenting stale line numbers or missing functionality as current facts. It does not promise that static citations prove runtime behavior or semantic correctness.

### Background and context

Across E1–E5, Code0 often gave me a useful map of TaskFlow's files and cross-layer behavior. I also found stale line references, an incorrect `App.jsx` line-count estimate, dependency version discrepancies, a recommendation to add capabilities already present, and explanations that needed qualification. For example, E2 conflated the frontend's prepend of a newly created task with the server's separate list sort. These observations are recorded in the experiment write-ups and summarized in the improvement-opportunities research.

### Problem statement

When Code0 explains an unfamiliar repository, developers may not be able to tell quickly whether a source reference is current, whether a statement is directly supported by that source, or whether it is an inference. They must manually locate and re-check evidence, reducing the time saved by the explanation and weakening trust in its recommendations.

### Why this problem matters

Source links are a key bridge between AI-generated explanation and developer judgment. Broken or stale references waste time. Overstated evidence can cause developers to plan work against capabilities that already exist, overlook behavior that is absent, or treat a suggestion as an implementation fact. This is especially consequential when explanations cover authentication, authorization, or change impact.

### Product vision

Code0 should provide explanations that are easy to inspect: every source-specific claim should show where it came from, what was checked, and what remains uncertain. Developers retain the final judgment; Code0 makes that judgment faster and better informed.

## 2. Objectives and success metrics

### Primary objectives

1. Increase the proportion of source-specific claims with references that resolve to the intended current file and symbol.
2. Help developers distinguish directly source-supported statements from inferences and proposed changes.
3. Reduce the effort required to verify Code0's source claims.

### Secondary objectives

- Detect when the workspace changes during analysis and prevent stale references from appearing current.
- Reduce recommendations that duplicate capabilities already present in the repository.
- Preserve a concise explanation while making deeper evidence available on demand.

### Baseline assumptions and proposed targets

No quantitative baseline was collected in E1–E5. The figures below are **hypotheses for a future evaluation**, not results or commitments.

| Metric | Proposed measurement | Initial target hypothesis | Baseline status |
| --- | --- | --- | --- |
| Citation resolution rate | Share of testable file/symbol/range citations that resolve in the analyzed snapshot | At least 95% in a curated repository benchmark | Not measured |
| Source-support precision | Share of claims labeled source-checked that reviewers judge supported by the linked evidence | At least 90% in a blinded review set | Not measured |
| Manual verification effort | Median time for developers to verify a fixed set of claims | At least 25% lower than unlinked prose | Not measured |
| Stale-reference handling | Share of changed-file references detected and labeled stale before display | At least 95% in controlled edit-during-analysis tests | Not measured |
| Existing-capability recommendation precision | Share of “missing capability” suggestions that do not overlook an equivalent existing implementation | Improve against a manually labeled benchmark; set threshold after baseline | Not measured |
| Developer confidence | Rating after reviewing an explanation and its evidence | Directional improvement versus unlinked response; instrument after usability protocol is defined | Not measured |

The team should define a representative repository/task set, reviewer rubric, sample size, and comparison condition before interpreting these targets.

## 3. User personas

These are **proposed personas** based on the E1–E5 tasks. They are not real customers or research participants.

### Persona A — New repository contributor

- **Role and experience:** Software developer who is new to a repository; experience level can vary.
- **Goals:** Understand entry points and trace a feature before taking a task.
- **Pain points:** Unfamiliar folder structures, scattered logic, and time spent locating referenced functions.
- **Needs from Code0:** Current file/symbol links, clear flow steps, and an easy way to inspect supporting code.

### Persona B — Feature developer

- **Role and experience:** Developer planning a change that crosses UI, API, backend, and persistence layers.
- **Goals:** Confirm current behavior, identify relevant modules, and make a safe implementation plan.
- **Pain points:** Stale citations, duplicated recommendations, and ambiguity between existing behavior and proposed architecture.
- **Needs from Code0:** Workspace-aware references, evidence-backed facts, explicit assumptions, and impact links.

### Persona C — Reviewer or technical lead

- **Role and experience:** Engineer reviewing an AI-assisted explanation or technical plan.
- **Goals:** Check important claims efficiently and understand where the analysis is uncertain.
- **Pain points:** Having to repeat broad repository searches and infer how confident to be in each statement.
- **Needs from Code0:** Traceable evidence, source snapshot context, and clear distinction between source-checked claims and inference.

## 4. User stories

| ID | User story | Priority |
| --- | --- | --- |
| US-01 | As a new contributor, I want each source-specific claim to link to the relevant file and symbol, so that I can inspect the implementation without searching manually. | Must |
| US-02 | As a developer, I want Code0 to validate that a cited file and symbol exist in the current workspace, so that I can spot stale or incorrect references. | Must |
| US-03 | As a reviewer, I want claims labeled as source-checked, inferred, proposed, or unsupported, so that I can separate evidence from interpretation. | Must |
| US-04 | As a developer, I want to see the exact supporting code excerpt, so that I can judge whether it supports the explanation. | Must |
| US-05 | As a developer, I want Code0 to detect file changes during analysis, so that citations are not presented as current after their source has changed. | Must |
| US-06 | As a developer, I want invalid references explained with a correction or uncertainty state, so that I know what to verify next. | Must |
| US-07 | As a reviewer, I want the analysis to identify the workspace revision or snapshot, so that I can reproduce the cited state. | Should |
| US-08 | As a developer, I want recommendations checked for equivalent existing capabilities, so that I do not plan duplicate work. | Should |
| US-09 | As a developer, I want the main answer to stay concise while evidence remains expandable, so that I can scan first and investigate details when needed. | Should |
| US-10 | As a developer working in a large repository, I want validation to run incrementally, so that evidence remains useful without making each response unacceptably slow. | Could |

## 5. Functional requirements

### Workspace and repository awareness

- **FR-01:** The feature shall identify the active workspace/repository root before validating repository-relative references.
- **FR-02:** The feature shall associate generated references with a workspace snapshot identity. If a commit/revision is available, it may be included; otherwise use a snapshot identifier and capture time.
- **FR-03:** The feature shall respect repository boundaries and shall not label a file from a different workspace as current evidence without explicitly identifying its origin.
- **FR-04:** The feature shall avoid indexing or displaying secrets and sensitive environment contents as evidence. Exclusion policy and workspace trust behavior must be defined before implementation.

### File and symbol identification

- **FR-05:** A source-specific claim shall cite a repository-relative file path.
- **FR-06:** Where the claim concerns a function, class, component, route, model, or exported value, the feature shall identify the symbol when it can be resolved.
- **FR-07:** The feature shall support line ranges as navigation aids, but shall not treat line numbers alone as stable identity for a symbol.
- **FR-08:** The evidence view shall show a short source excerpt or open the relevant code in the editor, subject to workspace privacy rules.

### Source-reference validation

- **FR-09:** Before displaying a source-checked claim, the feature shall verify that the cited file exists in the analyzed snapshot.
- **FR-10:** If a symbol is cited, the feature shall attempt to resolve that symbol in the cited file and identify the resolution result.
- **FR-11:** The feature shall verify that the cited line range is within the current file and corresponds to the displayed excerpt.
- **FR-12:** The feature shall detect an unresolved path, missing symbol, empty/invalid range, and changed source snapshot as distinct reference states.
- **FR-13:** A citation-resolution success shall not, by itself, be represented as proof of semantic correctness, runtime behavior, or system-wide security.

### Claim labels and evidence

- **FR-14:** Each source-specific statement shall be labeled as one of: **Source-checked**, **Inference**, **Proposed**, or **Unsupported / not verified**.
- **FR-15:** “Source-checked” shall mean that the cited evidence resolved and was assessed as relevant to the statement. The UI shall explain that this does not guarantee runtime or semantic correctness.
- **FR-16:** Inferences shall include a concise explanation of the evidence from which they were derived, where available.
- **FR-17:** Proposed changes and hypothetical designs shall be visually distinct from current-repository facts.
- **FR-18:** Developers shall be able to expand evidence for a claim without losing the context of the surrounding explanation.

### Source changes during analysis

- **FR-19:** The analysis shall record the relevant file identity/version when evidence is collected.
- **FR-20:** Before presenting a result, the feature shall re-check whether referenced files changed after evidence collection.
- **FR-21:** If a cited file changed during analysis, the feature shall revalidate its path, symbol, range, and excerpt or mark the citation stale and offer a refresh.
- **FR-22:** A refreshed citation shall be visibly distinguished from the evidence originally used to draft the explanation.

### Error and uncertainty handling

- **FR-23:** If a reference cannot be resolved, the feature shall not silently display it as source-checked.
- **FR-24:** The feature shall give a human-readable reason (for example: file missing, symbol not found, source changed, unsupported syntax, or validation unavailable).
- **FR-25:** If validation is unavailable, the feature shall preserve the answer only with an explicit unverified status and a user path to inspect or retry.
- **FR-26:** The feature shall not fabricate replacement line numbers. It may offer a symbol or file-level link if that broader reference resolves.

## 6. Non-functional requirements

- **Performance:** Proposed hypothesis: validation should add no more than 2 seconds at the 95th percentile for a warm-index answer in a medium-sized repository. Cold indexing is measured separately and should show progress and cancellation. These are targets to validate, not established Code0 performance.
- **Reliability and accuracy:** Validation results must be deterministic for the same source snapshot and parser/index version. The product must distinguish citation resolution from semantic correctness and expose unsupported claims.
- **Security and privacy:** Evidence processing should follow workspace trust and ignore/exclusion policies. Do not include `.env`, private keys, credentials, or unrelated file content in model context or evidence output. Any local/cloud processing boundary must be explicit and consistent with Code0's existing privacy design, which this PRD does not assume.
- **Scalability:** Indexing should support incremental updates and bounded resource use for large workspaces. The system should allow users to cancel or limit analysis.
- **Usability and accessibility:** Status must not rely on color alone; labels require text and accessible names. Keyboard users must be able to open evidence, return to the answer, and understand stale/error states. Evidence excerpts should preserve readable code formatting and screen-reader context.
- **Compatibility:** The first release should handle common JavaScript/TypeScript and JSX project structures and npm manifests, while clearly marking unsupported languages or patterns. Monorepos and nested package roots must not be assumed to have one universal entry point.
- **Graceful degradation:** If indexing, parsing, or validation fails, Code0 should still make it possible to see the answer as unverified rather than failing silently or claiming verification.

## 7. User journey and workflows

### Primary journey

1. Developer opens a repository in VS Code.
2. Developer asks Code0 an architecture or feature question.
3. Code0 identifies candidate source files and builds or updates the relevant workspace index.
4. Code0 drafts an explanation and associates source-specific claims with evidence candidates.
5. The validation layer checks file, symbol, range, and snapshot state.
6. Code0 presents the explanation with source-checked, inferred, proposed, or unsupported indicators.
7. Developer opens a citation in the editor and reviews the relevant code.
8. Developer accepts the explanation, asks a follow-up, or flags a mismatch; Code0 can refresh evidence if source changed.

### Mermaid user-flow diagram

```mermaid
flowchart TD
    A[Open repository in VS Code] --> B[Ask Code0 a question]
    B --> C[Identify candidate source and build/update index]
    C --> D[Draft explanation with evidence candidates]
    D --> E[Validate file, symbol, range, and snapshot]
    E --> F{Validation result}
    F -->|Resolved and relevant| G[Show Source-checked claim]
    F -->|Interpretation| H[Show Inference label and basis]
    F -->|Proposed behavior| I[Show Proposed label]
    F -->|Missing, stale, or unsupported| J[Show warning and uncertainty]
    G --> K[Developer opens source evidence]
    H --> K
    I --> K
    J --> L[Retry, refresh, or continue unverified]
    K --> M{Evidence supports explanation?}
    M -->|Yes| N[Use explanation]
    M -->|No| O[Ask follow-up or flag mismatch]
    O --> C
```

### System interaction diagram

```mermaid
sequenceDiagram
    actor Dev as Developer
    participant UI as Code0 UI (proposed)
    participant Gen as Explanation generation (existing internals unknown)
    participant Index as Workspace evidence/index service (proposed)
    participant FS as VS Code workspace files
    Dev->>UI: Ask repository question
    UI->>Index: Identify workspace and request evidence candidates
    Index->>FS: Read allowed files / resolve symbols
    FS-->>Index: File content and metadata
    Index-->>UI: Candidate evidence + snapshot identity
    UI->>Gen: Question + permitted context + candidate evidence
    Gen-->>UI: Draft claims and proposed references
    UI->>Index: Validate references and re-check changed files
    Index->>FS: Resolve path, symbol, range, version
    FS-->>Index: Validation result
    Index-->>UI: Status + evidence excerpt + uncertainty
    UI-->>Dev: Explanation with labels and source links
    Dev->>UI: Open source evidence / report mismatch
    UI->>FS: Navigate to cited source
```

This diagram describes a **proposed interaction model**. It does not assert that Code0 currently has separate generation, index, or validation services.

### Error-handling flow for invalid or outdated references

```mermaid
flowchart TD
    A[Candidate reference received] --> B{File resolves in snapshot?}
    B -->|No| C[Mark unsupported: file missing]
    B -->|Yes| D{Symbol resolves, if cited?}
    D -->|No| E[Mark unsupported: symbol not found]
    D -->|Yes| F{File unchanged since evidence capture?}
    F -->|No| G[Revalidate against current file]
    G --> H{Updated reference resolves?}
    H -->|Yes| I[Show refreshed evidence and note refresh]
    H -->|No| J[Mark stale and offer retry]
    F -->|Yes| K{Line range valid and excerpt relevant?}
    K -->|Yes| L[Show source-checked reference]
    K -->|No| M[Show range/evidence warning; do not invent lines]
    C --> N[Allow retry or continue with unverified answer]
    E --> N
    J --> N
    M --> N
```

## 8. Wireframes / UI mockups

The wireframes are low-fidelity product proposals. Labels and controls shown here are not claims about current Code0 UI.

### A. Analysis response with reference indicators

```text
┌─ Code0 answer ────────────────────────────────────────────┐
│ Create Task request flow                                 │
│                                                          │
│ 1. Dashboard.saveTask sends POST /tasks.                 │
│    [SOURCE-CHECKED]  App.jsx · Dashboard.saveTask         │
│    [Open source] [Evidence ▾]                             │
│                                                          │
│ 2. The task route applies authentication before dispatch.│
│    [SOURCE-CHECKED]  taskRoutes.js · router.use           │
│    [Open source] [Evidence ▾]                             │
│                                                          │
│ 3. New tasks appear first because the DB sorts by date.  │
│    [NEEDS REVIEW] Evidence indicates two ordering steps.  │
│    [View evidence] [Refresh claim]                        │
│                                                          │
│ Source checked = reference resolves and evidence appears │
│ relevant; it is not a runtime correctness guarantee.     │
└──────────────────────────────────────────────────────────┘
```

**Annotations:** Each claim has its own state and citation, rather than one “verified answer” badge. The explanatory note limits what source checking means. “Refresh claim” is offered only for stale/contradictory evidence.

### B. Source evidence panel

```text
┌─ Evidence · Source checked ───────────────────────────────┐
│ client/src/App.jsx  ·  Dashboard.saveTask(data)           │
│ Workspace snapshot: 7f3a…  ·  checked 10:42:08            │
│                                                          │
│ 106 async function saveTask(data) {                       │
│ 107   const isEdit = Boolean(modal?.task);                 │
│ 108   const result = await api(...);                       │
│ 109   setTasks((old) => isEdit ? ... : [result.data.task, │
│                                      ...old]);              │
│ 110 }                                                      │
│                                                          │
│ Supports: “create path calls API then prepends response”  │
│ Does not establish: database query sort behavior          │
│ [Open in editor] [Copy reference] [Report mismatch]        │
└──────────────────────────────────────────────────────────┘
```

**Annotations:** The panel ties a precise claim to a source excerpt and states a boundary on what that excerpt supports. Snapshot metadata helps identify staleness.

### C. Claim status indicators

```text
[SOURCE-CHECKED] File/symbol/range resolved; evidence judged relevant.
[INFERENCE]      Conclusion derived from cited facts; reasoning shown.
[PROPOSED]       Suggested design or future behavior, not current code.
[UNSUPPORTED]    Evidence missing, stale, unavailable, or insufficient.
```

**Annotations:** Use text, icon, and accessible status semantics; do not depend on color alone. “Source-checked” should not be shortened to an unqualified “true.”

### D. Invalid or stale reference warning

```text
┌─ Reference needs review ──────────────────────────────────┐
│ server/src/controllers/taskController.js · createTask     │
│ The cited range changed while this answer was generated.  │
│                                                          │
│ Current symbol found at lines 15–18. The original excerpt │
│ is no longer current.                                     │
│ [Refresh evidence] [Open current symbol] [Keep unverified]│
└──────────────────────────────────────────────────────────┘
```

**Annotations:** Do not silently move the citation. If a symbol is found at a new location, show the refreshed range and let the developer inspect it; preserve the unverified state until refresh completes.

## 9. Acceptance criteria

1. **Given** a claim cites a file and symbol present in the analyzed snapshot, **when** validation completes, **then** Code0 shows the resolved file/symbol and a link that opens the relevant source.
2. **Given** a claim cites a file that does not exist in the workspace snapshot, **when** the answer is presented, **then** that claim is labeled unsupported and no source-checked badge is shown.
3. **Given** a cited symbol is absent from the cited file, **when** validation completes, **then** Code0 identifies the symbol as unresolved and does not invent a line range.
4. **Given** a cited line range is outside the current file, **when** the evidence panel opens, **then** Code0 shows a range warning and offers a symbol/file-level reference only if that broader reference resolves.
5. **Given** the cited file changes after evidence collection but before the answer is displayed, **when** pre-display revalidation runs, **then** Code0 refreshes and marks the evidence refreshed or marks the reference stale.
6. **Given** a source-checked label is displayed, **when** the developer opens its explanation, **then** Code0 states that citation/source checking does not prove runtime or semantic correctness.
7. **Given** a statement is an inference from multiple source facts, **when** it is displayed, **then** it is labeled Inference and links to the evidence used to derive it where available.
8. **Given** a statement describes a new feature or suggested architecture, **when** it is displayed, **then** it is labeled Proposed and is not presented as existing repository behavior.
9. **Given** source validation is unavailable due to unsupported syntax or indexing failure, **when** the answer is shown, **then** the claim is labeled unsupported/unverified with a human-readable reason and retry path.
10. **Given** an analysis references a file containing a secret or an excluded file, **when** evidence is prepared, **then** the secret content is not surfaced in the answer or panel.
11. **Given** a workspace changes after an answer has already been displayed, **when** the developer opens a citation, **then** Code0 indicates that the stored evidence may be stale and offers a revalidation action.
12. **Given** a keyboard-only developer navigates the answer, **when** they move through claims and evidence controls, **then** each status, source link, warning, and action is reachable and announced without relying on color.

## 10. Technical considerations and dependencies

This section describes a **proposed architecture**. The E1–E5 experiments inspected TaskFlow, not Code0's implementation, so they do not establish that Code0 currently has any of these components.

### Workspace indexing

- Identify workspace roots and package/repository boundaries; support monorepos and nested packages.
- Begin with on-demand evidence collection for files relevant to a question, then cache metadata and incrementally refresh when files change.
- Respect ignore and workspace trust rules. Explicitly define treatment for `.env`, credentials, generated files, vendored code, and symlinks.
- Track a source snapshot identity per analysis so citations can be checked against the same content used to generate the response.

### Source parsing and symbol identification

- For a first release, use syntax-aware parsing or VS Code language services for JavaScript, TypeScript, JSX, and TSX.
- Resolve exported functions, components, routes, models, and definitions where possible; retain a file-level fallback for dynamic or unsupported patterns.
- Avoid treating a text match as definitive symbol resolution. Keep parser/index limitations visible.

### File and line-reference validation

- Store stable file URI plus workspace-relative path, symbol identity (if resolved), source snapshot/hash, and excerpt. Compute line positions from the current snapshot rather than trusting generated line numbers.
- Validate line bounds and excerpt equality before rendering links.
- Revalidate changed files immediately before presentation and on later evidence-panel access.
- Treat source existence, symbol resolution, excerpt matching, and claim/evidence relevance as separate checks.

### Repository version awareness

- Prefer a Git commit/hash when the repository is clean and a revision is available, but account for dirty/untracked files by incorporating file-level state or a workspace snapshot identifier.
- Do not label a commit hash as the analyzed state if uncommitted files changed the evidence.
- Show snapshot age and changed-file state; offer refresh instead of silently updating historical evidence.

### Integration with response generation

- Proposed flow: generation returns structured claims and evidence candidates; a workspace validator resolves and classifies references; the UI renders claims with status and evidence.
- The generator should be able to revise or qualify a claim when evidence validation fails, rather than only changing the badge.
- Keep the explanation usable when some claims cannot be checked. Do not block the entire response for one unsupported citation.

### Potential implementation risks

- Semantic entailment is harder than checking whether a file/symbol/range exists. A relevance classifier can still make false judgments.
- Dynamic JavaScript, generated code, decorators, aliases, and framework conventions may defeat simple source mapping.
- Workspace indexing and evidence snippets can add latency and privacy exposure unless bounded and filtered.
- File changes between generation and display create race conditions; snapshot identity and revalidation are required.
- Existing Code0 extension APIs and model/output contracts are unknown from this assessment and require discovery before detailed design.

## 11. Implementation milestones

Effort labels are relative planning hypotheses, not engineering estimates.

| Phase | Deliverables | Dependencies | Relative effort |
| --- | --- | --- | --- |
| **Phase 1: Discovery and technical design** | Inspect Code0 extension/API architecture; define evidence status semantics; privacy rules; supported language slice; benchmark and review rubric; UX prototype | Product/design/engineering alignment; no TaskFlow changes | **Medium** |
| **Phase 2: Source indexing and validation foundation** | Workspace root/snapshot identity; file watcher/incremental metadata; path, line and initial symbol validation; secret/exclusion behavior; validation test fixtures | Phase 1 language and privacy decisions | **Large** |
| **Phase 3: Verified citation integration** | Structured claim/evidence schema; attach citations to response claims; validate/refresh references; uncertain/unresolved states; existing-capability search experiment | Phase 2 validation API; current generation interface discovery | **Large** |
| **Phase 4: UI and evidence presentation** | Claim status indicators; expandable source panel; editor navigation; stale/error warnings; keyboard and screen-reader behavior | Phase 3 status model and evidence payload | **Medium** |
| **Phase 5: Testing and release** | Accuracy benchmark; race/stale tests; privacy/security review; performance evaluation; accessibility review; staged release and feedback instrumentation | All previous phases; evaluation baseline | **Medium–Large** |

## 12. Risks and mitigations

| Risk | Type | Mitigation |
| --- | --- | --- |
| Citation resolves but does not support the claim | Technical/trust | Separate resolution from relevance; show the excerpt; use “source-checked” with an explicit limitation; measure reviewer precision. |
| Dynamic or unsupported syntax produces false warnings | Technical/usability | Offer file-level fallback, state parser coverage, and allow a user to inspect without presenting an unsupported claim as verified. |
| Source changes between generation and display | Reliability | Snapshot evidence, revalidate before render/open, and show refreshed versus original evidence clearly. |
| Indexing slows responses or consumes resources | Performance | On-demand and incremental indexing, progress/cancel controls, caching, and separate cold/warm metrics. |
| Sensitive source or secrets appear in evidence | Security/privacy | Exclusion policy, secret filtering, workspace trust integration, least-context display, and privacy review before release. |
| Status badges create false assurance | Usability/adoption | Use “Source-checked,” explain what is checked, keep inference separate, and avoid a single whole-answer green status. |
| Existing Code0 integration differs from proposed design | Delivery | Make Phase 1 architecture discovery a gate; revise interfaces before committing to implementation. |
| Developers ignore evidence panels or find them noisy | Adoption | Keep evidence expandable, test scanability, and instrument use only under approved privacy policy. |

## 13. Success measurement

Success should be evaluated with a controlled task set built from multiple representative repositories, not TaskFlow alone.

- **Source-reference accuracy:** Manually label whether file, symbol, line, and supporting excerpt are correct. Report resolution precision and source-support precision separately.
- **Developer verification effort:** Compare time and navigation steps for checking a fixed set of claims with current-style prose versus source-checked evidence UI.
- **Trust and confidence:** Collect post-task confidence ratings alongside correctness. Higher confidence is only positive if reviewers' accuracy does not decline; investigate overconfidence.
- **Time to understand:** Give participants a standardized architecture/feature question and measure time to correctly answer defined comprehension checks.
- **Usage and adoption:** In an opt-in evaluation, track evidence-panel opens, stale-reference refreshes, corrections, and repeated use. Do not treat clicks alone as proof of value; pair usage with task success and privacy-safe feedback.

All target values in Section 2 are hypotheses. No user results, baseline, or adoption data are currently available.

## 14. Out of scope

The first release will not:

- Guarantee that an explanation is semantically or behaviorally correct merely because a citation resolves.
- Replace code review, testing, security review, or human judgment.
- Perform a complete repository security audit or certify a system as secure.
- Automatically edit code, create pull requests, or implement recommendations.
- Fully model runtime behavior, external services, database production state, or infrastructure not present in the workspace.
- Support every programming language and dynamic framework pattern at launch.
- Solve full dependency graph visualization or change-impact/test planning; those are future directions.
- Automatically decide product policy, user roles, or authorization requirements.

## 15. Future roadmap

### Security & Permission Tracing

Verified Source Intelligence can provide the evidence base for mapping authentication middleware, identity propagation, ownership filters, and tests. A later security feature could build role/action matrices and surface unresolved permissions while continuing to distinguish repository facts from recommendations. It must not imply complete security coverage from static analysis alone.

### Impact & Test Dependency Explorer

Validated citations and typed dependency edges can support a later change-impact graph connecting files, API contracts, models, authorization checks, and tests. Test-impact recommendations can then cite the existing scenarios they would retain or adapt and clearly label predicted new coverage.

### Product sequence hypothesis

1. Establish evidence reliability and claim labels through Verified Source Intelligence.
2. Add permission-aware tracing using those verified source relationships.
3. Expand to interactive change-impact and test-dependency exploration.

This sequence follows the evidence and priority rationale in the three feature proposals; it is a roadmap hypothesis pending technical discovery and user validation.
