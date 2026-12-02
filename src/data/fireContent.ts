export const HERO_PRESET_PROMPTS = [
  {
    id: "rag",
    label: "Contract search",
    prompt: "Can Acme cancel our MSA early during Year 1, and what notice is required?",
  },
  {
    id: "monitor",
    label: "Docs monitor",
    prompt: "Check our watched vendor API changelogs for breaking changes since yesterday",
  },
  {
    id: "approval",
    label: "Refund approval",
    prompt: "Verify the duplicate $450 charge on invoice #88421 and pause refund for approval",
  },
];

export interface UseCaseTabItem {
  id: "search" | "monitor" | "approval" | "cli";
  title: string;
  description: string;
  actionLabel: string;
}

export const USE_CASE_TABS: UseCaseTabItem[] = [
  {
    id: "search",
    title: "Agentic RAG with citations",
    description:
      "Search internal PDFs, contracts, and wikis with page-level citations and explicit abstention when evidence is missing.",
    actionLabel: "View worked example",
  },
  {
    id: "monitor",
    title: "Web & changelog monitor",
    description:
      "Track vendor docs and regulatory updates on a schedule, skip unchanged pages by hash, and extract structured diffs.",
    actionLabel: "View worked example",
  },
  {
    id: "approval",
    title: "Approval-gated copilot",
    description:
      "Check live records through read-only tools, draft an API write, and pause in Postgres until a teammate approves.",
    actionLabel: "View worked example",
  },
  {
    id: "cli",
    title: "MCP server & CLI",
    description:
      "Expose typed, schema-validated internal tools to Cursor, Claude Code, or your own FastAPI backend.",
    actionLabel: "View commands",
  },
];

export interface SdkTabItem {
  id: "python" | "node" | "curl" | "cli";
  label: string;
  filename: string;
  code: string;
  jsonOutput: string;
}

export const SDK_TABS: SdkTabItem[] = [
  {
    id: "python",
    label: "Python",
    filename: "agent_query.py",
    code: `from deepinference import AgentGraph, HybridRetriever

graph = AgentGraph(
    retriever=HybridRetriever(index="contracts_2026", rerank="bge-v2"),
    checkpoint_db="postgresql://vpc-internal/agent_state",
    step_cap=6,
)

result = graph.invoke(
    query="What is the breach liability cap in our 2026 DPA?",
    tenant_id="acme_legal",
    require_citations=True,
)`,
    jsonOutput: `{
  "status": "verified",
  "steps_used": "3/6",
  "answer": "Capped at 2x annual fees (DPA_2026.pdf, p. 9).",
  "citations": [
    { "file": "DPA_2026.pdf", "page": 9 },
    { "file": "MSA_2026.pdf", "page": 12 }
  ],
  "unsupported_claims": 0
}`,
  },
  {
    id: "node",
    label: "TypeScript",
    filename: "mcpToolServer.ts",
    code: `import { createMcpServer, withApprovalGate } from "@deepinference/mcp";
import { z } from "zod";

export const billingTools = createMcpServer({
  name: "billing-ops",
  tools: {
    issueRefund: withApprovalGate({
      input: z.object({
        invoiceId: z.string(),
        amountCents: z.number().int(),
      }),
      idempotencyKey: (args) => \`ref-\${args.invoiceId}\`,
      approverQueue: "finance-leads",
    }),
  },
});`,
    jsonOutput: `{
  "tool": "billing.issueRefund",
  "checkpoint_id": "thr_4092",
  "idempotency_key": "ref-INV-88421",
  "state": "awaiting_human_approval",
  "side_effects_executed": false,
  "expires_in_hours": 24
}`,
  },
  {
    id: "curl",
    label: "cURL",
    filename: "POST /v1/crawl/diff",
    code: `curl -X POST https://agents.your-vpc.internal/v1/crawl/diff \\
  -H "Authorization: Bearer $INTERNAL_SERVICE_TOKEN" \\
  -H "Idempotency-Key: 9b2c1a4e-8f12-4c7a-9e01-2b4d6e8f1024" \\
  -H "Content-Type: application/json" \\
  -d '{
    "urls": ["https://stripe.com/docs/upgrades"],
    "hash_skip_unchanged": true,
    "schema": "BreakingChangeV1"
  }'`,
    jsonOutput: `{
  "urls_checked": 14,
  "unchanged_skipped": 13,
  "changes_detected": 1,
  "diff": {
    "route": "/v1/payment_intents",
    "cutoff_utc": "2027-02-01T00:00:00Z",
    "archived_s3": "s3://audit/diffs/2026-12-01.json"
  }
}`,
  },
  {
    id: "cli",
    label: "CLI",
    filename: "terminal",
    code: `# Scaffold a typed LangGraph + MCP service in your repo
npx deepinference-mcp init --langgraph --postgres

# Run the regression eval suite in CI before shipping
deepinference eval run --suite ./evals/contracts.yaml

# Deploy inside your own AWS, GCP, or on-prem VPC
deepinference deploy --target vpc --zero-retention`,
    jsonOutput: `{
  "suite": "contracts.yaml",
  "checks": ["citation_grounding", "abstention", "schema_strictness"],
  "checkpoint_store": "postgres",
  "ci_gate": "PASS"
}`,
  },
];

export const HARD_PARTS_DOCS = [
  {
    id: "pdf",
    filename: "MSA_2026.pdf",
    url: "s3://legal-vault/MSA_2026.pdf",
    format: "PDF",
    chunks: "Clauses & page offsets",
    outputSnippet: '{"clause": "11.2", "notice_days": 60, "page": 14}',
  },
  {
    id: "docx",
    filename: "DPA_Annex.docx",
    url: "s3://legal-vault/DPA_Annex.docx",
    format: "DOCX",
    chunks: "Tables & exhibits",
    outputSnippet: '{"liability_cap": "2x_annual_fees", "page": 9}',
  },
  {
    id: "md",
    filename: "API_Changelog.md",
    url: "https://docs.vendor.dev/changelog.md",
    format: "MD",
    chunks: "SHA-256 hash diff",
    outputSnippet: '{"breaking": true, "cutoff": "2027-02-01"}',
  },
];

export interface ToolActionTile {
  id: string;
  label: string;
  detail: string;
  command: string;
  guardrail: string;
  onFailure: string;
}

export const TOOL_ACTION_TILES: ToolActionTile[] = [
  {
    id: "search",
    label: "Hybrid Search",
    detail: "Runs keyword (BM25) and vector (pgvector) search together, filtered by user permissions before retrieval.",
    command: "hybrid_search(tenant='acme', top_k=30)",
    guardrail: "Tenant ACL enforced · 1.5s timeout",
    onFailure: "Retries once, then returns empty context",
  },
  {
    id: "rerank",
    label: "Rerank",
    detail: "Scores candidate passages with a cross-encoder so only high-confidence excerpts reach the model.",
    command: "rerank_spans(min_score=0.72, keep=3)",
    guardrail: "Confidence floor 0.72 · max 3 spans",
    onFailure: "Abstains cleanly instead of guessing",
  },
  {
    id: "verify",
    label: "Citation Check",
    detail: "Matches every factual claim in the draft answer back to an exact document ID and page number.",
    command: "verify_citations(strict=true, unsupported=0)",
    guardrail: "Strict Pydantic schema · 0 uncited claims",
    onFailure: "Flags unverified sentence and refuses reply",
  },
  {
    id: "pause",
    label: "Approval Gate",
    detail: "Saves the full workflow state in Postgres and pauses until a teammate approves the action.",
    command: "checkpoint.pause(queue='finance-leads')",
    guardrail: "Zero external writes while paused",
    onFailure: "Expires safely after 24h with alert",
  },
  {
    id: "diff",
    label: "Page Diff",
    detail: "Compares SHA-256 hashes of watched pages so unchanged documentation never wastes model calls.",
    command: "sha256_gate(urls=14) -> 13 skipped",
    guardrail: "Deterministic hash check before LLM",
    onFailure: "Logs fetch status and retries next cycle",
  },
  {
    id: "schema",
    label: "Schema Guard",
    detail: "Validates every tool input against a strict Zod or Pydantic contract, rejecting unexpected fields.",
    command: "validate_payload(schema='RefundDraftV1')",
    guardrail: "Extra fields rejected at boundary",
    onFailure: "Returns structured validation error",
  },
  {
    id: "retry",
    label: "Idempotency",
    detail: "Attaches a unique UUIDv4 key to every write call so network retries never charge or trigger twice.",
    command: "mcp.call(key='ref-T4092-v1', retries=3)",
    guardrail: "Single-execution lock · max 3 retries",
    onFailure: "Routes unresolved call to dead-letter queue",
  },
  {
    id: "audit",
    label: "Audit Trail",
    detail: "Writes an append-only UTC record capturing who approved the step, the exact payload, and trace ID.",
    command: "audit.append(trace_id='tr_91a', actor='ops')",
    guardrail: "Append-only Postgres log · PII masked",
    onFailure: "Blocks commit if audit write fails",
  },
];

export const DELIVERY_PHASES = [
  {
    step: "01",
    title: "Scope & evaluation dataset",
    summary:
      "We map your exact workflow, permissions, and failure modes, then assemble a 50-case evaluation set from real documents or tickets.",
    output: "Written spec + eval set",
  },
  {
    step: "02",
    title: "Build & checkpoint in code",
    summary:
      "We implement the typed LangGraph workflow, hybrid retrieval or MCP tool server, Postgres checkpoints, and strict Pydantic schemas inside your repo.",
    output: "Tested Python / TypeScript",
  },
  {
    step: "03",
    title: "Cloud deploy & team handoff",
    summary:
      "We deploy inside your AWS, GCP, or on-prem cloud using your own API keys, verify CI evals pass, and walk your engineers through every runbook.",
    output: "100% code & key ownership",
  },
];

export interface CategorizedFaqGroup {
  category: string;
  items: { question: string; answer: string }[];
}

export const CATEGORIZED_FAQS: CategorizedFaqGroup[] = [
  {
    category: "Ownership & Privacy",
    items: [
      {
        question: "Who owns the code, prompts, and API keys?",
        answer:
          "You do. Everything lives in your Git repository and runs on your own OpenAI, Anthropic, Gemini, or self-hosted keys. Nothing proxies through us and there is no token markup.",
      },
      {
        question: "Where does our company data go?",
        answer:
          "It stays inside your cloud (AWS, GCP, Azure, or on-prem). We configure zero-data-retention API endpoints, enforce document permissions before search, and never store your data on our servers.",
      },
    ],
  },
  {
    category: "Reliability & Maintenance",
    items: [
      {
        question: "What happens if a workflow breaks after launch?",
        answer:
          "Every build ships with hard step caps, a dead-letter queue for failed tool calls, and a regression eval suite you can run in CI before any prompt or model change. A 30-day bug warranty is included.",
      },
      {
        question: "Why LangGraph, Pydantic AI, and MCP instead of no-code builders?",
        answer:
          "Typed Python and TypeScript give your engineers Git version control, automated tests, Postgres crash recovery, and clean handoff—without vendor lock-in or fragile drag-and-drop graphs.",
      },
    ],
  },
  {
    category: "Scope & Retainers",
    items: [
      {
        question: "Do we need an ongoing monthly retainer?",
        answer:
          "No. Every tier ends with clean documentation, runbooks, and a live handoff so your team can run it independently. An optional $2,500/mo retainer is available if you want ongoing eval tuning or new connectors later.",
      },
      {
        question: "How do scheduling and payments work?",
        answer:
          "We start with a 20-minute Cal.com call to review one workflow and agree on deliverables. Fixed-scope builds are billed 50% upfront and 50% when the evaluation suite passes, via Stripe or Razorpay.",
      },
    ],
  },
];
