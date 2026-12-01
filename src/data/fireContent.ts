export const HERO_PRESET_PROMPTS = [
  {
    id: "rag",
    label: "Contract RAG",
    prompt: "Can Acme cancel our MSA contract early during Year 1, and what notice applies?",
  },
  {
    id: "monitor",
    label: "Changelog Diff",
    prompt: "Monitor 14 vendor API changelogs and extract breaking changes since yesterday",
  },
  {
    id: "approval",
    label: "Refund Gate",
    prompt: "Check duplicate $450 charge on invoice #88421 and pause refund for approval",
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
    title: "Cited document search",
    description:
      "Query private PDFs, wikis, and clauses with page-level citations and strict abstention.",
    actionLabel: "Inspect RAG",
  },
  {
    id: "monitor",
    title: "Web & changelog monitor",
    description:
      "Track vendor docs and regulatory pages on a schedule and extract structured diffs.",
    actionLabel: "Inspect monitor",
  },
  {
    id: "approval",
    title: "Approval-gated router",
    description:
      "Triage billing or ops tickets, draft API writes, and pause in Postgres for human sign-off.",
    actionLabel: "Inspect workflow",
  },
  {
    id: "cli",
    title: "Ship with MCP & CLI",
    description:
      "Connect typed tool servers directly to Cursor, Claude Code, or your internal FastAPI apps.",
    actionLabel: "Inspect MCP",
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
  "latency_ms": 440,
  "answer": "Capped at 2x annual fees (DPA_2026.pdf, p. 9).",
  "citations": [
    { "file": "DPA_2026.pdf", "page": 9, "score": 0.95 },
    { "file": "MSA_2026.pdf", "page": 12, "score": 0.81 }
  ]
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
  "urls_scanned": 14,
  "unchanged_zero_tokens": 13,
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
    code: `# Scaffold typed LangGraph + MCP server in your repo
npx deepinference-mcp init --langgraph --postgres

# Run deterministic 50-case citation regression suite
deepinference eval run --suite ./evals/contracts.yaml --fail-under 0.94

# Deploy container directly into your AWS or GCP VPC
deepinference deploy --target vpc --zero-retention`,
    jsonOutput: `{
  "suite": "contracts.yaml",
  "cases_passed": "49/50",
  "citation_precision": 0.98,
  "abstention_accuracy": 1.0,
  "p95_latency_ms": 482,
  "ci_gate": "PASS"
}`,
  },
];

export const RETRIEVAL_BENCHMARKS = [
  { name: "Hybrid + Rerank (DeepInference)", score: 96, highlight: true },
  { name: "Dense Vector Only", score: 78, highlight: false },
  { name: "BM25 Keyword Only", score: 71, highlight: false },
];

export const LIVE_ENDPOINT_LATENCIES = [
  { route: "/v1/rag/query", retrieveMs: "112 ms", verifyMs: "240 ms" },
  { route: "/v1/crawl/diff", retrieveMs: "184 ms", verifyMs: "198 ms" },
  { route: "/v1/mcp/refund", retrieveMs: "152 ms", verifyMs: "38 ms" },
  { route: "/v1/eval/suite", retrieveMs: "96 ms", verifyMs: "164 ms" },
  { route: "/v1/acl/scope", retrieveMs: "11 ms", verifyMs: "14 ms" },
];

export const HARD_PARTS_DOCS = [
  {
    id: "pdf",
    filename: "MSA_2026.pdf",
    url: "s3://legal-vault/MSA_2026.pdf",
    format: "PDF",
    chunks: "42 clauses · 27 pages",
    outputSnippet: '{"clause": "11.2", "notice_days": 60, "page": 14}',
  },
  {
    id: "docx",
    filename: "DPA_Annex.docx",
    url: "s3://legal-vault/DPA_Annex.docx",
    format: "DOCX",
    chunks: "19 tables · 11 pages",
    outputSnippet: '{"liability_cap": "2x_annual_fees", "page": 9}',
  },
  {
    id: "md",
    filename: "API_Changelog.md",
    url: "https://docs.vendor.dev/changelog.md",
    format: "MD",
    chunks: "SHA-256 diff · 420 tokens",
    outputSnippet: '{"breaking": true, "cutoff": "2027-02-01"}',
  },
];

export interface ToolActionTile {
  id: string;
  label: string;
  detail: string;
  command: string;
}

export const TOOL_ACTION_TILES: ToolActionTile[] = [
  {
    id: "search",
    label: "Search",
    detail: "Combine BM25 keyword lookup and pgvector similarity filtered by tenant ACLs.",
    command: "hybrid_search(tenant='acme', top_k=30)",
  },
  {
    id: "rerank",
    label: "Rerank",
    detail: "Score candidate spans with a cross-encoder and drop anything below the 0.72 floor.",
    command: "rerank_spans(min_score=0.72, keep=3)",
  },
  {
    id: "verify",
    label: "Verify",
    detail: "Check every generated claim against source page offsets via strict Pydantic schemas.",
    command: "verify_citations(strict=true, unsupported=0)",
  },
  {
    id: "pause",
    label: "Pause",
    detail: "Persist full graph state in Postgres and wait for human approval before writes.",
    command: "langgraph.interrupt(queue='finance-approvals')",
  },
  {
    id: "diff",
    label: "Hash diff",
    detail: "Compare SHA-256 page digests so unchanged docs spend zero LLM tokens.",
    command: "sha256_gate(urls=14) -> 13 skipped",
  },
  {
    id: "schema",
    label: "Schema",
    detail: "Validate every tool input and output with extra='forbid' before hitting live APIs.",
    command: "validate_payload(schema='RefundDraftV1')",
  },
  {
    id: "retry",
    label: "Idempotent",
    detail: "Attach UUIDv4 idempotency keys and exponential backoff to every external mutation.",
    command: "mcp.call(key='ref-T4092-v1', retries=3)",
  },
  {
    id: "audit",
    label: "Audit log",
    detail: "Write immutable UTC trace records capturing actor, diff, and tool latency.",
    command: "audit.append(trace_id='tr_91a', actor='ops')",
  },
];

export const REPO_MODULES = [
  {
    name: "hybrid-rerank-rag",
    summary: "BM25 + pgvector retrieval with strict page-level citation validation",
    tag: "Python · FastAPI",
  },
  {
    name: "langgraph-hitl-checkpoint",
    summary: "Postgres-backed interrupt and resume workflow for approval-gated API writes",
    tag: "LangGraph · Postgres",
  },
  {
    name: "mcp-idempotent-tools",
    summary: "Typed MCP server templates with UUIDv4 idempotency and dead-letter replay",
    tag: "TypeScript · MCP",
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
          "It stays inside your cloud (AWS, GCP, Azure, or on-prem). We configure zero-data-retention API endpoints, filter document permissions before search, and never store your data on our servers.",
      },
    ],
  },
  {
    category: "Architecture & Reliability",
    items: [
      {
        question: "What happens if a workflow breaks after launch?",
        answer:
          "Every build ships with hard step caps, a dead-letter queue for failed tool calls, and a regression eval suite you can run before any prompt or model update. A 30-day bug warranty is included.",
      },
      {
        question: "Why LangGraph, Pydantic AI, and MCP instead of no-code builders?",
        answer:
          "Typed Python and TypeScript give you version control, deterministic CI tests, Postgres crash recovery, and clean code handoff—without vendor lock-in or opaque workflow nodes.",
      },
    ],
  },
  {
    category: "Pricing & Retainers",
    items: [
      {
        question: "Do we need an ongoing monthly retainer?",
        answer:
          "No. Every tier ends with clean docs, runbooks, and a live handoff so your engineers can own it. If you want ongoing eval tuning or new tool integrations later, we offer an optional $2,500/mo retainer.",
      },
      {
        question: "How do scheduling and payments work?",
        answer:
          "Start with a 20-minute Cal.com call to review one workflow and confirm scope. Fixed-scope builds are billed 50% upfront and 50% when the agreed eval suite passes via Stripe or Razorpay.",
      },
    ],
  },
];
