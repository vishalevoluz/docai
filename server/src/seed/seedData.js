export const seedDocuments = [
  {
    title: 'PRD style guide — SaaS product template',
    docType: 'PRD',
    content: `Product Requirements Documents at a SaaS company should open with a one-paragraph problem statement that names the user pain point before describing the solution. Goals should be written as measurable outcomes, not activities — "reduce signup time to under 2 minutes" rather than "improve onboarding."

Target users should be described as named personas with their job context, not generic labels like "users." Key features should be grouped by priority tier: P0 (launch blockers), P1 (fast follow), P2 (nice to have). Each feature should map back to a goal stated earlier in the document.

User stories follow the format "As a [persona], I want to [action], so that [benefit]." Acceptance criteria for each story should be testable and specific.

Success metrics should include both leading indicators (activation rate, time-to-value) and lagging indicators (retention, revenue impact). Out of scope sections exist to prevent scope creep — explicitly list adjacent features that were considered and deliberately excluded, with a one-line reason for each.`,
  },
  {
    title: 'FRD style guide — enterprise functional spec',
    docType: 'FRD',
    content: `Functional Requirements Documents should separate functional scope from technical implementation entirely — describe what the system does, never how it's built. Use cases should follow a consistent structure: actor, trigger, preconditions, main flow, alternate flows, postconditions.

Functional requirements should be numbered (FR-1, FR-2, etc.) so they can be traced to test cases and user stories later. Each requirement should be a single atomic statement — avoid combining multiple requirements with "and."

Business rules are constraints that apply across multiple functions, such as validation logic, authorization rules, or regulatory constraints — these are called out separately from individual functional requirements because they tend to apply system-wide.

Assumptions and constraints should distinguish between assumptions (things believed true but not verified) and constraints (hard limits imposed by business, legal, or technical context). Acceptance criteria close the document and should be written so QA can directly convert them into test cases.`,
  },
  {
    title: 'TRD style guide — system architecture template',
    docType: 'TRD',
    content: `Technical Requirements Documents should open with a system context diagram description — what the system talks to, not just what's inside it. Architecture sections should justify major decisions (monolith vs microservices, sync vs async) rather than just stating the chosen pattern.

Technology stack listings should include the reasoning for non-obvious choices, especially when deviating from company-standard tooling. API and integration sections should specify protocol, authentication method, rate limits, and failure handling expectations for each external dependency.

Security requirements should map to a known framework reference (e.g., OWASP Top 10 categories) rather than freeform statements, and should explicitly cover data classification, encryption at rest/in transit, and access control model.

Performance requirements need concrete numbers: expected request volume, p95/p99 latency targets, and acceptable degradation behavior under load — never vague language like "fast" or "scalable." Infrastructure and deployment sections should state environment topology (dev/staging/prod), deployment strategy (blue-green, canary, rolling), and rollback procedure.`,
  },
  {
    title: 'BRD style guide — business case template',
    docType: 'BRD',
    content: `Business Requirements Documents are written for stakeholders who may not read the PRD or TRD, so the executive summary must stand alone — state the business problem, the proposed initiative, and the expected outcome in three sentences or fewer.

Business objectives should tie directly to a company OKR or strategic pillar where possible. Stakeholder sections should list each stakeholder's role in the initiative (sponsor, approver, consulted, informed) using a RACI-style breakdown rather than just names and titles.

Business requirements describe what the business needs, not what the product does — these are higher-level than functional requirements and should be traceable down into the FRD. The ROI and business case section should include both quantifiable benefits (cost savings, revenue impact) and qualitative benefits (risk reduction, competitive positioning), with the calculation method stated, not just the final number.

Risk sections should pair every identified risk with a mitigation owner and a likelihood/impact rating. Timeline and milestones should reference key decision gates, not just delivery dates — when does the business need to make a go/no-go call.`,
  },
  {
    title: 'MoM style guide — meeting minutes template',
    docType: 'MoM',
    content: `Minutes of Meeting should be sent within 24 hours of the meeting while context is still fresh. The meeting overview states the purpose of the meeting in one sentence and references any prior meeting it follows up on.

Attendees should be listed with their role in the meeting, and absent required attendees should be noted explicitly so it's clear they need a separate follow-up. Agenda items should mirror what was actually discussed, not the planned agenda if it diverged.

Key discussions should be summarized neutrally — capture the substance of disagreement when it exists, not just the resolution, because future readers need to understand why a decision was made the way it was.

Decisions made should be written as unambiguous statements ("Team agreed to delay launch by two weeks") not as discussion summaries. Action items must each have a single named owner and a due date — shared ownership across multiple people is a common failure mode in meeting minutes and should be avoided. Next steps close the document by stating what happens before the next checkpoint.`,
  },
];
