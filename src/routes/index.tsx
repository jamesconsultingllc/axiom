import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, Building2, Layers3, LandPlot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Site, pageHead } from "@/components/axiom/site";
import architecture from "@/assets/neighborhood-architecture.jpg.asset.json";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Where vision takes form",
      "Axiom Development Partners transforms underused properties into lasting community assets through disciplined development in Metro Atlanta.",
    ),
  component: Index,
});
function Index() {
  return (
    <Site>
      <section className="hero">
        <img
          className="hero-image"
          src={architecture.url}
          alt="Architectural concept of a restored brick commercial building with contemporary storefronts"
        />
        <div className="wrap hero-content fade-in">
          <div className="eyebrow">Axiom Development Partners</div>
          <h1>
            Where vision
            <br />
            takes <em>form.</em>
          </h1>
          <p className="hero-copy">
            Reimagining underused places.
            <br />
            Creating enduring value for communities.
            <br />
            Real estate development, grounded in purpose.
          </p>
          <div className="hero-actions">
            <Button variant="gold" asChild>
              <Link to="/approach">
                Discover our approach <ArrowUpRight />
              </Link>
            </Button>
            <Button variant="heroLink" asChild>
              <Link to="/opportunities">
                Partner with Axiom <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
        <span className="hero-note">ADAPTIVE REUSE · ARCHITECTURAL CONCEPT</span>
      </section>
      <div className="location-strip wrap">
        <span>
          <MapPin size={12} /> Atlanta, Georgia
        </span>
        <span className="values">Vision &nbsp; / &nbsp; Stewardship &nbsp; / &nbsp; Legacy</span>
      </div>
      <section className="section wrap">
        <div className="section-header">
          <div className="section-label">
            <span className="num">01 /</span>
            <span className="eyebrow">A considered perspective</span>
          </div>
          <div>
            <h2>
              Potential, thoughtfully realized.
              <br />
              <em>Value, built to last.</em>
            </h2>
            <p className="prose">
              We see more than what a property is today. We see what it can become. Axiom is an
              Atlanta-based development company transforming underused properties into lasting
              community assets—where market fundamentals and neighborhood benefit reinforce one
              another.
            </p>
            <Link className="text-link" to="/about">
              Get to know Axiom <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>
      <section className="focus-section">
        <div className="wrap section">
          <div className="focus-heading">
            <div>
              <div className="section-label">
                <span className="num">02 /</span>
                <span className="eyebrow">Our development focus</span>
              </div>
              <h2>Places with a next chapter.</h2>
            </div>
            <Link className="text-link" to="/opportunities">
              Explore the possibilities <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="focus-grid">
            {[
              {
                icon: Building2,
                title: "Adaptive reuse & repositioning",
                text: "Giving vacant and underutilized commercial properties a credible path to renewed purpose and stabilization.",
              },
              {
                icon: Layers3,
                title: "Neighborhood commercial & mixed-use",
                text: "Right-sized retail, service, and mixed-use projects rooted in verified local demand.",
              },
              {
                icon: LandPlot,
                title: "Phased community development",
                text: "A long-term perspective on mixed-income housing and larger projects alongside experienced partners.",
              },
            ].map((f, i) => (
              <article className="focus-item" key={f.title}>
                <f.icon className="focus-icon" strokeWidth={1} />
                <h3>{f.title}</h3>
                <p>{f.text}</p>
                <div className="focus-number">0{i + 1} — DEVELOPMENT INTEREST</div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section">
        <div className="section-header">
          <div className="section-label">
            <span className="num">03 /</span>
            <span className="eyebrow">Grounded in execution</span>
          </div>
          <div>
            <h2>
              Vision meets
              <br />
              construction experience.
            </h2>
            <p className="prose">
              Led by founder and principal Daryl James, Axiom brings a construction-informed
              perspective to development—from early cost analysis and predevelopment diligence to
              delivery coordination and long-term stewardship.
            </p>
            <Link className="text-link" to="/approach">
              How we evaluate opportunities <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </Site>
  );
}
