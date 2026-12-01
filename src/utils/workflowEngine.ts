export interface WorkflowStep {
  id: string;
  stage: string;
  actor: string;
  durationMs: number;
  toolCall: string;
  payload: string;
  verification: string;
  statusLabel: "Verified" | "Awaiting approval" | "Grounded";
}

export interface WorkflowScenario {
  id: string;
  label: string;
  triggerLabel: string;
  prompt: string;
  stepCap: number;
  modelRoute: string;
  steps: WorkflowStep[];
  finalOutput: string;
  citations: string[];
}

export interface ScopeBriefInput {
  name: string;
  email: string;
  tier: string;
  workflowSummary: string;
}

export interface ScopeBriefValidation {
  valid: boolean;
  errors: Partial<Record<keyof ScopeBriefInput, string>>;
}

export const CAL_BOOKING_BASE_URL = "https://cal.com/deepinference/20min-scope";
export const CONTACT_EMAIL = "iambruce0012@gmail.com";

/**
 * Advances a deterministic workflow trace index, clamping safely within bounds.
 */
export function advanceWorkflowStep(
  currentStepIndex: number,
  totalSteps: number,
): { nextIndex: number; completed: boolean } {
  if (totalSteps <= 0) {
    return { nextIndex: 0, completed: true };
  }
  const safeCurrent = Math.max(0, Math.min(totalSteps - 1, Math.floor(currentStepIndex)));
  if (safeCurrent >= totalSteps - 1) {
    return { nextIndex: totalSteps - 1, completed: true };
  }
  return { nextIndex: safeCurrent + 1, completed: false };
}

/**
 * Computes exact integer step-budget ratio and elapsed trace latency up to the active step.
 */
export function computeTraceStats(
  steps: WorkflowStep[],
  activeIndex: number,
  stepCap: number,
): {
  completedSteps: number;
  stepCap: number;
  totalElapsedMs: number;
  budgetPct: number;
} {
  if (steps.length === 0) {
    return { completedSteps: 0, stepCap: Math.max(1, stepCap), totalElapsedMs: 0, budgetPct: 0 };
  }
  const safeCap = Math.max(1, stepCap);
  const clampedIndex = Math.max(0, Math.min(steps.length - 1, activeIndex));
  const completedSteps = clampedIndex + 1;
  let totalElapsedMs = 0;
  for (let i = 0; i <= clampedIndex; i++) {
    totalElapsedMs += Math.max(0, steps[i].durationMs);
  }
  const budgetPct = Math.min(100, Math.round((completedSteps / safeCap) * 100));
  return { completedSteps, stepCap: safeCap, totalElapsedMs, budgetPct };
}

/**
 * Strictly validates the zero-backend Scope Call brief before generating Cal.com or mailto links.
 */
export function validateScopeBrief(input: ScopeBriefInput): ScopeBriefValidation {
  const errors: Partial<Record<keyof ScopeBriefInput, string>> = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedWorkflow = input.workflowSummary.trim();

  if (trimmedName.length < 2) {
    errors.name = "Enter your name so we know who is joining the scope call.";
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedEmail)) {
    errors.email = "Enter a valid work email address.";
  }

  if (trimmedWorkflow.length < 12) {
    errors.workflowSummary =
      "Describe the workflow, data source, or action boundary in at least 12 characters.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Builds a pre-filled Cal.com scheduling URL with clean query parameters (zero-backend).
 */
export function buildCalBookingUrl(input: Partial<ScopeBriefInput>): string {
  const params = new URLSearchParams();
  const name = input.name?.trim();
  const email = input.email?.trim();
  const tier = input.tier?.trim();
  const workflow = input.workflowSummary?.trim();

  if (name) params.set("name", name);
  if (email) params.set("email", email);

  const notesParts: string[] = [];
  if (tier) notesParts.push(`Tier: ${tier}`);
  if (workflow) notesParts.push(`Workflow: ${workflow}`);
  if (notesParts.length > 0) {
    params.set("notes", notesParts.join(" | "));
  }

  const query = params.toString();
  return query ? `${CAL_BOOKING_BASE_URL}?${query}` : CAL_BOOKING_BASE_URL;
}

/**
 * Builds a structured mailto URI for direct email handoff without any server backend.
 */
export function buildDirectMailtoUrl(input: Partial<ScopeBriefInput>): string {
  const tier = input.tier?.trim() || "Production Agent Scope";
  const subject = `[DeepInference] Scope Call — ${tier}`;
  const bodyLines = [
    `Name: ${input.name?.trim() || "(add your name)"}`,
    `Work email: ${input.email?.trim() || "(add your email)"}`,
    `Selected tier: ${tier}`,
    "",
    "Workflow & stack notes:",
    input.workflowSummary?.trim() || "(describe your data sources, tool actions, and VPC constraints)",
  ];
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join("\n"))}`;
}
