import { createFileRoute } from "@tanstack/react-router";
import { Site, PageTop, ProfileLink, pageHead } from "@/components/axiom/site";
import architecture from "@/assets/neighborhood-architecture.jpg.asset.json";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About Axiom",
      "Meet Axiom Development Partners and founder Daryl James: an Atlanta development platform grounded in construction experience, stewardship, and lasting community value.",
    ),
  component: About,
});
function About() {
  return (
    <Site>
      <PageTop
        label="01 / About Axiom"
        title="A foundation for lasting value."
        description="Neighborhood reinvestment. Enduring value. An independent development platform with a practical foundation and a long-term perspective."
      />
      <section className="wrap section detail-grid">
        <aside>
          <div className="eyebrow">Our company</div>
          <ProfileLink />
        </aside>
        <div>
          <h2>Purpose shapes the possibility.</h2>
          <p className="prose">
            Axiom Development Partners, LLC is an Atlanta-based real estate development company
            focused on transforming underused properties into lasting community assets. Our mission
            is to transform vision into enduring real estate through disciplined development,
            thoughtful stewardship, and lasting value.
          </p>
          <div className="principles">
            {[
              ["Vision", "Recognize opportunity in places with untapped potential."],
              ["Stewardship", "Bring disciplined decisions and thoughtful care to every stage."],
              ["Legacy", "Pursue value that lasts for properties and the communities around them."],
            ].map(([title, text]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p className="prose">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="focus-section">
        <div className="wrap section detail-grid">
          <aside>
            <h2 className="eyebrow">Leadership</h2>
            <h3 className="mt-6">Daryl James</h3>
            <p className="eyebrow">
              Founder & Principal
              <br />
              Atlanta, Georgia
            </p>
          </aside>
          <div>
            <h2>
              Construction-informed.
              <br />
              Development-focused.
            </h2>
            <p className="prose">
              Daryl James also leads EME Construction, an Atlanta-based commercial interiors
              contractor serving education, transit, municipal, office, and institutional projects.
              His experience spans business development, estimating, scope development, budgeting,
              subcontractor coordination, and construction project management.
            </p>
            <p className="prose mt-5">
              James also participated with his family in the acquisition, renovation, and lease-up
              of a previously vacant commercial building in Grand Prairie, Texas. Axiom builds on
              this practical foundation as a dedicated development platform.
            </p>
            <img
              className="architecture-inline"
              src={architecture.url}
              alt="Architectural concept of a commercial adaptive reuse property"
            />
            <p className="image-caption">
              Architectural concept illustrating Axiom’s adaptive-reuse interests; not a completed
              Axiom project.
            </p>
          </div>
        </div>
      </section>
    </Site>
  );
}
