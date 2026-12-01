import type { WorkflowScenario } from "../utils/workflowEngine";

export const HERO_WORKFLOW_SCENARIOS: WorkflowScenario[] = [
  {
    id: "rag-citations",
    label: "Document RAG",
    triggerLabel: "POST /v1/rag/query · vendor_msa_2026.pdf",
    prompt:
      "Can Acme Cloud cancel our contract early during Year 1, and how much notice do they need?",
    stepCap: 6,
    modelRoute: "LangGraph · BGE Reranker",
    steps: [
      {
        id: "rag-1",
        stage: "1. Search",
        actor: "hybrid_search",
        durationMs: 112,
        toolCall: "search_docs(query='early termination notice', tenant='acme')",
        payload: '{"bm25": 15, "vector": 15, "matched_files": 2}',
        verification: "Filtered by tenant permissions before searching.",
        statusLabel: "Grounded",
      },
      {
        id: "rag-2",
        stage: "2. Rerank",
        actor: "rerank_spans",
        durationMs: 88,
        toolCall: "rerank(min_score=0.72, keep=3)",
        payload: '{"kept": 2, "top_score": 0.94}',
        verification: "Matched Section 11.2 (p. 14) and Exhibit B (p. 27).",
        statusLabel: "Verified",
      },
      {
        id: "rag-3",
        stage: "3. Cite",
        actor: "check_citations",
        durationMs: 240,
        toolCall: "verify_spans(schema='CitedAnswer', strict=true)",
        payload: '{"claims": 2, "unsupported": 0}',
        verification: "Every claim tied to an exact page and clause.",
        statusLabel: "Verified",
      },
    ],
    finalOutput:
      "No. Section 11.2 (p. 14) locks in the first 12 months. After Month 12, either side can cancel with 60 days written notice (Exhibit B, p. 27).",
    citations: ["MSA_2026.pdf p. 14", "Exhibit B p. 27"],
  },
  {
    id: "crawl-monitor",
    label: "Web Monitor",
    triggerLabel: "Daily 06:00 UTC · 14 vendor changelog URLs",
    prompt:
      "Check our vendor API changelogs for breaking changes since yesterday and alert engineering.",
    stepCap: 8,
    modelRoute: "Playwright · Pydantic AI",
    steps: [
      {
        id: "crawl-1",
        stage: "1. Fetch",
        actor: "fetch_diff",
        durationMs: 390,
        toolCall: "crawl_and_hash(urls=14, respect_robots=true)",
        payload: '{"unchanged": 13, "changed": 1}',
        verification: "13 pages matched yesterday's hash and spent zero tokens.",
        statusLabel: "Grounded",
      },
      {
        id: "crawl-2",
        stage: "2. Extract",
        actor: "parse_change",
        durationMs: 275,
        toolCall: "extract_json(schema='BreakingChange', extra='forbid')",
        payload: '{"cutoff": "2027-02-01", "endpoint": "/v1/payment_intents"}',
        verification: "Extracted exact cutoff date and source quote.",
        statusLabel: "Verified",
      },
      {
        id: "crawl-3",
        stage: "3. Notify",
        actor: "send_digest",
        durationMs: 74,
        toolCall: "post_slack(channel='#api-alerts', key='stripe-2026-12-01')",
        payload: '{"delivered": true, "archived": true}',
        verification: "Raw snapshot saved to S3 with idempotency key.",
        statusLabel: "Verified",
      },
    ],
    finalOutput:
      "1 breaking change found: Stripe updates PaymentIntents defaults on Feb 1, 2027. Summary and source diff posted to #api-alerts.",
    citations: ["stripe.com/docs/upgrades", "sha256:9f2a"],
  },
  {
    id: "hitl-router",
    label: "Ops Router",
    triggerLabel: "Ticket #T-4092 · Billing exception",
    prompt:
      "Customer reports a duplicate $450 charge on invoice #88421. Check billing history and prep a refund for approval.",
    stepCap: 8,
    modelRoute: "LangGraph · MCP · HITL",
    steps: [
      {
        id: "hitl-1",
        stage: "1. Lookup",
        actor: "billing_read",
        durationMs: 152,
        toolCall: "mcp.billing.list_charges(customer='cus_91a')",
        payload: '{"charges": 2, "amount": "450.00", "gap_sec": 41}',
        verification: "Confirmed two identical $450.00 charges 41 seconds apart.",
        statusLabel: "Grounded",
      },
      {
        id: "hitl-2",
        stage: "2. Draft",
        actor: "draft_refund",
        durationMs: 185,
        toolCall: "prepare_refund(invoice='88421', amount='450.00', dry_run=true)",
        payload: '{"key": "ref-T4092-v1", "executed": false}',
        verification: "Payload validated; write blocked until human sign-off.",
        statusLabel: "Awaiting approval",
      },
      {
        id: "hitl-3",
        stage: "3. Pause",
        actor: "approval_gate",
        durationMs: 38,
        toolCall: "langgraph.interrupt(queue='finance-approvals', ttl_h=24)",
        payload: '{"thread": "thr_4092", "status": "waiting_human"}',
        verification: "State saved in Postgres. Waiting on finance approval.",
        statusLabel: "Awaiting approval",
      },
    ],
    finalOutput:
      "Paused before refunding. Duplicate $450.00 charge verified on invoice #88421. Ready to issue refund and reply once Finance clicks Approve.",
    citations: ["Invoice #88421", "Checkpoint thr_4092"],
  },
];

export interface ArchitectureNode {
  id: string;
  label: string;
  tech: string;
  contract: string;
  fallback: string;
}

export interface WalkthroughFrame {
  timecode: string;
  stepTitle: string;
  inputExcerpt: string;
  toolTrace: string;
  outputExcerpt: string;
}

export interface SelectedWorkSystem {
  index: string;
  slug: string;
  title: string;
  shortDesc: string;
  summary: string;
  repoUrl: string;
  stackTags: string[];
  nodes: ArchitectureNode[];
  walkthrough: WalkthroughFrame[];
}

export const SELECTED_WORK_SYSTEMS: SelectedWorkSystem[] = [
  {
    index: "01",
    slug: "agentic-rag-citations",
    title: "Cited Document Search",
    shortDesc: "Hybrid search over private PDFs with page-level citations and 'I don't know' fallbacks.",
    summary:
      "Combines keyword and vector search with cross-encoder reranking. Every claim maps to a real page and clause, and weak matches abstain instead of guessing.",
    repoUrl: "https://github.com/bruce12-glitch/DeepInference.ai",
    stackTags: ["LangGraph", "Pydantic AI", "pgvector + BM25", "FastAPI"],
    nodes: [
      {
        id: "ingest",
        label: "Permission filter",
        tech: "FastAPI + ACL",
        contract: "Checks user and tenant document permissions before querying any index.",
        fallback: "Returns 403 on unscoped requests so documents never cross tenants.",
      },
      {
        id: "hybrid",
        label: "Hybrid search",
        tech: "BM25 + Vectors",
        contract: "Runs exact keyword search alongside semantic search and merges results with RRF.",
        fallback: "Falls back to BM25 keyword search if the embedding call times out.",
      },
      {
        id: "rerank",
        label: "Reranker",
        tech: "BGE / Cohere",
        contract: "Narrows the top 30 chunks to the best 3–4 spans above a 0.72 confidence floor.",
        fallback: "Stops and replies 'insufficient evidence' when nothing clears the floor.",
      },
      {
        id: "verify",
        label: "Citation check",
        tech: "Pydantic schema",
        contract: "Forces every answer sentence to reference a document ID and page number.",
        fallback: "Drops unsupported sentences before the response leaves the API.",
      },
    ],
    walkthrough: [
      {
        timecode: "Step 1",
        stepTitle: "Scope permissions",
        inputExcerpt:
          'Question: "What is the data breach liability cap in our 2026 DPA?" (tenant: acme_legal)',
        toolTrace: 'acl.resolve("acme_legal") -> collections=["dpa_2026", "msa_2026"] (11 ms)',
        outputExcerpt: "Query locked to 2 authorized collections. Step 1 of 6.",
      },
      {
        timecode: "Step 2",
        stepTitle: "Retrieve & rerank",
        inputExcerpt:
          "Keyword + vector lookup across 4,820 indexed chunks, followed by cross-encoder scoring.",
        toolTrace:
          'rerank(min_score=0.72) -> kept 2 spans: DPA_2026.pdf p.9 (0.95), MSA_2026.pdf p.12 (0.81)',
        outputExcerpt: "2 high-confidence spans selected with exact character offsets.",
      },
      {
        timecode: "Step 3",
        stepTitle: "Verify & answer",
        inputExcerpt:
          "Answer generated against a strict Pydantic schema requiring source span IDs.",
        toolTrace: "verify_claims(claims=2, matched=2, unsupported=0) -> PASS (482 ms total)",
        outputExcerpt:
          "Data breach liability is capped at 2× annual fees (DPA_2026.pdf, p. 9), overriding the general 1× cap (MSA_2026.pdf, p. 12).",
      },
    ],
  },
  {
    index: "02",
    slug: "research-web-crawl-agent",
    title: "Web & Changelog Monitor",
    shortDesc: "Scheduled crawl agent that tracks doc updates and sends structured diffs.",
    summary:
      "Monitors regulatory bulletins and vendor API docs on a schedule. Uses SHA-256 hashing so unchanged pages spend zero model tokens, and validates every diff against a schema.",
    repoUrl: "https://github.com/bruce12-glitch/DeepInference.ai",
    stackTags: ["Playwright", "MCP", "Pydantic AI", "S3 Audit"],
    nodes: [
      {
        id: "scheduler",
        label: "Rate-limited queue",
        tech: "Per-host limits",
        contract: "Respects robots.txt, crawl delays, and concurrency caps per domain.",
        fallback: "Skips disallowed paths and retries 429/503 errors with backoff.",
      },
      {
        id: "fetch",
        label: "Fetch & hash diff",
        tech: "Playwright + SHA-256",
        contract: "Strips navigation chrome, converts to clean Markdown, and compares hashes.",
        fallback: "Exits early when content is unchanged—zero LLM tokens spent.",
      },
      {
        id: "extract",
        label: "Structured extract",
        tech: "Pydantic AI",
        contract: "Pulls only the changed dates, endpoints, and verbatim quotes into typed JSON.",
        fallback: "Retries once on schema mismatch, then sends raw diff to a review queue.",
      },
      {
        id: "audit",
        label: "Archive & alert",
        tech: "S3 + Webhook",
        contract: "Stores the raw snapshot before sending a deduplicated Slack or email alert.",
        fallback: "Uses (url, hash) keys so duplicate alerts are never sent twice.",
      },
    ],
    walkthrough: [
      {
        timecode: "Step 1",
        stepTitle: "Hash check",
        inputExcerpt: "Scheduled 06:00 UTC scan across 14 regulatory and vendor changelog URLs.",
        toolTrace:
          "hash_gate(urls=14) -> 13 unchanged (0 tokens) | 1 changed: stripe.com/docs/upgrades",
        outputExcerpt: "Isolated 1 real update and skipped 13 unchanged pages.",
      },
      {
        timecode: "Step 2",
        stepTitle: "Extract diff",
        inputExcerpt: "420-token Markdown diff sent to the BreakingChange schema extractor.",
        toolTrace:
          'extract(schema="BreakingChange") -> cutoff="2027-02-01", endpoint="/v1/payment_intents"',
        outputExcerpt: "Breaking change parsed and matched against the source paragraph.",
      },
      {
        timecode: "Step 3",
        stepTitle: "Send alert",
        inputExcerpt: "Archive raw diff in S3 and post summary to engineering.",
        toolTrace: 'webhook.post(key="stripe-2026-12-01-a4c9") -> 200 OK',
        outputExcerpt:
          "Breaking change alert sent to #api-alerts with effective date (Feb 1, 2027) and archived link.",
      },
    ],
  },
  {
    index: "03",
    slug: "multi-agent-hitl-workflow",
    title: "Support & Refund Router",
    shortDesc: "Multi-agent ticket triage that pauses for human sign-off before touching live APIs.",
    summary:
      "Classifies inbound ops tickets, checks billing records through read-only MCP tools, drafts the refund or CRM change, and pauses at a durable Postgres checkpoint until a person approves.",
    repoUrl: "https://github.com/bruce12-glitch/DeepInference.ai",
    stackTags: ["LangGraph", "Postgres Checkpoints", "MCP", "FastAPI"],
    nodes: [
      {
        id: "triage",
        label: "Ticket router",
        tech: "Typed classifier",
        contract: "Routes incoming tickets to billing, account access, or human escalation.",
        fallback: "Low-confidence tickets go straight to a person with zero tool calls.",
      },
      {
        id: "policy",
        label: "Read-only lookup",
        tech: "MCP tools",
        contract: "Pulls invoice history, refund policy rules, and past ticket notes.",
        fallback: "Trips a circuit breaker on API timeouts and pauses cleanly.",
      },
      {
        id: "hitl",
        label: "Approval gate",
        tech: "LangGraph interrupt",
        contract: "Saves the proposed API write in Postgres and waits for a human click.",
        fallback: "Unapproved drafts expire after 24 hours with zero side effects.",
      },
      {
        id: "execute",
        label: "Safe execution",
        tech: "Idempotent API",
        contract: "Runs the approved write with a UUIDv4 idempotency key and logs who approved it.",
        fallback: "Failed writes go to a dead-letter queue for manual replay.",
      },
    ],
    walkthrough: [
      {
        timecode: "Step 1",
        stepTitle: "Verify ledger",
        inputExcerpt:
          'Ticket #T-4092: "We were charged $450 twice on invoice #88421 after adding seats."',
        toolTrace:
          'mcp.billing.list_charges("cus_91a") -> 2 identical $450.00 charges 41s apart',
        outputExcerpt: "Duplicate charge confirmed via read-only lookup. Step 2 of 8.",
      },
      {
        timecode: "Step 2",
        stepTitle: "Pause for approval",
        inputExcerpt: "Drafts a $450.00 refund payload and pauses before calling the billing API.",
        toolTrace:
          'langgraph.interrupt(action="POST /refunds", amount="450.00", key="ref-T4092-v1")',
        outputExcerpt: "Saved in Postgres. Finance lead receives a one-click Approve / Reject diff.",
      },
      {
        timecode: "Step 3",
        stepTitle: "Execute & log",
        inputExcerpt: "Finance lead approves checkpoint thr_4092.",
        toolTrace:
          'mcp.billing.create_refund(key="ref-T4092-v1") -> 200 OK | audit.write(actor="ops_lead")',
        outputExcerpt:
          "Refund of $450.00 issued (ref_9021a). Customer reply sent with receipt and full audit entry.",
      },
    ],
  },
];

export interface ServiceTier {
  id: string;
  tierLabel: string;
  name: string;
  price: string;
  timeline: string;
  outcome: string;
  deliverables: string[];
  scopeLimit: string;
  highlighted?: boolean;
  ctaLabel: string;
  paymentUrl: string;
}

export const SERVICE_TIERS: ServiceTier[] = [
  {
    id: "tier-1",
    tierLabel: "Tier 1",
    name: "Agentic RAG Core",
    price: "$4,500",
    timeline: "2 weeks",
    outcome:
      "Search internal PDFs, wikis, or databases with exact page citations and clear abstention when evidence is missing.",
    deliverables: [
      "Up to 2 data connectors (S3, Notion, Confluence, or Postgres)",
      "Hybrid keyword + vector search with cross-encoder reranking",
      "Page-level citation schema and 50-case CI eval suite",
      "Containerized FastAPI service deployed in your cloud",
    ],
    scopeLimit: "Read-only knowledge search over one domain; no write actions.",
    ctaLabel: "Book a Scope Call",
    paymentUrl: "https://buy.stripe.com/test_deepinference_tier1",
  },
  {
    id: "tier-2",
    tierLabel: "Tier 2",
    name: "Copilot + Approvals",
    price: "$9,500",
    timeline: "4 weeks",
    outcome:
      "An internal copilot that reads live systems, drafts actions, and pauses for human approval before making changes.",
    deliverables: [
      "Everything in Tier 1 plus an MCP server for up to 5 tools",
      "LangGraph workflow with Postgres checkpointing",
      "Human approval gate before every external write",
      "Step caps, idempotency keys, and full trace logs",
    ],
    scopeLimit: "Up to 5 API integrations; human sign-off required before writes.",
    highlighted: true,
    ctaLabel: "Book a Scope Call",
    paymentUrl: "https://buy.stripe.com/test_deepinference_tier2",
  },
  {
    id: "tier-3",
    tierLabel: "Tier 3",
    name: "Multi-Agent System",
    price: "$18,000+",
    timeline: "6–8 weeks",
    outcome:
      "Background multi-agent workflows running on queues or schedules inside your own AWS, GCP, or on-prem VPC.",
    deliverables: [
      "Supervisor/worker LangGraph topology across async queues",
      "Private VPC deployment (Docker, Kubernetes, or vLLM)",
      "Automated CI regression evals and model-swap benchmarks",
      "Circuit breakers, dead-letter replay, and team handoff",
    ],
    scopeLimit: "Scoped per workflow topology. Optional $2,500/mo maintenance retainer.",
    ctaLabel: "Book a Scope Call",
    paymentUrl: "https://buy.stripe.com/test_deepinference_tier3",
  },
];

export interface StackSpecRow {
  layer: string;
  technologies: string;
  whatItHandles: string;
}

export const ENGINEERING_STACK_SPECS: StackSpecRow[] = [
  {
    layer: "Orchestration",
    technologies: "LangGraph, Pydantic AI",
    whatItHandles:
      "Typed state graphs with Postgres checkpoints so workflows resume cleanly after crashes instead of breaking mid-chain.",
  },
  {
    layer: "Connectivity",
    technologies: "MCP, FastAPI",
    whatItHandles:
      "Versioned tool servers with strict input schemas, timeouts, retries, and idempotency keys on every write.",
  },
  {
    layer: "Retrieval",
    technologies: "Hybrid Search + Reranking",
    whatItHandles:
      "Keyword and vector search filtered by document permissions, reranked so weak matches abstain instead of hallucinating.",
  },
  {
    layer: "Reliability",
    technologies: "Step Caps, Evals, HITL",
    whatItHandles:
      "Hard step and token limits, automated regression tests in CI, and human approval pauses before live API mutations.",
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const SCOPE_FAQS: FaqItem[] = [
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
  {
    question: "What happens if a workflow breaks after launch?",
    answer:
      "Every build ships with hard step caps, a dead-letter queue for failed tool calls, and a regression eval suite you can run before any prompt or model update. A 30-day bug warranty is included.",
  },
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
];
