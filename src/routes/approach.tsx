import { createFileRoute } from "@tanstack/react-router";
import { Site, PageTop, pageHead } from "@/components/axiom/site";
export const Route = createFileRoute("/approach")({
  head: () =>
    pageHead(
      "Our approach",
      "Axiom evaluates development through clear site control, demonstrated demand, financeable economics, realistic execution, and community value.",
    ),
  component: Approach,
});
function Approach() {
  return (
    <Site>
      <PageTop
        label="02 / Our approach"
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
            ].map(([title, text], i) => (
              <li key={title}>
                <div className="eyebrow text-muted-foreground">0{i + 1}</div>
                <h3 className="mt-3">{title}</h3>
                <p className="prose">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="focus-section">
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
