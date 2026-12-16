import { createFileRoute } from "@tanstack/react-router";
import { Site, PageTop, pageHead } from "@/components/axiom/site";
export const Route = createFileRoute("/approach")({
  head: () =>
    pageHead(
      "/approach",
      "Our approach",
      "Axiom evaluates development through clear site control, demonstrated demand, financeable economics, realistic execution, and community value.",
    ),
  component: Approach,
});
function Approach() {
  return (
    <Site>
      <PageTop
        label="Our approach"
        title="Disciplined thinking. Enduring outcomes."
        description="We pursue projects where market fundamentals and neighborhood benefit reinforce one another. Every opportunity begins with a clear-eyed view of what is possible."
      />
      <section className="wrap section detail-grid">
        <aside>
          <div className="eyebrow">Our evaluation lens</div>
        </aside>
        <div>
          <h2>Potential is only the beginning.</h2>
          <ul className="detail-list">
            {[
              ["Clear site control", "A credible path to acquiring or controlling the property."],
              [
                "Demonstrated demand",
                "Development interests grounded in verified local market needs.",
              ],
              [
                "Financeable economics",
                "A thoughtful understanding of costs, capital, and stabilization.",
              ],
              [
                "Realistic execution",
                "A delivery path informed by practical construction experience.",
              ],
              [
                "Community value",
                "Neighborhood benefit considered alongside lasting real estate value.",
              ],
            ].map(([title, text]) => (
              <li key={title}>
                <h3>{title}</h3>
                <p className="prose">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="focus-section">
        <div className="wrap section detail-grid">
          <div className="eyebrow">What happens next</div>
          <div>
            <h2 id="next-steps">What happens after an introduction</h2>
            <ol className="detail-list" aria-labelledby="next-steps">
              {[
                [
                  "Start with a conversation",
                  "Understand the property, its current use, ownership goals and reason for exploring a new development approach.",
                ],
                [
                  "Complete an initial screen",
                  "Consider location, market demand, property conditions, potential costs, financing constraints and strategic fit.",
                ],
                [
                  "Define further diligence",
                  "Where appropriate, identify what information, professional input, capital discussions and feasibility work would be needed to go deeper.",
                ],
                [
                  "Determine a responsible next step",
                  "Advance the evaluation, request more information, scope a defined next phase or decline if the fundamentals do not support the opportunity.",
                ],
              ].map(([title, text], i) => (
                <li className="step" key={title}>
                  <span className="step-number" aria-hidden="true">
                    0{i + 1}
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p className="prose">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="prose">
              Axiom approaches opportunities with the understanding that a promising concept is not
              the same as a financeable development. Initial discussions and preliminary reviews do
              not constitute a commitment to acquire, fund or execute a project.
            </p>
          </div>
        </div>
      </section>
      <section>
        <div className="wrap section detail-grid">
          <div className="eyebrow">What we bring</div>
          <div>
            <h2>
              Practical experience.
              <br />A long-term mindset.
            </h2>
            <ul className="detail-list">
              {[
                "Construction-informed cost analysis",
                "Disciplined predevelopment diligence",
                "Delivery coordination",
                "Long-term stewardship",
              ].map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </Site>
  );
}
