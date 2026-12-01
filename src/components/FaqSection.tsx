import { ChevronDown } from "lucide-react";
import { SCOPE_FAQS } from "../data/siteContent";

export function FaqSection() {
  return (
    <section
      id="faq"
      className="section shell faq-layout"
      aria-labelledby="faq-heading"
    >
      <div className="faq-intro">
        <h2 id="faq-heading">Common questions</h2>
        <p className="section-head__lead">
          Plain answers on code ownership, data privacy, maintenance, and billing.
        </p>
      </div>

      <div className="faq-list">
        {SCOPE_FAQS.map((item, idx) => (
          <details className="faq" key={item.question} open={idx === 0}>
            <summary>
              <span>{item.question}</span>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
