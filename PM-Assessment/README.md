# Frigga Cloud Labs — Product Management Intern Assessment

## Assessment overview

This package records my Product Management assessment work using the Code0 VS Code extension and the TaskFlow repository. I completed five repository exploration experiments, independently checked technical claims against source, identified 15 evidence-backed improvement opportunities, developed three feature proposals, and prepared a PRD for the recommended proposal, **Verified Source Intelligence**.

The package is based on my own experiment observations and repository inspection. It does not claim interviews, survey findings, customer validation, or measured product results.

## Repository context

TaskFlow is a MERN task-management application used as the codebase for the Code0 exploration exercises. Code0 explanations were treated as a starting point; source files were inspected to verify behavior and identify discrepancies. No TaskFlow application source code was changed as part of this evidence package.

## Suggested review order

1. Read the [Final Product Experience Report](final-product-experience-report.md) for the consolidated assessment.
2. Review the [E1–E5 evidence index](final-evidence-index.md) for artifacts and any evidence limitations.
3. Open the individual experiment observations and supporting evidence.
4. Review the [improvement-opportunities research](research/improvement-opportunities.md).
5. Compare the [three feature proposals](proposals/three-feature-proposals.md), then read the [Verified Source Intelligence PRD](prd/verified-source-intelligence-prd.md).

## Five Code0 experiments

| Experiment | Focus | Observation | Evidence summary |
| --- | --- | --- | --- |
| E1 — Architecture Understanding | TaskFlow purpose, stack, modules, entry points, and request flow | [E1.md](observations/E1.md) | [E1 evidence](evidence/E1-architecture/README.md) · [prompt screenshot](screenshots/E1/E1-01-prompt.png) · [response excerpt](screenshots/E1/E1-02-response.png) · [full response text](evidence/E1-architecture/code0-response.md) |
| E2 — Feature Tracing | End-to-end Create Task lifecycle | [E2.md](observations/E2.md) | [E2 evidence](evidence/E2-feature-tracing/README.md) · [prompt](screenshots/E2/E2-01-prompt.png) · [response](screenshots/E2/E2-02-response.png) |
| E3 — Authentication & Authorization | Registration, JWT, protected routes, ownership, logout | [E3.md](observations/E3.md) | [E3 evidence](evidence/E3-authentication/README.md) · [prompt](screenshots/E3/E3-01-prompt.png) · [response](screenshots/E3/E3-02-response.png) |
| E4 — Dependency Mapping | Package and module relationships, API contracts, tests | [E4.md](observations/E4.md) | [E4 evidence](evidence/E4-dependency-mapping/README.md) · [prompt](screenshots/E4/E4-01-prompt.png) · [response](screenshots/E4/E4-02-response.png) |
| E5 — Change Impact | Proposed Task Sharing and Collaboration feature | [E5.md](observations/E5.md) | [E5 evidence](evidence/E5-change-impact/README.md) · [prompt](screenshots/E5/E5-01-prompt.png) · [response](screenshots/E5/E5-02-response.png) |

Each observation distinguishes Code0 findings from independent verification, identifies friction and accuracy limits, and records product implications. E1 has an authentic prompt and response excerpt screenshot plus the complete response text. Its full response is not captured as a consecutive screenshot sequence; see the [evidence index](final-evidence-index.md). E2–E5 have the requested authentic prompt and response screenshots, which are excerpts of their longer outputs; the observations summarize the supplied complete outputs and the E3–E5 complete text was supplied as assessment attachments outside this package. `screenshots/E1/E1-02-prompt.png` is a retained duplicate; `E1-01-prompt.png` is canonical.

## Research and improvement opportunities

The [research document](research/improvement-opportunities.md) contains **15** opportunities supported by the experiments, a priority table, common pain-point themes, experiment-to-evidence links, top five priorities, and limitations. Scores are my qualitative hypotheses, not validated user or engineering research.

## Three feature proposals

The [feature proposals](proposals/three-feature-proposals.md) develop:

1. **Verified Source Intelligence** — validate citations and distinguish evidence from inference.
2. **Intelligent Security & Permission Tracing** — map identity, ownership, and access rules.
3. **Impact & Test Dependency Explorer** — map proposed changes to affected modules, contracts, and test scenarios.

The proposals recommend Verified Source Intelligence first because source grounding is foundational to trustworthy security and change-impact analysis.

## Product Requirements Document

The complete [Verified Source Intelligence PRD](prd/verified-source-intelligence-prd.md) includes objectives, proposed personas, stories, functional and non-functional requirements, workflows, acceptance criteria, technical considerations, phased milestones, risks, success-measurement hypotheses, scope, and future roadmap.

Its three Mermaid diagrams are also available as source files:

- [User flow](prd/diagrams/user-flow.mmd)
- [System interaction](prd/diagrams/system-interaction.mmd)
- [Reference error flow](prd/diagrams/reference-error-flow.mmd)

Four low-fidelity UI wireframes are included in the PRD. The proposed architecture and metrics are labeled as hypotheses; no current Code0 implementation is assumed.

## Final Product Experience Report

The [final report](final-product-experience-report.md) consolidates the assessment, the E1–E5 results, strengths and limitations, the research themes, prioritization, and the recommended roadmap.

## Evidence and screenshots

Authentic prompt and response images are stored under `screenshots/E1/` through `screenshots/E5/`. The [final evidence index](final-evidence-index.md) lists each artifact and does not claim full visual coverage where only an excerpt exists. Original E1 screenshot copies and the complete E1 response text are retained under `evidence/E1-architecture/`.

## Directory structure

```text
PM-Assessment/
├── README.md
├── final-evidence-index.md
├── final-product-experience-report.md
├── observations/
│   ├── E1.md … E5.md
├── evidence/
│   ├── E1-architecture/
│   ├── E2-feature-tracing/
│   ├── E3-authentication/
│   ├── E4-dependency-mapping/
│   └── E5-change-impact/
├── screenshots/
│   ├── E1/ … E5/
├── research/
│   └── improvement-opportunities.md
├── proposals/
│   └── three-feature-proposals.md
└── prd/
    ├── verified-source-intelligence-prd.md
    └── diagrams/
        ├── user-flow.mmd
        ├── system-interaction.mmd
        └── reference-error-flow.mmd
```
