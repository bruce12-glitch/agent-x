import { useEffect, useState, type FormEvent, type RefObject } from "react";
import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { SERVICE_TIERS } from "../data/siteContent";
import {
  CONTACT_EMAIL,
  buildCalBookingUrl,
  buildDirectMailtoUrl,
  validateScopeBrief,
  type ScopeBriefInput,
} from "../utils/workflowEngine";

interface ScopeCallDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  initialTier: string;
  initialPaymentUrl?: string;
}

export function ScopeCallDialog({
  dialogRef,
  initialTier,
  initialPaymentUrl,
}: ScopeCallDialogProps) {
  const [form, setForm] = useState<ScopeBriefInput>({
    name: "",
    email: "",
    tier: initialTier || "Tier 2: Copilot + Approvals",
    workflowSummary: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ScopeBriefInput, string>>>({});
  const [prepared, setPrepared] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      tier: initialTier || prev.tier,
    }));
    setPrepared(false);
    setErrors({});
  }, [initialTier]);

  const calUrl = buildCalBookingUrl(form);
  const mailtoUrl = buildDirectMailtoUrl(form);

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateScopeBrief(form);
    if (!result.valid) {
      setErrors(result.errors);
      setPrepared(false);
      return;
    }
    setErrors({});
    setPrepared(true);
  }

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  }

  async function handleCopyBrief() {
    const text = [
      `DeepInference Scope Brief`,
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Tier: ${form.tier}`,
      `Workflow: ${form.workflowSummary.trim()}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      setCopiedBrief(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="scope-dialog"
      aria-labelledby="scope-dialog-title"
      aria-describedby="scope-dialog-desc"
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          closeDialog();
        }
      }}
    >
      <div className="dialog__inner">
        <button
          type="button"
          className="icon-button dialog__close"
          onClick={closeDialog}
          aria-label="Close scope call dialog"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <h2 id="scope-dialog-title">Book a 20-minute scope call</h2>
        <p id="scope-dialog-desc">
          Pick a time directly on Cal.com, send an email, or add a quick note below to pre-fill your booking.
        </p>

        <div className="dialog__direct-links">
          <a
            href={calUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="button button--primary"
          >
            Open Cal.com
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>

          <button
            type="button"
            className="button button--secondary"
            onClick={handleCopyEmail}
          >
            {copiedEmail ? (
              <>
                <Check size={14} aria-hidden="true" />
                Copied {CONTACT_EMAIL}
              </>
            ) : (
              <>
                <Copy size={14} aria-hidden="true" />
                {CONTACT_EMAIL}
              </>
            )}
          </button>
        </div>

        {initialPaymentUrl && (
          <p className="dialog__payment-note">
            Fixed-scope builds are billed 50% upfront and 50% on eval sign-off via Stripe or Razorpay.
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <label htmlFor="scope-name">
              Your name
              <input
                id="scope-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Maya Lin"
                value={form.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: undefined });
                }}
              />
              {errors.name && (
                <span className="field-error" role="alert">
                  {errors.name}
                </span>
              )}
            </label>

            <label htmlFor="scope-email">
              Work email
              <input
                id="scope-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="maya@company.com"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: undefined });
                }}
              />
              {errors.email && (
                <span className="field-error" role="alert">
                  {errors.email}
                </span>
              )}
            </label>
          </div>

          <label htmlFor="scope-tier">
            Service tier
            <select
              id="scope-tier"
              name="tier"
              value={form.tier}
              onChange={(e) => setForm({ ...form, tier: e.target.value })}
            >
              {SERVICE_TIERS.map((tier) => {
                const label = `${tier.tierLabel}: ${tier.name}`;
                return (
                  <option key={tier.id} value={label}>
                    {label} ({tier.price} · {tier.timeline})
                  </option>
                );
              })}
              <option value="Custom scope">Custom scope</option>
            </select>
          </label>

          <label htmlFor="scope-workflow">
            What do you want to automate?
            <textarea
              id="scope-workflow"
              name="workflowSummary"
              rows={3}
              placeholder="Example: Search 8,000 internal PDFs in S3 with page citations, running inside our AWS account."
              value={form.workflowSummary}
              onChange={(e) => {
                setForm({ ...form, workflowSummary: e.target.value });
                if (errors.workflowSummary) {
                  setErrors({ ...errors, workflowSummary: undefined });
                }
              }}
            />
            {errors.workflowSummary && (
              <span className="field-error" role="alert">
                {errors.workflowSummary}
              </span>
            )}
          </label>

          <div className="dialog__form-actions">
            <button type="submit" className="button button--primary">
              Prepare pre-filled booking link
            </button>
          </div>
        </form>

        {prepared && (
          <div className="dialog__prepared" role="status" data-testid="scope-brief-prepared">
            <p className="dialog__prepared-title">
              Ready for {form.name.trim()}.
            </p>
            <p className="dialog__prepared-desc">
              Open Cal.com with your notes attached, send an email, or copy the brief.
            </p>
            <div className="dialog__prepared-actions">
              <a
                href={calUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="button button--primary"
              >
                Continue to Cal.com
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a href={mailtoUrl} className="button button--secondary">
                Open email
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <button
                type="button"
                className="button button--secondary"
                onClick={handleCopyBrief}
              >
                {copiedBrief ? "Copied" : "Copy brief"}
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
