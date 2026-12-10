export const proposal = {
  id: 'multi-agent-intelligence',
  title: 'NEXA Multi-Agent Intelligence',
  status: 'Proposed research and development initiative',
  summary: 'A proposed way to coordinate specialist AI agents on software work that needs independent review, reproducible evidence, and human control.'
};

export const diagram = [
  ['Request and scope', 'A person sets the objective, permitted resources, acceptance criteria and budget.'],
  ['Orchestrator', 'Builds the task graph, checks permissions and queues jobs as dependencies clear.'],
  ['Specialist agents', 'Scoped workers retrieve evidence, prepare changes and run approved checks.'],
  ['Review and approval', 'An independent reviewer checks the evidence. A human approves sensitive actions.']
];

export const agents = [
  ['Orchestrator Agent', 'Breaks a request into tasks, assigns each to an eligible role and tracks dependencies, deadlines and budget. It escalates blocked work and records the reason.'],
  ['Research Agent', 'Finds relevant material in approved sources and records the citations, versions and gaps that inform the plan.'],
  ['Engineering Agent', 'Prepares an isolated change and documents its assumptions, implementation choices and handoff.'],
  ['Security Agent', 'Reviews the proposed change for data exposure, weak access controls and unsafe dependencies. It documents remediation and can request a hold.'],
  ['QA Agent', 'Runs authorised tests against the acceptance criteria and records failures with reproducible fixtures.'],
  ['Data Agent', 'Defines data contracts, selects approved datasets and prepares synthetic or redacted fixtures for testing.'],
  ['Reviewer Agent', 'Independently compares the proposed result with the evidence and acceptance criteria. It requests revisions or escalates unresolved disagreements.']
];

export const controls = [
  ['Task decomposition and routing', 'The orchestrator models dependencies explicitly, assigns work by role and available tools, and queues independent jobs in parallel. It routes a task only when its prerequisites and scope are clear.'],
  ['Structured handoffs and shared history', 'Agents exchange validated records with task and attempt IDs, the requested action, evidence and artifact references, and a disposition. PostgreSQL stores task state and transitions. Versioned artifacts let reviewers trace findings back to the input and attempt.'],
  ['Independent review and disagreement', 'The reviewer receives the brief and evidence separately from the author’s conclusions. Conflicting findings are recorded with their basis. The orchestrator requests a targeted recheck or escalates an unresolved decision to a human.'],
  ['Permissions and human approval', 'Role-based permissions and per-task tool allowlists determine which resources a worker can access. High-impact actions such as merging, deploying or accessing restricted data pause for explicit human approval tied to the specific action and artifact version. Workers use isolated execution and narrowly scoped credentials.'],
  ['Timeouts, retries and recovery', 'Each job has a deadline and a bounded retry policy. Workers checkpoint completed steps, use idempotency keys for retryable actions and resume from recorded state. Tasks that cannot recover are paused for review with prior attempts preserved.'],
  ['Audit and cost monitoring', 'Record task transitions, tool calls, approval decisions, model usage and cost by run and role. Traces correlate attempts across the API, queue and workers. Redact sensitive fields and enforce spending ceilings before dispatch.'],
  ['Data privacy', 'The proposed workflow limits data to what each task needs. Use synthetic or redacted fixtures where possible. Before any live use, define what may be sent to hosted model providers, who may access artifacts and logs, and how long records are retained.']
];

export const stack = [
  ['Review console', 'React / Next.js', 'Task intake, progress, evidence review and human approvals.'],
  ['Control plane', 'Node.js / TypeScript', 'Workflow API, custom orchestration and role-based policy checks.'],
  ['Model access', 'Hosted pretrained AI model APIs', 'Model calls through a controlled interface with usage and budget attribution.'],
  ['State and execution', 'PostgreSQL and a background job queue', 'Workflow state, execution history, job dispatch, and retry scheduling.'],
  ['Knowledge access', 'Retrieval and knowledge layer', 'Search approved, versioned references within the task’s permissions.'],
  ['Observability', 'Logging, tracing and cost monitoring', 'Correlate requests, task attempts, approvals and costs across components.']
];

export const scenario = [
  'The Orchestrator Agent defines an authorised internal audit-log export task. Only designated administrators may export records, and sensitive fields must be omitted.',
  'The Research Agent checks the approved access policy. The Data Agent drafts the export schema and provides synthetic audit records for testing.',
  'The Engineering Agent prepares the export change in an isolated branch. The Security Agent reviews role enforcement and redaction while the QA Agent tests permitted and denied access using fixtures.',
  'If QA finds a field the Security Agent expected to be excluded, the Reviewer Agent compares the export with the approved schema and sends the discrepancy back for correction and re-test.',
  'The final review bundle contains the proposed change, test evidence and outstanding decisions. A human decides whether to approve the exact change for merge.'
];
