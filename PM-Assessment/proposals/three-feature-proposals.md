# Code0 Product Feature Proposals

## Purpose and evidence basis

I selected and developed these proposals from the five Code0 explorations documented in [`E1`](../observations/E1.md) through [`E5`](../observations/E5.md) and the 15 research opportunities in [`improvement-opportunities.md`](../research/improvement-opportunities.md). The experiments showed useful cross-file discovery, but also repeated citation inaccuracies, unclear fact/inference boundaries, and a need to manually reason about security and change impact.

The proposals below are product hypotheses grounded in my own experiment observations and checks of TaskFlow source. They are not validated customer requirements. I did not conduct interviews, surveys, usability studies, or external market research. Success targets are explicitly hypotheses to test.

## Selection rationale

I retained the three requested directions. They are the strongest combined set in the evidence because they address: (1) trust in every explanation, (2) consequential authentication and authorization reasoning, and (3) planning changes safely across code and tests. I did not substitute another opportunity. Interactive dependency navigation and evidence export remain valuable supporting capabilities, but the experiments suggest that reliable evidence and correct permission/change reasoning should be the first product bets.

---

## Proposal 1 — Verified Source Intelligence

### 1. Feature name and concise description

**Verified Source Intelligence** validates Code0's claims against the active workspace and presents clickable, revision-aware evidence. It marks each statement as a repository fact, runtime relationship, inference, or proposed design, and checks that referenced files and symbols still exist.

### 2. Problem statement

Developers use Code0 to reduce the time needed to understand unfamiliar code, but stale line references, incorrect repository details, and recommendations that overlook existing capabilities make them repeat manual checks. An explanation can be directionally correct yet still be difficult to trust or act on when its evidence is not current.

### 3. Evidence from E1–E5

- **E1 personal observation:** Several line references were stale; Code0 recommended extracting an API helper that already existed in `client/src/api.js` and adding a Mermaid architecture diagram already present in the README. It also overstated API documentation completeness.
- **E2 personal observation:** It gave stale line numbers, estimated `App.jsx` at about 430 lines instead of 185, and conflated frontend prepend behavior with database sorting.
- **E3 personal observation:** The same incorrect `App.jsx` size estimate appeared again. “Stateless” needed qualification because `authenticate` looks up the user in MongoDB on each authenticated request.
- **E4 personal observation:** Two dependency versions were inaccurate, the file-size estimate recurred, and explicit `Navigate` route guards were labeled inferred.
- **E5 personal observation:** I needed to keep proposed sharing structures distinct from current source, and verify which effects were actual versus speculative.
- **Repository facts:** The cited files, imports, manifests, route conditions, API calls, and query behavior can be checked directly in this TaskFlow workspace; the experiments repeatedly found mismatches between some claims and those files.

### 4. Target users and needs

- **Developers onboarding to a repository:** Need to locate real entry points, functions, and call paths quickly.
- **Developers preparing a change or review:** Need to know whether claims describe the current checkout and which details are assumptions.
- **Technical leads and reviewers:** Need to inspect the evidence behind architecture and change-impact statements without repeating the entire search.

These are role-based target hypotheses derived from the requested Code0 use cases, not researched user segments.

### 5. User personas

- **Maya, new contributor (hypothetical):** Has joined a project and needs to understand a feature before taking a small ticket. She needs citations that open the exact symbol and do not send her to stale lines.
- **Ravi, reviewer (hypothetical):** Reviews an AI-assisted explanation or change plan. He needs facts, inferences, and proposals clearly separated so he can verify important claims efficiently.

These personas are design aids, not interview participants or evidence of market demand.

### 6. Proposed solution

Build an evidence layer that runs alongside Code0's generated explanation. The model may draft an explanation, while workspace-aware checks validate concrete claims against the active files and manifest. Unverified claims remain visible but are clearly labeled. Recommendations should include a repository search result showing whether equivalent capability already exists.

### 7. Key functionality and features

- Clickable citations to file, symbol, and current line range, with a clear “symbol found” or “reference needs review” state.
- Workspace/revision identity and timestamp for the inspected source snapshot.
- Claim labels: **source-confirmed**, **runtime contract**, **inference**, **proposed change**, and **not verified**.
- Repository-aware recommendation checks for existing helpers, routes, docs, components, and scripts.
- Manifest-grounded dependency/version statements, distinguishing declared from installed/locked versions where available.
- Evidence excerpts with enough surrounding context to confirm the claim.
- A “show evidence” action so concise answers remain readable.

### 8. Detailed user workflow

1. The developer opens a repository and asks Code0 an architecture or feature question.
2. Code0 identifies candidate files and symbols while generating its response.
3. The evidence layer checks file paths, exported functions/components, package manifest fields, and cited line ranges against the current workspace snapshot.
4. Each concrete claim receives a label and a source link. Unresolved claims are marked as unverified rather than assigned false precision.
5. Before presenting a recommendation, Code0 searches for equivalent existing functionality and says whether it found a match or a remaining gap.
6. The developer opens citations in the editor, reviews evidence, and can request a correction or deeper explanation for an uncertain claim.
7. If the workspace changes, Code0 indicates that prior evidence may be stale and offers to refresh the relevant claims.

### 9. Expected developer benefits and business/product value

Developers should spend less time locating and rechecking cited source, and reviewers should be able to distinguish grounded findings from suggestions. For Code0, more dependable explanations could strengthen trust and repeat use in architecture, feature tracing, and planning workflows. These benefits are hypotheses; they need evaluation with representative repositories and users.

### 10. Technical considerations and dependencies

- Workspace file/index access with incremental refresh when files change.
- Symbol resolution for JavaScript/JSX and manifest/config parsing; potentially language-server or parser integrations for reliable references.
- Claim-to-evidence representation that stores file, symbol, line range, source snapshot, and confidence/status separately from prose.
- Search for existing capability before recommendation generation, with ranking and exact-match safeguards to avoid claiming “already exists” from a superficial name match.
- Graceful fallback for generated code, dynamic imports, reflection, runtime behavior, and unsupported languages.
- Evidence display should not expose secrets from environment files or unrelated user data.

### 11. Potential risks and limitations

- Static source checks cannot prove runtime behavior or every inferred relationship.
- Symbol resolution may be incomplete in dynamic JavaScript patterns and monorepos.
- A confidence label can create false reassurance unless its evidence basis is understandable.
- Searching for “existing capability” may miss semantically equivalent behavior or produce false matches.
- Indexing large repositories can add latency and resource use; stale snapshots must be clearly disclosed.
- This feature cannot eliminate independent review for security-critical or high-impact decisions.

### 12. Success metrics and measurable outcomes

**Hypotheses to test in a future evaluation (not observed results):**

- At least 95% of testable file/function citations resolve to the intended symbol in a curated repository evaluation.
- At least 90% of claims labeled source-confirmed match the cited source during blinded reviewer checks.
- Median time for participants to verify a set of concrete claims is at least 25% lower than with an unlinked prose response.
- Fewer duplicate recommendations in a benchmark set where equivalent repository capabilities already exist.

Baselines, sample size, and scoring rubric must be established before interpreting these targets.

### 13. Acceptance criteria

- Every source-confirmed claim has a clickable citation to the active workspace and a symbol or relevant range.
- Missing files/symbols and stale snapshots are explicitly surfaced; Code0 does not silently present them as verified.
- Inferences and proposed designs are visually distinct from current-source facts.
- A recommendation referring to a helper, route, doc, or script checks for likely equivalents and cites the search evidence or states that no match was found.
- Manifest facts link to the manifest field that supports them.
- Users can inspect evidence without losing the concise explanation context.

### 14. Priority justification

**Priority: 1 — foundational.** E1–E4 show that citation and repository-awareness issues recur across different exploration tasks. Verified evidence improves the other two proposals as well: security traces and impact maps are only useful when their premises are grounded. I recommend building this capability first as a shared platform layer.

---

## Proposal 2 — Intelligent Security & Permission Tracing

### 1. Feature name and concise description

**Intelligent Security & Permission Tracing** maps how identity, authentication, resource ownership, and permissions flow through a repository. For a proposed feature, it produces an evidence-backed action/role matrix and flags missing permission decisions before suggesting implementation changes.

### 2. Problem statement

Authentication and authorization are distributed across frontend token state, API headers, route middleware, controllers, models, and resource queries. A developer may understand how a user signs in but still miss where ownership is enforced, how logout affects token validity, or which permissions a new feature requires.

### 3. Evidence from E1–E5

- **E3 personal observation:** Code0 usefully traced token creation, localStorage, Bearer headers, `/auth/me`, middleware, and task ownership, but “stateless” needed qualification because each request performs a user lookup. Logout is client-side only; no server revocation endpoint/list exists in the inspected source.
- **E5 personal observation:** Task sharing introduced ambiguity around viewer/editor rights, owner visibility, collaborator listing, delete rights, and revocation. Code0 identified these questions but its broad query-change guidance needed correction.
- **E1–E2 observations:** Source paths and flow order helped, but stale references and conflated behavior made security claims require independent checking.
- **Repository facts:** `server/src/middleware/auth.js` verifies a JWT and resolves `payload.sub` to a User. `server/src/routes/taskRoutes.js` protects all task routes. `taskController.js` applies owner filters. TaskFlow has no share/ACL model in the inspected source.

### 4. Target users and needs

- **Developers implementing authentication-dependent features:** Need to understand the current identity and resource access path.
- **Security-minded reviewers:** Need to see where access is granted or denied and what happens on logout, expiry, and revocation.
- **Product managers and engineers refining permissions:** Need unresolved role/action decisions surfaced before schema/API choices are made.

These target roles reflect the experiment tasks, not validated customer research.

### 5. User personas

- **Aisha, feature engineer (hypothetical):** Is adding shared resources and needs to know every operation currently constrained by ownership, plus where new authorization checks belong.
- **Noah, security reviewer (hypothetical):** Needs an evidence-backed view of which roles can read, change, delete, share, or revoke a resource and which tests cover those rules.
- **Priya, product partner (hypothetical):** Needs open permission questions expressed in product language before implementation assumptions harden into code.

### 6. Proposed solution

Create a security-tracing mode that builds a resource access map from authentication middleware, route composition, controller queries, model ownership fields, and tests. For proposed features, Code0 should ask or list unresolved permission policies, then map each role/action to existing behavior, proposed checks, affected source, and test scenarios.

### 7. Key functionality and features

- Identity flow: token creation, storage, transport, validation, user lookup, and expiry.
- Resource ownership map: model owner fields and all list/read/create/update/delete queries.
- Role/action matrix with **allowed**, **denied**, and **undefined** states.
- Distinction between authentication (“who is the requester?”) and authorization (“may they perform this action on this resource?”).
- Token lifecycle notes covering refresh, logout, server revocation, and residual validity, only where source supports them.
- Security-sensitive change checklist for owner proof, recipient validation, access checks, revocation, and data exposure.
- Links from every row to middleware, route, controller, model, and test evidence.

### 8. Detailed user workflow

1. The developer selects a protected feature or asks how a resource is secured.
2. Code0 finds route guards/middleware and traces the identity value into handlers and data queries.
3. It displays existing access rules in a role/action matrix with source citations.
4. If a change is proposed, Code0 compares requested roles/actions with current rules and lists newly required decisions.
5. The developer resolves or records decisions such as viewer versus editor, owner-only delete, and whether shared resources appear in a general list.
6. Code0 maps each resolved permission to affected middleware/controllers/queries/models and tests.
7. The developer reviews the map and uses it as a planning/review artifact, not as an automatic security approval.

### 9. Expected developer benefits and business/product value

The feature could reduce time spent reconstructing access rules and make security assumptions visible earlier. Code0 could support safer feature planning and more useful review conversations. Product value would come from helping developers reason about security-sensitive changes without presenting an unverified “secure” verdict. These remain hypotheses pending evaluation.

### 10. Technical considerations and dependencies

- Depends on Proposal 1's source grounding for trustworthy route, symbol, and query evidence.
- Static analysis must follow middleware registration/order, route-level middleware, helper calls, model filters, and test setup.
- Permission maps need explicit semantics for owner, collaborator, role, resource, action, and denial behavior.
- Dynamic policy helpers, database-driven ACLs, and external identity providers may require user confirmation or manual annotations.
- Token lifecycle analysis must distinguish signature/expiry checks from database state and client storage.
- A proposed permission matrix should be exportable and easy to revise when the product decision changes.

### 11. Potential risks and limitations

- A partial call graph can miss authorization checks hidden in helpers, database policies, gateways, or external services.
- Labeling a system secure based on source inspection would overstate the evidence; output should describe observed paths and uncovered areas.
- A role matrix may expose ambiguity but cannot choose policy without product input.
- Permission recommendations can be dangerous if generated code assumes broad access or overlooks ownership.
- JWT, cookies, browser storage, and revocation patterns have context-dependent tradeoffs; the feature should avoid universal prescriptions.

### 12. Success metrics and measurable outcomes

**Hypotheses to test later:**

- In a curated set of repositories, at least 90% of known protected routes and resource-owner checks are surfaced with valid citations.
- In task-based evaluations, developers identify all seeded permission gaps in less time than with a plain-text architecture response.
- Reviewer scoring finds fewer unsupported role/action assumptions in generated change plans.
- For a defined permission matrix, generated test scenarios cover every declared allow/deny action pair in a checklist evaluation.

These are proposed evaluation targets; no baseline or user results exist yet.

### 13. Acceptance criteria

- The output distinguishes authentication from resource authorization and shows the path from identity to resource check.
- It lists all discovered relevant routes and ownership/access checks with source evidence and confidence/coverage notes.
- Every permission matrix entry is labeled as confirmed, proposed, or unresolved.
- A proposed change flags unspecified roles/actions (including delete/revoke/list semantics) instead of silently assuming them.
- Logout/revocation statements reflect actual server and client behavior and distinguish source findings from deployment assumptions.
- The feature never claims a complete security audit solely from static repository inspection.

### 14. Priority justification

**Priority: 2 — build on verified source intelligence.** E3 and E5 show strong value and high consequence: a token is not the same as resource authorization, and a sharing feature changes an ownership invariant. This should follow or be developed in parallel with the evidence foundation in Proposal 1 so the product can show its reasoning rather than produce confident but unsupported security conclusions.

---

## Proposal 3 — Impact & Test Dependency Explorer

### 1. Feature name and concise description

**Impact & Test Dependency Explorer** starts from a proposed change and maps likely affected source files, API contracts, data structures, access rules, and test scenarios. It distinguishes confirmed dependency edges from inferred impacts and recommends which existing tests to retain, adapt, or extend.

### 2. Problem statement

Developers need to estimate the blast radius of changes that cross layers. A file list is not enough: changing task sharing affects the ownership invariant, queries, APIs, UI, data relationships, and tests. Over-broad advice can also cause valuable regression tests to be changed or removed.

### 3. Evidence from E1–E5

- **E5 personal observation:** Code0 identified likely task-sharing change surfaces but broadly said an existing cross-user test would need modification. The test for an unrelated user's 404 should remain; invited-user success needs new coverage.
- **E5 repository evidence:** `server/tests/api.test.js:73–76` tests an unrelated user's update against an owner's private task. Current `taskController` filters list/update/delete by owner; create assigns the owner. `Task.user` is required and no sharing model exists.
- **E2 observation:** The task-creation trace was valuable, but the immediate frontend prepend and separate list-query sort were conflated, showing why impact maps must distinguish execution stages.
- **E4 observation:** The explicit module map helped, but import edges and runtime HTTP contracts needed distinct labels.
- **E1–E4 observations:** API payload/response details are distributed between client calls, routes, and controllers, making compatibility impacts harder to discover.

### 4. Target users and needs

- **Feature engineers:** Need a practical list of likely change surfaces and dependencies.
- **Test authors/reviewers:** Need to know which regression scenarios must stay valid and which new scenarios are required.
- **Product/technical leads:** Need to see unresolved decisions and risks that affect scope, compatibility, or implementation order.

These are role-based hypotheses drawn from experiment tasks, not independently validated user segments.

### 5. User personas

- **Elena, feature developer (hypothetical):** Plans a cross-layer change and needs a source-grounded path from feature requirements to affected modules.
- **Marcus, test reviewer (hypothetical):** Needs an explicit retain/adapt/add test plan so a new permission path does not remove denial coverage for other users.
- **Tara, product/engineering lead (hypothetical):** Needs dependencies, risks, and open product decisions before approving a delivery sequence.

### 6. Proposed solution

Provide an interactive change-impact workspace that accepts a proposed behavior or selected source symbol, then builds a graph of direct imports, API/runtime contracts, data relationships, permission checks, and tests. A change plan should include evidence, confidence, unresolved decisions, and test scenarios. Users should be able to inspect and correct the impact map before exporting it.

### 7. Key functionality and features

- Change brief with explicit requirements and assumptions.
- Impact graph for files, functions, routes, API contracts, models, authorization rules, and tests.
- Edge labels for direct import/call, HTTP contract, data relationship, test coverage, and inference.
- Affected-file map with why each item is included and what behavior could change.
- Test plan grouped into **retain**, **adapt**, and **add**, including negative and positive authorization cases.
- Compatibility checklist for endpoint paths, methods, payloads, status codes, response shapes, and old data.
- Decision log for unresolved product rules and the technical choices they influence.
- Implementation sequence that respects dependencies and highlights risky steps.

### 8. Detailed user workflow

1. The developer describes a proposed feature, such as sharing a task with a registered collaborator, and states known requirements.
2. Code0 extracts entities, actors, actions, and constraints, then asks follow-up questions or marks ambiguities (for example, whether collaborators can delete tasks).
3. It anchors the proposal to current code: task owner field, controller filters, protected routes, UI components, API helper, and tests.
4. It presents an impact graph and a table where every proposed impact links to source evidence and is labeled direct or inferred.
5. The developer resolves key product decisions; Code0 updates the candidate model/API/permission map.
6. Code0 proposes an implementation sequence and test matrix, distinguishing existing test scenarios to retain from assertions that actually need adaptation.
7. The developer reviews, edits, and exports the plan for implementation or design review.

### 9. Expected developer benefits and business/product value

The explorer could help teams estimate cross-layer work earlier, avoid missing dependent tests, and make API/security compatibility visible before implementation. For Code0, it extends repository exploration into actionable planning while keeping developers in control of assumptions. These are product hypotheses, not measured outcomes.

### 10. Technical considerations and dependencies

- Builds on Proposal 1's verified citations and Proposal 2's permission tracing.
- Requires an import/call graph plus supplementary analysis for HTTP endpoints, payloads, model relationships, environment settings, and tests.
- Static dependency edges and predicted feature impacts must be visibly distinct; a proposed change is not proof that a file must change.
- API contract extraction should link frontend call sites to backend route/controller response behavior.
- Test mapping may use test names, setup/fixtures, assertions, and route/controller references; coverage alone may not reveal intended behavior.
- Need graph filtering and incremental analysis to keep large repositories usable.
- Export should preserve prompt, assumptions, evidence, decisions, and generated version for later review.

### 11. Potential risks and limitations

- Static analysis can over-predict or miss impacts, especially across dynamic calls, generated clients, external services, and runtime configuration.
- Test names and coverage may not fully express intent; Code0 must avoid declaring a test obsolete based only on its title.
- Suggested implementation order may be invalid if product constraints or deployment architecture are unknown.
- Large graphs can become noisy; filtering and a concise summary are needed.
- Proposed schema/API suggestions can create false certainty before permission and compatibility decisions are made.

### 12. Success metrics and measurable outcomes

**Hypotheses for a future prototype evaluation:**

- At least 85% of seeded, known impacted files/tests are surfaced in a curated change-analysis set, with false positives tracked separately.
- Developers identify all seeded “retain” regression tests and required new authorization scenarios more often than with a prose-only response.
- Median time to produce a reviewable change-impact checklist is reduced by at least 25% in comparable tasks.
- Every generated impact item includes a reason and evidence/uncertainty label; reviewers rate the plan as actionable using a predefined rubric.

These targets need baseline tasks and evaluation criteria before they can be treated as success measures.

### 13. Acceptance criteria

- The user can trace each proposed impact to current source evidence or see it explicitly labeled as an inference.
- Existing and proposed functionality are shown separately.
- The output identifies relevant API, model, authorization, frontend, backend, and test dependencies when present.
- Test recommendations explicitly classify existing cases as retain/adapt and propose new cases with the behavior each verifies.
- For sharing-like changes, the plan keeps unrelated-user denial checks and adds authorized-collaborator and revocation scenarios.
- Unresolved permission and compatibility decisions are visible before the implementation sequence is treated as actionable.
- The user can edit assumptions and export the reviewed impact plan.

### 14. Priority justification

**Priority: 3 — high planning value, dependent on the first two capabilities.** E5 directly demonstrates the value and the risk: Code0 found most relevant layers but its broad test advice needed correction. The explorer should follow verified source intelligence and security tracing; otherwise it may turn weak evidence into a confident but incomplete change plan.

---

## Comparison matrix

Scores use **1–5**, where higher means stronger developer impact, user value, feasibility, strategic relevance, or evidence strength. **Implementation complexity** is reversed: 1 is low complexity and 5 is high complexity. These are my qualitative product judgments, not validated estimates.

| Proposal | Developer impact | User value | Technical feasibility | Implementation complexity | Strategic relevance to Code0 | Evidence strength |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **1. Verified Source Intelligence** | 5 | 5 | 4 | 3 | 5 | 5 |
| **2. Intelligent Security & Permission Tracing** | 5 | 5 | 3 | 4 | 5 | 4 |
| **3. Impact & Test Dependency Explorer** | 5 | 4 | 3 | 5 | 5 | 4 |

**Evidence-strength interpretation:** Proposal 1 is supported by recurring concrete discrepancies across E1–E4. Proposal 2 is supported by direct E3 source tracing and E5 permission ambiguity, but broader demand beyond these tasks is unvalidated. Proposal 3 is strongly supported by E5's concrete test-impact correction, though a generalized explorer requires broader repository types and evaluation.

## Final comparative recommendation

I recommend prioritising **Proposal 1 — Verified Source Intelligence** first. It addresses the most repeated friction across E1–E4 and provides a foundation for the other proposals: security traces and impact maps need current, resolvable evidence to be trustworthy. It also has a comparatively clear first slice—validate paths, symbols, line ranges, and manifest claims in the active workspace, then label what could not be verified.

Next, I would validate **Proposal 2 — Intelligent Security & Permission Tracing** with a focused prototype around identity-to-resource authorization and explicit role/action decisions. Security consequences are high, but permission analysis is more technically complex and must avoid presenting incomplete static analysis as a security guarantee.

Then I would develop **Proposal 3 — Impact & Test Dependency Explorer**, reusing verified citations and permission maps. E5 shows a clear planning opportunity, especially scenario-level test impact, but a full dependency explorer has the broadest technical scope and depends on the first two capabilities for credible evidence and access reasoning.

This ordering is a product hypothesis based on five TaskFlow experiments. It should be tested with representative repositories and developers before being treated as a roadmap commitment.
