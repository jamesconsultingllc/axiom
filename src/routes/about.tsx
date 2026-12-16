import { createFileRoute } from "@tanstack/react-router";
import {
  EmeName,
  LinkedInLink,
  PageTop,
  ProfileLink,
  Site,
  pageHead,
} from "@/components/axiom/site";
import { approved } from "@/lib/contact";
import architecture from "@/assets/neighborhood-architecture.jpg.asset.json";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "/about",
      "About Axiom",
      "Meet Axiom Development Partners and founder Daryl James: an Atlanta development platform grounded in construction experience, stewardship, and lasting community value.",
    ),
  component: About,
});
function About() {
  return (
    <Site>
      <PageTop
        label="About Axiom"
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
            focused on underused properties and the communities around them. Our mission is to
            transform vision into enduring real estate through disciplined development, thoughtful
            stewardship, and lasting value.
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
            {approved.portrait && (
              <img className="portrait" src={approved.portrait} alt="Daryl James" />
            )}
            <h3 className="mt-6">Daryl James</h3>
            <p className="eyebrow">
              Founder & Principal
              <br />
              Atlanta, Georgia
            </p>
            <LinkedInLink />
          </aside>
          <div>
            <h2>
              Construction-informed.
              <br />
              Development-focused.
            </h2>
            <p className="prose">
              Daryl James is Founder and Principal of Axiom Development Partners. His experience
              spans government auditing, real estate investing and commercial construction. He
              founded EME Investment Group, LLC in 2019 for investment and rehabilitation,
              participated as an equity investor in three metro Atlanta homes, and personally
              managed renovations before their sale.
            </p>
            <p className="prose mt-5">
              In 2022, Daryl pivoted to commercial construction as <EmeName />. At the Gammon
              Theology Center, EME was a multitrade subcontractor to Bryson Constructors,
              coordinating demolition, framing and drywall, ceilings, doors, flooring, painting,
              electrical and plumbing work, with site supervision and logistics.
            </p>
            <p className="prose mt-5">
              Daryl is a Jackson State University alumnus and a board member of the National
              Association of Minority Contractors’ Greater Atlanta chapter. His background informs
              Axiom’s emphasis on disciplined project evaluation and execution.
            </p>
            <h3 id="founder-experience">Founder experience</h3>
            <p className="prose">
              Work by Daryl, EME and family before or outside Axiom. These are not Axiom projects.
            </p>
            <ul className="detail-list" aria-labelledby="founder-experience">
              {[
                ["Residential", "Three metro Atlanta houses renovated and sold before Axiom."],
                ["Construction", "EME’s Gammon multitrade subcontract under Bryson Constructors."],
                [
                  "Family property",
                  "Grand Prairie, Texas: a family commercial renovation and leasing; not an Axiom asset.",
                ],
              ].map(([label, text]) => (
                <li key={label}>
                  <div className="eyebrow">{label}</div>
                  <p className="prose">{text}</p>
                </li>
              ))}
            </ul>
            <img
              className="architecture-inline"
              src={architecture.url}
              alt="Architectural concept of a commercial adaptive reuse property"
            />
            <p className="image-caption">
              Illustrative architectural concept only. Not the Grand Prairie property, and not owned
              or developed by Axiom.
            </p>
          </div>
        </div>
      </section>
    </Site>
  );
}
