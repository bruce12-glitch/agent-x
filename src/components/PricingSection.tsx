import { ArrowRight } from "lucide-react";
import { SERVICE_TIERS } from "../data/siteContent";

interface PricingSectionProps {
  onSelectTier: (tierName: string, paymentUrl: string) => void;
}

export function PricingSection({ onSelectTier }: PricingSectionProps) {
  return (
    <section
      id="pricing"
      className="section shell"
      aria-labelledby="pricing-heading"
    >
      <div className="section-head">
        <h2 id="pricing-heading">Service tiers</h2>
        <p className="section-head__lead">
          Fixed scope, clear timelines, and working code handed over to your team.
        </p>
      </div>

      <div className="tiers-grid">
        {SERVICE_TIERS.map((tier) => (
          <article
            key={tier.id}
            className={`tier-card ${tier.highlighted ? "tier-card--featured" : ""}`}
            aria-labelledby={`tier-heading-${tier.id}`}
          >
            <div className="tier-card__top">
              <span className="tier-card__meta mono">
                {tier.tierLabel} · {tier.timeline}
              </span>
              <h3 id={`tier-heading-${tier.id}`}>{tier.name}</h3>
              <strong className="tier-card__price tabular-nums">{tier.price}</strong>
            </div>

            <p className="tier-card__outcome">{tier.outcome}</p>

            <ul className="tier-card__list">
              {tier.deliverables.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <div className="tier-card__limit">
              <span className="mono">Scope limit</span>
              <p>{tier.scopeLimit}</p>
            </div>

            <button
              type="button"
              className={`button ${
                tier.highlighted ? "button--primary" : "button--secondary"
              } button--ripple-glow tier-card__btn`}
              onClick={() => onSelectTier(`${tier.tierLabel}: ${tier.name}`, tier.paymentUrl)}
            >
              {tier.ctaLabel}
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </article>
        ))}
      </div>

      <p className="pricing-footnote">
        50% upfront via Stripe or Razorpay, 50% when your evaluation suite passes. You own 100% of the repository and API keys.
      </p>
    </section>
  );
}
